/**
 * 后台地点管理脚本：列表 / 搜索 / 分类筛选 / 分页 / 新增 / 编辑 / 删除 / 推荐与上下架
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscAdminPlacePage() {
  'use strict';

  const sscAdmin = window.sscAdmin;
  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const SSC_SIZE = 8;

  const sscEl = {
    rows: document.getElementById('sscRows'),
    pager: document.getElementById('sscPager'),
    kw: document.getElementById('sscKw'),
    cat: document.getElementById('sscCatFilter'),
    add: document.getElementById('sscAdd'),
    hint: document.getElementById('sscHint')
  };

  const sscState = { page: 1, size: SSC_SIZE, total: 0, kw: '', categoryId: 0 };
  let sscCategories = [];
  let sscRows = [];

  /* ---------------- 表格 ---------------- */
  function sscRowHtml(p) {
    return `
      <tr>
        <td class="num">${p.id}</td>
        <td>
          <div class="cell-title">
            <img src="../${ssc.esc(p.cover)}" alt="">
            <div><b>${ssc.esc(p.title)}</b><small>${ssc.esc(p.subtitle || p.district || '')}</small></div>
          </div>
        </td>
        <td><span class="ssc-tag">${ssc.esc(p.category_name)}</span></td>
        <td>${ssc.esc(p.district || '')}<br><small class="ssc-count">${p.distance_km} km · ${p.duration_min} 分钟</small></td>
        <td class="num">${p.rating}</td>
        <td class="num">${p.views}</td>
        <td>${p.featured ? '<span class="ssc-tag is-on">推荐</span>' : '<span class="ssc-tag">—</span>'}</td>
        <td>${p.status ? '<span class="ssc-tag is-on">上线</span>' : '<span class="ssc-tag is-off">下架</span>'}</td>
        <td>
          <div class="ssc-row-actions">
            <button type="button" data-edit="${p.id}">编辑</button>
            <button type="button" data-toggle="${p.id}">${p.status ? '下架' : '上架'}</button>
            <button type="button" class="del" data-del="${p.id}">删除</button>
          </div>
        </td>
      </tr>`;
  }

  async function sscLoad() {
    sscEl.rows.innerHTML = '<tr><td colspan="9" class="ssc-count" style="padding:26px;text-align:center">正在加载…</td></tr>';
    try {
      const data = await sscApi.get('/api/admin/place/list', {
        page: sscState.page, size: sscState.size, kw: sscState.kw || undefined,
        categoryId: sscState.categoryId || undefined
      });
      sscRows = data.list;
      sscState.total = data.total;
      sscEl.rows.innerHTML = data.list.length
        ? data.list.map(sscRowHtml).join('')
        : '<tr><td colspan="9" class="ssc-count" style="padding:26px;text-align:center">没有匹配的地点</td></tr>';
      sscAdmin.pager(sscEl.pager, { ...sscState, total: data.total }, (page) => {
        sscState.page = page;
        sscLoad();
      });
      sscBindRowActions();
      sscEl.hint.textContent = `共 ${data.total} 条 · 每页 ${sscState.size} 条`;
    } catch (err) {
      sscEl.rows.innerHTML = `<tr><td colspan="9" class="ssc-count" style="padding:26px;text-align:center">${ssc.esc(err.message)}</td></tr>`;
    }
  }

  function sscBindRowActions() {
    sscEl.rows.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = sscRows.find((r) => r.id === Number(btn.dataset.edit));
        if (row) sscOpenForm(row);
      });
    });

    sscEl.rows.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const row = sscRows.find((r) => r.id === Number(btn.dataset.toggle));
        if (!row) return;
        btn.disabled = true;
        try {
          await sscApi.put(`/api/admin/place/${row.id}`, sscPayload(row, { status: row.status ? 0 : 1 }));
          ssc.toast(row.status ? '已下架，前台列表不再显示' : '已上架');
          sscLoad();
        } catch (err) {
          ssc.toast(err.message);
          btn.disabled = false;
        }
      });
    });

    sscEl.rows.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const row = sscRows.find((r) => r.id === Number(btn.dataset.del));
        if (!row) return;
        const ok = await sscAdmin.confirm(
          `确定删除「${row.title}」吗？关联的收藏与评论会一并清除。`,
          '删除后前台将无法访问该地点详情页，且不可恢复。'
        );
        if (!ok) return;
        try {
          await sscApi.del(`/api/admin/place/${row.id}`);
          ssc.toast('地点已删除');
          if (sscRows.length === 1 && sscState.page > 1) sscState.page -= 1;
          sscLoad();
        } catch (err) {
          ssc.toast(err.message);
        }
      });
    });
  }

  /* ---------------- 表单 ---------------- */
  function sscFields(row) {
    const catOptions = sscCategories.map((c) => ({
      value: c.id, label: `${c.name}（${c.place_count} 个地点）`
    }));
    return [
      { key: 'title', label: '标题 *', placeholder: '如 断桥晨雾' },
      { key: 'subtitle', label: '副标题', placeholder: '一句话补充，如 六点二十分的西湖' },
      { key: 'categoryId', label: '所属分类 *', type: 'select', options: catOptions },
      { key: 'district', label: '区域', placeholder: '如 西湖区' },
      { key: 'address', label: '详细地址', placeholder: '如 北山街断桥残雪' },
      { key: 'openHours', label: '开放时间', placeholder: '如 全天开放（建议 05:50-07:30）' },
      { key: 'distanceKm', label: '距离 km', type: 'number', step: '0.1', placeholder: '1.2' },
      { key: 'durationMin', label: '建议停留（分钟）', type: 'number', step: '10', placeholder: '60' },
      { key: 'rating', label: '评分 0-5', type: 'number', step: '0.1', placeholder: '4.8' },
      { key: 'priceLevel', label: '价格等级 0-4', type: 'number', step: '1', placeholder: '0 表示免费' },
      { key: 'tags', label: '标签（逗号分隔）', placeholder: '日出,环湖,摄影', full: true },
      { key: 'cover', label: '封面图路径 *', placeholder: 'images/lake-dawn.jpg', full: true },
      { key: 'summary', label: '列表摘要 *', type: 'textarea', placeholder: '列表页与轮播显示的 1-2 句话', full: true },
      { key: 'content', label: '详情正文（换行分段）', type: 'textarea', placeholder: '每行一段，详情页按段落渲染', full: true },
      { key: 'tips', label: '实用提示（换行分隔）', type: 'textarea', placeholder: '每行一条提示', full: true },
      { key: 'featured', label: '首页推荐', type: 'select', options: [{ value: 1, label: '是，进轮播与精选' }, { value: 0, label: '否' }] },
      { key: 'status', label: '上架状态', type: 'select', options: [{ value: 1, label: '上线' }, { value: 0, label: '下架' }] }
    ];
  }

  function sscValues(row) {
    if (!row) {
      return { categoryId: sscCategories[0] ? sscCategories[0].id : '', featured: 0, status: 1, rating: 4.8, durationMin: 60, distanceKm: 1 };
    }
    return {
      title: row.title, subtitle: row.subtitle, categoryId: row.category_id, district: row.district,
      address: row.address, openHours: row.open_hours, distanceKm: row.distance_km,
      durationMin: row.duration_min, rating: row.rating, priceLevel: row.price_level,
      tags: row.tags, cover: row.cover, summary: row.summary,
      content: String(row.content || '').replace(/\\n/g, '\n'),
      tips: String(row.tips || '').replace(/\\n/g, '\n'),
      featured: row.featured, status: row.status
    };
  }

  function sscPayload(row, patch) {
    return {
      title: row.title, subtitle: row.subtitle, categoryId: row.category_id, district: row.district,
      address: row.address, openHours: row.open_hours, distanceKm: row.distance_km,
      durationMin: row.duration_min, rating: row.rating, priceLevel: row.price_level,
      tags: row.tags, cover: row.cover, summary: row.summary, content: row.content,
      tips: row.tips, featured: row.featured ? 1 : 0, status: row.status,
      ...patch
    };
  }

  function sscOpenForm(row) {
    sscAdmin.openModal({
      title: row ? `编辑地点 · ${row.title}` : '新增地点',
      fields: sscFields(row),
      values: sscValues(row),
      submitText: row ? '保存修改' : '创建地点',
      onSubmit: async (values) => {
        if (!values.title) throw new Error('标题不能为空');
        if (!values.categoryId) throw new Error('请选择分类');
        if (!values.cover) throw new Error('封面图路径不能为空');
        if (!values.summary) throw new Error('列表摘要不能为空');
        const body = {
          title: values.title,
          subtitle: values.subtitle,
          categoryId: Number(values.categoryId),
          district: values.district,
          address: values.address,
          openHours: values.openHours,
          distanceKm: Number(values.distanceKm || 0),
          durationMin: Number(values.durationMin || 60),
          rating: Number(values.rating || 4.8),
          priceLevel: Number(values.priceLevel || 0),
          tags: values.tags,
          cover: values.cover,
          summary: values.summary,
          content: values.content,
          tips: values.tips,
          featured: Number(values.featured),
          status: Number(values.status)
        };
        if (row) await sscApi.put(`/api/admin/place/${row.id}`, body);
        else await sscApi.post('/api/admin/place', body);
        ssc.toast(row ? '地点已更新' : '地点已新增');
        if (!row) sscState.page = 1;
        sscLoad();
      }
    });
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener('DOMContentLoaded', async () => {
    if (!sscAdmin.guard()) return;

    try {
      const data = await sscApi.categories();
      sscCategories = data.list || [];
      sscEl.cat.innerHTML += sscCategories.map((c) =>
        `<option value="${c.id}">${ssc.esc(c.name)}</option>`).join('');
    } catch (err) {
      ssc.toast(`分类加载失败：${err.message}`);
    }

    let timer = null;
    sscEl.kw.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        sscState.kw = sscEl.kw.value.trim();
        sscState.page = 1;
        sscLoad();
      }, 300);
    });

    sscEl.cat.addEventListener('change', () => {
      sscState.categoryId = Number(sscEl.cat.value);
      sscState.page = 1;
      sscLoad();
    });

    sscEl.add.addEventListener('click', () => sscOpenForm(null));
    sscLoad();
  });
})();

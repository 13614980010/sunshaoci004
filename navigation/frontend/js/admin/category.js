/**
 * 后台分类管理脚本：列表 / 搜索 / 分页 / 新增 / 编辑 / 删除（含外键占用保护）
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscAdminCategoryPage() {
  'use strict';

  const sscAdmin = window.sscAdmin;
  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const SSC_SIZE = 8;
  const SSC_ICONS = [
    ['icon-leaf', '湖山 / 自然'], ['icon-cup', '咖啡 / 茶'], ['icon-frame', '艺文 / 展览'],
    ['icon-shop', '市集 / 老街'], ['icon-moon', '夜色 / 酒'], ['icon-book', '书店 / 阅读'],
    ['icon-route', '路线 / 漫游'], ['icon-ssc', '日出 / 户外']
  ];

  const sscEl = {
    rows: document.getElementById('sscRows'),
    pager: document.getElementById('sscPager'),
    kw: document.getElementById('sscKw'),
    add: document.getElementById('sscAdd'),
    hint: document.getElementById('sscHint')
  };

  const sscState = { page: 1, size: SSC_SIZE, total: 0, kw: '' };
  let sscRows = [];

  function sscRowHtml(c) {
    return `
      <tr>
        <td class="num">${c.id}</td>
        <td><b>${ssc.esc(c.name)}</b></td>
        <td><code style="color:var(--ssc-forest-soft)">${ssc.esc(c.slug)}</code></td>
        <td>
          <span class="ssc-tag" style="display:inline-flex;align-items:center;gap:6px">
            <svg class="ssc-icon" style="width:14px;height:14px"><use href="../images/icons.svg#${ssc.esc(c.icon)}"></use></svg>
            ${ssc.esc(c.icon)}
          </span>
        </td>
        <td style="max-width:260px;white-space:normal;color:var(--ssc-muted)">${ssc.esc(c.summary || '—')}</td>
        <td class="num">${c.place_count}</td>
        <td class="num">${c.sort_no}</td>
        <td>
          <div class="ssc-row-actions">
            <button type="button" data-edit="${c.id}">编辑</button>
            <button type="button" class="del" data-del="${c.id}">删除</button>
          </div>
        </td>
      </tr>`;
  }

  async function sscLoad() {
    sscEl.rows.innerHTML = '<tr><td colspan="8" class="ssc-count" style="padding:26px;text-align:center">正在加载…</td></tr>';
    try {
      const data = await sscApi.get('/api/admin/category/list', {
        page: sscState.page, size: sscState.size, kw: sscState.kw || undefined
      });
      sscRows = data.list;
      sscState.total = data.total;
      sscEl.rows.innerHTML = data.list.length
        ? data.list.map(sscRowHtml).join('')
        : '<tr><td colspan="8" class="ssc-count" style="padding:26px;text-align:center">没有匹配的分类</td></tr>';
      sscAdmin.pager(sscEl.pager, { ...sscState, total: data.total }, (page) => {
        sscState.page = page;
        sscLoad();
      });
      sscEl.hint.textContent = `共 ${data.total} 条`;
      sscBind();
    } catch (err) {
      sscEl.rows.innerHTML = `<tr><td colspan="8" class="ssc-count" style="padding:26px;text-align:center">${ssc.esc(err.message)}</td></tr>`;
    }
  }

  function sscBind() {
    sscEl.rows.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const row = sscRows.find((r) => r.id === Number(btn.dataset.edit));
        if (row) sscOpenForm(row);
      });
    });
    sscEl.rows.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const row = sscRows.find((r) => r.id === Number(btn.dataset.del));
        if (!row) return;
        if (row.place_count > 0) {
          ssc.toast(`该分类下还有 ${row.place_count} 个地点，先把地点移到其他分类`);
          return;
        }
        const ok = await sscAdmin.confirm(`确定删除分类「${row.name}」吗？`, '删除后前台分类入口会同步消失。');
        if (!ok) return;
        try {
          await sscApi.del(`/api/admin/category/${row.id}`);
          ssc.toast('分类已删除');
          sscLoad();
        } catch (err) {
          ssc.toast(err.message);
        }
      });
    });
  }

  function sscOpenForm(row) {
    const fields = [
      { key: 'name', label: '分类名称 *', placeholder: '如 湖山散步' },
      { key: 'slug', label: '英文标识 *', placeholder: '如 lake-hill' },
      { key: 'icon', label: '图标', type: 'select', options: SSC_ICONS.map(([v, l]) => ({ value: v, label: l })) },
      { key: 'color', label: '主题色', placeholder: '#2f6a5b' },
      { key: 'sortNo', label: '排序值（小的在前）', type: 'number', step: '1', placeholder: '1' },
      { key: 'summary', label: '分类摘要', type: 'textarea', placeholder: '一句话说明这个分类适合什么心情', full: true }
    ];
    sscAdmin.openModal({
      title: row ? `编辑分类 · ${row.name}` : '新增分类',
      fields,
      values: row || { icon: 'icon-leaf', color: '#2f6a5b', sortNo: (sscState.total + 1) },
      submitText: row ? '保存修改' : '创建分类',
      onSubmit: async (v) => {
        if (!v.name) throw new Error('分类名称不能为空');
        if (!/^[a-z][a-z0-9-]{1,19}$/.test(v.slug)) throw new Error('英文标识需小写字母开头，2-20 位');
        const body = {
          name: v.name, slug: v.slug, icon: v.icon, color: v.color,
          summary: v.summary, sortNo: Number(v.sortNo || 0)
        };
        if (row) await sscApi.put(`/api/admin/category/${row.id}`, body);
        else await sscApi.post('/api/admin/category', body);
        ssc.toast(row ? '分类已更新' : '分类已新增');
        sscLoad();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!sscAdmin.guard()) return;
    let timer = null;
    sscEl.kw.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        sscState.kw = sscEl.kw.value.trim();
        sscState.page = 1;
        sscLoad();
      }, 300);
    });
    sscEl.add.addEventListener('click', () => sscOpenForm(null));
    sscLoad();
  });
})();

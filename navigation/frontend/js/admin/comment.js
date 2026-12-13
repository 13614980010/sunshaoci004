/**
 * 后台评论管理脚本：列表 / 状态筛选 / 搜索 / 分页 / 隐藏与恢复 / 删除
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscAdminCommentPage() {
  'use strict';

  const sscAdmin = window.sscAdmin;
  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const SSC_SIZE = 8;

  const sscEl = {
    rows: document.getElementById('sscRows'),
    pager: document.getElementById('sscPager'),
    kw: document.getElementById('sscKw'),
    status: document.getElementById('sscStatusFilter'),
    hint: document.getElementById('sscHint')
  };

  const sscState = { page: 1, size: SSC_SIZE, total: 0, kw: '', status: '' };
  let sscRows = [];

  function sscRowHtml(m) {
    return `
      <tr>
        <td class="num">${m.id}</td>
        <td><a href="../detail.html?id=${m.place_id}" target="_blank" style="color:var(--ssc-forest-soft)">${ssc.esc(m.place_title)}</a></td>
        <td>${ssc.esc(m.nickname)}</td>
        <td class="num" style="color:var(--ssc-gold)">${m.rating} ★</td>
        <td style="max-width:320px;white-space:normal">${ssc.esc(m.content)}</td>
        <td>${m.status ? '<span class="ssc-tag is-on">显示中</span>' : '<span class="ssc-tag is-off">已隐藏</span>'}</td>
        <td class="num">${ssc.esc(String(m.created_at).slice(5, 16))}</td>
        <td>
          <div class="ssc-row-actions">
            <button type="button" data-toggle="${m.id}">${m.status ? '隐藏' : '恢复'}</button>
            <button type="button" class="del" data-del="${m.id}">删除</button>
          </div>
        </td>
      </tr>`;
  }

  async function sscLoad() {
    sscEl.rows.innerHTML = '<tr><td colspan="8" class="ssc-count" style="padding:26px;text-align:center">正在加载…</td></tr>';
    try {
      const data = await sscApi.get('/api/admin/comment/list', {
        page: sscState.page, size: sscState.size,
        kw: sscState.kw || undefined,
        status: sscState.status === '' ? undefined : sscState.status
      });
      sscRows = data.list;
      sscState.total = data.total;
      sscEl.rows.innerHTML = data.list.length
        ? data.list.map(sscRowHtml).join('')
        : '<tr><td colspan="8" class="ssc-count" style="padding:26px;text-align:center">没有匹配的评论</td></tr>';
      sscAdmin.pager(sscEl.pager, { ...sscState, total: data.total }, (page) => {
        sscState.page = page;
        sscLoad();
      });
      sscEl.hint.textContent = `共 ${data.total} 条评论`;
      sscBind();
    } catch (err) {
      sscEl.rows.innerHTML = `<tr><td colspan="8" class="ssc-count" style="padding:26px;text-align:center">${ssc.esc(err.message)}</td></tr>`;
    }
  }

  function sscBind() {
    sscEl.rows.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const row = sscRows.find((r) => r.id === Number(btn.dataset.toggle));
        if (!row) return;
        btn.disabled = true;
        try {
          await sscApi.put(`/api/admin/comment/${row.id}`, { status: row.status ? 0 : 1 });
          ssc.toast(row.status ? '评论已隐藏' : '评论已恢复显示');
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
          `确定删除这条评论吗？`,
          `「${row.nickname}」对「${row.place_title}」的留言将被永久删除。`
        );
        if (!ok) return;
        try {
          await sscApi.del(`/api/admin/comment/${row.id}`);
          ssc.toast('评论已删除');
          if (sscRows.length === 1 && sscState.page > 1) sscState.page -= 1;
          sscLoad();
        } catch (err) {
          ssc.toast(err.message);
        }
      });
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
    sscEl.status.addEventListener('change', () => {
      sscState.status = sscEl.status.value;
      sscState.page = 1;
      sscLoad();
    });
    sscLoad();
  });
})();

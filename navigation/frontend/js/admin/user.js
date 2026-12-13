/**
 * 后台用户管理脚本：列表 / 搜索 / 分页 / 新增 / 编辑（昵称、角色、状态、重置密码）/ 删除
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscAdminUserPage() {
  'use strict';

  const sscAdmin = window.sscAdmin;
  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const SSC_SIZE = 8;

  const sscEl = {
    rows: document.getElementById('sscRows'),
    pager: document.getElementById('sscPager'),
    kw: document.getElementById('sscKw'),
    add: document.getElementById('sscAdd'),
    hint: document.getElementById('sscHint')
  };

  const sscState = { page: 1, size: SSC_SIZE, total: 0, kw: '' };
  let sscRows = [];

  function sscRowHtml(u) {
    const me = sscAdmin.user();
    const isMe = me && me.id === u.id;
    return `
      <tr>
        <td class="num">${u.id}</td>
        <td>
          <div class="cell-title">
            <span class="ssc-avatar" style="width:32px;height:32px;font-size:12px">${ssc.esc(u.avatar_text || u.nickname.slice(0, 1))}</span>
            <div><b>${ssc.esc(u.nickname)}${isMe ? ' <span class="ssc-tag">当前</span>' : ''}</b><small>@${ssc.esc(u.username)}</small></div>
          </div>
        </td>
        <td>${ssc.esc(u.phone || '—')}<br><small class="ssc-count">${ssc.esc(u.email || '未填写邮箱')}</small></td>
        <td>${u.role === 'admin' ? '<span class="ssc-tag is-on">管理员</span>' : '<span class="ssc-tag">普通用户</span>'}</td>
        <td>${u.status ? '<span class="ssc-tag is-on">正常</span>' : '<span class="ssc-tag is-off">停用</span>'}</td>
        <td class="num">${u.favorite_count} / ${u.comment_count}</td>
        <td class="num">${ssc.esc(String(u.created_at).slice(0, 10))}</td>
        <td>
          <div class="ssc-row-actions">
            <button type="button" data-edit="${u.id}">编辑</button>
            <button type="button" class="del" data-del="${u.id}">删除</button>
          </div>
        </td>
      </tr>`;
  }

  async function sscLoad() {
    sscEl.rows.innerHTML = '<tr><td colspan="8" class="ssc-count" style="padding:26px;text-align:center">正在加载…</td></tr>';
    try {
      const data = await sscApi.get('/api/admin/user/list', {
        page: sscState.page, size: sscState.size, kw: sscState.kw || undefined
      });
      sscRows = data.list;
      sscState.total = data.total;
      sscEl.rows.innerHTML = data.list.length
        ? data.list.map(sscRowHtml).join('')
        : '<tr><td colspan="8" class="ssc-count" style="padding:26px;text-align:center">没有匹配的用户</td></tr>';
      sscAdmin.pager(sscEl.pager, { ...sscState, total: data.total }, (page) => {
        sscState.page = page;
        sscLoad();
      });
      sscEl.hint.textContent = `共 ${data.total} 个账号`;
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
        const ok = await sscAdmin.confirm(
          `确定删除用户「${row.nickname}」吗？`,
          '该用户的收藏、评论与会话记录会一并删除，操作不可恢复。'
        );
        if (!ok) return;
        try {
          await sscApi.del(`/api/admin/user/${row.id}`);
          ssc.toast('用户已删除');
          if (sscRows.length === 1 && sscState.page > 1) sscState.page -= 1;
          sscLoad();
        } catch (err) {
          ssc.toast(err.message);
        }
      });
    });
  }

  function sscOpenForm(row) {
    const fields = row ? [
      { key: 'nickname', label: '昵称 *', placeholder: '2-12 个字' },
      { key: 'phone', label: '手机号', placeholder: '11 位手机号' },
      { key: 'email', label: '邮箱', placeholder: 'name@example.com' },
      { key: 'role', label: '角色', type: 'select', options: [{ value: 'user', label: '普通用户' }, { value: 'admin', label: '管理员' }] },
      { key: 'status', label: '账号状态', type: 'select', options: [{ value: 1, label: '正常' }, { value: 0, label: '停用（无法登录）' }] },
      { key: 'password', label: '重置密码（留空不修改）', placeholder: '6-20 位，含字母与数字', full: true }
    ] : [
      { key: 'username', label: '用户名 *', placeholder: '字母开头，3-20 位' },
      { key: 'nickname', label: '昵称 *', placeholder: '2-12 个字' },
      { key: 'phone', label: '手机号', placeholder: '11 位手机号' },
      { key: 'email', label: '邮箱', placeholder: 'name@example.com' },
      { key: 'role', label: '角色', type: 'select', options: [{ value: 'user', label: '普通用户' }, { value: 'admin', label: '管理员' }] },
      { key: 'password', label: '初始密码 *', placeholder: '6-20 位，含字母与数字' }
    ];

    sscAdmin.openModal({
      title: row ? `编辑用户 · ${row.nickname}` : '新增用户',
      fields,
      values: row || { role: 'user', status: 1 },
      submitText: row ? '保存修改' : '创建账号',
      onSubmit: async (v) => {
        if (!v.nickname) throw new Error('昵称不能为空');
        if (!row) {
          if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(v.username)) throw new Error('用户名格式不正确');
          if (!/^(?=.*[A-Za-z])(?=.*\d)[\w!@#$%^&*.]{6,20}$/.test(v.password)) throw new Error('密码需 6-20 位且含字母与数字');
          await sscApi.post('/api/admin/user', {
            username: v.username, nickname: v.nickname, phone: v.phone,
            email: v.email, role: v.role, password: v.password
          });
          ssc.toast('用户已新增');
        } else {
          if (v.password && !/^(?=.*[A-Za-z])(?=.*\d)[\w!@#$%^&*.]{6,20}$/.test(v.password)) {
            throw new Error('新密码需 6-20 位且含字母与数字');
          }
          await sscApi.put(`/api/admin/user/${row.id}`, {
            nickname: v.nickname, phone: v.phone, email: v.email,
            role: v.role, status: Number(v.status), password: v.password || undefined
          });
          ssc.toast('用户已更新');
        }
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

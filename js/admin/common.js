/**
 * 后台公共脚本：登录与角色校验、侧栏高亮、通用表单弹窗、分页组件、消息提示、退出登录
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
window.sscAdmin = (function sscAdminFactory() {
  'use strict';

  const sscApi = window.sscApi;
  const ssc = window.sscCommon;

  const sscCurrent = () => sscApi.user();

  /* ---------------- 登录与角色校验 ---------------- */
  function sscGuard() {
    const user = sscCurrent();
    if (!sscApi.token() || !user) {
      // 带上当前页面，登录后回到原处（例如直接打开 admin/db.html）
      const back = location.pathname.split('/').pop() + location.search;
      location.replace(`login.html?redirect=${encodeURIComponent(back)}`);
      return null;
    }
    if (user.role !== 'admin') {
      location.replace(`../login.html?redirect=${encodeURIComponent('admin/index.html')}`);
      return null;
    }
    document.querySelectorAll('[data-admin-name]').forEach((el) => {
      el.textContent = `${user.nickname}（${user.username}）`;
    });
    return user;
  }

  /* ---------------- 侧栏高亮 ---------------- */
  function sscInitNav() {
    const page = document.body.dataset.page || '';
    document.querySelectorAll('.ssc-admin__nav a').forEach((a) => {
      a.classList.toggle('is-active', a.dataset.nav === page);
    });
    const logout = document.getElementById('sscAdminLogout');
    if (logout) {
      logout.addEventListener('click', async (e) => {
        e.preventDefault();
        try { await sscApi.logout(); } catch (err) { /* 本地登录态仍要清空 */ }
        sscApi.clearSession();
        location.replace('login.html');
      });
    }
  }

  /* ---------------- 通用表单弹窗 ---------------- */
  let sscModalHost = null;

  function sscModalHtml(options) {
    const { title, fields, values } = options;
    const body = fields.map((f) => {
      const val = values && values[f.key] !== undefined && values[f.key] !== null ? values[f.key] : (f.value || '');
      const cls = f.full ? 'full' : '';
      if (f.type === 'select') {
        return `<label class="${cls}">${f.label}
          <select name="${f.key}">
            ${f.options.map((o) => `<option value="${o.value}"${String(o.value) === String(val) ? ' selected' : ''}>${ssc.esc(o.label)}</option>`).join('')}
          </select></label>`;
      }
      if (f.type === 'textarea') {
        return `<label class="${cls}">${f.label}
          <textarea name="${f.key}" placeholder="${ssc.esc(f.placeholder || '')}">${ssc.esc(val)}</textarea></label>`;
      }
      if (f.type === 'number') {
        return `<label class="${cls}">${f.label}
          <input type="number" name="${f.key}" value="${ssc.esc(val)}" placeholder="${ssc.esc(f.placeholder || '')}" ${f.step ? `step="${f.step}"` : ''}></label>`;
      }
      return `<label class="${cls}">${f.label}
        <input type="text" name="${f.key}" value="${ssc.esc(val)}" placeholder="${ssc.esc(f.placeholder || '')}"></label>`;
    }).join('');

    return `
      <div class="ssc-modal__panel" role="dialog" aria-modal="true" aria-label="${ssc.esc(title)}">
        <div class="ssc-modal__head">
          <h2>${ssc.esc(title)}</h2>
          <button class="ssc-iconbtn" data-close type="button" aria-label="关闭">
            <svg class="ssc-icon" style="width:16px;height:16px"><use href="../images/icons.svg#icon-close"></use></svg>
          </button>
        </div>
        <form class="ssc-modal__body ssc-form-grid" id="sscAdminForm" novalidate>${body}</form>
        <div class="ssc-modal__foot">
          <button class="ssc-btn ssc-btn--ghost" data-close type="button">取消</button>
          <button class="ssc-btn" type="submit" form="sscAdminForm">${ssc.esc(options.submitText || '保存')}</button>
        </div>
      </div>`;
  }

  function sscCloseModal() {
    if (sscModalHost) {
      sscModalHost.remove();
      sscModalHost = null;
    }
    document.removeEventListener('keydown', sscEscClose);
  }

  function sscEscClose(e) {
    if (e.key === 'Escape') sscCloseModal();
  }

  function sscOpenModal(options) {
    sscCloseModal();
    sscModalHost = document.createElement('div');
    sscModalHost.className = 'ssc-modal is-open';
    sscModalHost.innerHTML = sscModalHtml(options);
    document.body.appendChild(sscModalHost);

    sscModalHost.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', sscCloseModal));
    sscModalHost.addEventListener('click', (e) => {
      if (e.target === sscModalHost) sscCloseModal();
    });
    document.addEventListener('keydown', sscEscClose);

    const form = sscModalHost.querySelector('#sscAdminForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {};
      options.fields.forEach((f) => {
        const el = form.elements[f.key];
        data[f.key] = el ? el.value.trim() : '';
      });
      const submitBtn = sscModalHost.querySelector('[type=submit]');
      submitBtn.disabled = true;
      try {
        await options.onSubmit(data);
        sscCloseModal();
      } catch (err) {
        ssc.toast(err.message);
        submitBtn.disabled = false;
      }
    });

    const first = form.querySelector('input, select, textarea');
    if (first) first.focus();
  }

  /* ---------------- 确认弹窗 ---------------- */
  function sscConfirm(message, tip) {
    return new Promise((resolve) => {
      sscCloseModal();
      sscModalHost = document.createElement('div');
      sscModalHost.className = 'ssc-modal is-open';
      sscModalHost.innerHTML = `
        <div class="ssc-modal__panel" role="dialog" aria-modal="true" style="width:min(420px,100%)">
          <div class="ssc-modal__head">
            <h2>请确认操作</h2>
            <button class="ssc-iconbtn" data-close type="button" aria-label="关闭">
              <svg class="ssc-icon" style="width:16px;height:16px"><use href="../images/icons.svg#icon-close"></use></svg>
            </button>
          </div>
          <div class="ssc-modal__body">
            <p style="font-size:13px;line-height:1.8">${ssc.esc(message)}</p>
            ${tip ? `<p class="ssc-count">${ssc.esc(tip)}</p>` : ''}
          </div>
          <div class="ssc-modal__foot">
            <button class="ssc-btn ssc-btn--ghost" data-close type="button">取消</button>
            <button class="ssc-btn ssc-btn--danger" data-ok type="button">确定删除</button>
          </div>
        </div>`;
      document.body.appendChild(sscModalHost);
      const done = (value) => { sscCloseModal(); resolve(value); };
      sscModalHost.querySelectorAll('[data-close]').forEach((btn) => btn.addEventListener('click', () => done(false)));
      sscModalHost.querySelector('[data-ok]').addEventListener('click', () => done(true));
      sscModalHost.addEventListener('click', (e) => { if (e.target === sscModalHost) done(false); });
    });
  }

  /* ---------------- 分页 ---------------- */
  function sscPager(host, state, onChange) {
    const total = state.total || 0;
    const size = state.size || 10;
    const pages = Math.max(1, Math.ceil(total / size));
    const page = state.page || 1;
    const nums = [];
    const start = Math.max(1, Math.min(page - 2, pages - 4));
    for (let i = start; i < start + 5 && i <= pages; i += 1) nums.push(i);

    host.innerHTML = `
      <span>共 ${total} 条 · 第 ${page} / ${pages} 页</span>
      <div class="ssc-pager__btns">
        <button data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>上一页</button>
        ${nums.map((n) => `<button data-page="${n}" class="${n === page ? 'is-active' : ''}">${n}</button>`).join('')}
        <button data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>下一页</button>
      </div>`;
    host.querySelectorAll('button[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = Number(btn.dataset.page);
        if (next >= 1 && next <= pages && next !== page) onChange(next);
      });
    });
  }

  /* ---------------- 初始化 ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    sscInitNav();
  });

  return {
    guard: sscGuard,
    user: sscCurrent,
    openModal: sscOpenModal,
    closeModal: sscCloseModal,
    confirm: sscConfirm,
    pager: sscPager,
    esc: ssc.esc,
    date: ssc.date,
    toast: ssc.toast
  };
})();

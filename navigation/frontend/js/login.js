/**
 * 登录页脚本：图形验证码加载与刷新、表单正则校验、登录请求、token 保存与跳转
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 说明：前台 login.html 与后台 admin/login.html 共用本脚本，
 *      后台页通过 body[data-page="admin-login"] 区分，并对 role 做二次校验。
 */
(function sscLoginPage() {
  'use strict';

  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const sscIsAdminLogin = document.body.dataset.page === 'admin-login';

  const sscEl = {
    form: document.getElementById('sscLoginForm'),
    username: document.getElementById('sscUsername'),
    password: document.getElementById('sscPassword'),
    captcha: document.getElementById('sscCaptcha'),
    captchaImg: document.getElementById('sscCaptchaImg'),
    refresh: document.getElementById('sscRefreshCaptcha'),
    togglePw: document.getElementById('sscTogglePw'),
    remember: document.getElementById('sscRemember'),
    submit: document.getElementById('sscSubmit')
  };

  let sscCaptchaId = '';

  /* ---------------- 错误提示 ---------------- */
  function sscSetError(field, message) {
    const input = document.getElementById(`ssc${field}`);
    const box = document.getElementById(`ssc${field}Box`);
    const err = document.getElementById(`ssc${field}Err`);
    if (err) err.textContent = message || '';
    if (box) box.classList.toggle('is-error', Boolean(message));
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  }

  function sscClearErrors() {
    ['Username', 'Password', 'Captcha'].forEach((f) => sscSetError(f, ''));
  }

  /* ---------------- 验证码 ---------------- */
  async function sscLoadCaptcha() {
    sscEl.captchaImg.innerHTML = '<span class="ssc-count" style="padding:14px 0">加载中…</span>';
    try {
      const data = await sscApi.captcha();
      sscCaptchaId = data.captchaId;
      sscEl.captchaImg.innerHTML = data.svg;
    } catch (err) {
      sscEl.captchaImg.innerHTML = '<span class="ssc-count">加载失败，点击重试</span>';
      ssc.toast(`验证码加载失败：${err.message}`);
    }
  }

  /* ---------------- 校验 ---------------- */
  function sscValidate() {
    let ok = true;
    const username = sscEl.username.value.trim();
    const password = sscEl.password.value;

    if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(username)) {
      ok = sscSetError('Username', '用户名需字母开头，3-20 位字母、数字或下划线') && ok;
    } else {
      sscSetError('Username', '');
    }

    if (password.length < 6 || password.length > 20) {
      ok = sscSetError('Password', '请输入 6-20 位密码') && ok;
    } else {
      sscSetError('Password', '');
    }

    if (!sscEl.captcha.value.trim()) {
      ok = sscSetError('Captcha', '请输入图片中的验证码') && ok;
    } else {
      sscSetError('Captcha', '');
    }
    return ok;
  }

  /* ---------------- 提交 ---------------- */
  async function sscSubmit(e) {
    e.preventDefault();
    sscClearErrors();
    if (!sscValidate()) return;

    sscEl.submit.disabled = true;
    sscEl.submit.textContent = '登录中…';
    try {
      const data = await sscApi.login({
        username: sscEl.username.value.trim(),
        password: sscEl.password.value,
        captchaId: sscCaptchaId,
        captchaCode: sscEl.captcha.value.trim()
      });

      if (sscIsAdminLogin && data.user.role !== 'admin') {
        sscApi.clearSession();
        ssc.toast('该账号不是管理员，无法进入后台');
        sscLoadCaptcha();
        sscEl.captcha.value = '';
        return;
      }

      sscApi.saveSession(data.token, data.user);
      if (!sscEl.remember.checked) {
        // “不记住”时仍保持本次会话，关闭标签页后由浏览器清理 sessionStorage 标记
        sessionStorage.setItem('ssc_session_only', '1');
      } else {
        sessionStorage.removeItem('ssc_session_only');
      }
      ssc.toast(`欢迎回来，${data.user.nickname}`);
      // 登录后去哪里：优先跳回被拦截的那个页面（?redirect=），只接受站内相对路径，
      // 避免把 ?redirect=https://... 变成对外的开放重定向。
      // 后台登录与前台登录的 index.html 各自相对本站目录，回落值相同
      const raw = ssc.query('redirect');
      const redirect = raw && !/^[a-z][a-z0-9+.-]*:/i.test(raw) && !raw.startsWith('//') ? raw : 'index.html';
      setTimeout(() => location.replace(redirect), 500);
    } catch (err) {
      ssc.toast(err.message);
      sscSetError('Password', err.code === 401 ? '用户名或密码不正确，或验证码已失效' : '');
      sscLoadCaptcha();
      sscEl.captcha.value = '';
    } finally {
      sscEl.submit.disabled = false;
      sscEl.submit.textContent = sscIsAdminLogin ? '进入后台' : '登录';
    }
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    sscLoadCaptcha();
    sscEl.refresh.addEventListener('click', sscLoadCaptcha);
    sscEl.captchaImg.addEventListener('click', sscLoadCaptcha);
    sscEl.togglePw.addEventListener('click', () => {
      const isPw = sscEl.password.type === 'password';
      sscEl.password.type = isPw ? 'text' : 'password';
      sscEl.togglePw.setAttribute('aria-label', isPw ? '隐藏密码' : '显示密码');
    });
    sscEl.form.addEventListener('submit', sscSubmit);
    [sscEl.username, sscEl.password, sscEl.captcha].forEach((input) => {
      input.addEventListener('input', () => {
        const field = input.id.replace('ssc', '');
        sscSetError(field, '');
      });
    });
    sscEl.username.focus();
    const presetUser = ssc.query('u');
    if (presetUser) {
      sscEl.username.value = presetUser;
      sscEl.password.focus();
    }
  });
})();

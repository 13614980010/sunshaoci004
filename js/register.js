/**
 * 注册页脚本：五重表单校验、密码强度实时提示、图形验证码、注册成功后自动登录
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscRegisterPage() {
  'use strict';

  const sscApi = window.sscApi;
  const ssc = window.sscCommon;

  const sscEl = {
    form: document.getElementById('sscRegisterForm'),
    username: document.getElementById('sscUsername'),
    nickname: document.getElementById('sscNickname'),
    phone: document.getElementById('sscPhone'),
    password: document.getElementById('sscPassword'),
    password2: document.getElementById('sscPassword2'),
    captcha: document.getElementById('sscCaptcha'),
    captchaImg: document.getElementById('sscCaptchaImg'),
    refresh: document.getElementById('sscRefreshCaptcha'),
    togglePw: document.getElementById('sscTogglePw'),
    strength: document.getElementById('sscPwStrength'),
    agree: document.getElementById('sscAgree'),
    submit: document.getElementById('sscSubmit')
  };

  let sscCaptchaId = '';

  function sscSetError(field, message) {
    const input = document.getElementById(`ssc${field}`);
    const box = document.getElementById(`ssc${field}Box`);
    const err = document.getElementById(`ssc${field}Err`);
    if (err) err.textContent = message || '';
    if (box) box.classList.toggle('is-error', Boolean(message));
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  }

  async function sscLoadCaptcha() {
    sscEl.captchaImg.innerHTML = '<span class="ssc-count" style="padding:14px 0">加载中…</span>';
    try {
      const data = await sscApi.captcha();
      sscCaptchaId = data.captchaId;
      sscEl.captchaImg.innerHTML = data.svg;
    } catch (err) {
      sscEl.captchaImg.innerHTML = '<span class="ssc-count">加载失败，点击重试</span>';
    }
  }

  /* ---------------- 密码强度：长度 + 字符种类 ---------------- */
  function sscPwStrength() {
    const value = sscEl.password.value;
    let level = 0;
    if (value.length >= 6) level += 1;
    if (/[a-zA-Z]/.test(value) && /\d/.test(value)) level += 1;
    if (/[^a-zA-Z0-9]/.test(value) || value.length >= 12) level += 1;
    if (!value) level = 0;
    sscEl.strength.querySelectorAll('i').forEach((bar, i) => {
      bar.className = i < level ? `on-${level}` : '';
    });
  }

  function sscValidate() {
    let ok = true;
    const username = sscEl.username.value.trim();
    const nickname = sscEl.nickname.value.trim();
    const phone = sscEl.phone.value.trim();
    const password = sscEl.password.value;
    const password2 = sscEl.password2.value;

    ok = sscSetError('Username',
      /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(username) ? '' : '用户名需字母开头，3-20 位字母、数字或下划线') && ok;
    ok = sscSetError('Nickname',
      nickname.length >= 2 && nickname.length <= 12 ? '' : '昵称需 2-12 个字') && ok;
    ok = sscSetError('Phone',
      /^1[3-9]\d{9}$/.test(phone) ? '' : '请输入正确的 11 位手机号') && ok;
    ok = sscSetError('Password',
      /^(?=.*[A-Za-z])(?=.*\d)[\w!@#$%^&*.]{6,20}$/.test(password)
        ? '' : '密码 6-20 位，需同时包含字母与数字') && ok;
    ok = sscSetError('Password2',
      password2 && password2 === password ? '' : '两次输入的密码不一致') && ok;
    ok = sscSetError('Captcha', sscEl.captcha.value.trim() ? '' : '请输入图片中的验证码') && ok;

    const agreeErr = document.getElementById('sscAgreeErr');
    if (!sscEl.agree.checked) {
      agreeErr.textContent = '请先阅读并同意使用约定';
      ok = false;
    } else {
      agreeErr.textContent = '';
    }
    return ok;
  }

  async function sscSubmit(e) {
    e.preventDefault();
    if (!sscValidate()) return;
    sscEl.submit.disabled = true;
    sscEl.submit.textContent = '注册中…';
    try {
      await sscApi.register({
        username: sscEl.username.value.trim(),
        nickname: sscEl.nickname.value.trim(),
        phone: sscEl.phone.value.trim(),
        password: sscEl.password.value,
        captchaId: sscCaptchaId,
        captchaCode: sscEl.captcha.value.trim()
      });
      // 验证码为一次性凭证，注册成功后跳转登录页并自动填好用户名
      ssc.toast('注册成功，请用新账号登录');
      setTimeout(() => location.replace(`login.html?u=${encodeURIComponent(sscEl.username.value.trim())}`), 800);
    } catch (err) {
      ssc.toast(err.message);
      if (err.code === 409) sscSetError('Username', '该用户名已被注册，换一个试试');
      sscLoadCaptcha();
      sscEl.captcha.value = '';
      sscEl.submit.disabled = false;
      sscEl.submit.textContent = '注册并登录';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    sscLoadCaptcha();
    sscEl.refresh.addEventListener('click', sscLoadCaptcha);
    sscEl.captchaImg.addEventListener('click', sscLoadCaptcha);
    sscEl.password.addEventListener('input', sscPwStrength);
    sscEl.togglePw.addEventListener('click', () => {
      const isPw = sscEl.password.type === 'password';
      sscEl.password.type = isPw ? 'text' : 'password';
      sscEl.password2.type = isPw ? 'text' : 'password';
    });
    sscEl.form.addEventListener('submit', sscSubmit);
    sscEl.username.addEventListener('blur', () => {
      const value = sscEl.username.value.trim();
      if (value) sscSetError('Username', /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(value) ? '' : '用户名需字母开头，3-20 位');
    });
    sscEl.phone.addEventListener('blur', () => {
      const value = sscEl.phone.value.trim();
      if (value) sscSetError('Phone', /^1[3-9]\d{9}$/.test(value) ? '' : '手机号格式不正确');
    });
    sscEl.username.focus();
  });
})();

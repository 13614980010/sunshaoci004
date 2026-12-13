/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：图形验证码（服务端生成 SVG，校验后立即失效）
 * 说明：验证码存在进程内存里，5 分钟过期；一次性使用，校验失败也作废，避免被反复尝试。
 */
'use strict';

const { sscRandomToken } = require('./sscHash');
const { SscApiError } = require('./sscResponse');

const sscCaptchaStore = new Map();
const SSC_CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXY3456789';
const SSC_CAPTCHA_TTL = 5 * 60 * 1000;

function sscCaptchaSvg(code) {
  const colors = ['#1c493e', '#8a5a3b', '#4a5f7a', '#6b4a63', '#2f6a5b'];
  let glyphs = '';
  code.split('').forEach((ch, i) => {
    const x = 16 + i * 26;
    const y = 34 + (i % 2 === 0 ? -3 : 3);
    const rotate = (i % 2 === 0 ? -1 : 1) * (8 + i * 3);
    const color = colors[i % colors.length];
    glyphs += `<text x="${x}" y="${y}" fill="${color}" font-size="26" font-family="Georgia,serif" font-weight="700" transform="rotate(${rotate} ${x} ${y})">${ch}</text>`;
  });
  let noise = '';
  for (let i = 0; i < 4; i += 1) {
    const y1 = 4 + Math.random() * 44;
    const y2 = 4 + Math.random() * 44;
    noise += `<path d="M2 ${y1.toFixed(1)} Q 60 ${(y1 + 10).toFixed(1)} 118 ${y2.toFixed(1)}" stroke="#9fb3a6" stroke-width="1" fill="none" opacity="0.55"/>`;
  }
  for (let i = 0; i < 18; i += 1) {
    noise += `<circle cx="${(Math.random() * 118).toFixed(1)}" cy="${(Math.random() * 50).toFixed(1)}" r="1" fill="#6d8a78" opacity="0.4"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="50" viewBox="0 0 120 50" role="img" aria-label="图形验证码"><rect width="120" height="50" rx="6" fill="#f2f4ea"/>${noise}${glyphs}</svg>`;
}

function sscNewCaptcha() {
  const code = Array.from({ length: 4 }, () =>
    SSC_CAPTCHA_CHARS[Math.floor(Math.random() * SSC_CAPTCHA_CHARS.length)]).join('');
  const captchaId = sscRandomToken(8);
  sscCaptchaStore.set(captchaId, { code, expire: Date.now() + SSC_CAPTCHA_TTL });
  for (const [key, val] of sscCaptchaStore) {
    if (val.expire < Date.now()) sscCaptchaStore.delete(key);
  }
  return { captchaId, svg: sscCaptchaSvg(code), expireSeconds: SSC_CAPTCHA_TTL / 1000 };
}

function sscVerifyCaptcha(body) {
  const captchaId = String((body && body.captchaId) || '');
  const captchaCode = String((body && body.captchaCode) || '');
  const record = sscCaptchaStore.get(captchaId);
  if (!record) throw new SscApiError(400, '验证码已失效，请点击图片刷新');
  if (record.expire < Date.now()) {
    sscCaptchaStore.delete(captchaId);
    throw new SscApiError(400, '验证码已过期，请刷新');
  }
  if (captchaCode.toUpperCase() !== record.code) {
    sscCaptchaStore.delete(captchaId);
    throw new SscApiError(400, '验证码输入有误');
  }
  sscCaptchaStore.delete(captchaId);
}

module.exports = { sscNewCaptcha, sscVerifyCaptcha };

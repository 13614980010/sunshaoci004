/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：口令加盐哈希与恒定时间比较
 * 说明：scrypt(N=16384, r=8, p=1) + 每用户独立盐值；比较用 timingSafeEqual 防止时序侧信道。
 */
'use strict';

const crypto = require('node:crypto');

function sscMakeSalt() {
  return crypto.randomBytes(16).toString('hex');
}

function sscScrypt(password, salt) {
  return crypto.scryptSync(String(password), String(salt), 32).toString('hex');
}

function sscSafeEqual(hashA, hashB) {
  const a = Buffer.from(String(hashA), 'hex');
  const b = Buffer.from(String(hashB), 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function sscRandomToken(bytes = 24) {
  return crypto.randomBytes(bytes).toString('hex');
}

/* 口令强度：6-20 位，同时含字母与数字 */
function sscPasswordValid(password) {
  return /^(?=.*[A-Za-z])(?=.*\d)[\w!@#$%^&*.]{6,20}$/.test(String(password));
}

module.exports = { sscMakeSalt, sscScrypt, sscSafeEqual, sscRandomToken, sscPasswordValid };

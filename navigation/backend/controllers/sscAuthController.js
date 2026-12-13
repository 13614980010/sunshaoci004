/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：注册、登录、退出、当前用户信息
 * 说明：口令用 scrypt 加盐存储；登录成功后签发 7 天有效的随机 token。
 */
'use strict';

const sscUserModel = require('../models/sscUserModel');
const sscSessionModel = require('../models/sscSessionModel');
const sscFavoriteModel = require('../models/sscFavoriteModel');
const sscCommentModel = require('../models/sscCommentModel');
const sscPlanModel = require('../models/sscPlanModel');
const { sscRequireUser, sscTokenOf } = require('../middleware/sscAuth');
const { sscOk, SscApiError } = require('../utils/sscResponse');
const { sscVerifyCaptcha } = require('../utils/sscCaptcha');
const {
  sscMakeSalt, sscScrypt, sscSafeEqual, sscRandomToken, sscPasswordValid
} = require('../utils/sscHash');

const SSC_TOKEN_DAYS = 7;

/* 对外暴露的用户字段（不含口令与盐） */
function sscPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    phone: user.phone,
    email: user.email,
    avatarText: user.avatar_text,
    role: user.role,
    createdAt: user.created_at
  };
}

/* POST /api/user/register */
async function sscRegister(req, res) {
  const body = req.body || {};
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(username)) {
    throw new SscApiError(400, '用户名需以字母开头，3-20 位字母数字下划线');
  }
  if (!sscPasswordValid(password)) {
    throw new SscApiError(400, '密码需 6-20 位，且同时包含字母与数字');
  }
  sscVerifyCaptcha(body);
  if (await sscUserModel.findByUsername(username)) {
    throw new SscApiError(409, '该用户名已被注册');
  }
  const phone = String(body.phone || '').trim();
  if (phone && !/^1[3-9]\d{9}$/.test(phone)) throw new SscApiError(400, '手机号格式不正确');

  const salt = sscMakeSalt();
  const nickname = String(body.nickname || '').trim() || username;
  const id = await sscUserModel.create({
    username,
    passwordHash: sscScrypt(password, salt),
    salt,
    nickname,
    phone: phone || null,
    email: String(body.email || '').trim() || null,
    role: 'user'
  });
  const user = await sscUserModel.findById(id);
  sscOk(res, { user: sscPublicUser(user) }, '注册成功，请登录');
}

/* POST /api/user/login */
async function sscLogin(req, res) {
  const body = req.body || {};
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  if (!username || !password) throw new SscApiError(400, '请输入用户名与密码');
  sscVerifyCaptcha(body);

  const user = await sscUserModel.findByUsername(username);
  if (!user || !sscSafeEqual(sscScrypt(password, user.salt), user.password_hash)) {
    throw new SscApiError(401, '用户名或密码错误');
  }
  if (user.status !== 1) throw new SscApiError(403, '该账号已被停用');

  const token = sscRandomToken(24);
  const expiresAt = new Date(Date.now() + SSC_TOKEN_DAYS * 864e5);
  const pad = (n) => String(n).padStart(2, '0');
  const expiredAt = `${expiresAt.getFullYear()}-${pad(expiresAt.getMonth() + 1)}-${pad(expiresAt.getDate())} `
    + `${pad(expiresAt.getHours())}:${pad(expiresAt.getMinutes())}:${pad(expiresAt.getSeconds())}`;
  await sscSessionModel.create(token, user.id, expiredAt);
  await sscUserModel.touchLogin(user.id);
  sscOk(res, { token, expiredAt, user: sscPublicUser(user) }, '登录成功');
}

/* POST /api/user/logout */
async function sscLogout(req, res) {
  const token = sscTokenOf(req);
  if (token) await sscSessionModel.removeByToken(token);
  sscOk(res, null, '已退出登录');
}

/* GET /api/user/profile */
async function sscProfile(req, res) {
  const user = await sscRequireUser(req);
  const stat = {
    favorites: await sscFavoriteModel.countByUser(user.id),
    comments: await sscCommentModel.countByUser(user.id),
    plans: await sscPlanModel.countByUser(user.id)
  };
  sscOk(res, { user: sscPublicUser(user), stat });
}

module.exports = { sscRegister, sscLogin, sscLogout, sscProfile, sscPublicUser };

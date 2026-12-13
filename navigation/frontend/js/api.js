/**
 * 接口请求封装（统一响应格式、统一鉴权拦截、统一异常提示）
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 * 约定：后端返回 { code, msg, data }，code === 0 为成功，401 为未登录或登录失效。
 */
window.sscApi = (function sscApiFactory() {
  'use strict';

  const SSC_TOKEN_KEY = 'ssc_token';
  const SSC_USER_KEY = 'ssc_user';

  class SscApiError extends Error {
    constructor(code, message) {
      super(message);
      this.name = 'SscApiError';
      this.code = code;
    }
  }

  const sscToken = () => localStorage.getItem(SSC_TOKEN_KEY) || '';

  const sscUser = () => {
    try {
      return JSON.parse(localStorage.getItem(SSC_USER_KEY) || 'null');
    } catch (err) {
      return null;
    }
  };

  const sscSaveSession = (token, user) => {
    if (token) localStorage.setItem(SSC_TOKEN_KEY, token);
    if (user) localStorage.setItem(SSC_USER_KEY, JSON.stringify(user));
  };

  const sscClearSession = () => {
    localStorage.removeItem(SSC_TOKEN_KEY);
    localStorage.removeItem(SSC_USER_KEY);
  };

  const sscIsLogin = () => Boolean(sscToken() && sscUser());

  // 由各页面注册：登录失效时统一跳转登录页
  let sscAuthHandler = null;
  const sscOnAuthFail = (handler) => { sscAuthHandler = handler; };

  const sscQuery = (params) => {
    const usable = Object.entries(params || {}).filter(
      ([, v]) => v !== undefined && v !== null && v !== ''
    );
    return usable.length ? `?${usable.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&')}` : '';
  };

  /**
   * 真实接口不可用时，尝试用静态快照应答（data/ssc-demo.json）。
   * 返回 { data } 表示快照命中，{ error } 表示快照也给不出结果，null 表示没有快照能力。
   */
  async function sscTryDemo(path, method) {
    if (!window.sscDemo) return null;
    try {
      return { data: await window.sscDemo.resolve(path, method) };
    } catch (demoErr) {
      return { error: demoErr };
    }
  }

  async function sscRequest(path, options) {
    const opt = options || {};
    const init = { method: opt.method || 'GET', headers: {} };
    if (opt.body !== undefined) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(opt.body);
    }
    const token = sscToken();
    if (token) init.headers.Authorization = `Bearer ${token}`;

    // 课程要求：请求与响应都要能在浏览器控制台里核对
    console.log(`[API] ${init.method} ${path}`, opt.body === undefined ? '' : opt.body);

    const sscDemoReply = async (reason) => {
      const demo = await sscTryDemo(path, init.method);
      if (demo && demo.data !== undefined) {
        console.log(`[API] ${init.method} ${path} → 静态快照（${reason}）`, demo.data);
        return demo.data;
      }
      if (demo && demo.error) {
        console.error(`[API] ${init.method} ${path} 静态快照也无法应答`, demo.error.message);
        throw new SscApiError(0, demo.error.message);
      }
      return undefined;
    };

    let res;
    try {
      res = await fetch(path, init);
    } catch (err) {
      console.error(`[API] ${init.method} ${path} 网络失败`, err);
      const sscDemoData = await sscDemoReply('网络失败');
      if (sscDemoData !== undefined) return sscDemoData;
      throw new SscApiError(0, '网络连接失败，请确认已启动后端服务（npm start / node backend/app.js）');
    }

    let payload;
    try {
      payload = await res.json();
    } catch (err) {
      // 返回的不是 JSON：说明这个地址上没有后端，只有静态文件（常见于双击 html、
      // 用静态预览或在线托管打开）。先尝试静态快照，没有快照再给出可操作的原因。
      const api = path.split('?')[0];
      const here = location.origin && location.protocol.startsWith('http') ? location.origin : 'http://localhost:8806';
      console.error(`[API] ${init.method} ${path} 返回的不是 JSON（HTTP ${res.status}）`);
      const sscDemoData = await sscDemoReply(`HTTP ${res.status}`);
      if (sscDemoData !== undefined) return sscDemoData;
      throw new SscApiError(
        res.status,
        `接口 ${api} 返回 HTTP ${res.status}：这个地址没有后端服务，只有静态文件。` +
          `请在 backend 目录运行 npm start（node app.js），再访问 ${here}`
      );
    }

    // 服务器返回的数据统一打到控制台，便于对接口与排查
    console.log(`[API] ${init.method} ${path} → ${payload.code}`, payload);

    if (res.status === 401 || payload.code === 401) {
      console.error(`[API] ${init.method} ${path} 登录态失效`, payload.msg || payload.message || '');
      sscClearSession();
      if (typeof sscAuthHandler === 'function') sscAuthHandler(path);
      throw new SscApiError(401, payload.msg || payload.message || '登录状态已失效');
    }
    if (payload.code !== 0) {
      console.error(`[API] ${init.method} ${path} 业务错误`, payload.code, payload.msg || payload.message || '');
      throw new SscApiError(payload.code || res.status, payload.msg || payload.message || '请求失败');
    }
    return payload.data;
  }

  const sscGet = (path, params) => sscRequest(path + sscQuery(params));
  const sscPost = (path, body) => sscRequest(path, { method: 'POST', body: body || {} });
  const sscPut = (path, body) => sscRequest(path, { method: 'PUT', body: body || {} });
  const sscDelete = (path) => sscRequest(path, { method: 'DELETE' });

  return {
    SscApiError,
    token: sscToken,
    user: sscUser,
    isLogin: sscIsLogin,
    saveSession: sscSaveSession,
    clearSession: sscClearSession,
    onAuthFail: sscOnAuthFail,
    query: sscQuery,
    request: sscRequest,
    get: sscGet,
    post: sscPost,
    put: sscPut,
    del: sscDelete,

    /* 业务接口 */
    categories: () => sscGet('/api/category/list'),
    placeList: (params) => sscGet('/api/place/list', params),
    placeDetail: (id) => sscGet('/api/place/detail', { id }),
    placeSearch: (params) => sscGet('/api/place/search', params),
    recommend: (params) => sscGet('/api/place/recommend', params),
    captcha: () => sscGet('/api/captcha'),
    login: (data) => sscPost('/api/user/login', data),
    register: (data) => sscPost('/api/user/register', data),
    logout: () => sscPost('/api/user/logout'),
    profile: () => sscGet('/api/user/profile'),
    favorites: (params) => sscGet('/api/favorite/list', params),
    toggleFavorite: (placeId) => sscPost('/api/favorite/toggle', { placeId }),
    comments: (params) => sscGet('/api/comment/list', params),
    addComment: (data) => sscPost('/api/comment/add', data),
    planTrip: (data) => sscPost('/api/ai/plan', data),
    planList: () => sscGet('/api/plan/list')
  };
})();

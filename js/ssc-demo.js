/**
 * 静态快照兜底：后端不可用时，用 data/ssc-demo.json 还原接口响应
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-13 | 大模型：DeepSeek-V4.1-Flash
 * 说明：仅在真实接口拿不到 JSON（静态托管、或后端未启动）时启用，数据只读。
 *      登录、收藏、评论、AI 行程等写操作必须有后端，这里统一抛出可读提示。
 *      快照由 tools/nav-tools/gen-demo-data.js 从真实 MySQL 接口导出，字段与后端一致。
 */
window.sscDemo = (function sscDemoFactory() {
  'use strict';

  const SSC_DEMO_SRC = 'data/ssc-demo.json';
  const SSC_PAGE_SIZE = 6;
  const SSC_MAX_SIZE = 50;

  // 排序规则对齐 backend/models/sscPlaceModel.js 的 SSC_SORT_MAP
  const sscSorters = {
    recommend: (a, b) => (b.featured - a.featured) || (b.rating - a.rating) || (b.views - a.views),
    rating: (a, b) => (b.rating - a.rating) || (b.views - a.views),
    distance: (a, b) => (a.distance_km - b.distance_km) || (b.rating - a.rating),
    newest: (a, b) => String(b.created_at || '').localeCompare(String(a.created_at || ''))
  };

  let sscSnap = null;
  let sscTask = null;
  let sscActive = false;

  function sscPick(place, keys) {
    const out = {};
    keys.forEach((k) => { out[k] = place[k]; });
    return out;
  }

  const SSC_LIST_KEYS = ['id', 'title', 'subtitle', 'category_id', 'cover', 'district', 'address',
    'distance_km', 'duration_min', 'rating', 'price_level', 'tags', 'summary', 'views', 'featured',
    'category_name', 'category_slug', 'comment_count'];
  const SSC_SEARCH_KEYS = ['id', 'title', 'subtitle', 'cover', 'district', 'rating', 'distance_km',
    'duration_min', 'tags', 'summary', 'category_name'];
  const SSC_RECOMMEND_KEYS = ['id', 'title', 'subtitle', 'cover', 'rating', 'distance_km', 'tags',
    'summary', 'category_name'];
  const SSC_RELATED_KEYS = ['id', 'title', 'cover', 'district', 'rating', 'distance_km', 'category_name'];

  /* 懒加载快照，失败只报一次 */
  async function sscLoad() {
    if (sscSnap) return sscSnap;
    if (!sscTask) {
      sscTask = fetch(SSC_DEMO_SRC, { cache: 'no-cache' })
        .then((res) => {
          if (!res.ok) throw new Error(`静态数据 HTTP ${res.status}`);
          return res.json();
        })
        .then((json) => {
          sscSnap = json;
          console.log('[DEMO] 静态快照已载入', json.meta);
          return json;
        });
    }
    return sscTask;
  }

  function sscPaging(q) {
    const page = Math.max(1, parseInt(q.get('page') || '1', 10) || 1);
    const size = Math.min(SSC_MAX_SIZE, Math.max(1, parseInt(q.get('size') || String(SSC_PAGE_SIZE), 10) || SSC_PAGE_SIZE));
    return { page, size, offset: (page - 1) * size };
  }

  function sscKeyword(text, kw) {
    const k = String(kw || '').trim().toLowerCase();
    if (!k) return false;
    return ['title', 'subtitle', 'summary', 'tags', 'district']
      .some((f) => String(text[f] || '').toLowerCase().includes(k));
  }

  function sscPageEnvelope(total, page, size, list) {
    return { total, page, size, hasMore: page * size < total, list };
  }

  /* 各接口的本地实现，尽量与后端 SELECT / ORDER BY 保持一致 */
  const sscRoutes = {
    '/api/category/list': (q, snap) => ({ list: snap.categories }),

    '/api/place/list': (q, snap) => {
      const { page, size, offset } = sscPaging(q);
      const categoryId = parseInt(q.get('categoryId') || '0', 10) || 0;
      const kw = q.get('kw');
      const sort = q.get('sort') || 'recommend';
      const rows = snap.places
        .filter((p) => p.status === 1)
        .filter((p) => (categoryId ? p.category_id === categoryId : true))
        .filter((p) => (kw ? sscKeyword(p, kw) : true))
        .sort(sscSorters[sort] || sscSorters.recommend);
      return sscPageEnvelope(rows.length, page, size, rows.slice(offset, offset + size).map((p) => sscPick(p, SSC_LIST_KEYS)));
    },

    '/api/place/detail': (q, snap) => {
      const id = parseInt(q.get('id') || '0', 10) || 0;
      const place = snap.places.find((p) => p.id === id);
      if (!place) throw new Error('地点不存在或已下架');
      const related = snap.places
        .filter((p) => p.status === 1 && p.id !== id)
        .filter((p) => p.category_id === place.category_id || p.featured === 1)
        .sort((a, b) => (b.category_id === place.category_id) - (a.category_id === place.category_id) || b.rating - a.rating)
        .slice(0, 3)
        .map((p) => sscPick(p, SSC_RELATED_KEYS));
      return { place: Object.assign({}, place, { isFavorite: false }), related };
    },

    '/api/place/search': (q, snap) => {
      const kw = String(q.get('kw') || '').trim();
      if (!kw) throw new Error('请输入搜索关键词');
      const { page, size, offset } = sscPaging(q);
      const lower = kw.toLowerCase();
      const rows = snap.places
        .filter((p) => p.status === 1 && sscKeyword(p, kw))
        .sort((a, b) => {
          const ap = String(a.title || '').toLowerCase().startsWith(lower) ? 1 : 0;
          const bp = String(b.title || '').toLowerCase().startsWith(lower) ? 1 : 0;
          return bp - ap || b.rating - a.rating;
        });
      return sscPageEnvelope(rows.length, page, size, rows.slice(offset, offset + size).map((p) => sscPick(p, SSC_SEARCH_KEYS)));
    },

    '/api/place/recommend': (q, snap) => {
      const limit = Math.min(20, Math.max(1, parseInt(q.get('limit') || '6', 10) || 6));
      const excludeId = parseInt(q.get('excludeId') || '0', 10) || 0;
      const list = snap.places
        .filter((p) => p.status === 1 && p.featured === 1 && p.id !== excludeId)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, limit)
        .map((p) => sscPick(p, SSC_RECOMMEND_KEYS));
      return { list };
    },

    '/api/comment/list': (q, snap) => {
      const placeId = parseInt(q.get('placeId') || '0', 10) || 0;
      if (!placeId) throw new Error('缺少地点 id');
      const { page, size, offset } = sscPaging(q);
      const all = snap.comments[placeId] || [];
      return sscPageEnvelope(all.length, page, size, all.slice(offset, offset + size));
    }
  };

  /* 写操作的统一拦截：静态版没有数据库，只能看不能改 */
  function sscWriteBlocked(path) {
    const name = {
      '/api/user/login': '登录',
      '/api/user/register': '注册',
      '/api/user/logout': '退出登录',
      '/api/favorite/toggle': '收藏',
      '/api/comment/add': '发表评论',
      '/api/ai/plan': 'AI 生成行程'
    }[path.split('?')[0]];
    return new Error(`${name || '该操作'}需要真实数据库：当前打开的是静态演示版，请启动后端后访问 localhost:8806`);
  }

  /**
   * 解析一次请求：成功返回 data（与后端 sscOk 的 data 同构），失败抛出可读 Error
   * @param {string} path 形如 /api/place/list?page=1
   * @param {string} method HTTP 方法
   */
  async function sscResolve(path, method) {
    if (String(method || 'GET').toUpperCase() !== 'GET') throw sscWriteBlocked(path);
    const snap = await sscLoad();
    const [api, qs] = String(path).split('?');
    const route = sscRoutes[api];
    if (!route) throw new Error(`静态演示版没有 ${api} 的数据`);
    const data = route(new URLSearchParams(qs || ''), snap);
    sscActive = true;
    return data;
  }

  return {
    resolve: sscResolve,
    load: sscLoad,
    isActive: () => sscActive
  };
})();

/**
 * 全站公共脚本：页头滚动监听、底部导航高亮、提示条、返回顶部、图片懒加载、格式化工具
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
window.sscCommon = (function sscCommonFactory() {
  'use strict';

  /* ---------------- 基础工具 ---------------- */
  const sscEsc = (text) => String(text == null ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const sscNumber = (n) => {
    const num = Number(n) || 0;
    return num >= 10000 ? `${(num / 10000).toFixed(1)}w` : String(num);
  };

  const sscDate = (value) => {
    if (!value) return '';
    const text = String(value).replace(' ', 'T');
    const date = new Date(text);
    if (Number.isNaN(date.getTime())) return String(value).slice(0, 16);
    const now = new Date();
    const diff = (now - date) / 86400000;
    if (diff < 1 && now.getDate() === date.getDate()) {
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
    if (diff < 7) return `${Math.max(1, Math.round(diff))} 天前`;
    return `${date.getMonth() + 1} 月 ${date.getDate()} 日`;
  };

  const sscStars = (rating, cls) => {
    const full = Math.round(Number(rating) || 0);
    let html = `<span class="${cls || 'ssc-comment__stars'}" aria-label="评分 ${rating}">`;
    for (let i = 1; i <= 5; i += 1) {
      html += `<svg class="ssc-icon" style="opacity:${i <= full ? 1 : 0.28}"><use href="images/icons.svg#icon-star"></use></svg>`;
    }
    return `${html}</span>`;
  };

  const sscQueryValue = (key) => new URLSearchParams(location.search).get(key) || '';

  const sscHighlight = (text, kw) => {
    const safe = sscEsc(text);
    if (!kw) return safe;
    const pattern = sscEsc(kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(pattern, 'gi'), (m) => `<mark>${m}</mark>`);
  };

  /* ---------------- 提示条 ---------------- */
  let sscToastTimer = null;
  function sscToast(message, duration) {
    let el = document.getElementById('sscToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sscToast';
      el.className = 'ssc-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(sscToastTimer);
    sscToastTimer = setTimeout(() => el.classList.remove('is-visible'), duration || 2200);
  }

  /* ---------------- 页头滚动监听 + 返回顶部 ---------------- */
  function sscInitScroll() {
    const header = document.getElementById('sscHeader');
    const backtop = document.getElementById('sscBackTop');
    let ticking = false;

    const update = () => {
      const top = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle('is-scrolled', top > 12);
      if (backtop) backtop.classList.toggle('is-visible', top > 420);
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });

    if (backtop) {
      backtop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
    update();
  }

  /* ---------------- 底部导航高亮 ---------------- */
  function sscInitTabbar() {
    const page = document.body.dataset.page || '';
    const map = {
      home: 'index.html', list: 'list.html', detail: 'list.html', search: 'list.html',
      plan: 'plan.html', favorites: 'favorites.html', profile: 'profile.html'
    };
    const current = map[page];
    document.querySelectorAll('.ssc-tab').forEach((tab) => {
      if (current && tab.getAttribute('href') === current) tab.classList.add('is-active');
    });
  }

  /* ---------------- 返回按钮 ---------------- */
  function sscInitBack() {
    document.querySelectorAll('[data-back]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fallback = btn.dataset.back || 'index.html';
        if (history.length > 1 && document.referrer) history.back();
        else location.href = fallback;
      });
    });
  }

  /* ---------------- 图片懒加载（IntersectionObserver） ---------------- */
  let sscLazyObserver = null;
  function sscLazy(root) {
    const scope = root || document;
    const imgs = scope.querySelectorAll('img[data-src]');
    if (!('IntersectionObserver' in window)) {
      imgs.forEach((img) => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
      return;
    }
    if (!sscLazyObserver) {
      sscLazyObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
          sscLazyObserver.unobserve(img);
        });
      }, { rootMargin: '120px 0px' });
    }
    imgs.forEach((img) => sscLazyObserver.observe(img));
  }

  /* ---------------- 登录态展示 ---------------- */
  function sscInitUserEntry() {
    const user = window.sscApi.user();
    document.querySelectorAll('[data-user-entry]').forEach((el) => {
      if (user) {
        el.setAttribute('aria-label', `${user.nickname}的个人中心`);
        el.classList.add('is-logged');
      }
    });
  }

  /* ---------------- 后端连通性自检 ---------------- */
  // 页面能打开但接口全挂，几乎都是「静态文件拿到了、后端没起」这一种情况。
  // 在顶部给一条中文说明，比让用户对着一句 HTTP 403 猜要有效。
  function sscOfflineBanner(reason) {
    if (document.getElementById('sscOfflineBar')) return;
    const bar = document.createElement('div');
    bar.id = 'sscOfflineBar';
    bar.className = 'ssc-offline';
    bar.setAttribute('role', 'alert');
    bar.innerHTML =
      '<strong>页面打开了，但没有连上后端服务</strong>' +
      `<span class="ssc-offline__why">${sscEsc(reason)}</span>` +
      '<span class="ssc-offline__how">处理方法：在 backend 目录执行 <code>npm start</code>（或 <code>node backend/app.js</code>），' +
      '然后在浏览器地址栏访问 <code>' + sscEsc(location.origin || 'http://localhost:8806') + '</code>。' +
      '不要直接双击 .html 文件，也不要用编辑器预览 / 在线托管打开——那些方式只提供静态文件，没有接口。</span>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  async function sscCheckBackend() {
    if (location.protocol === 'file:') {
      sscOfflineBanner('当前页面以 file:// 方式打开，浏览器会拦截全部接口请求。');
      return;
    }
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (!res.ok) {
        sscOfflineBanner(`访问 /api/health 返回 HTTP ${res.status}，这个地址上没有后端。`);
        return;
      }
      const data = await res.json();
      if (data.code !== 0) sscOfflineBanner('后端健康检查返回了异常状态。');
    } catch (err) {
      sscOfflineBanner('访问 /api/health 失败，后端服务没有运行。');
    }
  }

  /* ---------------- 页面初始化 ---------------- */
  function sscInitLayout() {
    sscInitScroll();
    sscInitTabbar();
    sscInitBack();
    sscInitUserEntry();
    sscLazy();
    sscCheckBackend();
    window.sscApi.onAuthFail((path) => {
      if (/^\/api\/admin/.test(path)) {
        location.replace(`login.html?redirect=${encodeURIComponent('admin/index.html')}`);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', sscInitLayout);

  return { esc: sscEsc, number: sscNumber, date: sscDate, stars: sscStars, highlight: sscHighlight, query: sscQueryValue, toast: sscToast, lazy: sscLazy };
})();

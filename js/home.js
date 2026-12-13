/**
 * 首页脚本：轮播图（自动播放 + 手势滑动）、分类入口渲染、精选推荐、Canvas 光斑动效
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscHomePage() {
  'use strict';

  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const SSC_CAT_ICON = {
    'lake-hill': 'icon-leaf',
    coffee: 'icon-cup',
    art: 'icon-frame',
    market: 'icon-shop',
    night: 'icon-moon'
  };

  /* ---------------- 分类入口 ---------------- */
  async function sscRenderCategories() {
    const strip = document.getElementById('sscCatStrip');
    try {
      const data = await sscApi.categories();
      strip.innerHTML = data.list.map((cat) => `
        <a class="ssc-cat" href="list.html?categoryId=${cat.id}">
          <span class="ssc-cat__icon">
            <svg class="ssc-icon"><use href="images/icons.svg#${SSC_CAT_ICON[cat.slug] || 'icon-leaf'}"></use></svg>
          </span>
          <span>${ssc.esc(cat.name)}</span>
          <small>${cat.place_count} 个去处</small>
        </a>`).join('');
    } catch (err) {
      strip.innerHTML = `<p class="ssc-empty"><p>分类加载失败：${ssc.esc(err.message)}</p></p>`;
    }
  }

  /* ---------------- 精选推荐 ---------------- */
  async function sscRenderPicks() {
    const feature = document.getElementById('sscFeature');
    const grid = document.getElementById('sscPickGrid');
    try {
      const top = await sscApi.placeList({ page: 1, size: 5, sort: 'rating' });
      const [first, ...rest] = top.list;
      if (!first) {
        feature.innerHTML = '<p class="ssc-empty">暂无推荐</p>';
        return;
      }
      feature.innerHTML = `
        <a class="ssc-feature-card" href="detail.html?id=${first.id}">
          <span class="ssc-feature-card__badge">本周首选 · ${ssc.esc(first.category_name)}</span>
          <img src="${ssc.esc(first.cover)}" alt="${ssc.esc(first.title)}" loading="lazy">
          <div class="ssc-feature-card__body">
            <span class="ssc-eyebrow"><i></i>${ssc.esc(first.district || '杭州')} · ${first.distance_km} KM</span>
            <h3>${ssc.esc(first.title)}</h3>
            <p>${ssc.esc(first.summary)}</p>
          </div>
        </a>`;

      grid.innerHTML = rest.slice(0, 4).map((p) => `
        <a class="ssc-tile" href="detail.html?id=${p.id}">
          <div class="ssc-tile__media"><img src="${ssc.esc(p.cover)}" alt="${ssc.esc(p.title)}" loading="lazy"></div>
          <div class="ssc-tile__body">
            <h3>${ssc.esc(p.title)}</h3>
            <p>${ssc.esc(p.subtitle || p.summary)}</p>
            <div class="ssc-tile__row"><b>${p.rating}</b> · ${p.distance_km} km · ${ssc.esc(p.category_name)}</div>
          </div>
        </a>`).join('');
    } catch (err) {
      feature.innerHTML = `<p class="ssc-empty">推荐加载失败：${ssc.esc(err.message)}</p>`;
    }
  }

  /* ---------------- 轮播图 ---------------- */
  const sscCarousel = {
    index: 0,
    total: 0,
    timer: null,
    startX: 0,
    deltaX: 0,
    track: null,
    dots: null,
    count: null,

    render(list) {
      this.track = document.getElementById('sscHeroTrack');
      this.dots = document.getElementById('sscHeroDots');
      this.count = document.getElementById('sscHeroCount');
      this.total = list.length;
      this.track.style.transition = 'none';

      this.track.innerHTML = list.map((p) => `
        <article class="ssc-hero__slide">
          <img src="${ssc.esc(p.cover)}" alt="${ssc.esc(p.title)}">
          <div class="ssc-hero__copy">
            <span class="ssc-eyebrow"><i></i>${ssc.esc(p.category_name)} · ${ssc.esc(p.district || '杭州')}</span>
            <h1>${ssc.esc(p.title)}</h1>
            <p>${ssc.esc(p.summary)}</p>
            <div class="ssc-hero__actions">
              <a class="ssc-btn ssc-btn--light" href="detail.html?id=${p.id}">去看看</a>
              <span class="ssc-pill" style="background:rgba(255,255,255,.18);color:#fff">
                ${p.rating} 分 · 步行 ${p.distance_km} km
              </span>
            </div>
          </div>
        </article>`).join('');

      this.dots.innerHTML = list.map((_, i) =>
        `<button class="ssc-hero__dot${i === 0 ? ' is-active' : ''}" data-index="${i}" aria-label="第 ${i + 1} 张"></button>`
      ).join('');

      this.dots.querySelectorAll('button').forEach((dot) => {
        dot.addEventListener('click', () => {
          this.go(Number(dot.dataset.index));
          this.restart();
        });
      });

      this.bindSwipe();
      this.update();
      this.autoPlay();
    },

    update() {
      this.track.style.transform = `translate3d(-${this.index * 100}%, 0, 0)`;
      this.track.style.transition = 'transform .66s cubic-bezier(.22,.8,.28,1)';
      this.dots.querySelectorAll('button').forEach((dot, i) => {
        dot.classList.toggle('is-active', i === this.index);
      });
      if (this.count) {
        this.count.textContent = `${String(this.index + 1).padStart(2, '0')} / ${String(this.total).padStart(2, '0')}`;
      }
    },

    go(next) {
      if (!this.total) return;
      this.index = (next + this.total) % this.total;
      this.update();
    },

    autoPlay() {
      this.stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      this.timer = setInterval(() => this.go(this.index + 1), 5200);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.stop();
        else this.restart();
      });
    },

    restart() {
      if (this.timer) this.autoPlay();
    },

    stop() {
      clearInterval(this.timer);
      this.timer = null;
    },

    bindSwipe() {
      const hero = document.getElementById('sscHero');
      hero.addEventListener('touchstart', (e) => {
        this.startX = e.touches[0].clientX;
        this.deltaX = 0;
        this.stop();
      }, { passive: true });

      hero.addEventListener('touchmove', (e) => {
        this.deltaX = e.touches[0].clientX - this.startX;
      }, { passive: true });

      hero.addEventListener('touchend', () => {
        if (Math.abs(this.deltaX) > 42) {
          this.go(this.index + (this.deltaX < 0 ? 1 : -1));
        }
        this.restart();
      });
    }
  };

  /* ---------------- Canvas：光斑漂浮动效 ---------------- */
  function sscInitCanvas() {
    const canvas = document.getElementById('sscHeroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dots = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!dots.length) {
        for (let i = 0; i < 26; i += 1) {
          dots.push({
            x: Math.random() * rect.width,
            y: Math.random() * rect.height,
            r: 1 + Math.random() * 2.6,
            vy: 0.16 + Math.random() * 0.4,
            vx: (Math.random() - 0.5) * 0.12,
            alpha: 0.12 + Math.random() * 0.3
          });
        }
      }
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      dots.forEach((d) => {
        const gradient = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 4.4);
        gradient.addColorStop(0, `rgba(219, 239, 144, ${d.alpha})`);
        gradient.addColorStop(1, 'rgba(219, 239, 144, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 4.4, 0, Math.PI * 2);
        ctx.fill();
        if (!reduce) {
          d.y -= d.vy;
          d.x += d.vx;
          if (d.y < -12) { d.y = rect.height + 12; d.x = Math.random() * rect.width; }
          if (d.x < -12) d.x = rect.width + 12;
          if (d.x > rect.width + 12) d.x = -12;
        }
      });
      if (!reduce) window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', () => { dots.length = 0; resize(); if (reduce) draw(); });
  }

  /* ---------------- 启动 ---------------- */
  async function sscInitHero() {
    try {
      const data = await sscApi.recommend({ limit: 3 });
      if (data.list && data.list.length) sscCarousel.render(data.list);
    } catch (err) {
      ssc.toast(`轮播加载失败：${err.message}`);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    sscRenderCategories();
    sscRenderPicks();
    sscInitHero();
    sscInitCanvas();
  });
})();

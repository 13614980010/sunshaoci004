/**
 * 列表页脚本：分类筛选（tab 选项卡）、排序切换、分页加载、骨架屏、URL 参数同步
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscListPage() {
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

  const sscState = {
    categories: [],
    categoryId: Number(ssc.query('categoryId')) || 0,
    sort: ssc.query('sort') || 'recommend',
    page: 1,
    size: 6,
    total: 0,
    loading: false
  };

  const sscEl = {
    chips: document.getElementById('sscCatChips'),
    sort: document.getElementById('sscSort'),
    list: document.getElementById('sscList'),
    count: document.getElementById('sscListCount'),
    more: document.getElementById('sscLoadMore'),
    title: document.getElementById('sscListTitle'),
    desc: document.getElementById('sscListDesc')
  };

  /* ---------------- 卡片模板 ---------------- */
  function sscCardHtml(p) {
    const tags = String(p.tags || '').split('|').filter(Boolean).slice(0, 2)
      .map((t) => `<span>${ssc.esc(t)}</span>`).join('');
    return `
      <a class="ssc-card" href="detail.html?id=${p.id}">
        <div class="ssc-card__media">
          <img src="${ssc.esc(p.cover)}" alt="${ssc.esc(p.title)}" loading="lazy">
        </div>
        <div class="ssc-card__body">
          <div class="ssc-card__meta">
            <span>${ssc.esc(p.category_name)}</span><span>·</span><span>${ssc.esc(p.district || '杭州')}</span>
          </div>
          <h3 class="ssc-card__title">${ssc.esc(p.title)}</h3>
          <p class="ssc-card__desc">${ssc.esc(p.summary || p.subtitle || '')}</p>
          <div class="ssc-card__foot">
            <b style="color:var(--ssc-gold)">${p.rating}</b>
            <span>· 步行 ${p.distance_km} km</span>
            <span>· 停留约 ${p.duration_min} 分钟</span>
          </div>
          ${tags ? `<div class="ssc-card__tags">${tags}</div>` : ''}
        </div>
      </a>`;
  }

  function sscSkeletonHtml(n) {
    return Array.from({ length: n }).map(() => `
      <div class="ssc-skeleton" style="padding:10px;display:grid;grid-template-columns:104px 1fr;gap:13px">
        <div class="ssc-skeleton__block" style="height:96px"></div>
        <div style="display:grid;gap:8px;align-content:center">
          <div class="ssc-skeleton__block" style="height:12px;width:40%"></div>
          <div class="ssc-skeleton__block" style="height:16px;width:78%"></div>
          <div class="ssc-skeleton__block" style="height:12px;width:92%"></div>
        </div>
      </div>`).join('');
  }

  function sscEmptyHtml() {
    return `
      <div class="ssc-empty">
        <svg class="ssc-icon"><use href="images/icons.svg#icon-leaf"></use></svg>
        <p>这个分类下还没有去处</p>
        <small>换一个分类，或者去 <a href="plan.html" style="color:var(--ssc-forest-soft)">AI 行程</a> 让它帮你找找</small>
      </div>`;
  }

  /* ---------------- 分类 chips ---------------- */
  function sscRenderChips() {
    const all = `<button class="ssc-chip${sscState.categoryId ? '' : ' is-active'}" data-id="0">
        <svg class="ssc-icon"><use href="images/icons.svg#icon-grid"></use></svg>全部
      </button>`;
    sscEl.chips.innerHTML = all + sscState.categories.map((c) => `
      <button class="ssc-chip${Number(c.id) === sscState.categoryId ? ' is-active' : ''}" data-id="${c.id}">
        <svg class="ssc-icon"><use href="images/icons.svg#${SSC_CAT_ICON[c.slug] || 'icon-leaf'}"></use></svg>
        ${ssc.esc(c.name)}<span style="opacity:.65">${c.place_count}</span>
      </button>`).join('');

    sscEl.chips.querySelectorAll('.ssc-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        if (id === sscState.categoryId) return;
        sscState.categoryId = id;
        sscState.page = 1;
        sscRenderChips();
        sscSyncUrl();
        sscSyncHead();
        sscLoad(true);
      });
    });
  }

  function sscSyncHead() {
    const cat = sscState.categories.find((c) => Number(c.id) === sscState.categoryId);
    sscEl.title.textContent = cat ? cat.name : '全部去处';
    sscEl.desc.textContent = cat
      ? cat.summary || `共 ${cat.place_count} 个${cat.name}去处`
      : '湖山、咖啡、艺文、老街与夜色，五种心情一起逛。';
  }

  function sscSyncUrl() {
    const params = new URLSearchParams();
    if (sscState.categoryId) params.set('categoryId', sscState.categoryId);
    if (sscState.sort !== 'recommend') params.set('sort', sscState.sort);
    const qs = params.toString();
    history.replaceState(null, '', qs ? `list.html?${qs}` : 'list.html');
  }

  /* ---------------- 排序 tab ---------------- */
  function sscInitSort() {
    sscEl.sort.querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.sort === sscState.sort);
      btn.setAttribute('aria-selected', String(btn.dataset.sort === sscState.sort));
      btn.addEventListener('click', () => {
        if (btn.dataset.sort === sscState.sort) return;
        sscState.sort = btn.dataset.sort;
        sscState.page = 1;
        sscEl.sort.querySelectorAll('button').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-selected', String(b === btn));
        });
        sscSyncUrl();
        sscLoad(true);
      });
    });
  }

  /* ---------------- 加载列表 ---------------- */
  async function sscLoad(reset) {
    if (sscState.loading) return;
    sscState.loading = true;
    if (reset) {
      sscState.page = 1;
      sscEl.list.innerHTML = sscSkeletonHtml(3);
      sscEl.more.hidden = true;
    } else {
      sscEl.more.classList.add('is-loading');
      sscEl.more.disabled = true;
    }

    const moreText = document.getElementById('sscMoreText');

    try {
      const data = await sscApi.placeList({
        page: sscState.page,
        size: sscState.size,
        categoryId: sscState.categoryId || undefined,
        sort: sscState.sort
      });
      sscState.total = data.total;
      const html = data.list.map(sscCardHtml).join('');
      if (reset) sscEl.list.innerHTML = html || sscEmptyHtml();
      else sscEl.list.insertAdjacentHTML('beforeend', html);

      sscEl.count.textContent = `共 ${data.total} 个去处`;
      sscEl.more.hidden = !data.hasMore;
      sscEl.more.classList.remove('is-loading');
      sscEl.more.disabled = false;
      moreText.textContent = `加载更多（已显示 ${sscEl.list.querySelectorAll('.ssc-card').length} / ${data.total}）`;
    } catch (err) {
      sscEl.list.innerHTML = `
        <div class="ssc-empty">
          <svg class="ssc-icon"><use href="images/icons.svg#icon-info"></use></svg>
          <p>列表加载失败</p>
          <small>${ssc.esc(err.message)}</small>
        </div>`;
      ssc.toast(err.message);
    } finally {
      sscState.loading = false;
    }
  }

  function sscBindMore() {
    sscEl.more.addEventListener('click', () => {
      if (!sscState.loading) {
        sscState.page += 1;
        sscLoad(false);
      }
    });
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener('DOMContentLoaded', async () => {
    sscInitSort();
    sscBindMore();
    try {
      const data = await sscApi.categories();
      sscState.categories = data.list || [];
    } catch (err) {
      ssc.toast(`分类加载失败：${err.message}`);
    }
    sscRenderChips();
    sscSyncHead();
    sscLoad(true);
  });
})();

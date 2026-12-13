/**
 * 搜索页脚本：关键词搜索、input 防抖联想、搜索历史 localStorage、关键词高亮、分页
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscSearchPage() {
  'use strict';

  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const SSC_HISTORY_KEY = 'ssc_search_history';
  const SSC_HOT_WORDS = ['断桥晨雾', '咖啡', '老街', '夜市', '看展', '西湖', '书店'];

  const sscEl = {
    form: document.getElementById('sscSearchForm'),
    input: document.getElementById('sscSearchInput'),
    clear: document.getElementById('sscClear'),
    suggest: document.getElementById('sscSuggest'),
    historyBox: document.getElementById('sscHistoryBox'),
    history: document.getElementById('sscHistory'),
    historyClear: document.getElementById('sscHistoryClear'),
    hot: document.getElementById('sscHot'),
    resultBox: document.getElementById('sscResultBox'),
    result: document.getElementById('sscResult'),
    resultTitle: document.getElementById('sscResultTitle'),
    resultCount: document.getElementById('sscResultCount'),
    resultMore: document.getElementById('sscResultMore')
  };

  let sscKw = '';
  let sscPage = 1;
  let sscHasMore = false;
  let sscSearching = false;
  let sscSuggestTimer = null;

  /* ---------------- 搜索历史（localStorage） ---------------- */
  function sscReadHistory() {
    try {
      const list = JSON.parse(localStorage.getItem(SSC_HISTORY_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  }

  function sscWriteHistory(kw) {
    const list = sscReadHistory().filter((item) => item !== kw);
    list.unshift(kw);
    localStorage.setItem(SSC_HISTORY_KEY, JSON.stringify(list.slice(0, 8)));
    sscRenderHistory();
  }

  function sscRenderHistory() {
    const list = sscReadHistory();
    sscEl.historyBox.hidden = !list.length;
    sscEl.history.innerHTML = list.map((kw) => `
      <button class="ssc-history__tag" data-kw="${ssc.esc(kw)}">
        ${ssc.esc(kw)}
        <span class="ssc-history__del" data-del="${ssc.esc(kw)}" role="button" aria-label="删除 ${ssc.esc(kw)}">
          <svg class="ssc-icon" style="width:12px;height:12px"><use href="images/icons.svg#icon-close"></use></svg>
        </span>
      </button>`).join('');

    sscEl.history.querySelectorAll('.ssc-history__tag').forEach((tag) => {
      tag.addEventListener('click', (e) => {
        if (e.target.closest('[data-del]')) return;
        sscRunSearch(tag.dataset.kw);
      });
    });
    sscEl.history.querySelectorAll('[data-del]').forEach((del) => {
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        const kw = del.dataset.del;
        localStorage.setItem(SSC_HISTORY_KEY,
          JSON.stringify(sscReadHistory().filter((item) => item !== kw)));
        sscRenderHistory();
      });
    });
  }

  /* ---------------- 热门词 ---------------- */
  function sscRenderHot() {
    sscEl.hot.innerHTML = SSC_HOT_WORDS.map((kw) =>
      `<button class="ssc-chip" data-kw="${ssc.esc(kw)}">${ssc.esc(kw)}</button>`).join('');
    sscEl.hot.querySelectorAll('.ssc-chip').forEach((chip) => {
      chip.addEventListener('click', () => sscRunSearch(chip.dataset.kw));
    });
  }

  /* ---------------- 结果渲染 ---------------- */
  function sscResultHtml(p, kw) {
    return `
      <a class="ssc-card" href="detail.html?id=${p.id}">
        <div class="ssc-card__media"><img src="${ssc.esc(p.cover)}" alt="${ssc.esc(p.title)}" loading="lazy"></div>
        <div class="ssc-card__body">
          <div class="ssc-card__meta">
            <span>${ssc.esc(p.category_name)}</span><span>·</span><span>${ssc.esc(p.district || '杭州')}</span>
          </div>
          <h3 class="ssc-card__title">${ssc.highlight(p.title, kw)}</h3>
          <p class="ssc-card__desc">${ssc.highlight(p.summary || p.subtitle || '', kw)}</p>
          <div class="ssc-card__foot">
            <b style="color:var(--ssc-gold)">${p.rating}</b><span>· ${p.distance_km} km</span>
          </div>
        </div>
      </a>`;
  }

  async function sscSearch(reset) {
    if (sscSearching) return;
    sscSearching = true;
    if (reset) {
      sscPage = 1;
      sscEl.result.innerHTML = '<p class="ssc-empty" style="padding:24px 0"><small>正在搜索…</small></p>';
    } else {
      sscEl.resultMore.classList.add('is-loading');
    }
    try {
      const data = await sscApi.placeSearch({ kw: sscKw, page: sscPage, size: 6 });
      const html = data.list.map((p) => sscResultHtml(p, sscKw)).join('');
      if (reset) {
        sscEl.result.innerHTML = html || `
          <div class="ssc-empty">
            <svg class="ssc-icon"><use href="images/icons.svg#icon-search"></use></svg>
            <p>没有找到「${ssc.esc(sscKw)}」</p>
            <small>试试更短的关键词，比如只搜“咖啡”或“湖”</small>
          </div>`;
      } else {
        sscEl.result.insertAdjacentHTML('beforeend', html);
      }
      sscHasMore = Boolean(data.hasMore);
      sscEl.resultBox.hidden = false;
      sscEl.resultTitle.innerHTML = `「<span style="color:var(--ssc-forest)">${ssc.esc(sscKw)}</span>」的结果`;
      sscEl.resultCount.textContent = `共 ${data.total} 条`;
      sscEl.resultMore.hidden = !sscHasMore;
      sscEl.resultMore.classList.remove('is-loading');
    } catch (err) {
      sscEl.resultBox.hidden = false;
      sscEl.result.innerHTML = `
        <div class="ssc-empty">
          <svg class="ssc-icon"><use href="images/icons.svg#icon-info"></use></svg>
          <p>${ssc.esc(err.message)}</p>
        </div>`;
    } finally {
      sscSearching = false;
    }
  }

  /* ---------------- 输入联想（防抖 + fetch） ---------------- */
  function sscShowSuggest(kw) {
    if (!kw) {
      sscEl.suggest.innerHTML = '';
      return;
    }
    clearTimeout(sscSuggestTimer);
    sscSuggestTimer = setTimeout(async () => {
      try {
        const data = await sscApi.placeSearch({ kw, page: 1, size: 5 });
        if (!data.list.length) {
          sscEl.suggest.innerHTML = '';
          return;
        }
        sscEl.suggest.innerHTML = `
          <div class="ssc-suggest">
            ${data.list.map((p) => `
              <a class="ssc-suggest__item" href="detail.html?id=${p.id}">
                <svg class="ssc-icon"><use href="images/icons.svg#icon-location"></use></svg>
                <span>${ssc.highlight(p.title, kw)}</span>
                <small style="margin-left:auto;color:var(--ssc-muted)">${ssc.esc(p.category_name)}</small>
              </a>`).join('')}
            <button class="ssc-suggest__item" data-search="${ssc.esc(kw)}" type="button" style="color:var(--ssc-forest)">
              <svg class="ssc-icon"><use href="images/icons.svg#icon-search"></use></svg>
              搜索「<b>${ssc.esc(kw)}</b>」的全部 ${data.total} 条结果
            </button>
          </div>`;
        sscEl.suggest.querySelector('[data-search]').addEventListener('click', () => sscRunSearch(kw));
      } catch (err) {
        sscEl.suggest.innerHTML = '';
      }
    }, 260);
  }

  /* ---------------- 执行搜索 ---------------- */
  function sscRunSearch(kw) {
    const word = String(kw || '').trim();
    if (!word) {
      ssc.toast('请输入要搜索的关键词');
      return;
    }
    sscKw = word;
    sscEl.input.value = word;
    sscEl.clear.hidden = false;
    sscEl.suggest.innerHTML = '';
    sscWriteHistory(word);
    history.replaceState(null, '', `search.html?kw=${encodeURIComponent(word)}`);
    sscSearch(true);
    sscEl.resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------------- 事件绑定 ---------------- */
  function sscBindEvents() {
    sscEl.form.addEventListener('submit', (e) => {
      e.preventDefault();
      sscRunSearch(sscEl.input.value);
    });

    sscEl.input.addEventListener('input', () => {
      sscEl.clear.hidden = !sscEl.input.value;
      sscShowSuggest(sscEl.input.value.trim());
    });

    sscEl.input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        sscEl.suggest.innerHTML = '';
        sscEl.input.blur();
      }
    });

    sscEl.clear.addEventListener('click', () => {
      sscEl.input.value = '';
      sscEl.clear.hidden = true;
      sscEl.suggest.innerHTML = '';
      sscEl.input.focus();
    });

    sscEl.historyClear.addEventListener('click', () => {
      localStorage.removeItem(SSC_HISTORY_KEY);
      sscRenderHistory();
      ssc.toast('搜索历史已清空');
    });

    sscEl.resultMore.addEventListener('click', () => {
      if (!sscSearching && sscHasMore) {
        sscPage += 1;
        sscSearch(false);
      }
    });
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    sscRenderHot();
    sscRenderHistory();
    sscBindEvents();
    const kw = ssc.query('kw');
    if (kw) sscRunSearch(kw);
    else sscEl.input.focus();
  });
})();

/**
 * 详情页脚本：URL 传参取 id、详情渲染、收藏切换、评论列表与发表、星标打分、分享
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscDetailPage() {
  'use strict';

  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const sscPlaceId = Number(ssc.query('id')) || 0;
  const sscEl = {
    hero: document.getElementById('sscHeroBox'),
    body: document.getElementById('sscDetailBody'),
    action: document.getElementById('sscActionBar'),
    fav: document.getElementById('sscFavBtn'),
    planBtn: document.getElementById('sscPlanBtn'),
    share: document.getElementById('sscShare')
  };

  let sscPlace = null;
  let sscCommentPage = 1;
  let sscCommentTotal = 0;
  const SSC_COMMENT_SIZE = 5;

  /* ---------------- 文本工具 ---------------- */
  const sscSplitLines = (text) => String(text || '')
    .split(/\\n|\r?\n|<br\s*\/?>/i)
    .map((s) => s.trim())
    .filter(Boolean);

  const sscTagList = (text) => String(text || '').split(/[,，|]/).map((s) => s.trim()).filter(Boolean);

  function sscNeedLogin(tip) {
    ssc.toast(tip || '请先登录');
    setTimeout(() => {
      location.href = `login.html?redirect=${encodeURIComponent(`detail.html?id=${sscPlaceId}`)}`;
    }, 600);
  }

  /* ---------------- 详情渲染 ---------------- */
  function sscRenderPlace(place, related) {
    document.title = `${place.title} · 漫行 City Guide`;
    const paragraphs = sscSplitLines(place.content || place.summary);
    const tips = sscSplitLines(place.tips);
    const tags = sscTagList(place.tags);

    sscEl.hero.innerHTML = `
      <img src="${ssc.esc(place.cover)}" alt="${ssc.esc(place.title)}">
      <div class="ssc-detail__badge">
        ${tags.map((t) => `<span>${ssc.esc(t)}</span>`).join('')}
        <span>${ssc.esc(place.category_name)}</span>
      </div>`;

    sscEl.body.innerHTML = `
      <span class="ssc-eyebrow"><i></i>${ssc.esc(place.district || place.city || '杭州')} · ${ssc.esc(place.category_name)}</span>
      <h1 class="ssc-detail__title">${ssc.esc(place.title)}</h1>
      <p class="ssc-detail__sub">${ssc.esc(place.subtitle || place.summary)}</p>

      <div class="ssc-detail__stats">
        <span class="ssc-rating">
          <svg class="ssc-icon"><use href="images/icons.svg#icon-star"></use></svg>${place.rating}
        </span>
        <span>步行 <b>${place.distance_km}</b> km</span>
        <span>停留 <b>${place.duration_min}</b> 分钟</span>
        <span><b id="sscViewCount">${ssc.number(place.views)}</b> 人看过</span>
      </div>

      <article class="ssc-article">
        ${paragraphs.map((p) => `<p>${ssc.esc(p)}</p>`).join('')}
      </article>

      <ul class="ssc-info-list">
        <li>
          <svg class="ssc-icon"><use href="images/icons.svg#icon-location"></use></svg>
          <div><b>怎么去</b>${ssc.esc(place.address || '')}${place.district ? `（${ssc.esc(place.district)}）` : ''}</div>
        </li>
        <li>
          <svg class="ssc-icon"><use href="images/icons.svg#icon-clock"></use></svg>
          <div><b>开放时间</b>${ssc.esc(place.open_hours || '全天开放')}</div>
        </li>
        ${tips.length ? `
        <li>
          <svg class="ssc-icon"><use href="images/icons.svg#icon-info"></use></svg>
          <div><b>实用提示</b>${tips.map((t) => ssc.esc(t)).join('<br>')}</div>
        </li>` : ''}
        <li>
          <svg class="ssc-icon"><use href="images/icons.svg#icon-ssc"></use></svg>
          <div><b>花费参考</b>${place.price_level > 0 ? `人均约 ${place.price_level * 50} 元` : '免费，无需门票'}</div>
        </li>
      </ul>

      <!-- 评论区：登录后可发表，未登录点击跳转登录页 -->
      <section class="ssc-section" aria-label="用户评论">
        <div class="ssc-section__head">
          <div>
            <span class="ssc-eyebrow"><i></i>VISITOR NOTES</span>
            <h2>去过的人怎么说</h2>
          </div>
          <span class="ssc-count" id="sscCmtCount">0 条</span>
        </div>
        <div id="sscCmtList" class="ssc-comment"></div>
        <button class="ssc-loadmore" id="sscCmtMore" type="button" hidden>查看更多评论</button>

        <form class="ssc-cmt-form" id="sscCmtForm" style="margin-top:14px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div class="ssc-stars-input" id="sscStarsInput" aria-label="评分">${
              [1, 2, 3, 4, 5].map((n) => `<button type="button" data-score="${n}" class="${n <= 5 ? 'is-on' : ''}" aria-label="${n} 星">
                <svg class="ssc-icon"><use href="images/icons.svg#icon-star"></use></svg></button>`).join('')
            }</div>
            <span class="ssc-count" id="sscScoreText">5 星</span>
          </div>
          <textarea id="sscCmtText" maxlength="200" placeholder="写点什么给后来的人：几点人少、怎么走、值不值得…"></textarea>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
            <span class="ssc-count"><span id="sscCmtLen">0</span> / 200</span>
            <button class="ssc-btn" type="submit" style="min-height:38px;font-size:13px">发布评论</button>
          </div>
        </form>
      </section>

      <section class="ssc-section" aria-label="相关推荐">
        <div class="ssc-section__head">
          <div>
            <span class="ssc-eyebrow"><i></i>NEARBY PICKS</span>
            <h2>顺路还可以去</h2>
          </div>
          <a class="ssc-section__more" href="list.html?categoryId=${place.category_id}">同类去处</a>
        </div>
        <div class="ssc-grid">
          ${(related || []).map((r) => `
            <a class="ssc-tile" href="detail.html?id=${r.id}">
              <div class="ssc-tile__media"><img src="${ssc.esc(r.cover)}" alt="${ssc.esc(r.title)}" loading="lazy"></div>
              <div class="ssc-tile__body">
                <h3>${ssc.esc(r.title)}</h3>
                <p>${ssc.esc(r.category_name)} · ${ssc.esc(r.district || '')}</p>
                <div class="ssc-tile__row"><b>${r.rating}</b> · ${r.distance_km} km</div>
              </div>
            </a>`).join('')}
        </div>
      </section>`;

    sscEl.action.hidden = false;
    sscEl.planBtn.href = `plan.html?preference=${encodeURIComponent(place.category_name)}`;
    sscEl.fav.classList.toggle('is-on', Boolean(place.isFavorite));
    sscEl.fav.querySelector('span').textContent = place.isFavorite ? '已收藏' : '收藏';
    sscBindComments();
  }

  /* ---------------- 收藏 ---------------- */
  function sscBindFavorite() {
    sscEl.fav.addEventListener('click', async () => {
      if (!sscApi.isLogin()) return sscNeedLogin('登录后才能收藏');
      sscEl.fav.disabled = true;
      try {
        const data = await sscApi.toggleFavorite(sscPlaceId);
        sscEl.fav.classList.toggle('is-on', data.favorite);
        sscEl.fav.querySelector('span').textContent = data.favorite ? '已收藏' : '收藏';
        ssc.toast(data.favorite ? '已加入我的收藏' : '已取消收藏');
      } catch (err) {
        ssc.toast(err.message);
      } finally {
        sscEl.fav.disabled = false;
      }
    });
  }

  /* ---------------- 评论 ---------------- */
  function sscCommentHtml(c) {
    return `
      <div class="ssc-comment__item">
        <span class="ssc-avatar">${ssc.esc((c.avatar_text || c.nickname || '漫').slice(0, 1))}</span>
        <div>
          <div class="ssc-comment__head">
            <b>${ssc.esc(c.nickname)}</b>
            ${ssc.stars(c.rating)}
            <time>${ssc.esc(ssc.date(c.created_at))}</time>
          </div>
          <p class="ssc-comment__text">${ssc.esc(c.content)}</p>
        </div>
      </div>`;
  }

  async function sscLoadComments(reset) {
    const listEl = document.getElementById('sscCmtList');
    const moreEl = document.getElementById('sscCmtMore');
    if (!listEl) return;
    if (reset) sscCommentPage = 1;
    try {
      const data = await sscApi.comments({ placeId: sscPlaceId, page: sscCommentPage, size: SSC_COMMENT_SIZE });
      sscCommentTotal = data.total;
      if (reset) {
        listEl.innerHTML = data.list.length ? data.list.map(sscCommentHtml).join('')
          : '<p class="ssc-empty" style="padding:20px 0"><small>还没有人留言，来做第一个吧</small></p>';
      } else {
        listEl.insertAdjacentHTML('beforeend', data.list.map(sscCommentHtml).join(''));
      }
      document.getElementById('sscCmtCount').textContent = `${data.total} 条`;
      moreEl.hidden = listEl.querySelectorAll('.ssc-comment__item').length >= data.total;
    } catch (err) {
      ssc.toast(err.message);
    }
  }

  function sscBindComments() {
    const form = document.getElementById('sscCmtForm');
    const text = document.getElementById('sscCmtText');
    const len = document.getElementById('sscCmtLen');
    const starsBox = document.getElementById('sscStarsInput');
    const scoreText = document.getElementById('sscScoreText');
    const more = document.getElementById('sscCmtMore');
    let score = 5;

    starsBox.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        score = Number(btn.dataset.score);
        scoreText.textContent = `${score} 星`;
        starsBox.querySelectorAll('button').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.score) <= score));
      });
    });

    text.addEventListener('input', () => { len.textContent = text.value.length; });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!sscApi.isLogin()) return sscNeedLogin('登录后才能发表评论');
      const content = text.value.trim();
      if (content.length < 5) return ssc.toast('评论至少 5 个字');
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true;
      try {
        await sscApi.addComment({ placeId: sscPlaceId, rating: score, content });
        text.value = '';
        len.textContent = '0';
        ssc.toast('评论已发布，谢谢你的分享');
        sscLoadComments(true);
      } catch (err) {
        ssc.toast(err.message);
      } finally {
        btn.disabled = false;
      }
    });

    more.addEventListener('click', () => {
      sscCommentPage += 1;
      sscLoadComments(false);
    });

    sscLoadComments(true);
  }

  /* ---------------- 分享（本地能力，不依赖第三方 SDK） ---------------- */
  function sscBindShare() {
    sscEl.share.addEventListener('click', async () => {
      const shareData = {
        title: sscPlace ? sscPlace.title : document.title,
        text: sscPlace ? sscPlace.summary : '漫行 City Guide',
        url: location.href
      };
      if (navigator.share) {
        try { await navigator.share(shareData); return; } catch (err) { /* 用户取消，继续走复制 */ }
      }
      try {
        await navigator.clipboard.writeText(`${shareData.title} ${location.href}`);
        ssc.toast('链接已复制，去分享给朋友吧');
      } catch (err) {
        ssc.toast('当前浏览器不支持一键分享，可手动复制地址栏链接');
      }
    });
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener('DOMContentLoaded', async () => {
    sscBindFavorite();
    sscBindShare();
    if (!sscPlaceId) {
      sscEl.body.innerHTML = `
        <h1 class="ssc-detail__title">没有找到这个地点</h1>
        <p class="ssc-detail__sub">详情页需要通过 URL 传参指定 id，例如 detail.html?id=3</p>
        <a class="ssc-btn" href="list.html" style="margin-top:16px;display:inline-flex">去列表页看看</a>`;
      return;
    }
    try {
      const data = await sscApi.placeDetail(sscPlaceId);
      sscPlace = data.place;
      sscRenderPlace(data.place, data.related);
    } catch (err) {
      sscEl.body.innerHTML = `
        <h1 class="ssc-detail__title">地点加载失败</h1>
        <p class="ssc-detail__sub">${ssc.esc(err.message)}</p>
        <a class="ssc-btn" href="list.html" style="margin-top:16px;display:inline-flex">返回列表页</a>`;
    }
  });
})();

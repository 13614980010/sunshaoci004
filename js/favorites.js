/**
 * 收藏页脚本：登录校验、收藏列表分页、取消收藏（DOM 局部更新，不整页刷新）
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscFavoritesPage() {
  'use strict';

  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const SSC_SIZE = 5;

  const sscEl = {
    guest: document.getElementById('sscFavGuest'),
    wrap: document.getElementById('sscFavWrap'),
    list: document.getElementById('sscFavList'),
    more: document.getElementById('sscFavMore'),
    empty: document.getElementById('sscFavEmpty'),
    count: document.getElementById('sscFavCount'),
    desc: document.getElementById('sscFavDesc')
  };

  let sscPage = 1;
  let sscTotal = 0;
  let sscLoading = false;

  function sscItemHtml(p) {
    const tags = String(p.summary || '').slice(0, 40);
    return `
      <div class="ssc-fav-item" data-id="${p.id}">
        <a class="ssc-card" href="detail.html?id=${p.id}">
          <div class="ssc-card__media"><img src="${ssc.esc(p.cover)}" alt="${ssc.esc(p.title)}" loading="lazy"></div>
          <div class="ssc-card__body">
            <div class="ssc-card__meta">
              <span>${ssc.esc(p.category_name)}</span><span>·</span><span>${ssc.esc(p.district || '杭州')}</span>
            </div>
            <h3 class="ssc-card__title">${ssc.esc(p.title)}</h3>
            <p class="ssc-card__desc">${ssc.esc(tags)}</p>
            <div class="ssc-card__foot">
              <b style="color:var(--ssc-gold)">${p.rating}</b>
              <span>· ${p.distance_km} km</span>
              <span>· 停留 ${p.duration_min} 分钟</span>
            </div>
          </div>
        </a>
        <div class="ssc-fav-actions">
          <span>收藏于 ${ssc.esc(ssc.date(p.favorite_at))}</span>
          <button type="button" data-remove="${p.id}">
            <svg class="ssc-icon" style="width:13px;height:13px"><use href="images/icons.svg#icon-trash"></use></svg>
            取消收藏
          </button>
        </div>
      </div>`;
  }

  async function sscLoad(reset) {
    if (sscLoading) return;
    sscLoading = true;
    if (reset) {
      sscPage = 1;
      sscEl.list.innerHTML = '<p class="ssc-empty" style="padding:24px 0"><small>正在读取收藏…</small></p>';
    } else {
      sscEl.more.classList.add('is-loading');
    }
    try {
      const data = await sscApi.favorites({ page: sscPage, size: SSC_SIZE });
      sscTotal = data.total;
      const html = data.list.map(sscItemHtml).join('');
      if (reset) {
        sscEl.list.innerHTML = html;
        sscEl.empty.hidden = data.list.length > 0;
      } else {
        sscEl.list.insertAdjacentHTML('beforeend', html);
      }
      sscEl.count.textContent = `共 ${data.total} 个地点`;
      sscEl.desc.textContent = '收藏关系保存在数据库，换设备登录也能同步。';
      sscEl.more.hidden = !data.hasMore;
      sscEl.more.classList.remove('is-loading');
      sscBindRemove();
    } catch (err) {
      sscEl.list.innerHTML = `
        <div class="ssc-empty">
          <svg class="ssc-icon"><use href="images/icons.svg#icon-info"></use></svg>
          <p>${ssc.esc(err.message)}</p>
        </div>`;
    } finally {
      sscLoading = false;
    }
  }

  function sscBindRemove() {
    sscEl.list.querySelectorAll('[data-remove]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.remove);
        btn.disabled = true;
        try {
          await sscApi.toggleFavorite(id);
          const item = sscEl.list.querySelector(`.ssc-fav-item[data-id="${id}"]`);
          if (item) {
            item.style.transition = 'opacity .28s ease, transform .28s ease';
            item.style.opacity = '0';
            item.style.transform = 'translateX(-16px)';
            setTimeout(() => {
              item.remove();
              sscTotal = Math.max(0, sscTotal - 1);
              sscEl.count.textContent = `共 ${sscTotal} 个地点`;
              if (!sscEl.list.querySelector('.ssc-fav-item')) {
                sscEl.empty.hidden = false;
                sscEl.more.hidden = true;
              }
            }, 280);
          }
          ssc.toast('已取消收藏');
        } catch (err) {
          btn.disabled = false;
          ssc.toast(err.message);
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    sscEl.more.addEventListener('click', () => {
      if (!sscLoading) {
        sscPage += 1;
        sscLoad(false);
      }
    });

    if (!sscApi.isLogin()) {
      sscEl.guest.hidden = false;
      sscEl.wrap.hidden = true;
      return;
    }
    sscEl.guest.hidden = true;
    sscEl.wrap.hidden = false;
    sscLoad(true);
  });
})();

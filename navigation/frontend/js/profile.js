/**
 * 个人中心脚本：登录态读取、用户信息与统计渲染、最近行程、动效开关（localStorage）、退出登录
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscProfilePage() {
  'use strict';

  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const SSC_MOTION_KEY = 'ssc_reduce_motion';

  const sscEl = {
    guest: document.getElementById('sscGuest'),
    logged: document.getElementById('sscLogged'),
    avatar: document.getElementById('sscAvatar'),
    nickname: document.getElementById('sscNickname'),
    account: document.getElementById('sscAccount'),
    role: document.getElementById('sscRoleBadge'),
    fav: document.getElementById('sscStatFav'),
    plan: document.getElementById('sscStatPlan'),
    cmt: document.getElementById('sscStatCmt'),
    menuFav: document.getElementById('sscMenuFav'),
    planMini: document.getElementById('sscPlanMini'),
    motion: document.getElementById('sscMotionSwitch'),
    logout: document.getElementById('sscLogout'),
    meta: document.getElementById('sscLoginMeta')
  };

  /* ---------------- 动效开关（localStorage 持久化） ---------------- */
  function sscInitMotion() {
    const on = localStorage.getItem(SSC_MOTION_KEY) === '1';
    sscEl.motion.classList.toggle('is-on', on);
    sscEl.motion.setAttribute('aria-checked', String(on));
    document.body.classList.toggle('ssc-reduce-motion', on);

    const toggle = () => {
      const next = !sscEl.motion.classList.contains('is-on');
      sscEl.motion.classList.toggle('is-on', next);
      sscEl.motion.setAttribute('aria-checked', String(next));
      document.body.classList.toggle('ssc-reduce-motion', next);
      localStorage.setItem(SSC_MOTION_KEY, next ? '1' : '0');
      ssc.toast(next ? '已减少页面动效' : '已恢复页面动效');
    };
    sscEl.motion.addEventListener('click', toggle);
    sscEl.motion.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  }

  /* ---------------- 最近行程 ---------------- */
  function sscRenderPlans(list) {
    if (!list || !list.length) {
      sscEl.planMini.innerHTML = `
        <a class="ssc-plan-mini__item" href="plan.html">
          <b>＋</b><span>还没有行程，让 AI 排一条试试</span>
        </a>`;
      return;
    }
    sscEl.planMini.innerHTML = list.slice(0, 3).map((p) => `
      <a class="ssc-plan-mini__item" href="plan.html?id=${p.id}">
        <b>${p.days}D</b>
        <span>${ssc.esc(p.title)}</span>
        <small>${ssc.esc(ssc.date(p.created_at))}</small>
      </a>`).join('');
  }

  /* ---------------- 数据加载 ---------------- */
  async function sscLoadProfile() {
    const data = await sscApi.profile();
    const user = data.user;
    sscEl.nickname.textContent = user.nickname;
    sscEl.account.textContent = `@${user.username}${user.phone ? ` · ${user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}` : ''}`;
    sscEl.avatar.textContent = user.avatarText || user.nickname.slice(0, 1);
    sscEl.role.textContent = user.role === 'admin' ? '管理员' : '漫行者';
    sscEl.fav.textContent = data.stat.favorites;
    sscEl.plan.textContent = data.stat.plans;
    sscEl.cmt.textContent = data.stat.comments;
    sscEl.menuFav.textContent = `${data.stat.favorites} 个地点`;
    sscEl.meta.textContent = `账号创建于 ${user.createdAt ? String(user.createdAt).slice(0, 10) : '2026'} · token 有效期 7 天`;
    return data;
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener('DOMContentLoaded', async () => {
    sscInitMotion();

    sscEl.motion.closest('.ssc-menu__item').style.display = 'flex';

    if (!sscApi.isLogin()) {
      sscEl.guest.hidden = false;
      sscEl.logged.hidden = true;
      return;
    }

    sscEl.guest.hidden = true;
    sscEl.logged.hidden = false;
    try {
      await sscLoadProfile();
      const plans = await sscApi.planList().catch(() => ({ list: [] }));
      sscRenderPlans(plans.list);
    } catch (err) {
      // token 失效：api 层已清空本地登录态，回到未登录视图
      sscEl.logged.hidden = true;
      sscEl.guest.hidden = false;
      ssc.toast(err.message || '登录状态已失效，请重新登录');
    }

    sscEl.logout.addEventListener('click', async () => {
      sscEl.logout.disabled = true;
      try {
        await sscApi.logout();
      } catch (err) {
        /* 忽略网络异常，本地登录态一定要清掉 */
      }
      sscApi.clearSession();
      ssc.toast('已退出登录');
      setTimeout(() => location.href = 'index.html', 500);
    });
  });
})();

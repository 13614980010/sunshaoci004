/**
 * AI 行程页脚本：选项交互（单选 / 多选上限）、调用 /api/ai/plan、逐日时间轴渲染、历史行程
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-05 | 大模型：DeepSeek-V4.1-Flash
 */
(function sscPlanPage() {
  'use strict';

  const sscApi = window.sscApi;
  const ssc = window.sscCommon;

  const sscEl = {
    form: document.getElementById('sscPlanForm'),
    days: document.getElementById('sscDays'),
    party: document.getElementById('sscParty'),
    prefs: document.getElementById('sscPrefs'),
    submit: document.getElementById('sscPlanSubmit'),
    result: document.getElementById('sscPlanResult'),
    tip: document.getElementById('sscLlmTip'),
    myPlans: document.getElementById('sscMyPlans'),
    history: document.getElementById('sscPlanHistory')
  };

  const sscState = { days: 1, party: '一个人', prefs: ['湖边散步'] };

  /* ---------------- 选项交互 ---------------- */
  function sscInitOptions() {
    sscEl.days.querySelectorAll('.ssc-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        sscState.days = Number(btn.dataset.days);
        sscEl.days.querySelectorAll('.ssc-option').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    sscEl.party.querySelectorAll('.ssc-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        sscState.party = btn.dataset.party;
        sscEl.party.querySelectorAll('.ssc-option').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    sscEl.prefs.querySelectorAll('.ssc-pref').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pref = btn.dataset.pref;
        const active = btn.classList.contains('is-active');
        if (active && sscState.prefs.length === 1) {
          ssc.toast('至少保留一个偏好');
          return;
        }
        if (!active && sscState.prefs.length >= 3) {
          ssc.toast('最多选 3 个偏好');
          return;
        }
        btn.classList.toggle('is-active', !active);
        sscState.prefs = Array.from(sscEl.prefs.querySelectorAll('.ssc-pref.is-active'))
          .map((b) => b.dataset.pref);
      });
    });
  }

  /* ---------------- 渲染结果 ---------------- */
  function sscRenderPlan(plan, meta) {
    const sourceLabel = plan.source === 'llm' ? '大模型生成' : '本地推荐引擎';
    sscEl.result.hidden = false;
    sscEl.result.innerHTML = `
      <div class="ssc-section__head" style="margin-bottom:8px">
        <div>
          <span class="ssc-eyebrow"><i></i>YOUR ROUTE</span>
          <h2 style="font-size:18px">${ssc.esc(plan.title || '我的行程')}</h2>
        </div>
        <span class="ssc-plan-source">
          <svg class="ssc-icon"><use href="images/icons.svg#icon-spark"></use></svg>${sourceLabel}
        </span>
      </div>
      <p class="ssc-count" style="line-height:1.8">${ssc.esc(plan.summary || '')}</p>
      ${(plan.days || []).map((day) => `
        <div class="ssc-day">
          <div class="ssc-day__head">
            <b>${String(day.day).padStart(2, '0')}</b>
            <span>第 ${day.day} 天 · ${ssc.esc(day.theme || '自由漫行')}</span>
            <small>${(day.items || []).length} 个停留点</small>
          </div>
          <div class="ssc-timeline">
            ${(day.items || []).map((item) => `
              <div class="ssc-stop">
                <time>${ssc.esc(item.time || '')}</time>
                <div>
                  <h4>${item.placeId
                    ? `<a href="detail.html?id=${item.placeId}">${ssc.esc(item.title)}</a>`
                    : ssc.esc(item.title)}</h4>
                  <p>${ssc.esc(item.desc || '')}</p>
                </div>
              </div>`).join('')}
          </div>
        </div>`).join('')}
      ${(plan.tips || []).length ? `
        <div class="ssc-panel" style="margin-top:16px">
          <h2>出发前的小提醒</h2>
          <div class="ssc-about-tech">
            ${plan.tips.map((t, i) => `<div><b>0${i + 1}</b><span style="color:var(--ssc-ink-soft);font-size:12px;line-height:1.8">${ssc.esc(t)}</span></div>`).join('')}
          </div>
        </div>` : ''}
      ${!sscApi.isLogin() ? `
        <div class="ssc-auth__hint">
          <b>提示</b>：登录后生成的行程会自动保存到“我的行程”，换设备也能查看。
          <a href="login.html?redirect=plan.html" style="color:var(--ssc-forest-soft);font-weight:600">去登录</a>
        </div>` : ''}`;
    if (meta) sscEl.tip.textContent = meta;
    sscEl.result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function sscLoading() {
    sscEl.result.hidden = false;
    sscEl.result.innerHTML = `
      <div class="ssc-plan-loading">
        <div class="ssc-loader"><i></i><i></i><i></i></div>
        <p id="sscPlanLoadingText">正在读你的偏好，从站内地点里挑顺路的组合…</p>
        <small>通常 3-8 秒，未配置密钥时会立即返回本地推荐结果</small>
      </div>`;
  }

  /* ---------------- 提交 ---------------- */
  async function sscSubmit(e) {
    e.preventDefault();
    sscEl.submit.disabled = true;
    sscEl.submit.style.opacity = '0.7';
    sscLoading();
    const text = document.getElementById('sscPlanLoadingText');
    const steps = [
      '正在读你的偏好…',
      '对比地点之间的距离与评分…',
      '把时间按上午 / 下午 / 晚上排开…',
      '写一句出发前的提醒…'
    ];
    let i = 0;
    const timer = setInterval(() => {
      i = (i + 1) % steps.length;
      if (text) text.textContent = steps[i];
    }, 1400);

    try {
      const data = await sscApi.planTrip({
        days: sscState.days,
        party: sscState.party,
        preference: sscState.prefs.join('、')
      });
      sscRenderPlan(data.plan, data.llmEnabled
        ? '本次由大模型生成，密钥只在服务端读取'
        : '当前未配置大模型密钥，展示的是本地推荐引擎结果（结构与 LLM 一致）');
      if (sscApi.isLogin()) sscLoadHistory();
    } catch (err) {
      sscEl.result.innerHTML = `
        <div class="ssc-empty">
          <svg class="ssc-icon"><use href="images/icons.svg#icon-info"></use></svg>
          <p>行程生成失败</p>
          <small>${ssc.esc(err.message)}</small>
        </div>`;
    } finally {
      clearInterval(timer);
      sscEl.submit.disabled = false;
      sscEl.submit.style.opacity = '1';
    }
  }

  /* ---------------- 历史行程 ---------------- */
  async function sscLoadHistory() {
    try {
      const data = await sscApi.planList();
      if (!data.list.length) return;
      sscEl.myPlans.hidden = false;
      sscEl.history.innerHTML = data.list.map((p) => `
        <div class="ssc-plan-mini__item">
          <b>${p.days}D</b>
          <span>${ssc.esc(p.title)}</span>
          <small>${p.source === 'llm' ? '大模型' : '本地'} · ${ssc.esc(ssc.date(p.created_at))}</small>
        </div>`).join('');
    } catch (err) {
      sscEl.myPlans.hidden = true;
    }
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener('DOMContentLoaded', () => {
    sscInitOptions();
    sscEl.form.addEventListener('submit', sscSubmit);

    // 支持从详情页带偏好进入：plan.html?preference=湖山散步
    const pref = ssc.query('preference');
    if (pref) {
      const map = { 湖山散步: '湖边散步', 咖啡小坐: '咖啡与书', 艺文空间: '看展看建筑', 老街市集: '老街与市集', 夜色微醺: '夜色与酒' };
      const target = map[pref] || pref;
      const hit = Array.from(sscEl.prefs.querySelectorAll('.ssc-pref')).find((b) => b.dataset.pref === target);
      if (hit) {
        sscEl.prefs.querySelectorAll('.ssc-pref').forEach((b) => b.classList.toggle('is-active', b === hit));
        sscState.prefs = [target];
      }
    }

    if (sscApi.isLogin()) sscLoadHistory();
  });
})();

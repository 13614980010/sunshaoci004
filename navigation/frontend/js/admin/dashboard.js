/**
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 文件职责：后台仪表盘脚本 —— 指标卡、三个原生 SVG 图表（分类数量 / 近 7 天新增 / 评分分布）、榜单表格
 * 说明：图表不依赖任何第三方库，数据全部来自 /api/admin/stat/overview，没有任何写死的数值。
 */
(function sscDashboardPage() {
  'use strict';

  const sscAdmin = window.sscAdmin;
  const sscApi = window.sscApi;
  const ssc = window.sscCommon;
  const SSC_COLORS = ['#2f6a5b', '#6c8c7b', '#d9a24a', '#a4713f', '#7a5c8f', '#4a7040'];

  const sscEl = {
    metrics: document.getElementById('sscMetrics'),
    time: document.getElementById('sscStatTime'),
    category: document.getElementById('sscChartCategory'),
    daily: document.getElementById('sscChartDaily'),
    rating: document.getElementById('sscChartRating'),
    top: document.getElementById('sscTopPlaces'),
    recent: document.getElementById('sscRecentComments')
  };

  function sscMetricHtml({ label, value, hint }) {
    return `<div class="ssc-metric">
      <small>${ssc.esc(label)}</small>
      <b>${ssc.number(value)}</b>
      <span>${ssc.esc(hint || '')}</span>
    </div>`;
  }

  function sscRenderMetrics(totals) {
    sscEl.metrics.innerHTML = [
      sscMetricHtml({ label: '上线地点', value: totals.places, hint: '详情页可直接访问' }),
      sscMetricHtml({ label: '地点分类', value: totals.categories, hint: '前台分类筛选维度' }),
      sscMetricHtml({ label: '注册用户', value: totals.users, hint: '含 1 个管理员' }),
      sscMetricHtml({ label: '收藏关系', value: totals.favorites, hint: 'ssc_favorite 表记录数' }),
      sscMetricHtml({ label: '用户评论', value: totals.comments, hint: '含被隐藏的评论' }),
      sscMetricHtml({ label: '累计浏览量', value: totals.views, hint: '详情页每次访问 +1' })
    ].join('');
  }

  /* ---------------- 图表：原生 SVG，不引入任何图表库 ---------------- */

  /* 轴上界向上取整到 4 的倍数，保证 4 条网格线刻度都是整数 */
  function sscAxisMax(value) {
    const sscStep = Math.max(1, Math.ceil(Math.max(1, value) / 4));
    return sscStep * 4;
  }

  function sscSvg(w, h, label, inner) {
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img"
      aria-label="${ssc.esc(label)}" class="ssc-chart__svg">${inner}</svg>`;
  }

  /* 柱状图：各分类地点数量 */
  function sscRenderCategoryChart(list) {
    const sscW = 520, sscH = 220, sscPl = 34, sscPr = 12, sscPt = 22, sscPb = 34;
    const sscIw = sscW - sscPl - sscPr, sscIh = sscH - sscPt - sscPb;
    const sscMax = sscAxisMax(Math.max(...list.map((i) => i.value), 1));
    let sscG = '';

    for (let sscI = 0; sscI <= 4; sscI += 1) {
      const sscY = sscPt + (sscIh * sscI) / 4;
      const sscV = Math.round((sscMax * (4 - sscI)) / 4);
      sscG += `<line x1="${sscPl}" y1="${sscY}" x2="${sscW - sscPr}" y2="${sscY}" stroke="#eef0e6"/>`;
      sscG += `<text x="${sscPl - 8}" y="${sscY + 3.5}" text-anchor="end" class="ssc-chart__tick">${sscV}</text>`;
    }

    const sscSlot = sscIw / Math.max(list.length, 1);
    const sscBw = Math.min(38, sscSlot * 0.52);
    list.forEach((sscItem, sscIdx) => {
      const sscCx = sscPl + sscSlot * (sscIdx + 0.5);
      const sscBh = (sscIh * sscItem.value) / sscMax;
      const sscY = sscPt + sscIh - sscBh;
      sscG += `<rect x="${sscCx - sscBw / 2}" y="${sscY}" width="${sscBw}" height="${Math.max(sscBh, 2)}"
        rx="5" fill="${SSC_COLORS[sscIdx % SSC_COLORS.length]}"><title>${ssc.esc(sscItem.name)}：${sscItem.value} 个地点</title></rect>`;
      sscG += `<text x="${sscCx}" y="${sscY - 7}" text-anchor="middle" class="ssc-chart__val">${sscItem.value}</text>`;
      sscG += `<text x="${sscCx}" y="${sscH - 12}" text-anchor="middle" class="ssc-chart__label">${ssc.esc(sscItem.name)}</text>`;
    });

    sscEl.category.innerHTML = sscSvg(sscW, sscH, '各分类地点数量柱状图', sscG);
  }

  /* 折线图：近 7 天新增收藏与评论 */
  function sscRenderDailyChart(list) {
    const sscW = 520, sscH = 220, sscPl = 34, sscPr = 16, sscPt = 30, sscPb = 32;
    const sscIw = sscW - sscPl - sscPr, sscIh = sscH - sscPt - sscPb;
    const sscMax = sscAxisMax(Math.max(...list.map((i) => Math.max(i.favorites, i.comments)), 1));
    const sscX = (i) => (list.length > 1 ? sscPl + (sscIw * i) / (list.length - 1) : sscPl + sscIw / 2);
    const sscY = (v) => sscPt + sscIh - (sscIh * v) / sscMax;
    let sscG = '';

    for (let sscI = 0; sscI <= 4; sscI += 1) {
      const sscYy = sscPt + (sscIh * sscI) / 4;
      const sscV = Math.round((sscMax * (4 - sscI)) / 4);
      sscG += `<line x1="${sscPl}" y1="${sscYy}" x2="${sscW - sscPr}" y2="${sscYy}" stroke="#eef0e6"/>`;
      sscG += `<text x="${sscPl - 8}" y="${sscYy + 3.5}" text-anchor="end" class="ssc-chart__tick">${sscV}</text>`;
    }

    const sscArea = list.map((i, idx) => `${idx ? 'L' : 'M'}${sscX(idx).toFixed(1)} ${sscY(i.favorites).toFixed(1)}`).join(' ')
      + ` L${sscX(list.length - 1).toFixed(1)} ${sscPt + sscIh} L${sscX(0).toFixed(1)} ${sscPt + sscIh} Z`;
    const sscLine1 = list.map((i, idx) => `${sscX(idx).toFixed(1)},${sscY(i.favorites).toFixed(1)}`).join(' ');
    const sscLine2 = list.map((i, idx) => `${sscX(idx).toFixed(1)},${sscY(i.comments).toFixed(1)}`).join(' ');

    sscG += `<defs><linearGradient id="sscFavGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2f6a5b" stop-opacity=".26"/><stop offset="1" stop-color="#2f6a5b" stop-opacity="0"/>
    </linearGradient></defs>`;
    sscG += `<path d="${sscArea}" fill="url(#sscFavGrad)"/>`;
    sscG += `<polyline points="${sscLine1}" fill="none" stroke="#2f6a5b" stroke-width="2.4" stroke-linejoin="round"/>`;
    sscG += `<polyline points="${sscLine2}" fill="none" stroke="#d9a24a" stroke-width="2.2" stroke-dasharray="6 5" stroke-linejoin="round"/>`;

    list.forEach((sscItem, sscIdx) => {
      sscG += `<circle cx="${sscX(sscIdx)}" cy="${sscY(sscItem.favorites)}" r="3.4" fill="#fffdf8" stroke="#2f6a5b" stroke-width="2"><title>${sscItem.label} 新增收藏 ${sscItem.favorites}</title></circle>`;
      sscG += `<circle cx="${sscX(sscIdx)}" cy="${sscY(sscItem.comments)}" r="3.2" fill="#fffdf8" stroke="#d9a24a" stroke-width="2"><title>${sscItem.label} 新增评论 ${sscItem.comments}</title></circle>`;
      sscG += `<text x="${sscX(sscIdx)}" y="${sscH - 12}" text-anchor="middle" class="ssc-chart__label">${ssc.esc(sscItem.label)}</text>`;
    });

    sscG += `<rect x="${sscW - sscPr - 148}" y="4" width="10" height="10" rx="3" fill="#2f6a5b"/>`;
    sscG += `<text x="${sscW - sscPr - 133}" y="13" class="ssc-chart__label">新增收藏</text>`;
    sscG += `<rect x="${sscW - sscPr - 68}" y="4" width="10" height="10" rx="3" fill="#d9a24a"/>`;
    sscG += `<text x="${sscW - sscPr - 53}" y="13" class="ssc-chart__label">新增评论</text>`;

    sscEl.daily.innerHTML = sscSvg(sscW, sscH, '近 7 天新增收藏与评论折线图', sscG);
  }

  /* 环形图：评论评分分布 */
  function sscRenderRatingChart(list) {
    const sscW = 360, sscH = 200, sscCx = 92, sscCy = 100, sscR = 58, sscSw = 22;
    const sscTotal = list.reduce((n, i) => n + i.value, 0);
    const sscC = 2 * Math.PI * sscR;
    let sscG = '';

    if (!sscTotal) {
      sscG += `<circle cx="${sscCx}" cy="${sscCy}" r="${sscR}" fill="none" stroke="#e3e4d8" stroke-width="${sscSw}"/>`;
      sscG += `<text x="${sscCx}" y="${sscCy + 4}" text-anchor="middle" class="ssc-chart__val">暂无</text>`;
    } else {
      let sscOff = 0;
      list.forEach((sscItem, sscIdx) => {
        const sscLen = (sscC * sscItem.value) / sscTotal;
        sscG += `<circle cx="${sscCx}" cy="${sscCy}" r="${sscR}" fill="none"
          stroke="${SSC_COLORS[sscIdx % SSC_COLORS.length]}" stroke-width="${sscSw}"
          stroke-dasharray="${sscLen.toFixed(2)} ${(sscC - sscLen).toFixed(2)}"
          stroke-dashoffset="${(-sscOff).toFixed(2)}" transform="rotate(-90 ${sscCx} ${sscCy})"><title>${ssc.esc(sscItem.name)}：${sscItem.value} 条（${Math.round((sscItem.value / sscTotal) * 100)}%）</title></circle>`;
        sscOff += sscLen;
      });
      sscG += `<text x="${sscCx}" y="${sscCy - 2}" text-anchor="middle" class="ssc-chart__val" style="font-size:20px">${sscTotal}</text>`;
      sscG += `<text x="${sscCx}" y="${sscCy + 16}" text-anchor="middle" class="ssc-chart__label">条评论</text>`;
    }

    list.forEach((sscItem, sscIdx) => {
      const sscLy = 32 + sscIdx * 26;
      const sscPct = sscTotal ? Math.round((sscItem.value / sscTotal) * 100) : 0;
      sscG += `<rect x="186" y="${sscLy}" width="10" height="10" rx="3" fill="${SSC_COLORS[sscIdx % SSC_COLORS.length]}"/>`;
      sscG += `<text x="202" y="${sscLy + 9}" class="ssc-chart__label">${ssc.esc(sscItem.name)}</text>`;
      sscG += `<text x="${sscW - 10}" y="${sscLy + 9}" text-anchor="end" class="ssc-chart__tick">${sscItem.value} · ${sscPct}%</text>`;
    });

    sscEl.rating.innerHTML = sscSvg(sscW, sscH, '评论评分分布环形图', sscG);
  }

  /* ---------------- 表格 ---------------- */
  function sscRenderTables(data) {
    sscEl.top.innerHTML = data.topPlaces.map((p) => `
      <tr>
        <td><b>${ssc.esc(p.title)}</b></td>
        <td class="num">${ssc.number(p.views)}</td>
        <td class="num">${p.rating}</td>
      </tr>`).join('') || '<tr><td colspan="3" class="ssc-count">暂无数据</td></tr>';

    sscEl.recent.innerHTML = data.recentComments.map((c) => `
      <tr>
        <td>${ssc.esc(c.nickname)}</td>
        <td>${ssc.esc(c.place_title)}</td>
        <td class="num" style="color:var(--ssc-gold)">${c.rating} ★</td>
        <td style="max-width:280px;white-space:normal">${ssc.esc(c.content)}</td>
        <td class="num">${ssc.esc(String(c.created_at).slice(5, 16))}</td>
      </tr>`).join('') || '<tr><td colspan="5" class="ssc-count">暂无评论</td></tr>';
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener('DOMContentLoaded', async () => {
    if (!sscAdmin.guard()) return;
    try {
      const data = await sscApi.get('/api/admin/stat/overview');
      console.log('[仪表盘] /api/admin/stat/overview', data);
      sscRenderMetrics(data.totals);
      sscEl.time.textContent = `统计时间：${new Date().toLocaleString('zh-CN', { hour12: false })} · 共 ${data.totals.places} 个地点 / ${data.totals.comments} 条评论`;
      sscRenderCategoryChart(data.categoryStats);
      sscRenderDailyChart(data.daily);
      sscRenderRatingChart(data.ratingDist);
      sscRenderTables(data);
      window.addEventListener('resize', () => {
        /* SVG 用 viewBox 自适应，无需重绘；保留监听以便后续扩展 */
      });
    } catch (err) {
      console.error('[仪表盘] 统计接口读取失败', err);
      ssc.toast(err.message);
      sscEl.time.textContent = `统计接口读取失败：${err.message}`;
    }
  });
})();

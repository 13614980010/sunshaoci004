/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 功能：首页交互脚本 —— canvas 粒子连线背景、导航数量统计、后端健康检查结果打印到控制台
 */
(function () {
  'use strict';

  /* ---------------- canvas 粒子背景 ---------------- */
  var wy_canvas = document.getElementById('wy_canvas');
  var wy_ctx = wy_canvas.getContext('2d');
  var wy_dpr = Math.min(window.devicePixelRatio || 1, 2);
  var wy_particles = [];
  var wy_rafId = null;
  var wy_pointer = { x: -9999, y: -9999 };

  function wy_resizeCanvas() {
    wy_canvas.width = window.innerWidth * wy_dpr;
    wy_canvas.height = window.innerHeight * wy_dpr;
    wy_ctx.setTransform(wy_dpr, 0, 0, wy_dpr, 0, 0);
    wy_buildParticles();
  }

  function wy_buildParticles() {
    var wy_area = window.innerWidth * window.innerHeight;
    var wy_count = Math.min(110, Math.max(36, Math.round(wy_area / 16000)));
    wy_particles = [];
    for (var i = 0; i < wy_count; i++) {
      wy_particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6
      });
    }
  }

  function wy_drawFrame() {
    var wy_w = window.innerWidth;
    var wy_h = window.innerHeight;

    wy_ctx.clearRect(0, 0, wy_w, wy_h);

    for (var i = 0; i < wy_particles.length; i++) {
      var wy_p = wy_particles[i];

      wy_p.x += wy_p.vx;
      wy_p.y += wy_p.vy;

      // 边界反弹
      if (wy_p.x < 0 || wy_p.x > wy_w) wy_p.vx *= -1;
      if (wy_p.y < 0 || wy_p.y > wy_h) wy_p.vy *= -1;

      wy_ctx.beginPath();
      wy_ctx.arc(wy_p.x, wy_p.y, wy_p.r, 0, Math.PI * 2);
      wy_ctx.fillStyle = 'rgba(148, 210, 255, 0.75)';
      wy_ctx.fill();
    }

    // 粒子之间连线
    for (var a = 0; a < wy_particles.length; a++) {
      for (var b = a + 1; b < wy_particles.length; b++) {
        var wy_dx = wy_particles[a].x - wy_particles[b].x;
        var wy_dy = wy_particles[a].y - wy_particles[b].y;
        var wy_dist = Math.sqrt(wy_dx * wy_dx + wy_dy * wy_dy);

        if (wy_dist < 130) {
          wy_ctx.beginPath();
          wy_ctx.moveTo(wy_particles[a].x, wy_particles[a].y);
          wy_ctx.lineTo(wy_particles[b].x, wy_particles[b].y);
          wy_ctx.strokeStyle = 'rgba(110, 170, 255, ' + (0.16 * (1 - wy_dist / 130)).toFixed(3) + ')';
          wy_ctx.lineWidth = 1;
          wy_ctx.stroke();
        }
      }
    }

    // 鼠标附近的粒子与指针连线
    for (var c = 0; c < wy_particles.length; c++) {
      var wy_mx = wy_particles[c].x - wy_pointer.x;
      var wy_my = wy_particles[c].y - wy_pointer.y;
      var wy_md = Math.sqrt(wy_mx * wy_mx + wy_my * wy_my);

      if (wy_md < 160) {
        wy_ctx.beginPath();
        wy_ctx.moveTo(wy_particles[c].x, wy_particles[c].y);
        wy_ctx.lineTo(wy_pointer.x, wy_pointer.y);
        wy_ctx.strokeStyle = 'rgba(94, 234, 212, ' + (0.28 * (1 - wy_md / 160)).toFixed(3) + ')';
        wy_ctx.lineWidth = 1;
        wy_ctx.stroke();
      }
    }

    wy_rafId = window.requestAnimationFrame(wy_drawFrame);
  }

  window.addEventListener('resize', wy_resizeCanvas);

  window.addEventListener('pointermove', function (wy_e) {
    wy_pointer.x = wy_e.clientX;
    wy_pointer.y = wy_e.clientY;
  });

  window.addEventListener('pointerleave', function () {
    wy_pointer.x = -9999;
    wy_pointer.y = -9999;
  });

  // 页面隐藏时暂停动画，避免后台空转
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      window.cancelAnimationFrame(wy_rafId);
      wy_rafId = null;
    } else if (!wy_rafId) {
      wy_drawFrame();
    }
  });

  wy_resizeCanvas();
  wy_drawFrame();

  /* ---------------- 导航数量统计 ---------------- */
  var wy_cards = document.querySelectorAll('.wy_grid .wy_card');
  var wy_countEl = document.getElementById('wy_nav_count');
  if (wy_countEl) {
    wy_countEl.textContent = wy_cards.length + ' 个页面';
  }
  console.log('页面导航共 ' + wy_cards.length + ' 个入口');

  /* ---------------- 后端健康检查 ---------------- */
  fetch('/api/health')
    .then(function (wy_res) {
      if (!wy_res.ok) {
        throw new Error('HTTP ' + wy_res.status);
      }
      return wy_res.json();
    })
    .then(function (wy_data) {
      console.log('后端健康检查返回：', wy_data);
    })
    .catch(function (wy_err) {
      console.error('后端健康检查失败：', wy_err.message);
    });
})();

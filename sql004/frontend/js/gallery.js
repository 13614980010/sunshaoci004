/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 功能：图文列表页脚本，请求 /api/gallery 并渲染“上图下文”卡片，图片失败时显示占位色块
 */
(function () {
  'use strict';

  var wy_apiLink = document.getElementById('wy_api_link');
  var wy_status = document.getElementById('wy_status');
  var wy_gallery = document.getElementById('wy_gallery');

  // 接口地址栏显示完整地址，便于直接点开测试
  wy_apiLink.textContent = window.location.origin + '/api/gallery';
  wy_apiLink.href = '/api/gallery';

  function wy_setStatus(wy_type, wy_text) {
    wy_status.className = 'wy_status' + (wy_type ? ' wy_status--' + wy_type : '');
    wy_status.textContent = wy_text;
  }

  function wy_renderItem(wy_item) {
    var wy_article = document.createElement('article');
    wy_article.className = 'wy_item';

    // 上图：图片 + 加载失败时的占位色块
    var wy_figure = document.createElement('figure');
    wy_figure.className = 'wy_item_figure';

    var wy_img = document.createElement('img');
    wy_img.className = 'wy_item_img';
    wy_img.alt = wy_item.title || '图文';
    wy_img.loading = 'lazy';

    var wy_ph = document.createElement('span');
    wy_ph.className = 'wy_item_ph';
    wy_ph.textContent = wy_item.category || '图片加载失败';
    wy_ph.hidden = true;

    wy_img.addEventListener('error', function () {
      wy_img.hidden = true;
      wy_ph.hidden = false;
      wy_figure.classList.add('wy_item_figure--fallback');
    });

    wy_img.src = wy_item.img_url || '';

    wy_figure.appendChild(wy_img);
    wy_figure.appendChild(wy_ph);

    // 下文：标题 + 描述
    var wy_body = document.createElement('div');
    wy_body.className = 'wy_item_body';

    var wy_h = document.createElement('h2');
    wy_h.className = 'wy_item_title';
    wy_h.textContent = wy_item.title || '';

    var wy_desc = document.createElement('p');
    wy_desc.className = 'wy_item_desc';
    wy_desc.textContent = wy_item.description || '';

    wy_body.appendChild(wy_h);
    wy_body.appendChild(wy_desc);

    wy_article.appendChild(wy_figure);
    wy_article.appendChild(wy_body);

    return wy_article;
  }

  function wy_showEmpty(wy_text) {
    wy_gallery.innerHTML = '';
    var wy_p = document.createElement('p');
    wy_p.className = 'wy_empty';
    wy_p.textContent = wy_text;
    wy_gallery.appendChild(wy_p);
  }

  fetch('/api/gallery')
    .then(function (wy_res) {
      if (!wy_res.ok) {
        throw new Error('HTTP 状态码 ' + wy_res.status);
      }
      return wy_res.json();
    })
    .then(function (wy_data) {
      console.log('图文列表接口返回：', wy_data);

      if (wy_data.code !== 0) {
        throw new Error(wy_data.msg || '接口返回失败');
      }

      var wy_rows = wy_data.data.list || [];
      wy_setStatus('ok', '接口请求成功，共 ' + wy_data.data.total + ' 条图文（来自 ssc_gallery 表）');

      if (wy_rows.length === 0) {
        wy_showEmpty('数据库表 ssc_gallery 中暂无数据。');
        return;
      }

      wy_gallery.innerHTML = '';
      for (var i = 0; i < wy_rows.length; i++) {
        wy_gallery.appendChild(wy_renderItem(wy_rows[i]));
      }
    })
    .catch(function (wy_err) {
      console.error('图文列表加载失败：', wy_err.message);
      wy_setStatus('err', '加载失败：' + wy_err.message);
      wy_showEmpty('暂时无法获取图文数据，请确认 MySQL 已启动、ssc_gallery 表已建好并导入了测试数据。');
    });
})();

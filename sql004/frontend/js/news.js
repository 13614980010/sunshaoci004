/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 功能：科技新闻列表页脚本，请求 /api/news 并渲染新闻卡片，失败时给出提示
 */
(function () {
  'use strict';

  var wy_apiLink = document.getElementById('wy_api_link');
  var wy_status = document.getElementById('wy_status');
  var wy_list = document.getElementById('wy_list');

  // 接口地址栏显示完整地址，便于直接点开测试
  wy_apiLink.textContent = window.location.origin + '/api/news';
  wy_apiLink.href = '/api/news';

  function wy_setStatus(wy_type, wy_text) {
    wy_status.className = 'wy_status' + (wy_type ? ' wy_status--' + wy_type : '');
    wy_status.textContent = wy_text;
  }

  function wy_formatTime(wy_value) {
    if (!wy_value) {
      return '';
    }
    var wy_d = new Date(wy_value);
    if (isNaN(wy_d.getTime())) {
      return String(wy_value).replace('T', ' ').slice(0, 16);
    }
    var wy_pad = function (wy_n) {
      return wy_n < 10 ? '0' + wy_n : '' + wy_n;
    };
    return wy_d.getFullYear() + '-' + wy_pad(wy_d.getMonth() + 1) + '-' + wy_pad(wy_d.getDate()) +
      ' ' + wy_pad(wy_d.getHours()) + ':' + wy_pad(wy_d.getMinutes());
  }

  function wy_renderItem(wy_item, wy_index) {
    var wy_article = document.createElement('article');
    wy_article.className = 'wy_news';

    var wy_top = document.createElement('div');
    wy_top.className = 'wy_news_top';

    var wy_no = document.createElement('span');
    wy_no.className = 'wy_news_no';
    wy_no.textContent = 'NO.' + (wy_index + 1 < 10 ? '0' + (wy_index + 1) : wy_index + 1);

    wy_top.appendChild(wy_no);

    var wy_h = document.createElement('h2');
    wy_h.className = 'wy_news_title';
    wy_h.textContent = wy_item.wy_title || '';

    var wy_summary = document.createElement('p');
    wy_summary.className = 'wy_news_summary';
    wy_summary.textContent = wy_item.wy_summary || '';

    var wy_meta = document.createElement('div');
    wy_meta.className = 'wy_news_meta';

    var wy_source = document.createElement('span');
    wy_source.textContent = '来源：' + (wy_item.wy_source || '-');

    var wy_time = document.createElement('span');
    wy_time.textContent = '发布时间：' + wy_formatTime(wy_item.wy_publish_time);

    wy_meta.appendChild(wy_source);
    wy_meta.appendChild(wy_time);

    wy_article.appendChild(wy_top);
    wy_article.appendChild(wy_h);
    wy_article.appendChild(wy_summary);
    wy_article.appendChild(wy_meta);

    return wy_article;
  }

  function wy_showEmpty(wy_text) {
    wy_list.innerHTML = '';
    var wy_p = document.createElement('p');
    wy_p.className = 'wy_empty';
    wy_p.textContent = wy_text;
    wy_list.appendChild(wy_p);
  }

  fetch('/api/news')
    .then(function (wy_res) {
      if (!wy_res.ok) {
        throw new Error('HTTP 状态码 ' + wy_res.status);
      }
      return wy_res.json();
    })
    .then(function (wy_data) {
      console.log('新闻列表接口返回：', wy_data);

      if (wy_data.code !== 0) {
        throw new Error(wy_data.msg || '接口返回失败');
      }

      var wy_rows = wy_data.data.list || [];
      wy_setStatus('ok', '接口请求成功，共 ' + wy_data.data.total + ' 条新闻（来自 wy_news 表）');

      if (wy_rows.length === 0) {
        wy_showEmpty('数据库表 wy_news 中暂无数据。');
        return;
      }

      wy_list.innerHTML = '';
      for (var i = 0; i < wy_rows.length; i++) {
        wy_list.appendChild(wy_renderItem(wy_rows[i], i));
      }
    })
    .catch(function (wy_err) {
      console.error('新闻列表加载失败：', wy_err.message);
      wy_setStatus('err', '加载失败：' + wy_err.message);
      wy_showEmpty('暂时无法获取新闻数据，请确认 MySQL 已启动、wy_news 表已建好并导入了测试数据。');
    });
})();

/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 功能：数据库连接测试页脚本，提交用户名与密码到 /api/db/connect，并分别渲染成功/失败提示
 */
(function () {
  'use strict';

  var wy_form = document.getElementById('wy_form');
  var wy_user = document.getElementById('wy_user');
  var wy_pass = document.getElementById('wy_pass');
  var wy_submit = document.getElementById('wy_submit');
  var wy_result = document.getElementById('wy_result');

  function wy_showResult(wy_ok, wy_title, wy_detail) {
    wy_result.hidden = false;
    wy_result.className = 'wy_result ' + (wy_ok ? 'wy_result--ok' : 'wy_result--err');
    wy_result.innerHTML = '';

    var wy_h = document.createElement('strong');
    wy_h.textContent = (wy_ok ? '✓ ' : '✗ ') + wy_title;

    var wy_p = document.createElement('span');
    wy_p.textContent = wy_detail;

    wy_result.appendChild(wy_h);
    wy_result.appendChild(wy_p);
  }

  wy_form.addEventListener('submit', function (wy_e) {
    wy_e.preventDefault();

    var wy_username = wy_user.value.trim();
    var wy_password = wy_pass.value;

    if (!wy_username) {
      wy_showResult(false, '连接失败', '请输入用户名。');
      console.error('用户名不能为空');
      return;
    }

    wy_submit.disabled = true;
    wy_submit.textContent = '连接中...';
    wy_result.hidden = true;

    fetch('/api/db/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: wy_username, password: wy_password })
    })
      .then(function (wy_res) {
        if (!wy_res.ok) {
          throw new Error('HTTP 状态码 ' + wy_res.status);
        }
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('数据库连接接口返回：', wy_data);

        if (wy_data.code === 0) {
          wy_showResult(
            true,
            wy_data.msg,
            '用户名：' + wy_data.data.user +
            '｜MySQL 版本：' + wy_data.data.version +
            '｜耗时：' + wy_data.data.cost + ' ms'
          );
        } else {
          wy_showResult(false, '连接失败', wy_data.msg);
        }
      })
      .catch(function (wy_err) {
        console.error('数据库连接请求失败：', wy_err.message);
        wy_showResult(false, '连接失败', '请求出错：' + wy_err.message);
      })
      .finally(function () {
        wy_submit.disabled = false;
        wy_submit.textContent = '测试连接';
      });
  });
})();

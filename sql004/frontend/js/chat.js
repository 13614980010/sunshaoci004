/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：中华美食街在线客服页脚本，维护多轮上下文、支持切换 AI 平台并请求 /api/chat
 */
(function () {
  'use strict';

  var wy_apiLink = document.getElementById('wy_api_link');
  var wy_messages = document.getElementById('wy_messages');
  var wy_form = document.getElementById('wy_form');
  var wy_input = document.getElementById('wy_input');
  var wy_send = document.getElementById('wy_send');
  var wy_clear = document.getElementById('wy_clear');
  var wy_tip = document.getElementById('wy_tip');
  var wy_provider = document.getElementById('wy_provider');
  var wy_mic = document.getElementById('wy_mic');

  // 客服身份与回答边界由后端固定，前端只需维护 user / assistant 历史
  var wy_history = [];

  var wy_providerNames = {
    siliconflow: '硅基流动',
    qiniu: '七牛云'
  };

  wy_apiLink.textContent = window.location.origin + '/api/chat';
  wy_apiLink.href = '/api/chat';

  function wy_currentProvider() {
    return wy_provider.value in wy_providerNames ? wy_provider.value : 'siliconflow';
  }

  function wy_setTip(wy_textValue, wy_type) {
    wy_tip.textContent = wy_textValue;
    wy_tip.className = 'wy_tip' + (wy_type ? ' wy_tip--' + wy_type : '');
  }

  function wy_showTip() {
    wy_setTip('当前平台：' + wy_providerNames[wy_currentProvider()] + ' · 回复由 AI 生成，仅供参考。');
  }

  function wy_addBubble(wy_role, wy_text, wy_type) {
    var wy_row = document.createElement('div');
    wy_row.className = 'wy_row wy_row--' + (wy_role === 'user' ? 'user' : 'ai');

    var wy_bubble = document.createElement('div');
    wy_bubble.className = 'wy_bubble wy_bubble--' + (wy_type || (wy_role === 'user' ? 'user' : 'ai'));
    wy_bubble.textContent = wy_text;

    wy_row.appendChild(wy_bubble);
    wy_messages.appendChild(wy_row);
    wy_messages.scrollTop = wy_messages.scrollHeight;
    return wy_bubble;
  }

  function wy_setBusy(wy_busy) {
    wy_send.disabled = wy_busy;
    wy_input.disabled = wy_busy;
    wy_provider.disabled = wy_busy;
    wy_mic.disabled = wy_busy;
    if (wy_busy) {
      wy_setTip('正在等待 ' + wy_providerNames[wy_currentProvider()] + ' 回复…');
    } else {
      wy_showTip();
    }
  }

  function wy_sendMessage() {
    var wy_text = wy_input.value.trim();
    if (!wy_text) {
      return;
    }

    wy_addBubble('user', wy_text);
    wy_history.push({ role: 'user', content: wy_text });
    wy_input.value = '';
    wy_setBusy(true);

    var wy_loading = wy_addBubble('assistant', '正在思考…', 'loading');

    // 只保留最近 20 条对话，避免上下文过长；system 由后端注入
    var wy_payload = wy_history.slice(-20);

    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: wy_currentProvider(), messages: wy_payload })
    })
      .then(function (wy_res) {
        if (!wy_res.ok) {
          throw new Error('HTTP 状态码 ' + wy_res.status);
        }
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('客服接口返回（' + wy_currentProvider() + '）：', wy_data);

        if (wy_data.code !== 0) {
          throw new Error(wy_data.msg || '接口返回失败');
        }

        var wy_reply = (wy_data.data && wy_data.data.reply) || '（模型返回了空内容）';
        wy_loading.textContent = wy_reply;
        wy_loading.className = 'wy_bubble wy_bubble--ai';
        wy_history.push({ role: 'assistant', content: wy_reply });
        wy_messages.scrollTop = wy_messages.scrollHeight;
      })
      .catch(function (wy_err) {
        console.error('客服请求失败：', wy_err.message);
        wy_loading.textContent = '请求失败：' + wy_err.message;
        wy_loading.className = 'wy_bubble wy_bubble--err';
      })
      .finally(function () {
        wy_setBusy(false);
        wy_input.focus();
      });
  }

  wy_form.addEventListener('submit', function (wy_event) {
    wy_event.preventDefault();
    wy_sendMessage();
  });

  wy_input.addEventListener('keydown', function (wy_event) {
    if (wy_event.key === 'Enter' && !wy_event.shiftKey && !wy_event.isComposing) {
      wy_event.preventDefault();
      wy_sendMessage();
    }
  });

  wy_provider.addEventListener('change', function () {
    console.log('切换 AI 平台：', wy_currentProvider());
    wy_showTip();
    wy_input.focus();
  });

  wy_clear.addEventListener('click', function () {
    wy_messages.innerHTML = '';
    wy_history = [];
    wy_addBubble('assistant', '对话已清空，我们重新开始吧。');
    wy_input.focus();
  });

  /* ---------- 语音输入：录音 → /api/asr（七牛云 ASR）→ 填入输入框 ---------- */
  var wy_audioCtx = null;
  var wy_stream = null;
  var wy_node = null;
  var wy_chunks = [];
  var wy_recording = false;
  var wy_startTime = 0;
  var wy_timer = null;
  var wy_MAX_RECORD = 60 * 1000;

  function wy_uint8ToBase64(wy_u8) {
    var wy_out = '';
    var wy_chunkSize = 0x8000;
    for (var i = 0; i < wy_u8.length; i += wy_chunkSize) {
      wy_out += String.fromCharCode.apply(null, wy_u8.subarray(i, i + wy_chunkSize));
    }
    return btoa(wy_out);
  }

  // 录音片段编码为 16 位单声道 WAV
  function wy_encodeWav(wy_parts, wy_sampleRate) {
    var wy_len = 0;
    for (var i = 0; i < wy_parts.length; i++) {
      wy_len += wy_parts[i].length;
    }
    var wy_buffer = new ArrayBuffer(44 + wy_len * 2);
    var wy_view = new DataView(wy_buffer);

    function wy_writeStr(wy_offset, wy_str) {
      for (var j = 0; j < wy_str.length; j++) {
        wy_view.setUint8(wy_offset + j, wy_str.charCodeAt(j));
      }
    }

    wy_writeStr(0, 'RIFF');
    wy_view.setUint32(4, 36 + wy_len * 2, true);
    wy_writeStr(8, 'WAVE');
    wy_writeStr(12, 'fmt ');
    wy_view.setUint32(16, 16, true);
    wy_view.setUint16(20, 1, true);
    wy_view.setUint16(22, 1, true);
    wy_view.setUint32(24, wy_sampleRate, true);
    wy_view.setUint32(28, wy_sampleRate * 2, true);
    wy_view.setUint16(32, 2, true);
    wy_view.setUint16(34, 16, true);
    wy_writeStr(36, 'data');
    wy_view.setUint32(40, wy_len * 2, true);

    var wy_offset = 44;
    for (var k = 0; k < wy_parts.length; k++) {
      var wy_part = wy_parts[k];
      for (var m = 0; m < wy_part.length; m++) {
        var wy_sample = Math.max(-1, Math.min(1, wy_part[m]));
        wy_view.setInt16(wy_offset, wy_sample < 0 ? wy_sample * 0x8000 : wy_sample * 0x7fff, true);
        wy_offset += 2;
      }
    }
    return new Uint8Array(wy_buffer);
  }

  function wy_tick() {
    var wy_sec = Math.floor((Date.now() - wy_startTime) / 1000);
    var wy_pad = wy_sec < 10 ? '0' + wy_sec : '' + wy_sec;
    wy_setTip('正在聆听 00:' + wy_pad + '，再次点击麦克风结束并识别');
    if (Date.now() - wy_startTime >= wy_MAX_RECORD) {
      wy_stopVoice();
    }
  }

  function wy_startVoice() {
    if (!window.isSecureContext) {
      wy_setTip('语音输入需要 https 或 localhost 环境，请通过 http://localhost:8806/chat.html 访问。', 'err');
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      wy_setTip('当前浏览器不支持录音，请换用 Chrome 或 Edge。', 'err');
      return;
    }

    wy_mic.disabled = true;
    wy_setTip('正在请求麦克风权限，请在弹出的提示中点击“允许”…');

    // 部分环境（无麦克风 / 权限被静默拦截）下 getUserMedia 永不 settle，超时后给出可读提示
    var wy_settled = false;
    var wy_timeout = setTimeout(function () {
      if (wy_settled) {
        return;
      }
      wy_settled = true;
      wy_mic.disabled = false;
      wy_setTip('没有收到麦克风响应：可能没有可用麦克风，或权限被浏览器拦截。请点地址栏左侧的站点设置，将麦克风改为“允许”后刷新页面；也可以直接打字提问。', 'err');
    }, 12000);

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(function (wy_mediaStream) {
        if (wy_settled) {
          // 超时后才拿到权限：直接释放，避免残留录音
          wy_mediaStream.getTracks().forEach(function (wy_track) {
            wy_track.stop();
          });
          return;
        }
        wy_settled = true;
        clearTimeout(wy_timeout);
        wy_mic.disabled = false;

        wy_stream = wy_mediaStream;
        wy_audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (wy_audioCtx.state === 'suspended') {
          wy_audioCtx.resume();
        }
        var wy_source = wy_audioCtx.createMediaStreamSource(wy_stream);
        wy_node = wy_audioCtx.createScriptProcessor(4096, 1, 1);
        wy_chunks = [];

        wy_node.onaudioprocess = function (wy_event) {
          wy_chunks.push(new Float32Array(wy_event.inputBuffer.getChannelData(0)));
        };

        wy_source.connect(wy_node);
        wy_node.connect(wy_audioCtx.destination);

        wy_recording = true;
        wy_startTime = Date.now();
        wy_mic.className = 'wy_mic wy_mic--on';
        wy_send.disabled = true;
        wy_setTip('正在聆听 00:00，再次点击麦克风结束并识别');
        wy_timer = setInterval(wy_tick, 200);
      })
      .catch(function (wy_err) {
        wy_settled = true;
        clearTimeout(wy_timeout);
        wy_mic.disabled = false;
        wy_mic.className = 'wy_mic';
        console.error('麦克风获取失败：', wy_err.name, wy_err.message);

        var wy_name = wy_err.name || '';
        if (wy_name === 'NotAllowedError' || wy_name === 'SecurityError') {
          wy_setTip('麦克风权限被拒绝：请点地址栏左侧的站点设置，把“麦克风”改为“允许”后刷新页面；也可以直接打字提问。', 'err');
        } else if (wy_name === 'NotFoundError' || wy_name === 'DevicesNotFoundError') {
          wy_setTip('没有检测到麦克风设备：请连接麦克风后重试，或直接打字提问。', 'err');
        } else if (wy_name === 'NotReadableError' || wy_name === 'TrackStartError') {
          wy_setTip('麦克风被其他程序占用：请关闭占用麦克风的程序后重试。', 'err');
        } else {
          wy_setTip('无法访问麦克风：' + wy_err.message + '，可直接打字提问。', 'err');
        }
      });
  }

  function wy_stopVoice() {
    if (!wy_recording) {
      return;
    }
    wy_recording = false;
    clearInterval(wy_timer);

    if (wy_node) {
      wy_node.disconnect();
      wy_node.onaudioprocess = null;
    }
    if (wy_stream) {
      wy_stream.getTracks().forEach(function (wy_track) {
        wy_track.stop();
      });
    }

    var wy_rate = wy_audioCtx ? wy_audioCtx.sampleRate : 44100;
    if (wy_audioCtx && wy_audioCtx.close) {
      wy_audioCtx.close();
    }

    wy_mic.className = 'wy_mic';
    wy_send.disabled = false;

    var wy_total = 0;
    for (var i = 0; i < wy_chunks.length; i++) {
      wy_total += wy_chunks[i].length;
    }
    if (!wy_total) {
      wy_setTip('没有录到声音，请重试或直接打字。', 'err');
      return;
    }

    var wy_wav = wy_encodeWav(wy_chunks, wy_rate);
    wy_setTip('正在识别语音（' + (wy_total / wy_rate).toFixed(1) + ' 秒）…');
    wy_send.disabled = true;
    wy_mic.disabled = true;
    wy_input.disabled = true;

    fetch('/api/asr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audio: wy_uint8ToBase64(wy_wav), mime: 'audio/wav' })
    })
      .then(function (wy_res) {
        if (!wy_res.ok) {
          throw new Error('HTTP 状态码 ' + wy_res.status);
        }
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('语音识别接口返回：', wy_data);
        if (wy_data.code !== 0) {
          throw new Error(wy_data.msg || '识别失败');
        }

        var wy_text = (wy_data.data && wy_data.data.text) || '';
        if (!wy_text) {
          wy_setTip('没有识别出文字，请再说一次。', 'err');
          return;
        }
        wy_input.value = wy_input.value
          ? wy_input.value.replace(/\s+$/, '') + ' ' + wy_text
          : wy_text;
        wy_setTip('语音识别完成，已填入输入框，可直接发送。', 'ok');
      })
      .catch(function (wy_err) {
        console.error('语音识别失败：', wy_err.message);
        wy_setTip('语音识别失败：' + wy_err.message, 'err');
      })
      .finally(function () {
        wy_send.disabled = false;
        wy_mic.disabled = false;
        wy_input.disabled = false;
        wy_input.focus();
      });
  }

  wy_mic.addEventListener('click', function () {
    if (wy_recording) {
      wy_stopVoice();
    } else {
      wy_startVoice();
    }
  });

  wy_input.focus();
})();

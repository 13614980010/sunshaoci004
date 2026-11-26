/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：课程实践 · LLM 操作痕迹展示页脚本，串联 AI 客服、知识库、图像识别、语音识别四个演示并记录操作痕迹
 */
(function () {
  'use strict';

  var wy_origin = window.location.origin;

  // 顶部地址栏显示真实访问地址，截图时可直接看到 URL 与学号
  var wy_urlbarText = document.getElementById('wy_urlbar_text');
  if (wy_urlbarText) {
    wy_urlbarText.textContent = window.location.href;
  }

  /* ==================== 通用：操作痕迹 ==================== */
  var wy_traceList = document.getElementById('wy_trace_list');
  var wy_traceClear = document.getElementById('wy_trace_clear');

  function wy_now() {
    var wy_date = new Date();
    function wy_pad(wy_num) {
      return wy_num < 10 ? '0' + wy_num : '' + wy_num;
    }
    return wy_pad(wy_date.getHours()) + ':' + wy_pad(wy_date.getMinutes()) + ':' + wy_pad(wy_date.getSeconds());
  }

  // 每一步操作都写入右侧痕迹栏，同时打印到控制台
  function wy_log(wy_scope, wy_text) {
    var wy_item = document.createElement('li');
    wy_item.className = 'wy_trace_item';

    var wy_time = document.createElement('span');
    wy_time.className = 'wy_trace_time';
    wy_time.textContent = '[' + wy_now() + '] ';

    var wy_scopeTag = document.createElement('span');
    wy_scopeTag.className = 'wy_trace_scope';
    wy_scopeTag.textContent = wy_scope + ' · ';

    wy_item.appendChild(wy_time);
    wy_item.appendChild(wy_scopeTag);
    wy_item.appendChild(document.createTextNode(wy_text));

    wy_traceList.appendChild(wy_item);
    wy_traceList.scrollTop = wy_traceList.scrollHeight;
    console.log('[痕迹] ' + wy_scope + ' ' + wy_text);
  }

  wy_traceClear.addEventListener('click', function () {
    wy_traceList.innerHTML = '';
    console.log('操作痕迹已清空');
  });

  function wy_readBase64(wy_blob) {
    return new Promise(function (wy_resolve, wy_reject) {
      var wy_reader = new FileReader();
      wy_reader.onload = function () {
        var wy_result = String(wy_reader.result || '');
        wy_resolve(wy_result.indexOf(',') !== -1 ? wy_result.split(',')[1] : wy_result);
      };
      wy_reader.onerror = function () {
        wy_reject(new Error('读取文件失败'));
      };
      wy_reader.readAsDataURL(wy_blob);
    });
  }

  function wy_readDataUrl(wy_blob) {
    return new Promise(function (wy_resolve, wy_reject) {
      var wy_reader = new FileReader();
      wy_reader.onload = function () {
        wy_resolve(String(wy_reader.result || ''));
      };
      wy_reader.onerror = function () {
        wy_reject(new Error('读取图片失败'));
      };
      wy_reader.readAsDataURL(wy_blob);
    });
  }

  function wy_formatSize(wy_bytes) {
    if (wy_bytes >= 1024 * 1024) {
      return (wy_bytes / 1024 / 1024).toFixed(2) + ' MB';
    }
    if (wy_bytes >= 1024) {
      return (wy_bytes / 1024).toFixed(1) + ' KB';
    }
    return wy_bytes + ' B';
  }

  /* ==================== 01 AI 客服（硅基流动 / 七牛切换） ==================== */
  var wy_provider = document.getElementById('wy_provider');
  var wy_chatHint = document.getElementById('wy_chat_hint');
  var wy_chatList = document.getElementById('wy_chat_list');
  var wy_chatInput = document.getElementById('wy_chat_input');
  var wy_chatSend = document.getElementById('wy_chat_send');

  var wy_providerNames = {
    siliconflow: '硅基流动',
    qiniu: '七牛云'
  };
  var wy_history = [];
  var wy_chatBusy = false;

  function wy_currentProvider() {
    return wy_provider.value in wy_providerNames ? wy_provider.value : 'siliconflow';
  }

  function wy_updateChatHint() {
    wy_chatHint.textContent = '接口：POST ' + wy_origin + '/api/chat · 当前平台：' +
      wy_providerNames[wy_currentProvider()];
  }

  function wy_addBubble(wy_role, wy_text, wy_type) {
    var wy_bubble = document.createElement('div');
    wy_bubble.className = 'wy_bubble wy_bubble--' + (wy_type || (wy_role === 'user' ? 'user' : 'ai'));
    wy_bubble.textContent = wy_text;
    wy_chatList.appendChild(wy_bubble);
    wy_chatList.scrollTop = wy_chatList.scrollHeight;
    return wy_bubble;
  }

  function wy_sendChat() {
    var wy_text = wy_chatInput.value.trim();
    if (!wy_text || wy_chatBusy) {
      return;
    }

    wy_addBubble('user', wy_text);
    wy_history.push({ role: 'user', content: wy_text });
    wy_chatInput.value = '';
    wy_chatBusy = true;
    wy_chatSend.disabled = true;

    var wy_loading = wy_addBubble('assistant', '正在思考…');
    wy_log('AI 客服', '向「' + wy_providerNames[wy_currentProvider()] + '」提问：' + wy_text);

    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: wy_currentProvider(), messages: wy_history.slice(-20) })
    })
      .then(function (wy_res) {
        if (!wy_res.ok) {
          throw new Error('HTTP 状态码 ' + wy_res.status);
        }
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('LLM 痕迹页 · 客服接口返回：', wy_data);
        if (wy_data.code !== 0) {
          throw new Error(wy_data.msg || '接口返回失败');
        }

        var wy_reply = (wy_data.data && wy_data.data.reply) || '（模型返回了空内容）';
        wy_loading.textContent = wy_reply;
        wy_loading.className = 'wy_bubble wy_bubble--ai';
        wy_history.push({ role: 'assistant', content: wy_reply });

        var wy_label = (wy_data.data && wy_data.data.providerLabel) || wy_providerNames[wy_currentProvider()];
        wy_log('AI 客服', wy_label + ' 回复成功（' + ((wy_data.data && wy_data.data.model) || '-') +
          '）：' + wy_reply.slice(0, 40) + (wy_reply.length > 40 ? '…' : ''));
      })
      .catch(function (wy_err) {
        console.error('客服请求失败：', wy_err.message);
        wy_loading.textContent = '请求失败：' + wy_err.message;
        wy_loading.className = 'wy_bubble wy_bubble--err';
        wy_log('AI 客服', '请求失败：' + wy_err.message);
      })
      .finally(function () {
        wy_chatBusy = false;
        wy_chatSend.disabled = false;
        wy_chatInput.focus();
      });
  }

  wy_chatSend.addEventListener('click', wy_sendChat);

  wy_chatInput.addEventListener('keydown', function (wy_event) {
    if (wy_event.key === 'Enter' && !wy_event.shiftKey && !wy_event.isComposing) {
      wy_event.preventDefault();
      wy_sendChat();
    }
  });

  wy_provider.addEventListener('change', function () {
    wy_updateChatHint();
    wy_log('AI 客服', '切换 AI 平台为「' + wy_providerNames[wy_currentProvider()] + '」，可继续对话');
    wy_chatInput.focus();
  });

  /* ==================== 02 知识库（上传 + RAG 问答） ==================== */
  var wy_kbFile = document.getElementById('wy_kb_file');
  var wy_kbHint = document.getElementById('wy_kb_hint');
  var wy_kbQuestion = document.getElementById('wy_kb_question');
  var wy_kbAsk = document.getElementById('wy_kb_ask');
  var wy_kbAnswer = document.getElementById('wy_kb_answer');
  var wy_kbSources = document.getElementById('wy_kb_sources');

  function wy_refreshKbHint() {
    fetch('/api/kb/docs')
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('知识库文档列表接口返回：', wy_data);
        if (wy_data.code !== 0) {
          throw new Error(wy_data.msg || '获取文档失败');
        }
        wy_kbHint.textContent = '接口：POST ' + wy_origin + '/api/kb/upload · 文档 ' +
          wy_data.data.total + ' 个 · 片段 ' + wy_data.data.totalChunks + ' 个';
      })
      .catch(function (wy_err) {
        console.error('知识库文档列表获取失败：', wy_err.message);
        wy_kbHint.textContent = '接口：POST ' + wy_origin + '/api/kb/upload · GET ' +
          wy_origin + '/api/kb/docs';
      });
  }

  function wy_uploadKbFiles(wy_files) {
    var wy_list = Array.prototype.slice.call(wy_files || []);
    if (!wy_list.length) {
      return;
    }

    var wy_index = 0;

    function wy_next() {
      if (wy_index >= wy_list.length) {
        wy_refreshKbHint();
        return;
      }

      var wy_item = wy_list[wy_index++];
      wy_kbHint.textContent = '正在上传并解析 ' + wy_item.name + '（' + wy_index + '/' + wy_list.length + '）…';
      wy_log('知识库', '上传文件：' + wy_item.name + '（' + wy_formatSize(wy_item.size) + '）');

      wy_readBase64(wy_item)
        .then(function (wy_base64) {
          return fetch('/api/kb/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: wy_item.name, data: wy_base64 })
          });
        })
        .then(function (wy_res) {
          return wy_res.json();
        })
        .then(function (wy_data) {
          console.log('知识库上传接口返回（' + wy_item.name + '）：', wy_data);
          if (wy_data.code !== 0) {
            throw new Error(wy_data.msg || '上传失败');
          }
          wy_log('知识库', '解析完成：' + wy_item.name + ' · ' + wy_data.data.chars + ' 字 · ' +
            wy_data.data.chunks + ' 个片段');
          return wy_next();
        })
        .catch(function (wy_err) {
          console.error('知识库上传失败（' + wy_item.name + '）：', wy_err.message);
          wy_log('知识库', '上传失败：' + wy_item.name + ' · ' + wy_err.message);
          wy_next();
        });
    }

    wy_next();
  }

  wy_kbFile.addEventListener('change', function () {
    wy_uploadKbFiles(wy_kbFile.files);
    wy_kbFile.value = '';
  });

  function wy_askKb() {
    var wy_text = wy_kbQuestion.value.trim();
    if (!wy_text) {
      wy_kbAnswer.className = 'wy_result wy_result--err';
      wy_kbAnswer.textContent = '请先输入问题。';
      wy_kbQuestion.focus();
      return;
    }

    wy_kbAsk.disabled = true;
    wy_kbAnswer.className = 'wy_result';
    wy_kbAnswer.textContent = '正在检索知识库…';
    wy_kbSources.innerHTML = '';
    wy_log('知识库', '提问：' + wy_text);

    fetch('/api/kb/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: wy_text })
    })
      .then(function (wy_res) {
        if (!wy_res.ok) {
          throw new Error('HTTP 状态码 ' + wy_res.status);
        }
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('知识库问答接口返回：', wy_data);
        if (wy_data.code !== 0) {
          throw new Error(wy_data.msg || '问答失败');
        }

        var wy_reply = wy_data.data.reply || '（模型没有返回内容）';
        wy_kbAnswer.textContent = wy_reply;

        wy_data.data.sources.forEach(function (wy_source, wy_index) {
          var wy_box = document.createElement('div');
          wy_box.className = 'wy_source';

          var wy_head = document.createElement('span');
          wy_head.className = 'wy_source_head';
          wy_head.textContent = '【资料' + (wy_index + 1) + '】' + wy_source.doc +
            ' 第 ' + wy_source.seq + ' 段 · 匹配分 ' + wy_source.score;

          wy_box.appendChild(wy_head);
          wy_box.appendChild(document.createTextNode(wy_source.snippet));
          wy_kbSources.appendChild(wy_box);
        });

        wy_log('知识库', '回答完成 · 命中 ' + wy_data.data.sources.length + ' 个片段 · 平台 ' +
          (wy_data.data.providerLabel || '-'));
      })
      .catch(function (wy_err) {
        console.error('知识库问答失败：', wy_err.message);
        wy_kbAnswer.className = 'wy_result wy_result--err';
        wy_kbAnswer.textContent = '问答失败：' + wy_err.message;
        wy_log('知识库', '问答失败：' + wy_err.message);
      })
      .finally(function () {
        wy_kbAsk.disabled = false;
        wy_kbQuestion.focus();
      });
  }

  wy_kbAsk.addEventListener('click', wy_askKb);

  wy_kbQuestion.addEventListener('keydown', function (wy_event) {
    if (wy_event.key === 'Enter' && !wy_event.shiftKey && !wy_event.isComposing) {
      wy_event.preventDefault();
      wy_askKb();
    }
  });

  /* ==================== 03 图像识别 ==================== */
  var wy_visionFile = document.getElementById('wy_vision_file');
  var wy_visionRun = document.getElementById('wy_vision_run');
  var wy_visionPreview = document.getElementById('wy_vision_preview');
  var wy_visionAnswer = document.getElementById('wy_vision_answer');
  var wy_visionHint = document.getElementById('wy_vision_hint');

  var wy_visionImage = null;

  wy_visionFile.addEventListener('change', function () {
    var wy_file = wy_visionFile.files && wy_visionFile.files[0];
    if (!wy_file) {
      return;
    }

    if (wy_file.size > 8 * 1024 * 1024) {
      wy_visionImage = null;
      wy_visionPreview.hidden = true;
      wy_visionAnswer.className = 'wy_result wy_result--flex wy_result--err';
      wy_visionAnswer.textContent = '图片超过 8MB，请换一张更小的图片。';
      wy_visionRun.disabled = true;
      return;
    }

    wy_visionImage = wy_file;
    wy_visionPreview.src = URL.createObjectURL(wy_file);
    wy_visionPreview.hidden = false;
    wy_visionRun.disabled = false;
    wy_visionHint.textContent = '接口：POST ' + wy_origin + '/api/vision · 已选择 ' +
      wy_file.name + ' · ' + wy_formatSize(wy_file.size);
    wy_visionAnswer.className = 'wy_result wy_result--flex';
    wy_visionAnswer.textContent = '图片已就绪，点击「开始识别」。';
    wy_log('图像识别', '选择图片：' + wy_file.name + '（' + wy_formatSize(wy_file.size) + '）');
  });

  wy_visionRun.addEventListener('click', function () {
    if (!wy_visionImage) {
      return;
    }

    wy_visionRun.disabled = true;
    wy_visionAnswer.className = 'wy_result wy_result--flex';
    wy_visionAnswer.textContent = '正在请求视觉模型识别图片…';
    wy_log('图像识别', '请求 POST /api/vision（模型 Qwen3-VL）');

    wy_readDataUrl(wy_visionImage)
      .then(function (wy_dataUrl) {
        return fetch('/api/vision', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: wy_dataUrl })
        });
      })
      .then(function (wy_res) {
        if (!wy_res.ok) {
          throw new Error('HTTP 状态码 ' + wy_res.status);
        }
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('图像识别接口返回：', wy_data);
        if (wy_data.code !== 0) {
          throw new Error(wy_data.msg || '识别失败');
        }

        wy_visionAnswer.textContent = wy_data.data.reply || '（模型没有返回内容）';
        wy_visionHint.textContent = '接口：POST ' + wy_origin + '/api/vision · 识别完成 · ' +
          wy_data.data.model;
        wy_log('图像识别', '识别成功（' + wy_data.data.model + '）：' +
          String(wy_data.data.reply || '').slice(0, 40) + '…');
      })
      .catch(function (wy_err) {
        console.error('图像识别失败：', wy_err.message);
        wy_visionAnswer.className = 'wy_result wy_result--flex wy_result--err';
        wy_visionAnswer.textContent = '识别失败：' + wy_err.message;
        wy_log('图像识别', '识别失败：' + wy_err.message);
      })
      .finally(function () {
        wy_visionRun.disabled = false;
      });
  });

  /* ==================== 04 语音识别（七牛 ASR） ==================== */
  var wy_asrBtn = document.getElementById('wy_asr_btn');
  var wy_asrHint = document.getElementById('wy_asr_hint');
  var wy_asrAnswer = document.getElementById('wy_asr_answer');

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
    wy_asrHint.textContent = '正在聆听 00:' + wy_pad + '，再次点击麦克风结束并识别';
    if (Date.now() - wy_startTime >= wy_MAX_RECORD) {
      wy_stopAsr();
    }
  }

  function wy_startAsr() {
    if (!window.isSecureContext) {
      wy_asrHint.textContent = '语音输入需要 https 或 localhost 环境，请用 http://localhost:8806/llm-trace.html 访问。';
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      wy_asrHint.textContent = '当前浏览器不支持录音，请换用 Chrome 或 Edge。';
      return;
    }

    wy_asrBtn.disabled = true;
    wy_asrHint.textContent = '正在请求麦克风权限，请点击“允许”…';

    // 无麦克风时 getUserMedia 可能永不返回，12 秒后给出明确提示
    var wy_settled = false;
    var wy_timeout = setTimeout(function () {
      if (wy_settled) {
        return;
      }
      wy_settled = true;
      wy_asrBtn.disabled = false;
      wy_asrHint.textContent = '没有收到麦克风响应：请检查是否连接麦克风，或把浏览器站点设置中的麦克风改为“允许”后刷新。';
      wy_log('语音识别', '麦克风无响应（12 秒超时）');
    }, 12000);

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(function (wy_mediaStream) {
        if (wy_settled) {
          wy_mediaStream.getTracks().forEach(function (wy_track) {
            wy_track.stop();
          });
          return;
        }
        wy_settled = true;
        clearTimeout(wy_timeout);
        wy_asrBtn.disabled = false;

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
        wy_asrBtn.className = 'wy_mic wy_mic--on';
        wy_asrHint.textContent = '正在聆听 00:00，再次点击麦克风结束并识别';
        wy_asrAnswer.className = 'wy_result';
        wy_asrAnswer.textContent = '录音中…';
        wy_timer = setInterval(wy_tick, 200);
        wy_log('语音识别', '开始录音');
      })
      .catch(function (wy_err) {
        wy_settled = true;
        clearTimeout(wy_timeout);
        wy_asrBtn.disabled = false;
        wy_asrBtn.className = 'wy_mic';
        console.error('麦克风获取失败：', wy_err.name, wy_err.message);

        var wy_name = wy_err.name || '';
        if (wy_name === 'NotAllowedError' || wy_name === 'SecurityError') {
          wy_asrHint.textContent = '麦克风权限被拒绝：请把站点设置中的麦克风改为“允许”后刷新页面。';
        } else if (wy_name === 'NotFoundError' || wy_name === 'DevicesNotFoundError') {
          wy_asrHint.textContent = '没有检测到麦克风设备，请连接麦克风后重试。';
        } else if (wy_name === 'NotReadableError' || wy_name === 'TrackStartError') {
          wy_asrHint.textContent = '麦克风被其他程序占用，请关闭占用麦克风的程序后重试。';
        } else {
          wy_asrHint.textContent = '无法访问麦克风：' + wy_err.message;
        }
        wy_log('语音识别', '麦克风不可用：' + (wy_name || wy_err.message));
      });
  }

  function wy_stopAsr() {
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

    wy_asrBtn.className = 'wy_mic';

    var wy_total = 0;
    for (var i = 0; i < wy_chunks.length; i++) {
      wy_total += wy_chunks[i].length;
    }
    if (!wy_total) {
      wy_asrHint.textContent = '没有录到声音，请重试。';
      wy_asrAnswer.textContent = '没有录到声音，请重试。';
      wy_log('语音识别', '录音为空，未发送');
      return;
    }

    var wy_seconds = (wy_total / wy_rate).toFixed(1);
    var wy_wav = wy_encodeWav(wy_chunks, wy_rate);
    wy_asrHint.textContent = '正在识别语音（' + wy_seconds + ' 秒）…';
    wy_asrAnswer.className = 'wy_result';
    wy_asrAnswer.textContent = '录音结束，正在请求七牛 ASR 识别…';
    wy_asrBtn.disabled = true;
    wy_log('语音识别', '录音结束（' + wy_seconds + ' 秒），请求 POST /api/asr');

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
          wy_asrAnswer.textContent = '没有识别出文字，请再说一次。';
          wy_log('语音识别', '识别结果为空');
          return;
        }

        wy_asrAnswer.textContent = wy_text;
        wy_asrHint.textContent = '接口：POST ' + wy_origin + '/api/asr · 识别完成 · ' +
          (wy_data.data.model || 'qwen-audio-asr');
        wy_log('语音识别', '识别成功：' + wy_text.slice(0, 40) + (wy_text.length > 40 ? '…' : ''));
      })
      .catch(function (wy_err) {
        console.error('语音识别失败：', wy_err.message);
        wy_asrAnswer.className = 'wy_result wy_result--err';
        wy_asrAnswer.textContent = '识别失败：' + wy_err.message;
        wy_log('语音识别', '识别失败：' + wy_err.message);
      })
      .finally(function () {
        wy_asrBtn.disabled = false;
        wy_asrHint.textContent = '接口：POST ' + wy_origin + '/api/asr · 单次最长 60 秒';
      });
  }

  wy_asrBtn.addEventListener('click', function () {
    if (wy_recording) {
      wy_stopAsr();
    } else {
      wy_startAsr();
    }
  });

  /* ==================== 初始化 ==================== */
  wy_updateChatHint();
  wy_refreshKbHint();
  wy_log('系统', '页面就绪：四项演示可依次操作，右侧异步记录每一步');
  wy_chatInput.focus();
})();

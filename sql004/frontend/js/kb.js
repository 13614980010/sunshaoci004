/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：知识库上传、文档管理与 RAG 问答，接口返回数据输出到浏览器控制台
 */
(function () {
  'use strict';

  var wy_status = document.getElementById('wy_status');
  var wy_drop = document.getElementById('wy_drop');
  var wy_file = document.getElementById('wy_file');
  var wy_docs = document.getElementById('wy_docs');
  var wy_summary = document.getElementById('wy_summary');
  var wy_question = document.getElementById('wy_question');
  var wy_ask = document.getElementById('wy_ask');
  var wy_answer = document.getElementById('wy_answer');
  var wy_sources = document.getElementById('wy_sources');

  var wy_busy = false;

  function wy_setStatus(wy_text, wy_type) {
    wy_status.textContent = wy_text;
    wy_status.className = 'wy_status' + (wy_type ? ' wy_status--' + wy_type : '');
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

  // 顶部接口链接显示完整地址
  ['wy_api_upload', 'wy_api_docs', 'wy_api_ask'].forEach(function (wy_id) {
    var wy_link = document.getElementById(wy_id);
    if (wy_link) {
      wy_link.textContent = wy_link.textContent.trim();
    }
  });

  // ---------- 文档列表 ----------
  function wy_loadDocs() {
    return fetch('/api/kb/docs')
      .then(function (wy_res) {
        if (!wy_res.ok) {
          throw new Error('HTTP 状态码 ' + wy_res.status);
        }
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('知识库文档列表接口返回：', wy_data);
        if (wy_data.code !== 0) {
          throw new Error(wy_data.msg || '接口返回失败');
        }

        wy_docs.innerHTML = '';
        var wy_list = wy_data.data.list;
        wy_summary.textContent = '共 ' + wy_data.data.total + ' 个文档，' +
          wy_data.data.totalChunks + ' 个知识片段';

        if (!wy_list.length) {
          var wy_empty = document.createElement('li');
          wy_empty.className = 'wy_doc';
          wy_empty.textContent = '还没有文档，先上传一个吧';
          wy_docs.appendChild(wy_empty);
          return;
        }

        wy_list.forEach(function (wy_doc) {
          var wy_item = document.createElement('li');
          wy_item.className = 'wy_doc';

          var wy_info = document.createElement('div');
          wy_info.className = 'wy_doc_info';

          var wy_name = document.createElement('span');
          wy_name.className = 'wy_doc_name';
          wy_name.textContent = wy_doc.wy_name;

          var wy_meta = document.createElement('span');
          wy_meta.className = 'wy_doc_meta';
          wy_meta.textContent = '.' + wy_doc.wy_type + ' · ' + wy_formatSize(wy_doc.wy_size) +
            ' · ' + wy_doc.wy_chars + ' 字 · ' + wy_doc.wy_chunks + ' 个片段 · ' + wy_doc.wy_time;

          wy_info.appendChild(wy_name);
          wy_info.appendChild(wy_meta);

          var wy_del = document.createElement('button');
          wy_del.className = 'wy_doc_del';
          wy_del.type = 'button';
          wy_del.textContent = '删除';
          wy_del.addEventListener('click', function () {
            wy_deleteDoc(wy_doc);
          });

          wy_item.appendChild(wy_info);
          wy_item.appendChild(wy_del);
          wy_docs.appendChild(wy_item);
        });
      })
      .catch(function (wy_err) {
        console.error('文档列表加载失败：', wy_err.message);
        wy_summary.textContent = '文档列表加载失败：' + wy_err.message;
      });
  }

  function wy_deleteDoc(wy_doc) {
    if (!window.confirm('确定删除「' + wy_doc.wy_name + '」及其 ' + wy_doc.wy_chunks + ' 个片段吗？')) {
      return;
    }

    wy_setStatus('正在删除 ' + wy_doc.wy_name + '…');
    fetch('/api/kb/docs/' + wy_doc.wy_id, { method: 'DELETE' })
      .then(function (wy_res) {
        return wy_res.json();
      })
      .then(function (wy_data) {
        console.log('删除文档接口返回：', wy_data);
        if (wy_data.code !== 0) {
          throw new Error(wy_data.msg || '删除失败');
        }
        wy_setStatus('已删除「' + wy_doc.wy_name + '」', 'ok');
        return wy_loadDocs();
      })
      .catch(function (wy_err) {
        console.error('删除失败：', wy_err.message);
        wy_setStatus('删除失败：' + wy_err.message, 'err');
      });
  }

  // ---------- 上传 ----------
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

  function wy_uploadFiles(wy_files) {
    var wy_list = Array.prototype.slice.call(wy_files || []);
    if (!wy_list.length || wy_busy) {
      return;
    }

    wy_busy = true;
    var wy_index = 0;

    function wy_next() {
      if (wy_index >= wy_list.length) {
        wy_busy = false;
        wy_setStatus('全部上传完成', 'ok');
        return wy_loadDocs();
      }

      var wy_item = wy_list[wy_index++];
      wy_setStatus('正在上传 ' + wy_item.name + '（' + wy_index + '/' + wy_list.length + '）…');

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
          console.log('上传接口返回（' + wy_item.name + '）：', wy_data);
          if (wy_data.code !== 0) {
            throw new Error(wy_data.msg || '上传失败');
          }
          wy_setStatus('「' + wy_item.name + '」解析完成：' + wy_data.data.chars + ' 字，' +
            wy_data.data.chunks + ' 个片段', 'ok');
          return wy_loadDocs();
        })
        .then(wy_next)
        .catch(function (wy_err) {
          console.error('上传失败（' + wy_item.name + '）：', wy_err.message);
          wy_setStatus('「' + wy_item.name + '」上传失败：' + wy_err.message, 'err');
          wy_next();
        });
    }

    wy_next();
  }

  wy_file.addEventListener('change', function () {
    wy_uploadFiles(wy_file.files);
    wy_file.value = '';
  });

  ['dragenter', 'dragover'].forEach(function (wy_eventName) {
    wy_drop.addEventListener(wy_eventName, function (wy_event) {
      wy_event.preventDefault();
      wy_drop.classList.add('wy_drop--over');
    });
  });

  ['dragleave', 'drop'].forEach(function (wy_eventName) {
    wy_drop.addEventListener(wy_eventName, function (wy_event) {
      wy_event.preventDefault();
      wy_drop.classList.remove('wy_drop--over');
    });
  });

  wy_drop.addEventListener('drop', function (wy_event) {
    wy_uploadFiles(wy_event.dataTransfer && wy_event.dataTransfer.files);
  });

  // ---------- 问答 ----------
  function wy_askQuestion() {
    var wy_text = wy_question.value.trim();
    if (!wy_text) {
      wy_setStatus('请先输入问题', 'err');
      wy_question.focus();
      return;
    }

    wy_ask.disabled = true;
    wy_setStatus('正在检索知识库并请求大模型…');
    wy_answer.className = 'wy_answer';
    wy_answer.textContent = '正在检索知识库…';
    wy_sources.innerHTML = '';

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

        wy_answer.textContent = wy_data.data.reply || '（模型没有返回内容）';
        wy_setStatus('回答完成 · 平台 ' + (wy_data.data.providerLabel || '-') +
          ' · 命中 ' + wy_data.data.sources.length + ' 个片段', 'ok');

        wy_data.data.sources.forEach(function (wy_source, wy_index) {
          var wy_box = document.createElement('div');
          wy_box.className = 'wy_source';

          var wy_head = document.createElement('span');
          wy_head.className = 'wy_source_head';
          wy_head.textContent = '【资料' + (wy_index + 1) + '】' + wy_source.doc +
            ' 第 ' + wy_source.seq + ' 段 · 匹配分 ' + wy_source.score;

          wy_box.appendChild(wy_head);
          wy_box.appendChild(document.createTextNode(wy_source.snippet));
          wy_sources.appendChild(wy_box);
        });
      })
      .catch(function (wy_err) {
        console.error('知识库问答失败：', wy_err.message);
        wy_answer.className = 'wy_answer wy_answer--err';
        wy_answer.textContent = '问答失败：' + wy_err.message;
        wy_setStatus('问答失败：' + wy_err.message, 'err');
      })
      .finally(function () {
        wy_ask.disabled = false;
        wy_question.focus();
      });
  }

  wy_ask.addEventListener('click', wy_askQuestion);

  wy_question.addEventListener('keydown', function (wy_event) {
    if (wy_event.key === 'Enter' && !wy_event.shiftKey) {
      wy_event.preventDefault();
      wy_askQuestion();
    }
  });

  wy_loadDocs();
})();

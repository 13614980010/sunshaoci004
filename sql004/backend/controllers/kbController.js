/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：知识库（RAG）接口：文件上传解析、文档管理、基于知识库的问答
 */
const wy_pool = require('../config/db');
const { wy_parseDocument } = require('../utils/wy_parse');
const { wy_chunkText, wy_retrieve } = require('../utils/wy_rag');

const wy_ALLOWED_TYPES = ['txt', 'md', 'doc', 'docx', 'pdf', 'ppt', 'pptx'];
const wy_MAX_BYTES = 10 * 1024 * 1024;

const wy_PROVIDERS = {
  siliconflow: {
    label: '硅基流动',
    key: () => process.env.SILICONFLOW_API_KEY,
    base: () => process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1',
    model: () => process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash'
  },
  qiniu: {
    label: '七牛云',
    key: () => process.env.QINIU_API_KEY,
    base: () => process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1',
    model: () => process.env.QINIU_MODEL || 'qiniu/conatus-free'
  }
};

const wy_KB_SYSTEM = '你是「中华美食街」的知识库问答助手。请严格依据提供的资料回答，不要编造资料以外的信息；资料中没有的内容，直接回答“资料中未找到相关内容，建议咨询人工客服”。回答使用简洁中文，不超过 200 字。';

// 上传文件：base64 → 解析文本 → 切片入库
const wy_kbUpload = async (req, res) => {
  const wy_body = req.body || {};
  const wy_name = String(wy_body.name || '').trim();
  const wy_data = wy_body.data;

  if (!wy_name) {
    return res.json({ code: 1, msg: '缺少文件名 name', data: null });
  }
  if (typeof wy_data !== 'string' || !wy_data.trim()) {
    return res.json({ code: 1, msg: '缺少文件内容 data（base64）', data: null });
  }

  const wy_ext = (wy_name.split('.').pop() || '').toLowerCase();
  if (!wy_ALLOWED_TYPES.includes(wy_ext)) {
    return res.json({
      code: 1,
      msg: '不支持的文件类型：.' + wy_ext + '，仅支持 ' + wy_ALLOWED_TYPES.join(' / '),
      data: null
    });
  }

  let wy_buf;
  try {
    wy_buf = Buffer.from(wy_data, 'base64');
  } catch (wy_err) {
    return res.json({ code: 1, msg: '文件 base64 解码失败', data: null });
  }
  if (!wy_buf.length) {
    return res.json({ code: 1, msg: '文件内容为空', data: null });
  }
  if (wy_buf.length > wy_MAX_BYTES) {
    return res.json({ code: 1, msg: '文件过大，请控制在 10MB 以内', data: null });
  }

  let wy_text;
  try {
    wy_text = await wy_parseDocument(wy_buf, wy_ext);
  } catch (wy_err) {
    console.error('[知识库解析失败] ' + wy_name + '：' + wy_err.message);
    return res.json({ code: 1, msg: '文件解析失败：' + wy_err.message, data: null });
  }

  wy_text = String(wy_text || '').trim();
  if (!wy_text) {
    return res.json({ code: 1, msg: '未从文件中解析出文本内容', data: null });
  }

  const wy_chunks = wy_chunkText(wy_text, 400, 60);
  if (!wy_chunks.length) {
    return res.json({ code: 1, msg: '文本切片失败，请检查文件内容', data: null });
  }

  try {
    const [wy_docResult] = await wy_pool.query(
      'INSERT INTO wy_kb_doc (wy_name, wy_type, wy_size, wy_chars, wy_chunks) VALUES (?, ?, ?, ?, ?)',
      [wy_name, wy_ext, wy_buf.length, wy_text.length, wy_chunks.length]
    );
    const wy_docId = wy_docResult.insertId;

    const wy_rows = wy_chunks.map((wy_content, wy_index) => [wy_docId, wy_index + 1, wy_content]);
    await wy_pool.query('INSERT INTO wy_kb_chunk (wy_doc_id, wy_seq, wy_content) VALUES ?', [wy_rows]);

    console.log('[知识库上传] ' + wy_name + ' 解析 ' + wy_text.length + ' 字，切片 ' + wy_chunks.length + ' 个，文档 ID=' + wy_docId);

    res.json({
      code: 0,
      msg: '上传并解析成功',
      data: {
        id: wy_docId,
        name: wy_name,
        type: wy_ext,
        size: wy_buf.length,
        chars: wy_text.length,
        chunks: wy_chunks.length,
        preview: wy_text.slice(0, 120)
      }
    });
  } catch (wy_err) {
    console.error('[知识库入库失败] ' + wy_err.message);
    res.json({ code: 1, msg: '入库失败：' + wy_err.message, data: null });
  }
};

// 文档列表
const wy_kbDocs = async (req, res) => {
  try {
    const [wy_rows] = await wy_pool.query(
      `SELECT wy_id, wy_name, wy_type, wy_size, wy_chars, wy_chunks,
              DATE_FORMAT(wy_created_at, '%Y-%m-%d %H:%i:%s') AS wy_time
         FROM wy_kb_doc
        ORDER BY wy_id DESC`
    );
    const wy_totalChunks = wy_rows.reduce((wy_sum, wy_row) => wy_sum + Number(wy_row.wy_chunks || 0), 0);
    res.json({ code: 0, msg: '查询成功', data: { total: wy_rows.length, totalChunks: wy_totalChunks, list: wy_rows } });
  } catch (wy_err) {
    console.error('[知识库列表失败] ' + wy_err.message);
    res.json({ code: 1, msg: '查询失败：' + wy_err.message, data: { total: 0, totalChunks: 0, list: [] } });
  }
};

// 删除文档及其切片
const wy_kbDelete = async (req, res) => {
  const wy_id = Number(req.params.id);
  if (!wy_id) {
    return res.json({ code: 1, msg: '文档 id 不合法', data: null });
  }

  try {
    const [wy_chunkResult] = await wy_pool.query('DELETE FROM wy_kb_chunk WHERE wy_doc_id = ?', [wy_id]);
    const [wy_docResult] = await wy_pool.query('DELETE FROM wy_kb_doc WHERE wy_id = ?', [wy_id]);
    if (!wy_docResult.affectedRows) {
      return res.json({ code: 1, msg: '文档不存在或已删除', data: null });
    }
    console.log('[知识库删除] 文档 ID=' + wy_id + '，同时删除切片 ' + wy_chunkResult.affectedRows + ' 个');
    res.json({ code: 0, msg: '删除成功', data: { id: wy_id, removedChunks: wy_chunkResult.affectedRows } });
  } catch (wy_err) {
    console.error('[知识库删除失败] ' + wy_err.message);
    res.json({ code: 1, msg: '删除失败：' + wy_err.message, data: null });
  }
};

// 基于知识库问答：检索片段 → 拼接提示词 → 调大模型
const wy_kbAsk = async (req, res) => {
  const wy_body = req.body || {};
  const wy_question = String(wy_body.question || '').trim();
  const wy_providerKey = wy_PROVIDERS[wy_body.provider] ? wy_body.provider : 'siliconflow';
  const wy_topK = Math.min(Math.max(Number(wy_body.topK) || 4, 1), 8);

  if (!wy_question) {
    return res.json({ code: 1, msg: '请输入要提问的内容 question', data: null });
  }

  try {
    const [wy_chunkRows] = await wy_pool.query(
      `SELECT c.wy_id, c.wy_doc_id, c.wy_seq, c.wy_content, d.wy_name
         FROM wy_kb_chunk c
         JOIN wy_kb_doc d ON d.wy_id = c.wy_doc_id
        ORDER BY c.wy_id ASC
        LIMIT 4000`
    );

    if (!wy_chunkRows.length) {
      return res.json({ code: 1, msg: '知识库为空，请先上传文档', data: { sources: [] } });
    }

    const wy_hits = wy_retrieve(wy_chunkRows, wy_question, wy_topK);
    const wy_context = wy_hits.length
      ? wy_hits.map((wy_hit, wy_index) =>
        '【资料' + (wy_index + 1) + '｜' + wy_hit.wy_name + ' 第' + wy_hit.wy_seq + '段】\n' + wy_hit.wy_content
      ).join('\n\n')
      : '（未检索到相关资料）';

    const wy_messages = [
      { role: 'system', content: wy_KB_SYSTEM },
      { role: 'user', content: '【资料】\n' + wy_context + '\n\n【问题】' + wy_question }
    ];

    const wy_provider = wy_PROVIDERS[wy_providerKey];
    const wy_key = wy_provider.key();
    if (!wy_key) {
      return res.json({ code: 1, msg: '服务端未配置 ' + wy_providerKey + ' 的 API Key', data: null });
    }

    const wy_payload = {
      model: wy_provider.model(),
      messages: wy_messages,
      temperature: 0.3,
      max_tokens: 800
    };

    console.log('[知识库问答] 发送给大模型（' + wy_provider.label + '）：\n' + JSON.stringify(wy_payload, null, 2));

    const wy_resp = await fetch(wy_provider.base() + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + wy_key
      },
      body: JSON.stringify(wy_payload),
      signal: AbortSignal.timeout(60000)
    });

    const wy_raw = await wy_resp.text();
    console.log('[知识库问答] 接收自大模型：\n' + wy_raw.slice(0, 4000));

    let wy_json = null;
    try {
      wy_json = JSON.parse(wy_raw);
    } catch (wy_parseErr) {
      wy_json = null;
    }

    if (!wy_resp.ok) {
      let wy_detail = 'HTTP ' + wy_resp.status;
      if (wy_json && wy_json.error) {
        wy_detail = typeof wy_json.error === 'string' ? wy_json.error : (wy_json.error.message || JSON.stringify(wy_json.error));
      } else if (wy_json && wy_json.message) {
        wy_detail = String(wy_json.message);
      }
      throw new Error(wy_detail);
    }

    const wy_reply = (wy_json.choices && wy_json.choices[0] && wy_json.choices[0].message &&
      wy_json.choices[0].message.content) || '';

    res.json({
      code: 0,
      msg: '问答成功',
      data: {
        question: wy_question,
        reply: wy_reply,
        provider: wy_providerKey,
        providerLabel: wy_provider.label,
        model: wy_json.model || wy_payload.model,
        usage: wy_json.usage || null,
        sources: wy_hits.map((wy_hit) => ({
          id: wy_hit.wy_id,
          doc: wy_hit.wy_name,
          seq: wy_hit.wy_seq,
          score: wy_hit.wy_score,
          snippet: wy_hit.wy_content.slice(0, 160)
        }))
      }
    });
  } catch (wy_err) {
    console.error('[知识库问答失败] ' + wy_err.message);
    res.json({ code: 1, msg: '问答失败：' + wy_err.message, data: null });
  }
};

module.exports = { wy_kbUpload, wy_kbDocs, wy_kbDelete, wy_kbAsk };

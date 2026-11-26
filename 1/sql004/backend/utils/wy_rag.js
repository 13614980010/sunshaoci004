/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：知识库切片与检索（轻量级中文 bigram 打分，不依赖向量库）
 */

// 把长文本切成约 400 字的片段，片段间保留 60 字重叠，避免答案被切断
const wy_chunkText = (wy_text, wy_size = 400, wy_overlap = 60) => {
  const wy_clean = String(wy_text || '')
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!wy_clean) {
    return [];
  }

  const wy_paragraphs = wy_clean.split('\n')
    .map((wy_line) => wy_line.trim())
    .filter((wy_line) => wy_line.length > 0);

  const wy_chunks = [];
  let wy_current = '';

  const wy_flush = () => {
    if (wy_current.trim()) {
      wy_chunks.push(wy_current.trim());
    }
    wy_current = '';
  };

  for (const wy_para of wy_paragraphs) {
    if (wy_para.length > wy_size) {
      wy_flush();
      let wy_start = 0;
      while (wy_start < wy_para.length) {
        wy_chunks.push(wy_para.slice(wy_start, wy_start + wy_size));
        wy_start += wy_size - wy_overlap;
      }
      continue;
    }

    const wy_candidate = wy_current ? wy_current + '\n' + wy_para : wy_para;
    if (wy_candidate.length > wy_size) {
      wy_flush();
      wy_current = wy_para;
    } else {
      wy_current = wy_candidate;
    }
  }
  wy_flush();

  return wy_chunks;
};

// 中文按二字词、英文按单词切分，用于片段打分
const wy_tokenize = (wy_text) => {
  const wy_lower = String(wy_text || '').toLowerCase();
  const wy_tokens = new Set();

  const wy_words = wy_lower.match(/[a-z0-9]{2,}/g) || [];
  wy_words.forEach((wy_word) => wy_tokens.add(wy_word));

  const wy_cjk = wy_lower.replace(/[^\u4e00-\u9fa5]/g, '');
  for (let i = 0; i < wy_cjk.length - 1; i++) {
    wy_tokens.add(wy_cjk.slice(i, i + 2));
  }
  if (wy_cjk.length === 1) {
    wy_tokens.add(wy_cjk);
  }

  return Array.from(wy_tokens);
};

// 按问题与片段的词重合度排序，返回得分最高的 topK 个片段
const wy_retrieve = (wy_chunks, wy_question, wy_topK = 4) => {
  const wy_tokens = wy_tokenize(wy_question);
  if (!wy_tokens.length) {
    return [];
  }

  const wy_questionLower = String(wy_question).toLowerCase();
  const wy_scored = [];

  for (const wy_chunk of wy_chunks) {
    const wy_contentLower = String(wy_chunk.wy_content || '').toLowerCase();
    let wy_score = 0;

    for (const wy_token of wy_tokens) {
      if (wy_contentLower.indexOf(wy_token) !== -1) {
        wy_score += wy_token.length >= 2 ? 2 : 1;
      }
    }
    if (wy_questionLower.length >= 4 && wy_contentLower.indexOf(wy_questionLower) !== -1) {
      wy_score += 6;
    }
    if (wy_score > 0) {
      wy_scored.push(Object.assign({}, wy_chunk, { wy_score }));
    }
  }

  wy_scored.sort((wy_a, wy_b) => wy_b.wy_score - wy_a.wy_score);
  return wy_scored.slice(0, wy_topK);
};

module.exports = { wy_chunkText, wy_retrieve };

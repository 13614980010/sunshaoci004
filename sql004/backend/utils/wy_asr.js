/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：语音识别公共方法，供 /api/asr 与 /api/support/voice 复用
 */
const wy_transcribeAudio = async (wy_buf, wy_mime) => {
  const wy_key = process.env.QINIU_API_KEY;
  const wy_base = process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1';
  const wy_model = process.env.QINIU_ASR_MODEL || 'qwen-audio-3.0-asr-flash';

  if (!wy_key) {
    throw new Error('服务端未配置 QINIU_API_KEY');
  }
  if (!wy_buf || !wy_buf.length) {
    throw new Error('音频数据为空');
  }
  if (wy_buf.length > 10 * 1024 * 1024) {
    throw new Error('音频过大，请控制在 10MB 以内');
  }

  const wy_ext = wy_mime.indexOf('wav') !== -1 ? 'wav'
    : wy_mime.indexOf('mp3') !== -1 ? 'mp3'
      : wy_mime.indexOf('webm') !== -1 ? 'webm'
        : wy_mime.indexOf('ogg') !== -1 ? 'ogg' : 'wav';

  const wy_form = new FormData();
  wy_form.append('file', new Blob([wy_buf], { type: wy_mime }), 'audio.' + wy_ext);
  wy_form.append('model', wy_model);

  const wy_res = await fetch(wy_base + '/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + wy_key },
    body: wy_form,
    signal: AbortSignal.timeout(60000)
  });

  const wy_text = await wy_res.text();
  let wy_json = null;
  try {
    wy_json = JSON.parse(wy_text);
  } catch (wy_parseErr) {
    wy_json = null;
  }

  if (!wy_res.ok) {
    let wy_detail = 'HTTP ' + wy_res.status + (wy_json ? '' : '（响应为空或非 JSON）');
    if (wy_json && wy_json.error) {
      wy_detail = typeof wy_json.error === 'string'
        ? wy_json.error
        : (wy_json.error.message || JSON.stringify(wy_json.error));
    } else if (wy_json && wy_json.message) {
      wy_detail = String(wy_json.message);
    }
    console.error('[语音识别失败] HTTP ' + wy_res.status + ' ' + wy_detail);
    throw new Error(wy_detail);
  }

  return {
    text: (wy_json && wy_json.text) || '',
    model: wy_model,
    size: wy_buf.length,
    usage: (wy_json && wy_json.usage) || null
  };
};

module.exports = { wy_transcribeAudio };

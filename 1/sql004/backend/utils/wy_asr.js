/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：语音识别公共方法，供 /api/asr 复用；七牛不可用时自动切换硅基流动 SenseVoice
 */
const wy_callAsr = async (wy_base, wy_key, wy_model, wy_buf, wy_mime, wy_ext) => {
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
    throw new Error(wy_detail);
  }

  return {
    text: (wy_json && wy_json.text) || '',
    usage: (wy_json && wy_json.usage) || null
  };
};

const wy_transcribeAudio = async (wy_buf, wy_mime) => {
  const wy_qiniuKey = process.env.QINIU_API_KEY;
  const wy_qiniuBase = process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1';
  const wy_qiniuModel = process.env.QINIU_ASR_MODEL || 'qwen-audio-3.0-asr-flash';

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

  let wy_qiniuError = null;
  if (wy_qiniuKey) {
    try {
      const wy_result = await wy_callAsr(wy_qiniuBase, wy_qiniuKey, wy_qiniuModel, wy_buf, wy_mime, wy_ext);
      return {
        text: wy_result.text,
        model: wy_qiniuModel,
        provider: 'qiniu',
        size: wy_buf.length,
        usage: wy_result.usage
      };
    } catch (wy_err) {
      wy_qiniuError = wy_err;
      console.error('[语音识别] 七牛失败，尝试硅基流动兜底：' + wy_err.message);
    }
  }

  // 七牛账号欠费/限流时自动改用硅基流动 SenseVoice
  const wy_sfKey = process.env.SILICONFLOW_API_KEY;
  if (!wy_sfKey) {
    throw wy_qiniuError || new Error('服务端未配置语音识别 Key');
  }

  const wy_sfBase = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';
  const wy_sfModel = process.env.SILICONFLOW_ASR_MODEL || 'FunAudioLLM/SenseVoiceSmall';
  const wy_sfResult = await wy_callAsr(wy_sfBase, wy_sfKey, wy_sfModel, wy_buf, wy_mime, wy_ext);

  return {
    text: wy_sfResult.text,
    model: wy_sfModel,
    provider: 'siliconflow',
    size: wy_buf.length,
    usage: wy_sfResult.usage
  };
};

module.exports = { wy_transcribeAudio };

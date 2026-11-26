/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：语音识别接口，前端传 base64 音频，转发七牛云 ASR 模型并返回文字
 */
const { wy_transcribeAudio } = require('../utils/wy_asr');

const wy_asrTranscribe = async (req, res) => {
  const wy_audio = req.body && req.body.audio;
  const wy_mime = (req.body && req.body.mime) || 'audio/wav';

  if (typeof wy_audio !== 'string' || !wy_audio.trim()) {
    return res.json({ code: 1, msg: '缺少音频数据 audio（base64）', data: null });
  }

  let wy_buf;
  try {
    wy_buf = Buffer.from(wy_audio, 'base64');
  } catch (wy_err) {
    return res.json({ code: 1, msg: '音频 base64 解码失败', data: null });
  }

  try {
    const wy_result = await wy_transcribeAudio(wy_buf, wy_mime);
    res.json({ code: 0, msg: '识别成功', data: wy_result });
  } catch (wy_err) {
    res.json({ code: 1, msg: '识别失败：' + wy_err.message, data: null });
  }
};

module.exports = { wy_asrTranscribe };

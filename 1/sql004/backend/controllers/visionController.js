/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：图像识别接口，接收 base64 图片并转发视觉大模型描述图片内容
 */
const wy_MAX_BYTES = 8 * 1024 * 1024;

const wy_visionRecognize = async (req, res) => {
  const wy_body = req.body || {};
  const wy_image = wy_body.image;
  const wy_question = String(wy_body.question || '请用中文详细描述这张图片的内容，并给出 3 个关键词。').trim();

  if (typeof wy_image !== 'string' || !wy_image.trim()) {
    return res.json({ code: 1, msg: '缺少图片数据 image（base64 或 dataURL）', data: null });
  }

  const wy_isDataUrl = wy_image.indexOf('data:') === 0;
  const wy_base64 = wy_isDataUrl ? wy_image.split(',')[1] : wy_image;
  let wy_buf;
  try {
    wy_buf = Buffer.from(wy_base64, 'base64');
  } catch (wy_err) {
    return res.json({ code: 1, msg: '图片 base64 解码失败', data: null });
  }
  if (!wy_buf.length) {
    return res.json({ code: 1, msg: '图片内容为空', data: null });
  }
  if (wy_buf.length > wy_MAX_BYTES) {
    return res.json({ code: 1, msg: '图片过大，请控制在 8MB 以内', data: null });
  }

  const wy_mimeMatch = wy_isDataUrl ? wy_image.slice(5, wy_image.indexOf(';')) : '';
  const wy_mime = wy_mimeMatch || wy_body.mime || 'image/jpeg';
  if (wy_mime.indexOf('image/') !== 0) {
    return res.json({ code: 1, msg: '仅支持图片文件（image/*）', data: null });
  }

  const wy_key = process.env.SILICONFLOW_API_KEY;
  const wy_base = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';
  const wy_model = process.env.SILICONFLOW_VISION_MODEL || 'Qwen/Qwen3-VL-8B-Instruct';

  if (!wy_key) {
    return res.json({ code: 1, msg: '服务端未配置 SILICONFLOW_API_KEY', data: null });
  }

  const wy_dataUrl = 'data:' + wy_mime + ';base64,' + wy_base64;
  const wy_payload = {
    model: wy_model,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: wy_question },
          { type: 'image_url', image_url: { url: wy_dataUrl } }
        ]
      }
    ],
    temperature: 0.2,
    max_tokens: 600
  };

  // 图片 base64 太长，控制台只打印摘要
  console.log('[图像识别] 发送给大模型（' + wy_model + '）：question=' + wy_question +
    '，图片=' + wy_mime + '，' + wy_buf.length + ' 字节');

  try {
    const wy_resp = await fetch(wy_base + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + wy_key
      },
      body: JSON.stringify(wy_payload),
      signal: AbortSignal.timeout(60000)
    });

    const wy_raw = await wy_resp.text();
    console.log('[图像识别] 接收自大模型：\n' + wy_raw.slice(0, 3000));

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
      msg: '识别成功',
      data: {
        reply: wy_reply,
        model: wy_json.model || wy_model,
        mime: wy_mime,
        size: wy_buf.length,
        usage: wy_json.usage || null
      }
    });
  } catch (wy_err) {
    console.error('[图像识别失败] ' + wy_err.message);
    res.json({ code: 1, msg: '识别失败：' + wy_err.message, data: null });
  }
};

module.exports = { wy_visionRecognize };

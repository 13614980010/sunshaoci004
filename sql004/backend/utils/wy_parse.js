/**
 * 姓名：孙绍词 | 学号：806 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 功能：知识库文件解析，支持 txt / md / doc / docx / pdf / ppt / pptx
 */
const wy_parseDocument = async (wy_buf, wy_ext) => {
  const wy_type = String(wy_ext || '').toLowerCase().replace('.', '');

  if (wy_type === 'txt' || wy_type === 'md') {
    return wy_buf.toString('utf8').replace(/^\uFEFF/, '');
  }

  if (wy_type === 'docx') {
    const wy_mammoth = require('mammoth');
    const wy_result = await wy_mammoth.extractRawText({ buffer: wy_buf });
    return wy_result.value || '';
  }

  if (wy_type === 'doc') {
    const wy_WordExtractor = require('word-extractor');
    const wy_doc = await new wy_WordExtractor().extract(wy_buf);
    return wy_doc.getBody() || '';
  }

  if (wy_type === 'pdf') {
    const { PDFParse } = require('pdf-parse');
    const wy_parser = new PDFParse({ data: wy_buf });
    try {
      const wy_result = await wy_parser.getText();
      return wy_result.text || '';
    } finally {
      await wy_parser.destroy().catch(() => {});
    }
  }

  if (wy_type === 'pptx' || wy_type === 'ppt') {
    const wy_office = require('officeparser');
    try {
      const wy_parsed = await wy_office.parseOffice(wy_buf);
      const wy_text = await wy_parsed.to('text');
      return (wy_text && wy_text.value) || '';
    } catch (wy_err) {
      if (wy_type === 'ppt') {
        throw new Error('旧版 .ppt 解析失败，请用 PowerPoint/WPS 另存为 .pptx 后重新上传');
      }
      throw wy_err;
    }
  }

  throw new Error('不支持的文件类型：.' + wy_type);
};

module.exports = { wy_parseDocument };

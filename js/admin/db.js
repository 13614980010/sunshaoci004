/**
 * 后台数据库结构页：读取 7 张表的建表语句、字段、索引与行数
 * 姓名：孙绍词 | 学号：24001010806 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 数据来源：GET /api/admin/db/schema（只读：MySQL information_schema 的表、字段、索引与建表语句）
 */
(function sscDbPage() {
  'use strict';

  const api = window.sscApi;
  const ssc = window.sscCommon;

  const el = {
    meta: document.getElementById('sscDbMeta'),
    tabs: document.getElementById('sscDbTabs'),
    panels: document.getElementById('sscDbPanels')
  };

  let sscDbData = null;
  let sscActive = '';

  function sscSize(bytes) {
    return bytes >= 1048576
      ? (bytes / 1048576).toFixed(2) + ' MB'
      : Math.round(bytes / 1024) + ' KB';
  }

  function sscRenderTabs() {
    el.tabs.innerHTML = sscDbData.tables
      .map(
        (t) =>
          `<button class="ssc-db__tab${t.name === sscActive ? ' is-active' : ''}" type="button" data-table="${t.name}">
            <b>${ssc.esc(t.name)}</b><span>${t.rows} 行 · ${ssc.esc(t.comment || '')}</span>
          </button>`
      )
      .join('');
    el.tabs.querySelectorAll('[data-table]').forEach((btn) => {
      btn.addEventListener('click', () => sscSelect(btn.dataset.table));
    });
  }

  function sscRenderPanel(table) {
    const rows = table.columns
      .map(
        (c) => `<tr>
          <td class="ssc-db__num">${c.cid}</td>
          <td><code>${ssc.esc(c.name)}</code></td>
          <td>${ssc.esc(c.type || '—')}</td>
          <td>${c.pk ? '<span class="ssc-db__tag ssc-db__tag--pk">主键</span>' : '—'}</td>
          <td>${c.pk ? '—' : c.notnull ? '否' : '是'}</td>
          <td>${c.dflt_value === null ? '—' : `<code>${ssc.esc(String(c.dflt_value))}</code>`}</td>
          <td class="ssc-db__cmt">${ssc.esc(c.comment || '')}</td>
        </tr>`
      )
      .join('');

    const idx = table.indexes.length
      ? table.indexes
          .map((i) => {
            // PRIMARY 由主键约束自动生成，其余为 schema 里手写创建的索引
            const auto = i.name === 'PRIMARY';
            const label = auto
              ? `<code>${ssc.esc(i.name)}</code> <span class="ssc-db__tag">主键自动生成</span>`
              : `<code>${ssc.esc(i.name)}</code>`;
            return `<li>
              ${label}
              ${i.unique && !auto ? '<span class="ssc-db__tag">唯一</span>' : ''}
              <span class="ssc-db__idx-cols">（${i.columns.length ? i.columns.map((c) => ssc.esc(c)).join('、') : '—'}）</span>
            </li>`;
          })
          .join('')
      : '<li class="ssc-count">没有额外索引</li>';

    // SHOW CREATE TABLE 的结果不带结尾分号，展示时补上便于直接复制执行
    const ddl = table.sql.trim();

    el.panels.innerHTML = `
      <section class="ssc-db__panel">
        <header class="ssc-db__head">
          <h2>${ssc.esc(table.name)}</h2>
          <span class="ssc-db__badge">${table.rows} 行 · ${table.columns.length} 个字段 · ${table.indexes.length} 个索引</span>
        </header>

        <h3 class="ssc-db__sub">字段定义</h3>
        <div class="ssc-db__table">
          <table class="ssc-table">
            <thead>
              <tr>
                <th style="width:44px">#</th>
                <th>字段名</th>
                <th style="width:100px">类型</th>
                <th style="width:70px">主键</th>
                <th style="width:60px">可空</th>
                <th>默认值</th>
                <th>注释</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>

        <h3 class="ssc-db__sub">索引</h3>
        <ul class="ssc-db__idx">${idx}</ul>

        <h3 class="ssc-db__sub">建表语句（DDL）</h3>
        <pre class="ssc-db__ddl"><code>${ssc.esc(ddl.endsWith(';') ? ddl : ddl + ';')}</code></pre>
      </section>`;
  }

  function sscSelect(name) {
    const table = sscDbData.tables.find((t) => t.name === name);
    if (!table) return;
    sscActive = name;
    sscRenderTabs();
    sscRenderPanel(table);
    el.panels.scrollIntoView({ block: 'nearest' });
  }

  async function sscInit() {
    if (!window.sscAdmin.guard()) return;
    try {
      sscDbData = await api.get('/api/admin/db/schema');
      el.meta.textContent =
        `${sscDbData.file} · ${sscSize(sscDbData.size)} · ${sscDbData.tables.length} 张表`;
      el.meta.title = `读取于 ${sscDbData.updated}`;
      const hasPlace = sscDbData.tables.some((t) => t.name === 'ssc_place');
      sscActive = hasPlace ? 'ssc_place' : sscDbData.tables[0].name;
      sscRenderTabs();
      sscRenderPanel(sscDbData.tables.find((t) => t.name === sscActive));
    } catch (err) {
      el.meta.textContent = '读取失败';
      el.panels.innerHTML = `<p class="ssc-empty">${ssc.esc(err.message)}</p>`;
    }
  }

  document.addEventListener('DOMContentLoaded', sscInit);
})();

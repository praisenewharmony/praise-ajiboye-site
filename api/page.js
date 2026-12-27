// Serves the home page with the owner's saved content already inside it.
const fs = require('fs');
const path = require('path');
const SB_URL = 'https://hpmpnpbgtdcrtqatjrci.supabase.co';
const SB_KEY = 'sb_publishable_xfdnWLqb0QaBBbNm8BTFNQ_99TcAWU1';
const MARK = '<script src="/cms.js"></script>';
const D = { email: 'praisepajiboye@gmail.com', linkedin: 'https://www.linkedin.com/in/praiseajiboye' };
const PAGES = ['index', 'about', 'work', 'case-studies', 'approach', 'blog', 'presentations', 'resume', 'contact', 'nexus-ai', 'governai', 'pulse', 'cio-lens', 'post-build', 'post-security', 'post-phone', 'post-comfort', 'post-invisible', 'post-internet', 'post-attacks'];
const HTML = {};
function base(p) { if (HTML[p] == null) HTML[p] = fs.readFileSync(path.join(process.cwd(), 'pages', p + '.html'), 'utf8'); return HTML[p]; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const all = (h, a, b) => h.split(a).join(b);
const hex = (v) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : null);

async function getContent() {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 2500);
  try {
    const r = await fetch(SB_URL + '/rest/v1/site_content?select=key,value', { headers: { apikey: SB_KEY }, signal: ctl.signal });
    if (!r.ok) return null;
    const c = {}; (await r.json()).forEach((x) => { c[x.key] = x.value; }); return c;
  } catch (e) { return null; } finally { clearTimeout(t); }
}
function render(html, c, edit) {
  const s = (c && c.settings) || {}, look = (c && c.look) || {};
  if (s.title) { html = html.replace(/<title>[^<]*<\/title>/, '<title>' + esc(s.title) + '</title>').replace(/(<meta property="og:title" content=")[^"]*/, '$1' + esc(s.title)); }
  if (s.description) { html = html.replace(/(<meta name="description" content=")[^"]*/, '$1' + esc(s.description)).replace(/(<meta property="og:description" content=")[^"]*/, '$1' + esc(s.description)); }
  if (s.email && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(s.email)) html = all(html, D.email, s.email);
  if (s.linkedin && /^https:\/\/[^\s"<>']+$/.test(s.linkedin)) html = all(html, D.linkedin, s.linkedin);
  let head = '';
  const ac = hex(look.accent);
  const st = hex(look.stone), sh = hex(look.sheet);
  if (ac || st || sh) head += '<style>:root{' + (ac ? '--champ:' + ac + ';--peach:' + ac + ';' : '') + (st ? '--stone:' + st + ';' : '') + (sh ? '--bg:' + sh + ';' : '') + '}</style>';
  if (head) html = html.replace('</head>', head + '</head>');
  const i = html.indexOf(MARK);
  if (i > -1) {
    let tail = html.slice(i + MARK.length);
    if (edit) tail = tail.replace(/<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?<\/script>/g, '');
    if (edit) tail = tail.replace(/<script src="\/assets\/js\/[^"]+"><\/script>/g, '');
    const data = JSON.stringify(c || {}).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');
    html = html.slice(0, i) + '<script>window.__CMS=' + data + (edit ? ';window.__CMS_EDIT=true' : '') + '</script>' + MARK + tail;
  }
  return html;
}
// Writes email addresses as character codes outside <script> blocks. Browsers show and link them as normal; simple address harvesters do not match them.
const ents = (t) => t.split('').map((ch) => '&#' + ch.charCodeAt(0) + ';').join('');
function cloak(html) {
  return html.split(/(<script\b[\s\S]*?<\/script>)/i).map((part, i) => (i % 2 ? part : part.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, ents))).join('');
}
module.exports = async (req, res) => {
  let html;
  const q = req.query || {};
  const edit = q.edit === '1' || /[?&]edit=1/.test(req.url || '');
  let pg = String(q.p || (/[?&]p=([a-z-]+)/.exec(req.url || '') || [])[1] || 'index');
  if (PAGES.indexOf(pg) < 0) pg = 'index';
  try { html = base(pg); } catch (e) { res.status(500).send('Site is temporarily unavailable.'); return; }
  let out = html;
  try { out = render(html, await getContent(), edit); } catch (e) { out = html; }
  if (!edit) { try { out = cloak(out); } catch (e) { /* serve as is */ } }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', edit ? 'no-store' : 'public, max-age=0, must-revalidate');
  res.status(200).send(out);
};
module.exports.render = render;
module.exports.cloak = cloak;

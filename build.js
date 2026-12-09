/*
  빌드: node build.js
  [한국어]
  - index.html 의 <!-- @header -->, <!-- @contact -->, <!-- @footer --> 블록을 공통 레이아웃으로 사용
  - pages-src/*.html 의 본문을 끼워 넣어 루트에 <slug>.html 생성 (예: /top-tier → top-tier.html)
  - 각 소스 첫 줄: <!--{"title":"...","description":"..."}-->
  메뉴·푸터는 index.html 에서만 고치고 node build.js 를 다시 실행하면 모든 상세페이지에 반영됩니다.
  [외국어]
  - i18n/<언어>/index.html : 그 언어의 메인 페이지 (헤더·상담폼·푸터 블록도 여기서 가져옴)
  - i18n/<언어>/pages/*.html : 그 언어의 상세페이지 소스 (형식은 pages-src 와 같음)
  - 결과: /<언어>/index.html, /<언어>/<slug>.html  (예: /en/top-tier)
  - 상단 언어 메뉴(<!-- @langs -->)는 빌드가 페이지마다 자동으로 채웁니다.
*/
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const VERSION = Date.now().toString(36);
const SITE = 'https://koreavisaguide.com';

const LANGS = [
  { dir: '', html: 'ko', label: '한국어', short: 'KO' },
  { dir: 'en', html: 'en', label: 'English', short: 'EN' },
  { dir: 'zh-tw', html: 'zh-Hant', label: '繁體中文', short: '繁中' },
  { dir: 'zh-cn', html: 'zh-Hans', label: '简体中文', short: '简中' },
  { dir: 'ru', html: 'ru', label: 'Русский', short: 'RU' },
  { dir: 'ja', html: 'ja', label: '日本語', short: 'JA' },
];
const available = LANGS.filter(l => !l.dir || fs.existsSync(path.join(ROOT, 'i18n', l.dir, 'index.html')));
const pagesOf = l => {
  const d = l.dir ? path.join(ROOT, 'i18n', l.dir, 'pages') : path.join(ROOT, 'pages-src');
  return fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.html')).map(f => f.replace(/\.html$/, '')) : [];
};
const PAGES = Object.fromEntries(available.map(l => [l.dir, new Set(pagesOf(l))]));
const KO_SLUGS = PAGES[''];

const urlOf = (l, slug) => {
  const base = l.dir ? `/${l.dir}/` : '/';
  if (!slug) return base;
  return PAGES[l.dir].has(slug) ? base + slug : base;
};
// 언어 메뉴 + <head> 의 hreflang
const langMenu = (cur, slug) => available.map(l =>
  `<a href="${urlOf(l, slug)}" hreflang="${l.html}" lang="${l.html}"${l === cur ? ' aria-current="true"' : ''}>${l.label}</a>`).join('');
const hreflang = slug => available.filter(l => !slug || PAGES[l.dir].has(slug))
  .map(l => `<link rel="alternate" hreflang="${l.html}" href="${SITE}${urlOf(l, slug)}">`).join('\n') +
  `\n<link rel="alternate" hreflang="x-default" href="${SITE}${urlOf(LANGS[0], slug)}">`;
const fillLangs = (html, cur, slug) => html
  .replace(/<!-- @langs -->[\s\S]*?<!-- \/@langs -->/, `<!-- @langs -->${langMenu(cur, slug)}<!-- /@langs -->`)
  .replace(/<!-- @langcode -->[\s\S]*?<!-- \/@langcode -->/, `<!-- @langcode -->${cur.short}<!-- /@langcode -->`)
  .replace(/<!-- @hreflang -->[\s\S]*?<!-- \/@hreflang -->/, `<!-- @hreflang -->\n${hreflang(slug)}\n<!-- /@hreflang -->`);

// 메인 페이지 안쪽 앵커(#services 등)를 상세페이지에서는 메인으로 연결
const toAbs = (html, l) => html
  .replace(/href="#(?!contact"|main"|")([^"]+)"/g, `href="${l.dir ? '/' + l.dir : ''}/#$1"`)
  .replace(/(src|href)="(img|assets)\//g, '$1="/$2/');
// 외국어 페이지: 사이트 안 링크(/top-tier, /, /#pricing)를 그 언어 주소로
const localize = (html, l) => !l.dir ? html : html
  .replace(/href="\/([a-z0-9-]*)(#[^"]*)?"/g, (m, slug, hash = '') => {
    if (slug && !KO_SLUGS.has(slug)) return m;
    return `href="${urlOf(l, slug)}${hash}"`;
  });

function buildLang(l) {
  const indexPath = l.dir ? path.join(ROOT, 'i18n', l.dir, 'index.html') : path.join(ROOT, 'index.html');
  let index = fs.readFileSync(indexPath, 'utf8');
  if (!l.dir) {
    // 한국어 메인(index.html)은 원본 파일 자체의 언어 메뉴·hreflang 만 갱신
    const next = fillLangs(index, l, '');
    if (next !== index) fs.writeFileSync(indexPath, next);
    index = next;
  } else {
    const out = fillLangs(localize(index, l), l, '')
      .replace(/(src|href)="(img|assets)\//g, '$1="/$2/')
      .replace(/assets\/main\.js\?v=[^"]*/, `assets/main.js?v=${VERSION}`)
      .replace(/assets\/i18n\/([a-z-]+)\.js\?v=[^"]*/, `assets/i18n/$1.js?v=${VERSION}`)
      .replace(/assets\/style\.css\?v=[^"]*/, `assets/style.css?v=${VERSION}`);
    fs.mkdirSync(path.join(ROOT, l.dir), { recursive: true });
    fs.writeFileSync(path.join(ROOT, l.dir, 'index.html'), out);
    console.log('built', `${l.dir}/index.html`);
  }
  const block = name => {
    const m = index.match(new RegExp(`<!-- @${name} -->([\\s\\S]*?)<!-- /@${name} -->`));
    if (!m) throw new Error(`${indexPath} 에 @${name} 블록이 없습니다`);
    return m[1];
  };
  const skip = block('skip').trim();
  const srcDir = l.dir ? path.join(ROOT, 'i18n', l.dir, 'pages') : path.join(ROOT, 'pages-src');
  for (const slug of PAGES[l.dir]) {
    const raw = fs.readFileSync(path.join(srcDir, slug + '.html'), 'utf8');
    const meta = JSON.parse(raw.match(/^<!--(\{[\s\S]*?\})-->/)[1]);
    const body = raw.replace(/^<!--\{[\s\S]*?\}-->\s*/, '');
    const header = fillLangs(localize(toAbs(block('header'), l), l), l, slug);
    const contact = localize(toAbs(block('contact'), l), l);
    const footer = localize(toAbs(block('footer'), l), l)
      .replace(/assets\/main\.js\?v=[^"]*/, `assets/main.js?v=${VERSION}`)
      .replace(/assets\/i18n\/([a-z-]+)\.js\?v=[^"]*/, `assets/i18n/$1.js?v=${VERSION}`);
    const url = SITE + urlOf(l, slug);
    const is404 = slug === '404';
    const out = `<!DOCTYPE html>
<html lang="${l.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${meta.title} | KOREA VISA GUIDE</title>
<meta name="description" content="${meta.description}">
${is404 ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n${hreflang(slug)}`}
<meta property="og:type" content="article">
<meta property="og:title" content="${meta.title} | KOREA VISA GUIDE">
<meta property="og:description" content="${meta.description}">
<meta property="og:url" content="${url}">
<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml">
<meta name="theme-color" content="#16191f">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:image" content="https://koreavisaguide.com/img/og.png?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:site_name" content="KOREA VISA GUIDE">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://cdn.jsdelivr.net">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/assets/style.css?v=${VERSION}">
</head>
<body class="detail">
<a class="sr-only" href="#main">${skip}</a>
${header}
<main id="main">
${localize(body, l)}
${contact}
</main>
${footer}
</body>
</html>
`;
    const outDir = l.dir ? path.join(ROOT, l.dir) : ROOT;
    fs.writeFileSync(path.join(outDir, `${slug}.html`), out);
  }
  console.log('built', l.label, PAGES[l.dir].size, 'pages');
}

available.forEach(buildLang);

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const urls = [];
for (const l of available) {
  urls.push(urlOf(l, ''));
  for (const slug of PAGES[l.dir]) if (slug !== '404') urls.push(urlOf(l, slug));
}
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n</urlset>\n');
console.log('sitemap', urls.length, 'urls');

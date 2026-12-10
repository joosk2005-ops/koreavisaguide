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

// suffix: 상세페이지 제목 뒤에 붙는 "검색어 + 상호" (그 언어 사용자가 실제로 치는 말)
// org/addr: 구조화 데이터(schema.org)에 쓰는 사무소 이름·주소
const ADDR_EN = { streetAddress: 'Room 311, Dongan Plaza Building, 175 Simin-daero', addressLocality: 'Dongan-gu, Anyang-si', addressRegion: 'Gyeonggi-do' };
const LANGS = [
  { dir: '', html: 'ko', label: '한국어', short: 'KO', locale: 'ko_KR', suffix: '비자 대행 행정사사무소 이룸', org: '행정사사무소 이룸',
    addr: { streetAddress: '시민대로 175 동안프라자빌딩 311호', addressLocality: '안양시 동안구', addressRegion: '경기도' } },
  { dir: 'en', html: 'en', label: 'English', short: 'EN', locale: 'en_US', suffix: 'Korea Visa Agency IROOM', org: 'IROOM Administrative Scrivener Office', addr: ADDR_EN },
  { dir: 'zh-tw', html: 'zh-Hant', label: '繁體中文', short: '繁中', locale: 'zh_TW', suffix: '韓國簽證代辦 IROOM', org: 'IROOM 行政士事務所', addr: ADDR_EN },
  { dir: 'zh-cn', html: 'zh-Hans', label: '简体中文', short: '简中', locale: 'zh_CN', suffix: '韩国签证代办 IROOM', org: 'IROOM 行政士事务所', addr: ADDR_EN },
  { dir: 'ru', html: 'ru', label: 'Русский', short: 'RU', locale: 'ru_RU', suffix: 'Виза в Корею IROOM', org: 'Административное бюро IROOM', addr: ADDR_EN },
  { dir: 'ja', html: 'ja', label: '日本語', short: 'JA', locale: 'ja_JP', suffix: '韓国ビザ代行 IROOM', org: 'IROOM 行政士事務所', addr: ADDR_EN },
  { dir: 'vi', html: 'vi', label: 'Tiếng Việt', short: 'VI', locale: 'vi_VN', suffix: 'Dịch vụ visa Hàn Quốc IROOM', org: 'Văn phòng Hành chính sư IROOM', addr: ADDR_EN },
];

// ===== Google Analytics 4 (속성 koreavisaguide.com, 계정 "행정사사무소 이룸") =====
const GA_ID = 'G-QNWJ43V2Z6';
const GA = `<!-- @ga --><script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script><!-- /@ga -->`;
const withGa = html => html.replace(/\n?<!-- @ga -->[\s\S]*?<!-- \/@ga -->/, '').replace(/(<meta charset="utf-8">)/, `$1\n${GA}`);

// ===== 검색엔진용 구조화 데이터 (JSON-LD) =====
const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const ld = obj => `<script type="application/ld+json">\n${JSON.stringify(obj).replace(/</g, '\\u003c')}\n</script>`;
const abs = href => href.startsWith('http') ? href : SITE + href;
const orgNode = l => {
  const home = SITE + (l.dir ? `/${l.dir}/` : '/');
  return {
    '@type': 'LegalService', '@id': home + '#org', name: l.org,
    alternateName: ['KOREA VISA GUIDE', '행정사사무소 이룸', 'IROOM'],
    url: home, logo: SITE + '/apple-touch-icon.png', image: SITE + '/img/og.png',
    telephone: '+82-10-2518-1363', priceRange: '₩₩',
    address: { '@type': 'PostalAddress', ...l.addr, postalCode: '14048', addressCountry: 'KR' },
    areaServed: { '@type': 'Country', name: 'South Korea' },
    availableLanguage: ['ko', 'en'],
  };
};
const faqNode = html => {
  const qa = [...html.matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)]
    .map(m => ({ q: strip(m[1].replace(/<span class="n">[^<]*<\/span>/, '')), a: strip(m[2]) }))
    .filter(x => x.q && x.a);
  return qa.length ? { '@type': 'FAQPage', mainEntity: qa.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) } : null;
};
const crumbNode = html => {
  const nav = html.match(/<nav class="crumb"[^>]*>([\s\S]*?)<\/nav>/);
  if (!nav) return null;
  const items = [...nav[1].matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>|<span aria-current="page">([\s\S]*?)<\/span>/g)]
    .map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: strip(m[2] || m[3]), ...(m[1] ? { item: abs(m[1]) } : {}) }));
  return { '@type': 'BreadcrumbList', itemListElement: items };
};
const mainLd = (l, html) => {
  const home = SITE + (l.dir ? `/${l.dir}/` : '/');
  const graph = [orgNode(l), { '@type': 'WebSite', '@id': home + '#website', url: home, name: 'KOREA VISA GUIDE', inLanguage: l.html, publisher: { '@id': home + '#org' } }];
  const faq = faqNode(html.slice(html.indexOf('id="faq"')));
  if (faq) graph.push(faq);
  return ld({ '@context': 'https://schema.org', '@graph': graph });
};
const detailLd = (l, body, meta, url) => {
  const org = orgNode(l);
  const h1 = body.match(/<h1>([\s\S]*?)<\/h1>/);
  const graph = [org];
  if (h1) graph.push({ '@type': 'Service', name: strip(h1[1]), description: meta.description, url, provider: { '@id': org['@id'] }, areaServed: org.areaServed, inLanguage: l.html });
  const crumb = crumbNode(body); if (crumb) graph.push(crumb);
  const faq = faqNode(body); if (faq) graph.push(faq);
  return ld({ '@context': 'https://schema.org', '@graph': graph });
};
// 메인 <head>: 구조화 데이터 교체 + og:locale
const seoHead = (html, l) => withGa(html)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => mainLd(l, html))
  .replace(/\n<meta property="og:locale(:alternate)?" content="[^"]*">/g, '')
  .replace(/(<meta property="og:type" content="[^"]*">)/, `$1\n${ogLocale(l)}`);
const ogLocale = l => [`<meta property="og:locale" content="${l.locale}">`]
  .concat(LANGS.filter(x => x !== l).map(x => `<meta property="og:locale:alternate" content="${x.locale}">`)).join('\n');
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
    const next = seoHead(fillLangs(index, l, ''), l)
      .replace(/assets\/main\.js\?v=[^"]*/, `assets/main.js?v=${VERSION}`)
      .replace(/assets\/style\.css\?v=[^"]*/, `assets/style.css?v=${VERSION}`);
    if (next !== index) fs.writeFileSync(indexPath, next);
    index = next;
  } else {
    const out = seoHead(fillLangs(localize(index, l), l, ''), l)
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
${GA}
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${meta.title} | ${l.suffix}</title>
<meta name="description" content="${meta.description}">
${is404 ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">\n${hreflang(slug)}`}
<meta property="og:type" content="article">
${ogLocale(l)}
<meta property="og:title" content="${meta.title} | ${l.suffix}">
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
${is404 ? '' : detailLd(l, localize(body, l), meta, url)}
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
  urls.push({ l, slug: '' });
  for (const slug of PAGES[l.dir]) if (slug !== '404') urls.push({ l, slug });
}
// 각 주소에 언어별 대응 주소(hreflang)를 함께 적어 구글이 언어판을 묶어 보게 함
const alts = slug => available.filter(x => !slug || PAGES[x.dir].has(slug))
  .map(x => `<xhtml:link rel="alternate" hreflang="${x.html}" href="${SITE}${urlOf(x, slug)}"/>`)
  .concat(`<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${urlOf(LANGS[0], slug)}"/>`).join('');
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
  urls.map(({ l, slug }) => `  <url><loc>${SITE}${urlOf(l, slug)}</loc><lastmod>${today}</lastmod>${alts(slug)}</url>`).join('\n') + '\n</urlset>\n');
console.log('sitemap', urls.length, 'urls');

// rss.xml — 네이버 서치어드바이저 "RSS 제출"용 (한국어 상세페이지)
const esc = s => s.replace(/&(?!amp;|lt;|gt;|quot;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rssItems = [...PAGES['']].filter(s => s !== '404').map(slug => {
  const raw = fs.readFileSync(path.join(ROOT, 'pages-src', slug + '.html'), 'utf8');
  const meta = JSON.parse(raw.match(/^<!--(\{[\s\S]*?\})-->/)[1]);
  return `  <item><title>${esc(meta.title)}</title><link>${SITE}/${slug}</link><guid>${SITE}/${slug}</guid><description>${esc(meta.description)}</description></item>`;
});
fs.writeFileSync(path.join(ROOT, 'rss.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n  <title>KOREA VISA GUIDE | 외국인 비자 대행 행정사사무소 이룸</title>\n  <link>${SITE}/</link>\n  <description>외국인 취업·결혼·영주권·재외동포·귀화 비자 안내와 대행 비용</description>\n  <language>ko</language>\n  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n` +
  rssItems.join('\n') + '\n</channel>\n</rss>\n');
console.log('rss', rssItems.length, 'items');

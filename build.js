/*
  상세페이지 빌드: node build.js
  - index.html 의 <!-- @header -->, <!-- @contact -->, <!-- @footer --> 블록을 공통 레이아웃으로 사용
  - pages-src/*.html 의 본문을 끼워 넣어 루트에 <slug>.html 생성 (예: /top-tier → top-tier.html)
  - 각 소스 첫 줄: <!--{"title":"...","description":"..."}-->
  메뉴·푸터는 index.html 에서만 고치고 node build.js 를 다시 실행하면 모든 상세페이지에 반영됩니다.
*/
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const VERSION = Date.now().toString(36);

const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const block = name => {
  const m = index.match(new RegExp(`<!-- @${name} -->([\\s\\S]*?)<!-- /@${name} -->`));
  if (!m) throw new Error(`index.html 에 @${name} 블록이 없습니다`);
  return m[1];
};
// 메인 페이지 안쪽 앵커(#services 등)를 상세페이지에서는 메인으로 연결
const toAbs = html => html
  .replace(/href="#(?!contact"|main"|")([^"]+)"/g, 'href="/#$1"')
  .replace(/(src|href)="(img|assets)\//g, '$1="/$2/');

const header = toAbs(block('header'));
const contact = toAbs(block('contact'));
const footer = toAbs(block('footer')).replace(/assets\/main\.js\?v=[^"]*/, `assets/main.js?v=${VERSION}`);

const srcDir = path.join(ROOT, 'pages-src');
for (const file of fs.readdirSync(srcDir).filter(f => f.endsWith('.html'))) {
  const raw = fs.readFileSync(path.join(srcDir, file), 'utf8');
  const meta = JSON.parse(raw.match(/^<!--(\{[\s\S]*?\})-->/)[1]);
  const body = raw.replace(/^<!--\{[\s\S]*?\}-->\s*/, '');
  const slug = file.replace(/\.html$/, '');
  const url = `https://koreavisaguide.com/${slug}`;
  const out = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${meta.title} | KOREA VISA GUIDE</title>
<meta name="description" content="${meta.description}">
${slug === "404" ? "<meta name=\"robots\" content=\"noindex\">" : `<link rel="canonical" href="${url}">`}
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
<a class="sr-only" href="#main">본문 바로가기</a>
${header}
<main id="main">
${body}
${contact}
</main>
${footer}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, `${slug}.html`), out);
  console.log('built', `${slug}.html`);
}

// 실제 사이트(koreavisaguide.com) SEO 점검: node tools/seo-check.mjs
// 사이트맵의 모든 주소를 받아 응답, title·description, canonical, hreflang 상호 연결,
// 구조화 데이터(JSON-LD) 문법, 내부 링크, robots·rss·확인 파일을 확인한다.
// 끝에 "오류 N · 경고 N" 을 출력하고, 오류가 있으면 종료 코드 1.
const SITE = 'https://koreavisaguide.com';
const errors = [], warns = [];
const err = (u, m) => errors.push(`${u}  ${m}`);
const warn = (u, m) => warns.push(`${u}  ${m}`);
const get = async u => { try { const r = await fetch(u, { redirect: 'manual' }); return { status: r.status, text: await r.text() }; } catch (e) { return { status: 0, text: '' }; } };
const pool = async (items, n, fn) => { const out = []; let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k]); } })); return out; };

const robots = await get(`${SITE}/robots.txt`);
if (robots.status !== 200 || !/Sitemap:\s*https:\/\/koreavisaguide\.com\/sitemap\.xml/.test(robots.text)) err('/robots.txt', 'robots 없음 또는 Sitemap 줄 없음');
for (const f of ['/google2f5e5bfd4671a5e5.html', '/yandex_48bf05e2bfbb4da2.html', '/rss.xml']) {
  const r = await get(SITE + f); if (r.status !== 200) err(f, `응답 ${r.status} (검색엔진 확인 파일·RSS)`);
}
const sm = await get(`${SITE}/sitemap.xml`);
if (sm.status !== 200) { err('/sitemap.xml', `응답 ${sm.status}`); }
const urls = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const urlSet = new Set(urls);

const pages = await pool(urls, 8, async u => ({ u, ...(await get(u)) }));
const canon = new Map(), alts = new Map(), links = new Set();
for (const { u, status, text } of pages) {
  if (status !== 200) { err(u, `응답 ${status}`); continue; }
  const title = text.match(/<title>([^<]*)<\/title>/)?.[1]?.trim();
  const desc = text.match(/<meta name="description" content="([^"]*)"/)?.[1]?.trim();
  if (!title) err(u, 'title 없음'); else if (title.length > 110) warn(u, `title 김 (${title.length}자)`);
  if (!desc) err(u, 'description 없음'); else if (desc.length < 40) warn(u, `description 짧음 (${desc.length}자)`);
  const c = text.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!c) err(u, 'canonical 없음'); else if (c !== u) err(u, `canonical 불일치 → ${c}`);
  canon.set(u, c);
  alts.set(u, [...text.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m => [m[1], m[2]]));
  if (!alts.get(u).some(([h]) => h === 'x-default')) err(u, 'hreflang x-default 없음');
  const lds = [...text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!lds.length) err(u, '구조화 데이터 없음');
  for (const m of lds) { try { JSON.parse(m[1]); } catch (e) { err(u, `JSON-LD 문법 오류: ${e.message}`); } }
  if ((text.match(/<h1[\s>]/g) || []).length !== 1) warn(u, `h1 개수 ${(text.match(/<h1[\s>]/g) || []).length}`);
  for (const m of text.matchAll(/href="(\/[a-z0-9\-\/]*)(#[^"]*)?"/g)) links.add(m[1]);
}
// hreflang 상호 연결: A 가 B 를 가리키면 B 도 A 를 가리켜야 함
for (const [u, list] of alts) for (const [h, href] of list) {
  if (h === 'x-default') continue;
  if (!urlSet.has(href)) { err(u, `hreflang ${h} → 사이트맵에 없는 주소 ${href}`); continue; }
  if (!(alts.get(href) || []).some(([, b]) => b === u)) err(u, `hreflang ${h} 상호 연결 안 됨 (${href})`);
}
// 내부 링크: 사이트맵 밖 주소만 실제로 확인
const extra = [...links].map(p => SITE + p).filter(u => !urlSet.has(u) && !/\/(assets|img)\//.test(u));
for (const r of await pool(extra, 8, async u => ({ u, ...(await get(u)) })))
  if (r.status >= 400 || r.status === 0) err(r.u, `깨진 내부 링크 (응답 ${r.status})`);

const byLang = {};
for (const u of urls) { const l = (u.replace(SITE + '/', '').match(/^(en|zh-tw|zh-cn|ru|ja|vi)\//) || [, 'ko'])[1]; byLang[l] = (byLang[l] || 0) + 1; }
console.log('사이트맵 주소', urls.length, JSON.stringify(byLang));
errors.forEach(e => console.log('오류 ', e));
warns.slice(0, 30).forEach(w => console.log('경고 ', w));
if (warns.length > 30) console.log(`경고 … 외 ${warns.length - 30}건`);
console.log(`\n결과: 오류 ${errors.length} · 경고 ${warns.length}`);
process.exit(errors.length ? 1 : 0);

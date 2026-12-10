// node tools/i18n-fix.js : fill QUICK placeholders, map English data-topic → language price name
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const load = c => { global.window = {}; delete require.cache[require.resolve(R + '/assets/i18n/' + c + '.js')]; require(R + '/assets/i18n/' + c + '.js'); return window.I18N; };
const en = load('en');
const enIndex = fs.readFileSync(R + '/i18n/en/index.html', 'utf8');
const quick = enIndex.match(/<!-- Quick menu[\s\S]*?<\/nav>/)[0];
for (const c of ['zh-tw', 'zh-cn', 'ru', 'ja', 'vi']) {
  const L = load(c);
  const ip = R + '/i18n/' + c + '/index.html';
  if (fs.existsSync(ip)) {
    let s = fs.readFileSync(ip, 'utf8');
    s = s.replace(/<!--QUICK:([^>]*?)-->/, (m, label) => quick.replace('aria-label="Quick contact"', `aria-label="${label}"`));
    fs.writeFileSync(ip, s);
  }
  const pd = R + '/i18n/' + c + '/pages';
  if (!fs.existsSync(pd)) continue;
  for (const f of fs.readdirSync(pd)) {
    const fp = pd + '/' + f; let s = fs.readFileSync(fp, 'utf8');
    s = s.replace(/data-topic="([^"]+)"/g, (m, t) => {
      const name = t.replace(/&amp;/g, '&');
      const i = en.prices.findIndex(p => p[0] === name);
      if (i < 0) { if (!L.prices.some(p => p[0] === name)) console.log('UNMAPPED', c, f, name); return m; }
      return `data-topic="${L.prices[i][0].replace(/&/g, '&amp;')}"`;
    });
    fs.writeFileSync(fp, s);
  }
}
console.log('ok');

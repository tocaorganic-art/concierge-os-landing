import fs from 'node:fs';import assert from 'node:assert';
const h=fs.readFileSync('index.html','utf8');
for(const id of ['roiHours','roiRate','roiProps','roiTicket','emailInput','couponInput']) assert(h.includes(`for="${id}"`),id);
assert.equal((h.match(/<main id="conteudo">/g)||[]).length,1);
assert(h.includes('skip-link')&&h.includes('Organization')&&h.includes('VideoObject'));
assert(h.includes('/privacidade.html')&&h.includes('autocomplete="email"'));
for(const f of ['robots.txt','sitemap.xml','llms.txt','.well-known/security.txt','privacidade.html','termos.html','vercel.json']) assert(fs.existsSync(f),f);
JSON.parse(fs.readFileSync('vercel.json','utf8'));
console.log('auditoria concierge: ok');

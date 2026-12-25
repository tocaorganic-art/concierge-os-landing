import fs from 'node:fs';import assert from 'node:assert';
const h=fs.readFileSync('index.html','utf8');
for(const id of ['roiHours','roiRate','roiProps','roiTicket','emailInput','couponInput']) assert(h.includes(`for="${id}"`),id);
assert.equal((h.match(/<main id="conteudo">/g)||[]).length,1);
assert(h.includes('skip-link')&&h.includes('Organization')&&h.includes('VideoObject'));
assert(h.includes('/privacidade.html')&&h.includes('autocomplete="email"'));
for(const f of ['robots.txt','sitemap.xml','llms.txt','.well-known/security.txt','privacidade.html','termos.html','vercel.json']) assert(fs.existsSync(f),f);
JSON.parse(fs.readFileSync('vercel.json','utf8'));
console.log('auditoria concierge: ok');

// Revisão 21/12/2026: demo não pode mandar para o web.app, que hoje redireciona para o Trancoso Eventos
assert(!h.includes('toca-concierge-site.web.app'), 'botao Ver Demo ainda aponta para o web.app');
assert((h.match(/href="#demo"/g)||[]).length===2 && h.includes('id="demo"'), 'Ver Demo deve levar para a secao #demo');
// Medição: InitiateCheckout com event_id antes do checkout
assert(h.includes("trackMetaEvent('InitiateCheckout'"), 'InitiateCheckout ausente no checkout');
assert(h.includes('eventID: eventId') && h.includes('event_id: eventId') && h.includes('keepalive: true'), 'dedup Pixel/CAPI ausente');

// Scripts inline sem erro de sintaxe
for (const m of h.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) new Function(m[1]);
JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);

// API de Conversões: só eventos permitidos e event_id repassado
const src = fs.readFileSync('api/meta-conversions.js','utf8');
const { default: handler } = await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
process.env.META_PIXEL_ID='1'; process.env.META_CONVERSIONS_API_TOKEN='t';
let sentBody=null;
globalThis.fetch = async (_url, opts) => { sentBody = JSON.parse(opts.body); return { ok: true, json: async () => ({ events_received: 1 }) }; };
const mkRes = () => { const r = { code: 0, body: null, headers: {} }; r.setHeader=(k,v)=>{r.headers[k]=v;}; r.status=(c)=>{r.code=c;return r;}; r.json=(b)=>{r.body=b;return r;}; r.end=()=>r; return r; };
let r = mkRes(); await handler({ method:'POST', headers:{}, socket:{}, body:{ event_name:'Purchase' } }, r);
assert.equal(r.code, 400, 'evento fora da lista deveria dar 400');
r = mkRes(); await handler({ method:'POST', headers:{'user-agent':'x'}, socket:{}, body:{ event_name:'InitiateCheckout', event_id:'abc', user_data:{ em:'A@B.com ' } } }, r);
assert.equal(r.code, 200);
assert.equal(sentBody.data[0].event_id, 'abc');
assert.match(sentBody.data[0].user_data.em, /^[0-9a-f]{64}$/);
console.log('revisao 21/12: ok');

// Revisão 21/12/2026 (2): o checkout Cakto cobra na hora, então o site não promete teste grátis sem cartão
for (const f of ['index.html','termos.html','privacidade.html']) {
  const t = fs.readFileSync(f,'utf8');
  for (const proibido of ['Sem cartão','sem cartão','No credit card','no card','Sin tarjeta','sin tarjeta','trial gratuito','Trial gratuito','free trial','Free trial','prueba gratuita','7 dias grátis','7 days free','7 días gratis','Dias Grátis','7-Day Free','Días Gratis']) {
    assert(!t.includes(proibido), `${f} ainda promete teste gratis: ${proibido}`);
  }
}
assert(!h.includes('id="testimonials"'), 'depoimentos sem prova de cliente voltaram');
for (const nome of ['Marina Cavalcanti','James Whitmore','Catalina Reyes']) assert(!h.includes(nome), nome);
console.log('revisao 21/12 (2): ok');

// 25/12/2026: vendas pausadas enquanto o sistema não abre
assert(!/<(button|a)[^>]*openModal/.test(h), 'botao de compra voltou com as vendas pausadas');
assert(h.includes('const VENDAS_PAUSADAS=true') && (h.match(/if\(VENDAS_PAUSADAS\)return;/g)||[]).length===2);
console.log('vendas pausadas: ok');

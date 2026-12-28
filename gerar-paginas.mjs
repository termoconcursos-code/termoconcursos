// Gera uma página por estado (pasta /concursos) com a lista de concursos já escrita no HTML,
// e atualiza o sitemap.xml. Roda todo dia pelo GitHub (.github/workflows/paginas-estados.yml).
// Teste local sem internet: DADOS_JSON=arquivo.json node gerar-paginas.mjs
import fs from "node:fs";

const SITE = "https://termoconcursos.com.br";
const SUPABASE_URL = "https://nvzzhmbxioktgbbmfxzz.supabase.co";
const SUPABASE_KEY = "sb_publishable_9nntTnnWzOX-u5HRdkmZZw_tFiB5RQL"; // chave pública, a mesma do site
const PASTA = "concursos";

const ESTADOS = [
  ["AC","Acre","no Acre"],["AL","Alagoas","em Alagoas"],["AP","Amapá","no Amapá"],["AM","Amazonas","no Amazonas"],
  ["BA","Bahia","na Bahia"],["CE","Ceará","no Ceará"],["DF","Distrito Federal","no Distrito Federal"],
  ["ES","Espírito Santo","no Espírito Santo"],["GO","Goiás","em Goiás"],["MA","Maranhão","no Maranhão"],
  ["MT","Mato Grosso","no Mato Grosso"],["MS","Mato Grosso do Sul","no Mato Grosso do Sul"],
  ["MG","Minas Gerais","em Minas Gerais"],["PA","Pará","no Pará"],["PB","Paraíba","na Paraíba"],
  ["PR","Paraná","no Paraná"],["PE","Pernambuco","em Pernambuco"],["PI","Piauí","no Piauí"],
  ["RJ","Rio de Janeiro","no Rio de Janeiro"],["RN","Rio Grande do Norte","no Rio Grande do Norte"],
  ["RS","Rio Grande do Sul","no Rio Grande do Sul"],["RO","Rondônia","em Rondônia"],["RR","Roraima","em Roraima"],
  ["SC","Santa Catarina","em Santa Catarina"],["SP","São Paulo","em São Paulo"],["SE","Sergipe","em Sergipe"],
  ["TO","Tocantins","no Tocantins"],
].map(([uf, nome, em]) => ({ uf, nome, em, slug: slug(nome) }));

function slug(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const urlOk = (u) => { u = String(u || "").trim(); return /^https?:\/\//i.test(u) ? u : ""; };

const AREAS = [["seguranca", "Segurança pública"], ["educacao", "Educação"], ["tribunais", "Tribunais"], ["fiscal", "Fiscal"], ["saude", "Saúde"], ["bancaria", "Bancária"], ["administrativa", "Administrativa"]];
const NOME_FASE = ["Sem informação", "Sem sinal", "Em estudo", "Autorizado", "Edital iminente", "Edital publicado"];
const SIT = ["Sem informação", "Sem sinal de concurso", "Órgão avalia o concurso, ainda sem autorização", "Concurso autorizado, banca ainda não contratada", "Banca contratada, edital em breve", "Edital publicado, inscrições abertas"];
const COR = ["#6B6A63", "#3F6C94", "#3C7A40", "#856809", "#A9560F", "#B3281D"]; // tons escuros: texto branco legível (contraste AA)
const fase = (c) => Math.min(5, Math.max(1, parseInt(c.fase, 10) || 1));

const hojeISO = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
const br = (iso) => iso.split("-").reverse().join("/");

async function carregar() {
  if (process.env.DADOS_JSON) return JSON.parse(fs.readFileSync(process.env.DADOS_JSON, "utf8"));
  const r = await fetch(`${SUPABASE_URL}/rest/v1/concursos?select=id,orgao,esfera,carreira,abrangencia,fase,motivo,link_oficial,adiamentos,cargos,vagas,remuneracao,remuneracao_origem,banca,requisitos,inscricoes&status=eq.publicado&limit=2000`, { headers: { apikey: SUPABASE_KEY } });
  if (!r.ok) throw new Error("Supabase respondeu " + r.status);
  const j = await r.json();
  if (!Array.isArray(j)) throw new Error("Resposta inesperada do Supabase");
  return j;
}

const barra = (f) => `<span class="bar" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i${i <= f ? ` style="background:${COR[f]}"` : ""}></i>`).join("")}</span>`;

const LINKS = () => globalThis.linkDe;
function card(c) {
  const f = fase(c), u = urlOk(c.link_oficial), ad = parseInt(c.adiamentos, 10) || 0;
  return `<details class="it" data-o="${esc(c.orgao)}"><summary><span class="nm">${esc(c.orgao)}</span><span class="lv" style="background:${COR[f]}">${NOME_FASE[f]}</span>${barra(f)}</summary>
<div class="dt"><div><div class="k">Situação</div>${esc(SIT[f])}</div>
${c.motivo ? `<div><div class="k">O que está acontecendo</div>${esc(c.motivo)}</div>` : ""}
${ad > 0 ? `<div class="k" style="color:#ff8a8a">Adiado ${ad} ${ad === 1 ? "vez" : "vezes"}</div>` : ""}
<div class="ac">${LINKS()?.get(c.id) ? `<a class="src" href="${LINKS().get(c.id)}">Ver página do concurso</a>` : ""}<a class="btn" href="/#aviso" data-av="1">Receber alerta grátis por e-mail</a>${u ? `<a class="src" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Ver fonte oficial</a>` : ""}</div></div></details>`;
}

// Medição anônima, no mesmo formato do index.html (tabela eventos, sem IP/e-mail). Respeita "Ignorar minhas visitas".
function medicao(e) {
  return "<script>" + String.raw`
(()=>{const U="${SUPABASE_URL}",K="${SUPABASE_KEY}",UF="${e.uf}";
const off=()=>{try{return navigator.webdriver||localStorage.getItem("tc_eu")=="1"}catch(e){return true}};
const sid=()=>{try{let i=sessionStorage.getItem("tc_s");if(!i){i=crypto.randomUUID();sessionStorage.setItem("tc_s",i)}return i}catch(e){return null}};
const dev=()=>innerWidth<=760?"mobile":"desktop";
const org=()=>{try{const u=new URLSearchParams(location.search).get("utm_source");if(u)return u.slice(0,40).toLowerCase();if(!document.referrer)return"direto";const h=new URL(document.referrer).hostname.replace(/^www\./,"");return h===location.hostname.replace(/^www\./,"")?"interno":h.slice(0,60)}catch(e){return"direto"}};
const uma={};
function ev(t,v,x,un){if(off())return;const s=sid();if(!s)return;if(un){const k=t+"|"+(v||"");if(uma[k])return;uma[k]=1}
try{fetch(U+"/rest/v1/rpc/registrar_evento",{method:"POST",keepalive:true,headers:{apikey:K,"Content-Type":"application/json"},body:JSON.stringify({p_sessao:s,p_tipo:t,p_valor:v?String(v).slice(0,80):null,p_extra:x||null,p_dispositivo:dev(),p_origem:org()})}).catch(()=>{})}catch(e){}}
setTimeout(()=>ev("visita",null,{pg:"estado",uf:UF},true),900);
setInterval(()=>{if(!document.hidden)ev("ping")},60000);
let total=0;setInterval(()=>{if(!document.hidden)total++},1000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden||total<3)return;ev("tempo",null,{s:total,sec:{}});total=0});
document.addEventListener("toggle",x=>{const d=x.target;if(d.open&&d.dataset&&d.dataset.o)ev("mais",d.dataset.o,null,true)},true);
document.addEventListener("click",x=>{if(x.target.closest("[data-av]"))ev("avise",UF,null,true)});
})();
` + "</script>";
}

function pagina(e, todos) {
  const dele = todos.filter((c) => String(c.abrangencia || "").toUpperCase() === e.uf).sort((a, b) => fase(b) - fase(a));
  const fed = todos.filter((c) => String(c.abrangencia || "").toUpperCase() === "FEDERAL").sort((a, b) => fase(b) - fase(a));
  const n = dele.length;
  const areas = AREAS.map(([k, nome]) => [nome, dele.filter((c) => String(c.carreira || "").toLowerCase() === k).length]).filter(([, q]) => q);
  const topo = dele[0];
  const url = `${SITE}/${PASTA}/${e.slug}.html`;

  const resumo = n
    ? `O TermoConcursos acompanha ${n} concurso${n > 1 ? "s" : ""} ${e.em}${areas.length ? ` (${areas.map(([nome, q]) => `${nome.toLowerCase()}: ${q}`).join(", ")})` : ""}. Toque em um para ver a situação.`
    : `Ainda não há concursos monitorados ${e.em}. Crie sua conta gratuita e seja avisado por e-mail assim que surgir sinal de concurso.`;
  const desc = (n
    ? `Veja quais concursos públicos ${e.em} estão perto de sair: termômetro de cada edital e aviso por e-mail. ${n} concurso${n > 1 ? "s" : ""} acompanhado${n > 1 ? "s" : ""}.`
    : `Acompanhe concursos públicos ${e.em}: crie sua conta grátis e receba aviso por e-mail quando houver sinal de edital.`).slice(0, 300);
  const titulo = `Concursos públicos ${e.em}: termômetro de editais | TermoConcursos`;

  const selo = n ? `<div class="top"><span class="k">Estágio mais avançado</span><span class="lv big" style="background:${COR[fase(topo)]}">${NOME_FASE[fase(topo)]}</span></div>` : "";
  const lista = n ? `<section><h2>Concursos ${esc(e.em)}</h2><div class="list">${dele.map(card).join("")}</div></section>` : `<section><div class="box">Nenhum concurso monitorado ${esc(e.em)} por enquanto. Quando houver sinal, ele aparece aqui.</div></section>`;
  const federais = fed.length ? `<details class="fold"><summary>Concursos federais (valem para o país todo)</summary><div class="list">${fed.slice(0, 8).map(card).join("")}</div></details>` : "";
  const faq = `<details class="fold"><summary>Perguntas frequentes</summary>
<div class="box"><b>Qual o concurso mais próximo de sair ${esc(e.em)}?</b><p>${n ? `Pelos dados que acompanhamos, é o de ${esc(topo.orgao)}, na fase “${esc(NOME_FASE[fase(topo)])}”.` : "Ainda não há concurso monitorado aqui. Crie sua conta para ser avisado."}</p></div>
<div class="box"><b>O que significa cada cor do termômetro?</b><p>Sem sinal, Em estudo, Autorizado, Edital iminente e Edital publicado. Quanto mais quente a cor, mais perto o concurso está de abrir inscrições.</p></div>
<div class="box"><b>Como sou avisado quando o edital avançar?</b><p>Crie uma conta gratuita, escolha o concurso que quer acompanhar e receba um e-mail quando a fase mudar.</p></div></details>`;
  const outros = ESTADOS.filter((x) => x.uf !== e.uf).map((x) => `<a class="chip" href="/${PASTA}/${x.slug}.html">${esc(x.nome)}</a>`).join("");
  const ld = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "TermoConcursos", item: SITE + "/" },
    { "@type": "ListItem", position: 2, name: `Concursos ${e.em}`, item: url }] };

  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><link rel="icon" type="image/png" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${n ? "" : '<meta name="robots" content="noindex, follow">\n'}<meta property="og:type" content="website"><meta property="og:site_name" content="TermoConcursos"><meta property="og:locale" content="pt_BR">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/preview.png"><meta name="twitter:card" content="summary_large_image">
<meta name="x-atualizado" content="${hojeISO}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>
:root{color-scheme:dark;--bg:#0E0F13;--card:#16171C;--card2:#1C1D23;--ink:#F3F3F5;--mute:#A4A6B0;--line:#2A2C34;--red:#E30B20}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,sans-serif;padding-bottom:84px}a{color:inherit;text-decoration:none}
.c{max-width:760px;margin:0 auto;padding:0 20px}
header{position:sticky;top:0;z-index:5;background:rgba(14,15,19,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.hd{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:64px}.hd img{height:44px;display:block}
.btn{display:inline-flex;align-items:center;justify-content:center;background:var(--red);color:#fff;border:0;border-radius:10px;min-height:44px;padding:0 18px;font:600 15px Inter,sans-serif}.btn.o{background:transparent;border:1px solid var(--line);color:var(--ink)}
h1{font:700 clamp(28px,5vw,40px)/1.1 Inter,sans-serif;letter-spacing:-.03em;margin:28px 0 14px}h2{font:700 20px/1.2 Inter,sans-serif;margin:28px 0 12px}
.lead{color:var(--mute);margin:14px 0 18px;font-size:15px}.k{font-size:12px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:.06em}
.top{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.lv{color:#fff;border-radius:99px;padding:2px 12px;font-size:13px;font-weight:700;white-space:nowrap}.lv.big{font-size:17px;padding:6px 18px}
.hero .btn{width:100%;max-width:340px}
.box,.it,.fold{background:var(--card);border:1px solid var(--line);border-radius:14px}.box{padding:14px}.box p{margin:6px 0 0;color:var(--mute)}.box+.box{margin-top:10px}
.list{display:grid;gap:8px}.it summary,.fold>summary{list-style:none;cursor:pointer;min-height:56px;padding:10px 14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.it summary::-webkit-details-marker,.fold>summary::-webkit-details-marker{display:none}.nm{font-weight:700;flex:1 1 180px}
.bar{display:inline-flex;gap:3px}.bar i{width:14px;height:6px;border-radius:3px;background:#2A2C34;display:block}
.it summary::after,.fold>summary::after{content:"+";color:var(--mute);font-weight:700;margin-left:auto}.it[open]>summary::after,.fold[open]>summary::after{content:"–"}
.dt{display:grid;gap:10px;padding:0 14px 14px;font-size:15px}.ac{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.src{color:var(--mute);text-decoration:underline;font-size:14px}
.fold{margin-top:12px}.fold>summary{font-weight:700}.fold>.box,.fold>.list{margin:0 14px 14px}.fold>.list .it{background:var(--card2)}
.chips{display:flex;flex-wrap:wrap;gap:8px;padding:0 14px 14px}.chip{display:inline-flex;align-items:center;border:1px solid var(--line);background:var(--card2);border-radius:99px;padding:0 14px;min-height:38px;font:600 14px Inter,sans-serif}
.sub{color:var(--mute);font-size:13px;margin-top:24px}.foot{margin:24px 0 32px;color:var(--mute);font-size:13px}
.fix{position:fixed;left:0;right:0;bottom:0;z-index:6;background:rgba(14,15,19,.96);border-top:1px solid var(--line);padding:10px 16px calc(10px + env(safe-area-inset-bottom))}.fix .btn{width:100%;max-width:560px;margin:0 auto;display:flex}
@media(min-width:761px){.fix{display:none}body{padding-bottom:0}}
</style></head><body>
<header><div class="c hd"><a href="/"><img src="/logo.webp" alt="TermoConcursos" height="44"></a><a class="btn o" href="/#mapa">Ver o mapa</a></div></header>
<main class="c">
<div class="hero"><h1>Concursos públicos ${esc(e.em)}</h1>
${selo}
<p class="lead">${esc(resumo)}</p>
<a class="btn" href="/#aviso" data-av="1">Receber alerta grátis por e-mail</a></div>
${lista}
${federais}
${faq}
<details class="fold"><summary>Concursos em outros estados</summary><div class="chips">${outros}</div></details>
<div class="sub">O termômetro reflete o andamento oficial registrado até aqui e não garante a publicação do edital. Dados atualizados em ${br(hojeISO)}.</div>
<div class="foot">© 2026 TermoConcursos. Portal informativo independente; as informações vêm de fontes públicas oficiais. · <a href="/termos.html" style="text-decoration:underline">Termos de Uso</a> · <a href="/privacidade.html" style="text-decoration:underline">Política de Privacidade</a></div>
</main>
<div class="fix"><a class="btn" href="/#aviso" data-av="1">Receber alerta grátis por e-mail</a></div>
${medicao(e)}
</body></html>
`;
}

// ===== Páginas por concurso (teste). Para liberar mais, aumente o LIMITE. =====
const LIMITE = 10;
const PASTA_C = `${PASTA}/orgao`;
const ufDe = (c) => String(c.abrangencia || "").toUpperCase();
function enderecos(todos) {
  const usados = new Set(), m = new Map();
  for (const c of [...todos].sort((a, b) => String(a.id).localeCompare(String(b.id), "en", { numeric: true }))) {
    const b = slug(`${c.orgao} ${slug(String(c.orgao)).split("-").includes(ufDe(c).toLowerCase()) ? "" : ufDe(c)}`);
    let s = b, i = 2;
    while (usados.has(s)) s = `${b}-${i++}`;
    usados.add(s); m.set(c, `${PASTA_C}/${s}.html`);
  }
  return m;
}
// Quem já tem página continua; vagas novas só para concurso com sinal (fase 2+), do mais avançado ao menos.
function escolher(todos, end) {
  const tem = todos.filter((c) => fs.existsSync(end.get(c)));
  const novos = todos.filter((c) => !tem.includes(c) && fase(c) >= 2)
    .sort((a, b) => fase(b) - fase(a) || String(b.motivo || "").length - String(a.motivo || "").length);
  return [...tem, ...novos.slice(0, Math.max(0, LIMITE - tem.length))];
}
const ORIGEM = (o) => !o ? "" : o === "edital" ? " (edital)" : o === "ultimo_edital" ? " (último edital)" : " (referência da carreira)";
function paginaConcurso(c, caminho) {
  const f = fase(c), uf = ufDe(c), e = ESTADOS.find((x) => x.uf === uf), u = urlOk(c.link_oficial);
  const url = `${SITE}/${caminho}`;
  const titulo = `Concurso ${c.orgao}: situação e edital | TermoConcursos`;
  const desc = `Concurso ${c.orgao}: ${SIT[f].toLowerCase()}. Acompanhe e receba aviso por e-mail quando a fase mudar.`;
  const campos = [["Cargos", c.cargos], ["Vagas", c.vagas], ["Remuneração", c.remuneracao && c.remuneracao + ORIGEM(c.remuneracao_origem)], ["Banca", c.banca], ["Exigências", c.requisitos], ["Inscrições", c.inscricoes]]
    .filter(([, v]) => v).map(([k, v]) => `<div class="box"><div class="k">${k}</div>${esc(v)}</div>`).join("");
  const base = pagina(e || ESTADOS[0], []);
  const cab = base.slice(base.indexOf("<style>"), base.indexOf('<main class="c">'));
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><link rel="icon" type="image/png" href="/favicon.png">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}/preview.png">
<meta name="x-atualizado" content="${hojeISO}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
${cab}<main class="c">
<div class="hero"><h1>Concurso ${esc(c.orgao)}</h1>
<div class="top"><span class="lv big" style="background:${COR[f]}">${NOME_FASE[f]}</span>${barra(f)}</div>
<p class="lead">${esc(SIT[f])}.</p>
<a class="btn" href="/#aviso" data-av="1">Receber alerta grátis por e-mail</a></div>
${c.motivo ? `<section><h2>O que está acontecendo</h2><div class="box">${esc(c.motivo)}</div></section>` : ""}
${campos ? `<section><h2>Ficha do concurso</h2>${campos}</section>` : ""}
${u ? `<p><a class="src" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Ver fonte oficial</a></p>` : ""}
${e ? `<p><a class="chip" href="/${PASTA}/${e.slug}.html">Todos os concursos ${esc(e.em)}</a></p>` : ""}
<div class="sub">O termômetro não garante a publicação do edital. Dados atualizados em ${br(hojeISO)}.</div>
<div class="foot">© 2026 TermoConcursos. Portal informativo independente. · <a href="/termos.html">Termos de Uso</a> · <a href="/privacidade.html">Política de Privacidade</a></div>
</main>
<div class="fix"><a class="btn" href="/#aviso" data-av="1">Receber alerta grátis por e-mail</a></div>
${medicao({ uf }).replace('pg:"estado"', 'pg:"concurso"')}
</body></html>
`;
}

// Mantém o arquivo antigo (e a data antiga) quando só a data mudaria, para não gerar commit todo dia.
const norm = (h) => h.replace(/<meta name="x-atualizado" content="[\d-]+">/, "<DATA>").replace(/Dados atualizados em [\d/]+/, "<DATA>");
const dataDe = (h) => (h.match(/<meta name="x-atualizado" content="([\d-]+)">/) || [])[1];

const todos = await carregar();
fs.mkdirSync(PASTA, { recursive: true });
const urls = [];
const end = enderecos(todos);
const comPagina = escolher(todos, end);
const linkDe = new Map(comPagina.map((c) => [c.id, `/${end.get(c)}`]));
let mudou = 0;
globalThis.linkDe = linkDe;
for (const e of ESTADOS) {
  const arq = `${PASTA}/${e.slug}.html`;
  let html = pagina(e, todos), data = hojeISO;
  if (fs.existsSync(arq)) {
    const velho = fs.readFileSync(arq, "utf8");
    if (norm(velho) === norm(html)) { html = velho; data = dataDe(velho) || hojeISO; }
  }
  if (!fs.existsSync(arq) || fs.readFileSync(arq, "utf8") !== html) { fs.writeFileSync(arq, html); mudou++; }
  if (!html.includes('content="noindex')) urls.push([`${SITE}/${PASTA}/${e.slug}.html`, data]);
}
fs.mkdirSync(PASTA_C, { recursive: true });
const vivos = new Set();
for (const c of comPagina) {
  const arq = end.get(c);
  vivos.add(arq);
  let html = paginaConcurso(c, arq), data = hojeISO;
  const velho = fs.existsSync(arq) ? fs.readFileSync(arq, "utf8") : "";
  if (velho && norm(velho) === norm(html)) { html = velho; data = dataDe(velho) || hojeISO; }
  if (velho !== html) fs.writeFileSync(arq, html);
  urls.push([`${SITE}/${arq}`, data]);
}
// Remove páginas de concursos que saíram do ar (nunca apaga se o banco vier vazio).
if (todos.length) for (const a of fs.readdirSync(PASTA_C)) if (!vivos.has(`${PASTA_C}/${a}`)) fs.unlinkSync(`${PASTA_C}/${a}`);
const base = ["/", "/termos.html", "/privacidade.html"].map((p) => `  <url><loc>${SITE}${p}</loc></url>`);
const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...base, ...urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`)].join("\n")}\n</urlset>\n`;
if (!fs.existsSync("sitemap.xml") || fs.readFileSync("sitemap.xml", "utf8") !== sm) fs.writeFileSync("sitemap.xml", sm);
console.log(`Páginas: ${ESTADOS.length} (alteradas: ${mudou}). No sitemap: ${urls.length} no total. Páginas de concurso: ${comPagina.length}.`);

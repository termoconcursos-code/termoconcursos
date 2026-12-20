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

const AREAS = [["seguranca", "Segurança pública"], ["educacao", "Educação"], ["tribunais", "Tribunais"], ["fiscal", "Fiscal"]];
const NOME_FASE = ["Sem informação", "Sem sinal", "Em estudo", "Autorizado", "Edital iminente", "Edital publicado"];
const SIT = ["Sem informação", "Sem sinal de concurso", "Órgão avalia o concurso, ainda sem autorização", "Concurso autorizado, banca ainda não contratada", "Banca contratada, edital em breve", "Edital publicado, inscrições abertas"];
const COR = ["#6B6A63", "#4F7BA3", "#4E9A52", "#A98616", "#C4691F", "#C0372B"];
const fase = (c) => Math.min(5, Math.max(1, parseInt(c.fase, 10) || 1));

const hojeISO = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
const br = (iso) => iso.split("-").reverse().join("/");

async function carregar() {
  if (process.env.DADOS_JSON) return JSON.parse(fs.readFileSync(process.env.DADOS_JSON, "utf8"));
  const r = await fetch(`${SUPABASE_URL}/rest/v1/concursos?select=id,orgao,esfera,carreira,abrangencia,fase,motivo,link_oficial,adiamentos&status=eq.publicado&limit=2000`, { headers: { apikey: SUPABASE_KEY } });
  if (!r.ok) throw new Error("Supabase respondeu " + r.status);
  const j = await r.json();
  if (!Array.isArray(j)) throw new Error("Resposta inesperada do Supabase");
  return j;
}

function card(c) {
  const f = fase(c), u = urlOk(c.link_oficial), ad = parseInt(c.adiamentos, 10) || 0;
  return `<div class="it"><div class="row"><b>${esc(c.orgao)}</b><span class="lv" style="background:${COR[f]}">${NOME_FASE[f]}</span></div>
<div><div class="k">Situação</div>${esc(SIT[f])}</div>
${c.motivo ? `<div><div class="k">O que está acontecendo</div>${esc(c.motivo)}</div>` : ""}
${ad > 0 ? `<div class="k" style="color:#ff8a8a">Adiado ${ad} ${ad === 1 ? "vez" : "vezes"}</div>` : ""}
${u ? `<a class="src" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Ver fonte oficial</a>` : ""}</div>`;
}

function pagina(e, todos) {
  const dele = todos.filter((c) => String(c.abrangencia || "").toUpperCase() === e.uf);
  const fed = todos.filter((c) => String(c.abrangencia || "").toUpperCase() === "FEDERAL").sort((a, b) => fase(b) - fase(a));
  const n = dele.length;
  const porArea = AREAS.map(([k, nome]) => [nome, dele.filter((c) => String(c.carreira || "").toLowerCase() === k).sort((a, b) => fase(b) - fase(a))]).filter(([, l]) => l.length);
  const topo = [...dele].sort((a, b) => fase(b) - fase(a))[0];
  const url = `${SITE}/${PASTA}/${e.slug}.html`;

  const resumo = n
    ? `Hoje o TermoConcursos acompanha ${n} concurso${n > 1 ? "s" : ""} ${e.em}. Áreas com registros: ${porArea.map(([nome, l]) => `${nome} (${l.length})`).join(", ")}. O estágio mais avançado é o de ${topo.orgao}: ${NOME_FASE[fase(topo)].toLowerCase()}.`
    : `Ainda não há concursos monitorados ${e.em}. Crie sua conta gratuita e seja avisado por e-mail assim que surgir sinal de concurso.`;
  const desc = (n
    ? `Veja quais concursos públicos ${e.em} estão perto de sair: termômetro de cada edital e aviso por e-mail. ${n} concurso${n > 1 ? "s" : ""} acompanhado${n > 1 ? "s" : ""}.`
    : `Acompanhe concursos públicos ${e.em}: crie sua conta grátis e receba aviso por e-mail quando houver sinal de edital.`).slice(0, 300);
  const titulo = `Concursos públicos ${e.em}: termômetro de editais | TermoConcursos`;

  const blocos = porArea.map(([nome, l]) => `<section><h2>Concursos de ${esc(nome.toLowerCase())} ${esc(e.em)}</h2><div class="list">${l.map(card).join("")}</div></section>`).join("\n");
  const vazio = n ? "" : `<section><div class="box">Nenhum concurso monitorado ${esc(e.em)} por enquanto. Quando houver sinal, ele aparece aqui.</div></section>`;
  const federais = fed.length ? `<section><h2>Concursos federais (valem para o país todo)</h2><div class="list">${fed.slice(0, 8).map(card).join("")}</div></section>` : "";
  const faq = `<section><h2>Perguntas frequentes</h2>
<div class="box"><b>Qual o concurso mais próximo de sair ${esc(e.em)}?</b><p>${n ? `Pelos dados que acompanhamos, é o de ${esc(topo.orgao)}, na fase “${esc(NOME_FASE[fase(topo)])}”.` : "Ainda não há concurso monitorado aqui. Crie sua conta para ser avisado."}</p></div>
<div class="box"><b>O que significa cada cor do termômetro?</b><p>Sem sinal, Em estudo, Autorizado, Edital iminente e Edital publicado. Quanto mais quente a cor, mais perto o concurso está de abrir inscrições.</p></div>
<div class="box"><b>Como sou avisado quando o edital avançar?</b><p>Crie uma conta gratuita, escolha o concurso que quer acompanhar e receba um e-mail quando a fase mudar.</p></div></section>`;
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
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,sans-serif}a{color:inherit;text-decoration:none}
.c{max-width:900px;margin:0 auto;padding:0 20px}
header{position:sticky;top:0;z-index:5;background:rgba(14,15,19,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.hd{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:72px;flex-wrap:wrap;padding-top:8px;padding-bottom:8px}.hd img{height:48px;display:block}
.btn{display:inline-flex;align-items:center;justify-content:center;background:var(--red);color:#fff;border:0;border-radius:10px;min-height:44px;padding:0 18px;font:600 15px Inter,sans-serif}.btn.o{background:transparent;border:1px solid var(--line);color:var(--ink)}
h1{font:700 clamp(30px,5vw,46px)/1.1 Inter,sans-serif;letter-spacing:-.03em;margin:32px 0 12px}h2{font:700 22px/1.2 Inter,sans-serif;margin:34px 0 14px}
.lead{color:var(--mute);margin:0 0 20px}.k{font-size:12px;font-weight:700;color:var(--mute);text-transform:uppercase;letter-spacing:.06em}
.box,.it{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px}.box p{margin:6px 0 0;color:var(--mute)}.box+.box{margin-top:10px}
.list{display:grid;gap:12px}.it{display:grid;gap:10px}.row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.lv{color:#fff;border-radius:99px;padding:2px 12px;font-size:13px;font-weight:700}.src{color:var(--mute);text-decoration:underline;font-size:14px}
.chips{display:flex;flex-wrap:wrap;gap:8px}.chip{display:inline-flex;align-items:center;border:1px solid var(--line);background:var(--card);border-radius:99px;padding:0 16px;min-height:40px;font:600 14px Inter,sans-serif}
.cta{margin-top:28px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;background:var(--card2)}
.sub{color:var(--mute);font-size:14px}.foot{margin:48px 0 32px;color:var(--mute);font-size:13px}
</style></head><body>
<header><div class="c hd"><a href="/"><img src="/logo.png" alt="TermoConcursos" height="48"></a><a class="btn o" href="/#mapa">Ver o mapa</a></div></header>
<main class="c">
<h1>Concursos públicos ${esc(e.em)}</h1>
<p class="lead">${esc(resumo)}</p>
<div class="box cta"><div><b>Quer ser avisado quando o edital avançar?</b><div class="sub">Crie uma conta gratuita e receba um e-mail a cada mudança de fase.</div></div><a class="btn" href="/#aviso">Criar conta grátis</a></div>
${blocos}${vazio}
${federais}
${faq}
<section><h2>Concursos em outros estados</h2><div class="chips">${outros}</div></section>
<div class="sub" style="margin-top:24px">O termômetro reflete o andamento oficial registrado até aqui e não garante a publicação do edital. Dados atualizados em ${br(hojeISO)}.</div>
<div class="foot">© 2026 TermoConcursos. Portal informativo independente; as informações vêm de fontes públicas oficiais. · <a href="/termos.html" style="text-decoration:underline">Termos de Uso</a> · <a href="/privacidade.html" style="text-decoration:underline">Política de Privacidade</a></div>
</main></body></html>
`;
}

// Mantém o arquivo antigo (e a data antiga) quando só a data mudaria, para não gerar commit todo dia.
const norm = (h) => h.replace(/<meta name="x-atualizado" content="[\d-]+">/, "<DATA>").replace(/Dados atualizados em [\d/]+/, "<DATA>");
const dataDe = (h) => (h.match(/<meta name="x-atualizado" content="([\d-]+)">/) || [])[1];

const todos = await carregar();
fs.mkdirSync(PASTA, { recursive: true });
const urls = [];
let mudou = 0;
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
const base = ["/", "/termos.html", "/privacidade.html"].map((p) => `  <url><loc>${SITE}${p}</loc></url>`);
const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...base, ...urls.map(([u, d]) => `  <url><loc>${u}</loc><lastmod>${d}</lastmod></url>`)].join("\n")}\n</urlset>\n`;
if (!fs.existsSync("sitemap.xml") || fs.readFileSync("sitemap.xml", "utf8") !== sm) fs.writeFileSync("sitemap.xml", sm);
console.log(`Páginas: ${ESTADOS.length} (alteradas: ${mudou}). No sitemap: ${urls.length} de estados.`);

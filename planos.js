// Tabela de planos: fonte única (página inicial e Minha conta). Altere só aqui.
(function(){
const css=`.tcp{text-align:center}.tcp h2{margin:0;font-size:22px}.tcp .tcs{color:var(--mute);font-size:14px;margin-top:6px}
.per{display:flex;justify-content:center;gap:6px;margin:20px auto 0;background:var(--card);border:1px solid var(--line);border-radius:99px;padding:4px;width:max-content;max-width:100%}.per button{border:0;background:transparent;color:var(--mute);font:600 14px Inter,sans-serif;padding:9px 16px;border-radius:99px;cursor:pointer}.per button[aria-pressed=true]{background:var(--ink);color:var(--bg)}.per em{font-style:normal;font-size:11px;font-weight:700;color:#C0372B;margin-left:6px}
.pks{display:flex;flex-direction:column;gap:14px;max-width:760px;margin:20px auto 0;text-align:left}.pk{position:relative;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:24px 22px;display:flex;flex-direction:column}.pk.hi{border:2px solid #D8261C;order:-1}.pkb{position:absolute;top:-12px;left:22px;background:#D8261C;color:#fff;font:700 11px Inter,sans-serif;text-transform:uppercase;letter-spacing:.05em;border-radius:99px;padding:4px 12px}.pkn{font:700 17px Inter,sans-serif}.pkp{font:800 40px/1.1 Inter,sans-serif;margin-top:8px;letter-spacing:-1px}.pkp small{font:600 15px Inter,sans-serif;color:var(--mute);letter-spacing:0;margin-left:4px}.pku{font-size:13px;color:var(--mute);margin-top:4px;min-height:18px}.pkf{list-style:none;margin:18px 0 22px;padding:0;display:flex;flex-direction:column;gap:11px;font-size:15px;flex:1}.pkf li::before{content:"✓";color:#8BCB7E;margin-right:10px;font-weight:700}.pk .btn{width:100%;padding:13px 8px;min-width:0}.pk .btn:disabled{opacity:.55;cursor:default}.pkh{font-size:12px;color:var(--mute);margin-top:14px}
@media(min-width:760px){.pks{flex-direction:row;align-items:stretch;gap:18px}.pk{flex:1}.pk.hi{order:0}}`;
// mesmo visual na página inicial e na área do usuário
const igual=`:root:not([data-theme=light]) .tcp{--bg:#0E0F13;--card:#16171C;--line:#2A2C34;--ink:#F3F3F5;--mute:#A4A6B0}
.tcp .pk .btn{display:block;width:100%;margin:0;min-height:48px;padding:0 16px;border-radius:10px;font:600 15px Inter,sans-serif}
.tcp .pk .btn:not(.ghost){background-color:#E30B20}
.tcp .pk .btn.ghost{background:transparent;border:1px solid var(--line);color:var(--ink)}`;
document.head.insertAdjacentHTML("beforeend","<style>"+css+igual+"</style>");
const D={m:{v:"R$ 12,90",u:"/mês",e:"Acesso por 30 dias",c:"Até 5 concursos",b:"Liberar 5 concursos"},a:{v:"R$ 99",u:"/ano",e:"Equivale a R$ 8,25 por mês · economize 36%",c:"Concursos ilimitados",b:"Liberar concursos ilimitados"}};
let per="a";
const li=a=>'<ul class="pkf">'+a.map(x=>"<li>"+x+"</li>").join("")+"</ul>";
// plano: undefined (visitante), "Livre", "Mensal" ou "Anual"
window.tcPlanos=function(plano){
 const d=D[per];let b=d.b,off=false;
 if(plano=="Mensal")b=per=="m"?"Renovar Mensal":"Mudar para o Anual";
 if(plano=="Anual"){b=per=="a"?"Renovar Anual":"Você já tem o Anual";off=per=="m"}
 return `<div class="tcp"><h2>Acompanhe todos os seus concursos</h2><div class="tcs">Receba um e-mail quando cada um mudar de fase.</div>
<div class="per"><button type="button" data-per="m" aria-pressed="${per=="m"}">Mensal</button><button type="button" data-per="a" aria-pressed="${per=="a"}">Anual <em>economize 36%</em></button></div>
<div class="pks"><div class="pk"><div class="pkn">Livre</div><div class="pkp">R$ 0</div><div class="pku">Para começar</div>${li(["1 concurso","Aviso por e-mail a cada fase","Mapa e fichas dos concursos"])}<button type="button" class="btn ghost g" data-pl="l"${plano?" disabled":""}>${plano=="Livre"?"Plano atual":plano?"Plano gratuito":"Começar grátis"}</button></div>
<div class="pk hi">${per=="a"?'<span class="pkb">Mais econômico</span>':""}<div class="pkn">Monitor</div><div class="pkp">${d.v}<small>${d.u}</small></div><div class="pku">${d.e}</div>${li([d.c,"Aviso por e-mail a cada fase","Pagamento único, sem renovação"])}<button type="button" class="btn" data-pl="${per}"${off?" disabled":""}>${b}</button></div></div>
<div class="pkh">Pagamento único · Sem renovação automática · 7 dias de garantia</div></div>`};
// troca Mensal/Anual e avisa a página para redesenhar
document.addEventListener("click",e=>{const b=e.target.closest("[data-per]");if(b){per=b.dataset.per;document.dispatchEvent(new Event("tcplanos"))}});
})();

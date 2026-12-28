// Link geral da loja de afiliado: usado só quando o concurso ainda não tem curso específico.
// Indicações de curso ocultas em 28/12/2026. Para voltar a exibir, troque false por true.
const CURSOS_ATIVOS=false;
const CURSO_GERAL="https://mais.app/MOpZmX";
// Cursos por concurso (nome exatamente como no site). Até 3 por concurso. Exemplo:
// "Polícia Civil de Minas Gerais (PC MG)":[{nome:"Nome do curso",link:"https://mais.app/xxxx",para:"quem está começando",limite:"o que o curso não oferece"}],
const CURSOS={
"Polícia Civil do Acre (PC AC)":[{nome:"Cursos para PC AC",link:"https://mais.app/W2WCSe",para:"quem quer se preparar para este concurso.",geral:1}],
"Polícia Civil de Pernambuco (PC PE)":[{nome:"Cursos para PC PE",link:"https://mais.app/a22sbw",para:"quem quer se preparar para este concurso.",geral:1}],
"Polícia Civil do Tocantins (PC TO)":[{nome:"Cursos para PC TO",link:"https://mais.app/WVCrjS",para:"quem quer se preparar para este concurso.",geral:1}],
"Polícia Civil do Rio de Janeiro (PCERJ)":[{nome:"Cursos para PC RJ",link:"https://mais.app/5hPxMX",para:"quem quer se preparar para este concurso.",geral:1}],
"Polícia Civil de Minas Gerais (PC MG)":[{nome:"Cursos para PC MG",link:"https://mais.app/TfTD1z",para:"quem quer se preparar para este concurso.",geral:1}],
"Polícia Civil do DF (PC DF)":[{nome:"Cursos para PC DF",link:"https://mais.app/09P1Dh",para:"quem quer se preparar para este concurso.",geral:1}],
"Polícia Civil do Mato Grosso (PC MT)":[{nome:"Cursos para PC MT",link:"https://mais.app/0hrMRI",para:"quem quer se preparar para este concurso.",geral:1}],
"Polícia Civil do Pará (PC PA)":[{nome:"Cursos para PC PA",link:"https://mais.app/Hdxe4c",para:"quem quer se preparar para este concurso.",geral:1}],
"Polícia Civil de São Paulo (PC SP)":[{nome:"Cursos para PC SP",link:"https://mais.app/s7vAAk",para:"quem quer se preparar para este concurso.",geral:1}],
};
function cursoHtml(orgao,momento){
 if(!CURSOS_ATIVOS)return"";
 const e=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
 const L=(CURSOS[orgao]||[{nome:"Cursos para o seu concurso",link:CURSO_GERAL,para:momento=="e"?"quem já estuda e quer reforçar a preparação.":"quem quer organizar os estudos.",geral:1}]).slice(0,3);
 return '<div style="margin-top:16px;text-align:left"><b style="display:block;font-size:15px;margin-bottom:8px">Cursos indicados</b>'+L.map(x=>'<div style="border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><b style="font-size:14px">'+e(x.nome)+'</b><span style="flex:none;border:1px solid var(--line);border-radius:99px;padding:3px 9px;font-size:10px;font-weight:700;color:var(--mute)">PUBLICIDADE</span></div><div class="sub" style="font-size:13px;margin:8px 0">'+(x.para&&momento!="c"?"Indicado para: "+e(x.para):"")+(x.limite?"<br>Limitação: "+e(x.limite):"")+'</div><a class="'+(momento=="c"?"btn":"btn g ghost")+'" data-curso href="'+e(x.link)+'" target="_blank" rel="sponsored noopener noreferrer" style="display:flex;align-items:center;justify-content:center;width:100%;height:44px;min-height:0;padding:0;box-sizing:border-box;text-decoration:none">'+(x.geral?"Ver cursos":"Ver curso")+'</a></div>').join("")+'<div class="sub" style="font-size:12px">Links de afiliado: podemos receber comissão, sem custo adicional para você.</div></div>';
}

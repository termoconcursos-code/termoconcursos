// Link geral da loja de afiliado: usado só quando o concurso ainda não tem curso específico.
const CURSO_GERAL="https://mais.app/MOpZmX";
// Cursos por concurso (nome exatamente como no site). Até 3 por concurso. Exemplo:
// "Polícia Civil de Minas Gerais (PC MG)":[{nome:"Nome do curso",link:"https://mais.app/xxxx",para:"quem está começando",limite:"o que o curso não oferece"}],
const CURSOS={
};
function cursoHtml(orgao,momento){
 const e=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
 const L=(CURSOS[orgao]||[{nome:"Cursos para o seu concurso",link:CURSO_GERAL,para:momento=="e"?"quem já estuda e quer reforçar a preparação.":"quem quer organizar os estudos.",geral:1}]).slice(0,3);
 return '<div style="margin-top:16px;text-align:left"><b style="display:block;font-size:15px;margin-bottom:8px">Cursos indicados</b>'+L.map(x=>'<div style="border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><b style="font-size:14px">'+e(x.nome)+'</b><span style="flex:none;border:1px solid var(--line);border-radius:99px;padding:3px 9px;font-size:10px;font-weight:700;color:var(--mute)">PUBLICIDADE</span></div><div class="sub" style="font-size:13px;margin:8px 0">'+(x.para?"Indicado para: "+e(x.para):"")+(x.limite?"<br>Limitação: "+e(x.limite):"")+'</div><a class="btn g ghost" data-curso href="'+e(x.link)+'" target="_blank" rel="sponsored noopener noreferrer" style="display:inline-block;text-decoration:none">'+(x.geral?"Ver cursos":"Ver curso")+'</a></div>').join("")+'<div class="sub" style="font-size:12px">Links de afiliado: podemos receber comissão, sem custo adicional para você.</div></div>';
}

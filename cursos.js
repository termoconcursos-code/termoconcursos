// Link geral da loja de afiliado: usado quando o concurso não tem curso específico.
const CURSO_GERAL="https://mais.app/MOpZmX";
// Curso específico: "nome do concurso exatamente como no site": "link de afiliado",
const CURSOS={
};
function cursoHtml(orgao,momento){
 const e=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),o=e(orgao),esp=CURSOS[orgao];
 const t=momento=="e"?"Já estuda para "+o+"? Hora de afiar a preparação.":"Não sabe por onde começar para "+o+"?";
 const p=esp?(momento=="e"?"Revise e pratique com um curso voltado para o seu concurso.":"Siga um curso organizado e pare de perder tempo decidindo o que estudar."):"Encontre o curso para o seu concurso e organize a sua preparação.";
 const b=esp?(momento=="c"?"Começar minha preparação":"Ver o curso"):"Ver cursos";
 return '<div style="border:1px solid var(--line);border-radius:14px;padding:14px;margin-top:14px;text-align:left"><b style="display:block;font-size:15px">'+t+'</b><div class="sub" style="margin:6px 0 10px">'+p+'</div><a class="btn" data-curso href="'+e(esp||CURSO_GERAL)+'" target="_blank" rel="sponsored noopener noreferrer" style="display:block;text-align:center;text-decoration:none;padding:12px">'+b+'</a><div class="sub" style="font-size:12px;margin-top:8px">Publicidade. Link de afiliado: podemos receber comissão, sem custo adicional para você.</div></div>';
}

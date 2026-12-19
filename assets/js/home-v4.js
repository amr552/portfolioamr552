(async function(){
const U=BasiraUI,{t,el,set,message,card,logo,reviewCard}=U;
document.querySelectorAll('[data-en][data-nl]').forEach(n=>n.textContent=t(n.dataset.en,n.dataset.nl));
document.title=t('Basira | AI-powered Business Intelligence & Automation','Basira | Business intelligence & AI-automatisering');
const input=document.getElementById('project-search'),select=document.getElementById('category-filter');input.placeholder=t('Search projects…','Zoek projecten…');input.setAttribute('aria-label',input.placeholder);select.setAttribute('aria-label',t('Project category','Projectcategorie'));
try{
 const {projects,companies,reviews}=await BasiraData.publicData();const cm=new Map(companies.map(c=>[c.id,c]));const client=projects.filter(p=>p.kind==='client'&&cm.has(p.company_id));const portfolio=projects.filter(p=>p.kind!=='client');
 set('company-logos',[...new Set(client.map(p=>p.company_id))].map(id=>logo(cm.get(id))));set('client-projects',client.map(p=>card(p,cm.get(p.company_id))));if(!client.length)set('client-empty',message(t('Client case studies will appear here after publication approval.','Klantprojecten verschijnen hier na toestemming voor publicatie.')));
 const valid=reviews.filter(r=>client.some(p=>p.id===r.project_id));set('reviews',valid.map(r=>{const p=client.find(x=>x.id===r.project_id);return reviewCard(r,cm.get(p.company_id),p)}));if(!valid.length)set('review-empty',message(t('No published client reviews yet. Invited customers can submit feedback for approval.','Nog geen gepubliceerde klantbeoordelingen. Uitgenodigde klanten kunnen feedback indienen ter goedkeuring.')));
 const all=el('option',t('All categories','Alle categorieën'));all.value='';select.append(all);[...new Set(portfolio.map(p=>p.hubCategory).filter(Boolean))].sort().forEach(x=>{const o=el('option',U.cat({hubCategory:x}));o.value=x;select.append(o)});
 function render(){const q=input.value.toLowerCase().trim();const rows=portfolio.filter(p=>(!select.value||p.hubCategory===select.value)&&(!q||[p.title,p.description,p.nl?.title,p.nl?.description,...(p.tech||[])].join(' ').toLowerCase().includes(q)));set('project-count',el('span',rows.length+' '+t('projects','projecten')));set('project-grid',rows.length?rows.map(p=>card(p)):message(t('No projects match your search.','Geen projecten gevonden.')))}
 input.oninput=render;select.onchange=render;render();
}catch(e){for(const id of ['client-empty','review-empty','project-grid'])set(id,message(t('The project catalog is temporarily unavailable. Please try again later.','De projectcatalogus is tijdelijk niet beschikbaar. Probeer het later opnieuw.')))}
})();

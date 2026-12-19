(async function(){
const U=BasiraUI,{t,el,set,message,card,logo,reviewCard}=U;
document.querySelectorAll('[data-en][data-nl]').forEach(n=>n.textContent=t(n.dataset.en,n.dataset.nl));
document.title=t('Basira | AI-powered Business Intelligence & Automation','Basira | Business intelligence & AI-automatisering');
const input=document.getElementById('project-search'),select=document.getElementById('category-filter'),demoFilter=document.getElementById('demo-filter'),summary=document.getElementById('warmup-summary');input.placeholder=t('Search projects…','Zoek projecten…');input.setAttribute('aria-label',input.placeholder);select.setAttribute('aria-label',t('Project category','Projectcategorie'));demoFilter.setAttribute('aria-label',t('Demo availability','Demobeschikbaarheid'));for(const [v,label] of [['',t('All projects','Alle projecten')],['interactive',t('Interactive demos','Interactieve demo’s')],['external',t('External apps','Externe apps')],['case',t('Case studies only','Alleen projectbeschrijvingen')]]){const option=el('option',label);option.value=v;demoFilter.append(option)}
try{
 const {projects,companies,reviews}=await BasiraData.publicData();const cm=new Map(companies.map(c=>[c.id,c]));const client=projects.filter(p=>p.kind==='client'&&cm.has(p.company_id));const portfolio=projects.filter(p=>p.kind!=='client');document.getElementById('clients').hidden=client.length===0;document.querySelectorAll('[data-client-nav]').forEach(n=>n.hidden=client.length===0);
 set('company-logos',[...new Set(client.map(p=>p.company_id))].map(id=>logo(cm.get(id))));set('client-projects',client.map(p=>card(p,cm.get(p.company_id))));if(!client.length)set('client-empty',message(t('Client case studies will appear here after publication approval.','Klantprojecten verschijnen hier na toestemming voor publicatie.')));
 const valid=reviews.filter(r=>client.some(p=>p.id===r.project_id&&p.reviews_enabled===true));
 const publicReviews=document.getElementById('public-reviews');if(publicReviews)publicReviews.hidden=valid.length===0;
 if(valid.length)set('reviews',valid.map(r=>{const p=client.find(x=>x.id===r.project_id);return reviewCard(r,cm.get(p.company_id),p)}));
 const all=el('option',t('All categories','Alle categorieën'));all.value='';select.append(all);[...new Set(portfolio.map(p=>p.hubCategory).filter(Boolean))].sort().forEach(x=>{const o=el('option',U.cat({hubCategory:x}));o.value=x;select.append(o)});
 const guided=p=>['rail','crm','car','tips'].includes(p.nativeDemo),external=p=>!!(p.links?.website&&U.safe(p.links.website));
 function render(){const q=input.value.toLowerCase().trim();const rows=portfolio.filter(p=>(!select.value||p.hubCategory===select.value)&&(!demoFilter.value||(demoFilter.value==='interactive'&&guided(p))||(demoFilter.value==='external'&&external(p))||(demoFilter.value==='case'&&!guided(p)&&!external(p)))&&(!q||[p.title,p.description,p.nl?.title,p.nl?.description,...(p.tech||[])].join(' ').toLowerCase().includes(q)));set('project-count',el('span',rows.length+' '+t('projects','projecten')));set('project-grid',rows.length?rows.map(p=>card(p)):message(t('No projects match your search.','Geen projecten gevonden.')))}
 input.oninput=render;select.onchange=render;demoFilter.onchange=render;render();
 const warm=window.BasiraWarmup,eligible=warm?.targets(portfolio)||[];
 if(eligible.length){
  summary.hidden=false;
  function showWarm(){const states=eligible.map(x=>warm.state(x.id)),done=states.filter(x=>!['idle','preparing'].includes(x)).length;
   summary.textContent=t('Hosted apps: '+done+' of '+eligible.length+' preparation checks completed. Some external apps may still need a manual wake-up; built-in demos are ready to explore.',
   'Externe apps: '+done+' van '+eligible.length+' voorbereidingscontroles voltooid. Sommige externe apps moeten nog handmatig worden gewekt; ingebouwde demo’s zijn direct te bekijken.');
   document.querySelectorAll('[data-warm-target]').forEach(n=>{n.textContent=U.warmLabel(warm.state(n.dataset.warmTarget))});
  }
  warm.subscribe(showWarm);showWarm();
  const launch=()=>warm.start(portfolio).catch(()=>{});
  if(document.visibilityState==='hidden'){document.addEventListener('visibilitychange',function visible(){if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',visible);launch()}})}else launch();
 }
}catch(e){for(const id of ['client-empty','review-empty','project-grid'])set(id,message(t('The project catalog is temporarily unavailable. Please try again later.','De projectcatalogus is tijdelijk niet beschikbaar. Probeer het later opnieuw.')))}
})();

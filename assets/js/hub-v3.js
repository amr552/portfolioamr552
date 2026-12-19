(function(){
'use strict';
const $=id=>document.getElementById(id),P=window.BasiraProjects,{create:e,append,tags,category,guided,website,route}=P;
const state={projects:[],category:'all',skill:null};
function visual(p){const box=e('div',null,'hub-visual'),fallback=e('div',null,'hub-visual-fallback');fallback.append(e('span',category(p),'hub-visual-domain'),e('strong',p.title));box.append(fallback);const source=P.image(p.cover)||P.image(p.image);if(source){const img=e('img');img.src=source;img.alt=p.cover?String(p.coverAlt||'Illustrative project cover'):p.title+' project screenshot';img.loading='lazy';img.decoding='async';img.width=512;img.height=512;img.className=p.cover?'project-cover':'project-preview';img.onerror=()=>img.remove();box.append(img)}return box}
function card(p){const a=e('article',null,'basira-card');a.id=p.id;const body=e('div',null,'hub-card-body'),meta=e('div',null,'hub-card-meta'),actions=e('div',null,'hub-card-actions');const availability=guided(p)?'Guided demo':website(p)?'Original website':p.hubStatus==='In development'?'In development':'Source available';meta.append(e('span',category(p),'hub-eyebrow'),e('span',availability,guided(p)?'hub-demo-label':'hub-source-label'));
 const title=e('h3',p.title,'hub-card-title');const b=e('a','View project','hub-primary');b.href=route(p);b.setAttribute('aria-label','View '+p.title);
 const secondary=website(p)?P.ext('Open site ↗',website(p)):P.ext('GitHub ↗',p.links?.github);if(secondary&&website(p)){secondary.title=p.websiteNote||'Original hosted application; availability may vary.';secondary.setAttribute('aria-label','Open original website for '+p.title+' (new tab)')}
 append(actions,b,secondary);body.append(meta,title,e('p',p.description||'','hub-description'),tags(p,4));if(website(p))body.append(e('p',p.websiteStatus||'Documented original website','project-card-note'));body.append(actions);a.append(visual(p),body);
 a.addEventListener('click',ev=>{if(!ev.target.closest('button,a'))location.href=route(p)});return a;
}
function renderCategories(){const host=$('project-filters');host.replaceChildren();for(const name of ['all',...new Set(state.projects.map(category))]){const b=e('button',name==='all'?'All categories':name,'hub-filter'+(state.category===name?' active':''));b.type='button';b.setAttribute('aria-pressed',String(state.category===name));b.onclick=()=>{state.category=name;renderCategories();render()};host.append(b)}}
function render(){const q=$('project-search').value.trim().toLowerCase(),availability=$('hub-availability').value,sort=$('hub-sort').value;
 let ps=state.projects.filter(p=>(state.category==='all'||category(p)===state.category)&&(!state.skill||(p.tech||[]).includes(state.skill))&&(!q||[p.title,p.description,p.approach,category(p),...(p.tech||[])].join(' ').toLowerCase().includes(q))&&(availability==='all'||availability==='demo'&&guided(p)||availability==='website'&&website(p)||availability==='source'&&!website(p)&&!guided(p)||availability==='development'&&p.hubStatus==='In development'));
 if(sort==='title')ps.sort((a,b)=>a.title.localeCompare(b.title));else if(sort==='category')ps.sort((a,b)=>category(a).localeCompare(category(b))||a.title.localeCompare(b.title));else ps.sort((a,b)=>Number(!!b.featured)-Number(!!a.featured));
 const grid=$('basira-project-grid');grid.replaceChildren(...ps.map(card));if(!ps.length)grid.append(e('p','No matching projects. Clear filters to browse all projects.','hub-empty'));$('hub-result-count').textContent=ps.length+' of '+state.projects.length+' projects'+(state.skill?' · '+state.skill:'');
}
function reset(){state.category='all';state.skill=null;['project-search','hub-availability','hub-sort'].forEach((id,i)=>{$(id).value=['','all','featured'][i]});renderCategories();render();if(window.App){App.state.activeSkill=null;document.querySelectorAll('.skill-pill').forEach(x=>x.classList.remove('active'))}}
function init(projects){state.projects=projects.filter(p=>p&&typeof p.id==='string'&&typeof p.title==='string');$('hub-total').textContent=state.projects.length;$('hub-demos').textContent=state.projects.filter(guided).length;$('hub-streamlit').textContent=state.projects.filter(p=>website(p)).length;
 for(const id of ['project-search','hub-availability','hub-sort'])$(id).addEventListener(id==='project-search'?'input':'change',render);
 $('hub-reset').onclick=reset;renderCategories();render();
 const warm=$('hub-warm');warm.hidden=false;warm.querySelector('strong').textContent='Test directly in Basira';$('hub-warm-status').textContent='Four guided demos use verified datasets and supported model examples. Original hosted websites open separately and may need time to start.';$('hub-warm-toggle').hidden=true;
 const preload=()=>[...new Set(state.projects.filter(guided).map(p=>p.nativeDemo))].forEach(k=>BasiraDemo.load(k).catch(()=>{}));if('requestIdleCallback' in window)requestIdleCallback(preload,{timeout:3000});else setTimeout(preload,500);
}
window.ProjectHub={init,reset,setSkill(skill){state.skill=skill;render()},open(p){location.href=route(p)}};
})();

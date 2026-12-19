(function(){
'use strict';
const $=id=>document.getElementById(id);
const e=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const known=new Set(['rail','crm','car','tips','pizza']);
const demo=p=>known.has(p.nativeDemo);
const category=p=>p.hubCategory||'Other';
const url=v=>{try{const u=new URL(v);return u.protocol==='https:'?u.href:null}catch{return null}};
const image=v=>typeof v==='string'&&/^assets\/images\/[a-zA-Z0-9_./% ()-]+\.(png|jpe?g|webp|gif)$/i.test(v)&&!v.includes('..')?v:null;
const state={projects:[],category:'all',skill:null,opener:null};
const link=(text,href,kind='hub-secondary')=>{if(!url(href))return null;const a=e('a',text,kind);a.href=url(href);a.target='_blank';a.rel='noopener noreferrer';return a};
const append=(parent,...children)=>children.filter(Boolean).forEach(n=>parent.append(n));
function badge(p){return e('span',demo(p)?'Interactive demo':p.hubStatus==='In development'?'In development':'Project details',demo(p)?'hub-demo-label':'hub-source-label')}
function tags(p,limit=99){const box=e('div',null,'hub-tags');(p.tech||[]).slice(0,limit).forEach(t=>box.append(e('span',t)));return box}
function visual(p,detail=false){const im=image(p.image);if(detail&&!im)return null;const box=e('div',null,detail?'':'hub-visual');const fallback=e('div',null,'hub-visual-fallback');fallback.append(e('span',category(p),'hub-visual-domain'),e('strong',p.title));if(!detail)box.append(fallback);if(im){const img=e('img');img.src=im;img.alt=p.title+' project preview';img.loading='lazy';if(detail)img.className='hub-detail-image';img.addEventListener('error',()=>{img.remove();if(detail)box.remove()});box.append(img)}return box}
function card(p){const a=e('article',null,'basira-card');a.id=p.id;const body=e('div',null,'hub-card-body'),meta=e('div',null,'hub-card-meta'),actions=e('div',null,'hub-card-actions');meta.append(e('span',category(p),'hub-eyebrow'),badge(p));const title=e('h3',p.title,'hub-card-title');const b=e('button',demo(p)?'Open interactive project':'Open project','hub-primary');b.type='button';b.setAttribute('aria-label','Open '+p.title);b.onclick=()=>open(p,b);
 const repo=link('GitHub ↗',p.links?.github);if(repo)repo.addEventListener('click',ev=>ev.stopPropagation());
 append(actions,b,repo);body.append(meta,title,e('p',p.description||'','hub-description'),tags(p,4),actions);a.append(visual(p),body);
 a.addEventListener('click',ev=>{if(!ev.target.closest('button,a'))open(p,b)});return a;
}
function item(label,text){if(!text)return null;const x=e('div',null,'hub-detail-item');x.append(e('h3',label),e('p',text));return x}
function open(p,opener){const d=$('hub-dialog'),c=$('hub-dialog-content');state.opener=opener;$('hub-dialog-title').textContent=p.title;$('hub-dialog-category').textContent=category(p);c.replaceChildren();
 const summary=e('div',null,'basira-details'),left=e('div'),right=e('div');append(left,e('p',p.description,'hub-dialog-summary'),item('Approach',p.approach),item('Result',p.result),tags(p));append(right,visual(p,true));const links=e('div',null,'basira-controls');append(links,link('View source code ↗',p.links?.github),link('Project post ↗',p.links?.linkedin));if(!demo(p)&&p.id==='stack_overflow_salary')append(links,link('Published project page ↗',p.links?.demo));right.append(links);summary.append(left,right);c.append(summary);
 const stage=e('section',null,'basira-demo');c.append(stage);
 if(demo(p))BasiraDemo.mount(p.nativeDemo,stage);else {stage.append(e('h3','Project details & source'),e('p',p.demoNote||'An interactive guided test has not been verified for this project.'),e('p',p.tryIt||'Explore the source repository and documented results. No unverified demo or uploads are enabled.'))}
 if(!d.open)d.showModal();d.scrollTop=0;$('hub-dialog-close').focus();
}
function renderCategories(){const host=$('project-filters');host.replaceChildren();for(const name of ['all',...new Set(state.projects.map(category))]){const b=e('button',name==='all'?'All categories':name,'hub-filter'+(state.category===name?' active':''));b.type='button';b.setAttribute('aria-pressed',String(state.category===name));b.onclick=()=>{state.category=name;renderCategories();render()};host.append(b)}}
function render(){const q=$('project-search').value.trim().toLowerCase(),availability=$('hub-availability').value,sort=$('hub-sort').value;
 let ps=state.projects.filter(p=>(state.category==='all'||category(p)===state.category)&&(!state.skill||(p.tech||[]).includes(state.skill))&&(!q||[p.title,p.description,p.approach,category(p),...(p.tech||[])].join(' ').toLowerCase().includes(q))&&(availability==='all'||availability==='demo'&&demo(p)||availability==='source'&&!demo(p)||availability==='development'&&p.hubStatus==='In development'));
 if(sort==='title')ps.sort((a,b)=>a.title.localeCompare(b.title));else if(sort==='category')ps.sort((a,b)=>category(a).localeCompare(category(b))||a.title.localeCompare(b.title));else ps.sort((a,b)=>Number(!!b.featured)-Number(!!a.featured));
 const grid=$('basira-project-grid');grid.replaceChildren(...ps.map(card));if(!ps.length)grid.append(e('p','No matching projects. Clear filters to browse all projects.','hub-empty'));$('hub-result-count').textContent=ps.length+' of '+state.projects.length+' projects'+(state.skill?' · '+state.skill:'');
}
function reset(){state.category='all';state.skill=null;['project-search','hub-availability','hub-sort'].forEach((id,i)=>{$(id).value=['','all','featured'][i]});renderCategories();render();if(window.App){App.state.activeSkill=null;document.querySelectorAll('.skill-pill').forEach(x=>x.classList.remove('active'))}}
function init(projects){state.projects=projects.filter(p=>p&&typeof p.id==='string'&&typeof p.title==='string');$('hub-total').textContent=state.projects.length;$('hub-demos').textContent=state.projects.filter(demo).length;$('hub-streamlit').textContent=new Set(state.projects.map(category)).size;
 $('hub-dialog-close').onclick=()=>$('hub-dialog').close();$('hub-dialog').addEventListener('close',()=>{$('hub-dialog-content').replaceChildren();state.opener?.focus()});
 for(const id of ['project-search','hub-availability','hub-sort'])$(id).addEventListener(id==='project-search'?'input':'change',render);
 $('hub-reset').onclick=reset;renderCategories();render();
 // Warm only first-party guided assets on entry. They do not depend on Streamlit or its wake-up state.
 const warm=$('hub-warm');warm.hidden=false;warm.querySelector('strong').textContent='Guided demos ready to explore';$('hub-warm-status').textContent='Original project data and models run locally in your browser. No Streamlit sign-in or wake-up is needed.';
 $('hub-warm-toggle').hidden=true;const kinds=[...new Set(state.projects.filter(demo).map(p=>p.nativeDemo))];const preload=()=>kinds.forEach(k=>BasiraDemo.load(k).catch(()=>{}));if('requestIdleCallback' in window)requestIdleCallback(preload,{timeout:3000});else setTimeout(preload,500);
}
window.ProjectHub={init,reset,setSkill(skill){state.skill=skill;render()},open};
})();

(function(){
'use strict';
const P=window.BasiraProjects,{create:e,append,tags,category,guided,website}=P;
const host=document.getElementById('case-content'),theme=document.getElementById('case-theme');
function themeSet(){const t=localStorage.getItem('theme')==='dark'?'dark':'light';document.documentElement.dataset.theme=t;theme.textContent=t==='dark'?'Light mode':'Dark mode'}try{themeSet();theme.onclick=()=>{localStorage.setItem('theme',document.documentElement.dataset.theme==='dark'?'light':'dark');themeSet()}}catch{theme.hidden=true}
function panel(title,content){if(!content)return null;const s=e('section',null,'case-panel');s.append(e('h2',title),e('p',content));return s}
function visual(path,alt,cls){const src=P.image(path);if(!src)return null;const img=e('img');img.src=src;img.alt=alt;img.className=cls;img.decoding='async';img.addEventListener('error',()=>img.remove());return img}
function link(text,href,clazz='hub-primary'){const a=e('a',text,clazz);a.href=href.startsWith('#')?location.pathname+location.search+href:href;return a}
function render(p,all){document.title=p.title+' | Basira Project Hub';document.querySelector('meta[name=description]').content=p.description||p.title;host.replaceChildren();
 const hero=e('section',null,'case-hero'),intro=e('div',null,'case-intro'),actions=e('div',null,'case-actions');
 intro.append(e('p',category(p),'hub-eyebrow'),e('h1',p.title),e('p',p.description||'','case-lead'),tags(p));
 if(guided(p))actions.append(link('Try guided demo','#guided-demo'));
 if(website(p))actions.append(P.ext('Open original website ↗',website(p),guided(p)?'hub-secondary':'hub-primary'));
 append(actions,P.ext('View source code ↗',p.links?.github,'hub-secondary'),P.ext('Project post ↗',p.links?.linkedin,'hub-secondary'));
 intro.append(actions);hero.append(intro);const cover=visual(p.cover||p.image,p.cover?p.coverAlt||'Illustrative cover':p.title+' screenshot','case-cover');if(cover)hero.append(cover);host.append(hero);
 const summary=e('section',null,'case-overview');append(summary,panel('The approach',p.approach),panel('Project outcome',p.result));if(summary.children.length)host.append(summary);
 if(website(p)){const web=e('section',null,'case-panel case-website');const row=e('div',null,'case-web-headed');row.append(e('div',null,'case-url-head'),e('span',p.websiteStatus||'Documented website','case-status'));row.firstChild.append(e('h2','Original application'),e('p',p.websitePlatform||'External hosting'));web.append(row);const href=P.ext(website(p),website(p),'case-url');append(web,href,e('p',p.websiteNote||'The original website opens separately; availability may vary.','case-note'),P.ext('Repository deployment documentation ↗',p.websiteSource,'hub-text-link'));host.append(web)}
 else {const secret=e('section',null,'case-panel');secret.append(e('h2','Project availability'),e('p',p.websiteNote||'No public application URL has been provided. Explore the source code and documented project outcome.'));append(secret,P.ext('Open repository ↗',p.links?.github,'hub-secondary'));host.append(secret)}
 if(guided(p)){const s=e('section',null,'case-demo');s.id='guided-demo';s.append(e('h2','Interactive project'),e('p','Test with the built-in dataset or supported examples; no external uploads.'));const demo=e('div',null,'basira-demo');s.append(demo);host.append(s);BasiraDemo.mount(p.nativeDemo,demo)}
 else if(p.demoNote||p.tryIt){const s=e('section',null,'case-panel');s.append(e('h2','Testing & limitations'));if(p.demoNote)s.append(e('p',p.demoNote));if(p.tryIt)s.append(e('p',p.tryIt));host.append(s)}
 const preview=visual(p.image,p.title+' original project screenshot','case-evidence');if(preview){const fig=e('figure',null,'case-panel');fig.append(e('h2','Project evidence'),preview,e('figcaption','Original screenshot from the project portfolio.'));preview.addEventListener('error',()=>fig.remove());host.append(fig)}
 const related=all.filter(x=>x.id!==p.id&&category(x)===category(p)).slice(0,3);if(related.length){const s=e('section',null,'case-panel');s.append(e('h2','Related projects'));const nav=e('div',null,'case-related');for(const r of related)nav.append(link(r.title,P.route(r),'hub-secondary'));s.append(nav);host.append(s)}
}
(async()=>{try{const r=await fetch('assets/data/projects.json?v=3',{cache:'no-cache'});if(!r.ok)throw Error('catalog');const all=await r.json();const id=document.body.dataset.projectId||new URLSearchParams(location.search).get('id');const p=all.find(p=>p.id===id);if(!p){host.replaceChildren(e('h1','Project not found'),e('p','This project may have moved or been removed.'),link('Back to project hub','index.html#projects'));return}render(p,all)}catch{host.replaceChildren(e('h1','Unable to load project'),e('p','Please refresh or return to the project hub.'),link('Back to project hub','index.html#projects'))}})();
})();

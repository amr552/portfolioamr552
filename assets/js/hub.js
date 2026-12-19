/* Basira Project Hub: a static catalog with best-effort, visit-triggered demo loading. */
(function (root) {
    'use strict';
    const categories = ['Data Analytics', 'Data Science', 'Machine Learning', 'Computer Vision', 'Generative AI & NLP', 'Software Engineering'];
    const categoryOf = p => p.hubCategory || ({'DS&DA':'Data Analytics','ML&CV':'Machine Learning','Agentic AI & Side Hustle':'Generative AI & NLP'}[p.category]) || 'Software Engineering';
    const safeURL = value => {
        try { const u = new URL(value); return u.protocol === 'https:' ? u.href : null; } catch { return null; }
    };
    function streamlitURL(value) {
        const url = safeURL(value);
        if (!url) return null;
        const parsed = new URL(url);
        return parsed.hostname.endsWith('.streamlit.app') && parsed.hostname !== 'streamlit.app' && !parsed.username && !parsed.password ? parsed.href : null;
    }
    function embedURL(value) {
        const valid = streamlitURL(value);
        if (!valid) return null;
        const url = new URL(valid); url.searchParams.set('embed','true'); return url.href;
    }
    const visibleProjects = projects => projects.filter(p => !p.hubHidden);
    const demoOf = p => safeURL(p.links?.demo);
    const uniqueStreamlit = projects => [...new Map(visibleProjects(projects).filter(p => streamlitURL(demoOf(p))).map(p => [streamlitURL(demoOf(p)), p])).values()];
    const getStatus = p => p.hubStatus || p.status || 'Documented';
    const getPlatform = p => p.demoPlatform || (streamlitURL(demoOf(p)) ? 'Streamlit' : 'Published page');
    function getFiltered(projects, state) {
        const query = state.query.trim().toLowerCase();
        const skill = state.skill?.toLowerCase();
        const result = visibleProjects(projects).filter(p => {
            const searchable = [p.title,p.description,p.approach,categoryOf(p),...(p.tech || []),...(p.tags || [])].join(' ').toLowerCase();
            const skills = [...(p.tech || []), ...(p.tags || [])].map(x => x.toLowerCase());
            return (!query || query.split(/\s+/).every(word => searchable.includes(word))) &&
                (!skill || skills.includes(skill)) && (state.category === 'all' || categoryOf(p) === state.category) &&
                (state.availability === 'all' || (state.availability === 'demo' && !!demoOf(p)) || (state.availability === 'source' && !demoOf(p)) || (state.availability === 'development' && getStatus(p).toLowerCase() === 'in development'));
        });
        const byName = (a,b) => a.title.localeCompare(b.title);
        if (state.sort === 'title') return result.sort(byName);
        if (state.sort === 'category') return result.sort((a,b) => categoryOf(a).localeCompare(categoryOf(b)) || byName(a,b));
        return result.sort((a,b) => Number(!!b.featured)-Number(!!a.featured) || Number(!!demoOf(b))-Number(!!demoOf(a)) || byName(a,b));
    }
    const pure = {categories,categoryOf,safeURL,streamlitURL,embedURL,visibleProjects,uniqueStreamlit,getFiltered,demoOf};
    if (typeof module !== 'undefined' && module.exports) module.exports = pure;
    if (!root.document) return;

    const $ = id => document.getElementById(id);
    const el = (tag, cls, text) => {const e=document.createElement(tag); if(cls)e.className=cls; if(text!=null)e.textContent=text; return e;};
    function link(text,url,cls='hub-secondary') {const valid=safeURL(url); if(!valid)return null;const a=el('a',cls,text); a.href=valid;a.target='_blank';a.rel='noopener noreferrer';return a;}
    function button(text, cls, handler) { const b=el('button',cls,text);b.type='button'; b.addEventListener('click',handler);return b; }
    const append = (parent,...nodes) => nodes.filter(Boolean).forEach(n=>parent.append(n));
    function storageGet(key) {try{return sessionStorage.getItem(key);}catch{return null;}}
    function storageSet(key,value) {try{sessionStorage.setItem(key,value);}catch{}}
    const Hub = {
        projects: [], state: {query:'',skill:null,category:'all',availability:'all',sort:'featured'},
        frames: new Map(), timers: [], activeFrame: null, enabled: true, attempted: new Set(),
        init(projects) {
            if (!$('projects-grid')) return;
            this.projects=Array.isArray(projects)?projects:[];
            const list=visibleProjects(this.projects), streams=uniqueStreamlit(this.projects);
            $('hub-total').textContent=list.length;
            $('hub-demos').textContent=list.filter(demoOf).length;
            $('hub-streamlit').textContent=streams.length;
            $('project-search').addEventListener('input',e=>{this.state.query=e.target.value;this.render();});
            $('hub-availability').addEventListener('change',e=>{this.state.availability=e.target.value;this.render();});
            $('hub-sort').addEventListener('change',e=>{this.state.sort=e.target.value;this.render();});
            $('hub-reset').addEventListener('click',()=>this.reset());
            $('hub-dialog-close').addEventListener('click',()=>this.closeDialog());
            $('hub-dialog').addEventListener('close',()=>this.releaseActive());
            $('hub-dialog').addEventListener('click',e=>{if(e.target===$('hub-dialog'))this.closeDialog();});
            this.renderCategories(); this.render();
            if (streams.length) {
                $('hub-warm').hidden=false;
                this.enabled=storageGet('basira-preload')!=='off' && !navigator.connection?.saveData;
                $('hub-warm-toggle').addEventListener('click',()=>{
                    this.enabled=!this.enabled;storageSet('basira-preload',this.enabled?'on':'off');
                    if(this.enabled)this.startWarmup();else this.stopWarmup();
                });
                if(this.enabled)this.startWarmup();else this.updateWarmStatus();
            }
        },
        setSkill(skill) {this.state.skill=skill;this.render();},
        reset() {this.state={query:'',skill:null,category:'all',availability:'all',sort:'featured'};$('project-search').value='';$('hub-availability').value='all';$('hub-sort').value='featured';if(root.App?.state){root.App.state.activeSkill=null;root.App.highlightTimeline(null);}document.querySelectorAll('.skill-pill').forEach(b=>b.classList.remove('active'));this.renderCategories();this.render();},
        renderCategories() {
            const node=$('project-filters');node.replaceChildren();
            ['all',...categories].forEach(category=>{
                const count=visibleProjects(this.projects).filter(p=>category==='all'||categoryOf(p)===category).length;
                const b=button(`${category==='all'?'All projects':category} (${count})`,'hub-filter'+(this.state.category===category?' active':''),()=>{this.state.category=category;this.renderCategories();this.render();});b.setAttribute('aria-pressed',String(this.state.category===category));node.append(b);
            });
        },
        render() {
            const grid=$('projects-grid');if(!grid)return;
            const items=getFiltered(this.projects,this.state);
            $('hub-result-count').textContent=`Showing ${items.length} of ${visibleProjects(this.projects).length} projects${this.state.skill?' · Skill: '+this.state.skill:''}`;
            grid.replaceChildren();
            if(!items.length){const empty=el('div','hub-empty');append(empty,el('h3','','No matching projects'),el('p','','Try another search or clear the filters.'),button('Clear filters','hub-primary',()=>this.reset()));grid.append(empty);return;}
            items.forEach(p=>grid.append(this.card(p)));
        },
        card(p) {
            const card=el('article','hub-card');card.id=p.id;
            const visual=el('div','hub-visual');
            const fallback=el('div','hub-visual-fallback');fallback.setAttribute('aria-hidden','true');append(fallback,el('span','hub-visual-domain',categoryOf(p)),el('strong','',p.title));visual.append(fallback);
            if(p.image&&p.image.startsWith('assets/images/')){const img=el('img');img.alt=`Project screenshot: ${p.title}`; img.loading='lazy';img.src=p.image.replaceAll('\\','/');img.addEventListener('error',()=>img.remove());visual.append(img);}
            const body=el('div','hub-card-body'), meta=el('div','hub-card-meta');
            append(meta,el('span','hub-eyebrow',categoryOf(p)),el('span',demoOf(p)?'hub-demo-label':'hub-source-label',demoOf(p)?getPlatform(p):getStatus(p)));
            append(body,meta,el('h3','hub-card-title',p.title),el('p','hub-description',p.description));
            const tags=el('div','hub-tags');(p.tech||[]).slice(0,5).forEach(t=>tags.append(el('span','',t)));body.append(tags);
            const actions=el('div','hub-card-actions');
            if(demoOf(p))append(actions,streamlitURL(demoOf(p))?button('Try live demo','hub-primary',()=>this.openDemo(p)):link(getPlatform(p)==='GitHub Pages'?'Open project page':'Open live demo',demoOf(p),'hub-primary'));
            append(actions,button('Details','hub-secondary',()=>this.openDetails(p)),link('Source code',p.links?.github,'hub-text-link'));
            body.append(actions);append(card,visual,body);return card;
        },
        openDetails(p) {
            this.releaseActive();this.dialogHeader(p);const content=$('hub-dialog-content');content.replaceChildren();
            append(content,el('p','hub-dialog-summary',p.description));
            [['Approach',p.approach],['Result / current state',p.result],['Try it',p.tryIt]].forEach(([title,value])=>{if(value){const section=el('div','hub-detail-item');append(section,el('h3','',title),el('p','',value));content.append(section);}});
            if(p.image&&p.image.startsWith('assets/images/')){const img=el('img','hub-detail-image');img.src=p.image.replaceAll('\\','/');img.alt=`Screenshot of ${p.title}`;img.addEventListener('error',()=>img.remove());content.append(img);}
            const links=el('div','hub-card-actions');if(demoOf(p))append(links,streamlitURL(demoOf(p))?button('Try live demo','hub-primary',()=>this.openDemo(p)):link('Open published link',demoOf(p),'hub-primary'));
            append(links,link('Source & documentation',p.links?.github),link('Related post',p.links?.linkedin));content.append(links);
            if(p.demoNote)content.append(el('p','hub-note',p.demoNote));this.showDialog();
        },
        dialogHeader(p) {$('hub-dialog-title').textContent=p.title;$('hub-dialog-category').textContent=categoryOf(p);},
        showDialog() {const d=$('hub-dialog');if(!d.open)d.showModal();},
        closeDialog() {if($('hub-dialog').open)$('hub-dialog').close();this.releaseActive();},
        preload(p) {
            const key=streamlitURL(demoOf(p)); if (!key || this.frames.has(key)) return this.frames.get(key);
            const frame=el('iframe','hub-demo-frame');frame.title=`Interactive demo: ${p.title}`;frame.loading='eager';frame.referrerPolicy='no-referrer';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-downloads allow-top-navigation-by-user-activation');frame.setAttribute('allow','fullscreen');frame.hidden=true;frame.tabIndex=-1;
            // Do not infer server readiness from an iframe load event. A hibernation page can also load successfully.
            $('hub-demo-stage').append(frame);frame.src=embedURL(key);this.frames.set(key,frame);this.attempted.add(key);
            const expiry=setTimeout(()=>{if(this.activeFrame!==key&&this.frames.get(key)===frame){frame.remove();this.frames.delete(key);}},90000);this.timers.push(expiry);
            return frame;
        },
        startWarmup() {
            if(!this.enabled)return;const streams=uniqueStreamlit(this.projects);
            // Stagger a single pass so the catalog remains responsive; no permanent keep-alive or repeated requests.
            streams.forEach((p,i)=>{const t=setTimeout(()=>{if(this.enabled){this.preload(p);this.updateWarmStatus();}},450+i*500);this.timers.push(t);});this.updateWarmStatus();
        },
        stopWarmup() {this.timers.forEach(clearTimeout);this.timers=[];for(const [key,frame] of this.frames){if(key!==this.activeFrame){frame.remove();this.frames.delete(key);}}this.attempted.clear();this.updateWarmStatus();},
        updateWarmStatus() {
            const total=uniqueStreamlit(this.projects).length,count=this.attempted.size;
            $('hub-warm-toggle').textContent=this.enabled?'Pause preloading':'Enable preloading';
            $('hub-warm-toggle').setAttribute('aria-pressed',String(this.enabled));
            $('hub-warm-status').textContent=this.enabled?`${count} of ${total} Streamlit demo connections requested. Sleeping apps may still need a manual wake-up.`:'Automatic preloading is paused. You can still open any published demo.';
        },
        openDemo(p) {
            const key=streamlitURL(demoOf(p));if(!key)return;
            this.releaseActive();this.dialogHeader(p);const content=$('hub-dialog-content');content.replaceChildren();
            const note=el('p','hub-note','If Streamlit displays a sleeping or blocked page, open the app directly and use its wake-up button. The project hub cannot verify startup across domains.');
            const links=el('div','hub-card-actions');append(links,link('Open Streamlit directly',key,'hub-primary'),button('Project details','hub-secondary',()=>this.openDetails(p)));append(content,note,links);
            const frame=this.preload(p);this.activeFrame=key;frame.hidden=false;frame.tabIndex=0;$('hub-demo-stage').hidden=false;this.showDialog();this.updateWarmStatus();
        },
        releaseActive() {
            if(this.activeFrame){const frame=this.frames.get(this.activeFrame);if(frame){frame.hidden=true;frame.tabIndex=-1;frame.remove();this.frames.delete(this.activeFrame);}this.activeFrame=null;}if($('hub-demo-stage'))$('hub-demo-stage').hidden=true;
        }
    };
    root.ProjectHub=Hub;
})(typeof window==='undefined'?globalThis:window);

/* Best-effort visitor-triggered preparation. No keepalive polling, owner APIs or
 * credentials. A request to a host is NOT proof that the app is running. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.BasiraWarmup=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const COOLDOWN=30*60*1000,TIMEOUT=10000,MAX_CONCURRENT=2;
  const states=new Map(),attempted=new Map(),listeners=new Set();
  function target(project){
    if(!project||project.published===false||project.archived===true||project.kind==='client')return null;
    let u;try{u=new URL(project.links?.website)}catch{return null}
    if(u.protocol!=='https:'||u.port||u.username||u.password||u.search||u.hash)return null;
    if(/^[a-z0-9][a-z0-9-]*\.streamlit\.app$/.test(u.hostname)&&u.pathname==='/')
      return {id:u.origin+'/',kind:'streamlit',url:u.origin+'/'};
    // Check the published Space identity via Hub API; do not guess an embed
    // hostname or activate a Space owned by a different account.
    const m=u.hostname==='huggingface.co'&&u.pathname.match(/^\/spaces\/amr552\/([A-Za-z0-9][A-Za-z0-9._-]*)\/?$/);
    if(m){const repo='amr552/'+m[1];return {id:'https://huggingface.co/spaces/'+repo,kind:'huggingface',url:'https://huggingface.co/spaces/'+repo,repo,api:'https://huggingface.co/api/spaces/'+repo}}
    return null;
  }
  function targets(projects){return Array.from(new Map((projects||[]).map(target).filter(Boolean).map(x=>[x.id,x])).values())}
  function state(id){return states.get(id)||'idle'}
  function emit(id,value){states.set(id,value);for(const cb of listeners){try{cb(id,value)}catch{}}}
  function subscribe(cb){listeners.add(cb);return ()=>listeners.delete(cb)}
  function key(id){return 'basira.warmup.v1:'+id}
  function recent(id,now=Date.now(),storage){
    let last=attempted.get(id)||0;
    try{last=Math.max(last,Number(storage?.getItem(key(id)))||0)}catch{}
    return last>0&&now>=last&&now-last<COOLDOWN;
  }
  function remember(id,now,storage){attempted.set(id,now);try{storage?.setItem(key(id),String(now))}catch{}}
  function classifySpace(data,repo){
    if(!data||data.id!==repo||data.private!==false)return {state:'unavailable'};
    let u;try{u=new URL(data.host)}catch{return {state:'unavailable'}}
    if(u.protocol!=='https:'||u.port||u.username||u.password||u.search||u.hash||u.pathname!=='/'||!(/^[a-z0-9][a-z0-9-]*\.hf\.space$/.test(u.hostname)))return {state:'unavailable'};
    const runtime=data.runtime||{},stage=String(runtime.stage||'').toUpperCase(),hw=runtime.hardware||{};
    // Only the verified free-CPU tier is eligible. Never activate paid hardware
    // or a deliberately paused, failed or building Space.
    if(stage==='RUNNING')return {state:'running',url:u.origin+'/'};
    if(stage==='SLEEPING'&&(hw.current==='cpu-basic'||(!hw.current&&hw.requested==='cpu-basic'))&&(!hw.requested||hw.requested==='cpu-basic'))return {state:'sleeping',url:u.origin+'/'};
    if(stage==='PAUSED')return {state:'paused'};
    if(stage==='SLEEPING')return {state:'not-started'};
    return {state:'unavailable'};
  }
  async function get(fetcher,url,json=false){
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),TIMEOUT);
    try{
      const response=await fetcher(url,{method:'GET',mode:json?'cors':'no-cors',credentials:'omit',cache:'no-store',redirect:'follow',referrerPolicy:'no-referrer',signal:c.signal});
      if(json){if(!response.ok)throw Error('Status unavailable');return await response.json()}
      // "opaque" intentionally does not establish health/readiness.
      if(response.type!=='opaque'&&!response.ok)throw Error('Request failed');
      return null;
    }finally{clearTimeout(timer)}
  }
  async function warmOne(x,{fetcher,storage,now=Date.now()}){
    if(recent(x.id,now,storage)){
      if(state(x.id)==='idle')emit(x.id,'recent');
      return state(x.id);
    }
    remember(x.id,now,storage);emit(x.id,'preparing');
    try{
      if(x.kind==='streamlit'){await get(fetcher,x.url);emit(x.id,'requested');return state(x.id)}
      const data=await get(fetcher,x.api,true),check=classifySpace(data,x.repo);
      if(check.state==='sleeping'){await get(fetcher,check.url);emit(x.id,'requested')}
      else emit(x.id,check.state);
    }catch{emit(x.id,'unavailable')}
    return state(x.id);
  }
  async function warm(projects,options={}){
    const all=targets(projects);
    const fetcher=options.fetcher||globalThis.fetch?.bind(globalThis);
    let storage=options.storage;try{storage=storage||globalThis.localStorage}catch{}
    if(!fetcher||options.skip===true){for(const x of all)if(state(x.id)==='idle')emit(x.id,'skipped');return all}
    let cursor=0;
    async function worker(){while(cursor<all.length){const x=all[cursor++];await warmOne(x,{fetcher,storage,now:options.now??Date.now()})}}
    await Promise.all(Array.from({length:Math.min(MAX_CONCURRENT,all.length)},worker));return all;
  }
  function start(projects){
    const skip=typeof navigator!=='undefined'&&(navigator.onLine===false||navigator.connection?.saveData===true);
    return warm(projects,{skip});
  }
  return {target,targets,state,subscribe,classifySpace,warm,start,COOLDOWN};
});

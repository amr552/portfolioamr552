const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const W=require('../assets/js/basira-warmup.js');
const project=(url,more={})=>({kind:'portfolio',published:true,links:{website:url},...more});
const read=f=>fs.readFileSync(f,'utf8');
test('live catalog warmup discovers five Streamlit apps and one owned HF Space',()=>{
 const p=JSON.parse(read('assets/data/projects.json'));
 const all=W.targets(p);assert.equal(all.filter(t=>t.kind==='streamlit').length,5);assert.equal(all.filter(t=>t.kind==='huggingface').length,1);
});
test('safety: ignores private, archived, client, malformed, credentialed, and deceptive links',()=>{
 for(const x of [project('https://x.streamlit.app/',{published:false}),project('https://x.streamlit.app/',{archived:true}),project('https://x.streamlit.app/',{kind:'client'}),project('https://x.streamlit.app.evil.test/'),project('https://x.streamlit.app/path'),project('https://x.streamlit.app/?token=secret'),project('https://user:pass@x.streamlit.app/'),project('http://x.streamlit.app/'),project('https://huggingface.co/spaces/other/Model'),project('https://www.bikecareworkshop.store/')])assert.equal(W.target(x),null);
 assert.equal(W.targets([project('https://x.streamlit.app/'),project('https://x.streamlit.app/')]).length,1);
});
test('HF uses official public identity; only sleeping free CPU can wake; never restart running or paused',()=>{
 const repo='amr552/test',base={id:repo,private:false,host:'https://amr552-test.hf.space',runtime:{stage:'SLEEPING',hardware:{current:'cpu-basic',requested:'cpu-basic'}}};
 assert.equal(W.classifySpace(base,repo).state,'sleeping');assert.equal(W.classifySpace({...base,runtime:{...base.runtime,stage:'RUNNING'}},repo).state,'running');
 assert.equal(W.classifySpace({...base,runtime:{...base.runtime,stage:'PAUSED'}},repo).state,'paused');
 assert.equal(W.classifySpace({...base,runtime:{...base.runtime,hardware:{current:'t4-small'}}},repo).state,'not-started');
 assert.equal(W.classifySpace({...base,private:true},repo).state,'unavailable');
 assert.equal(W.classifySpace({...base,host:'https://amr552-test.hf.space.evil.test'},repo).state,'unavailable');
});
test('one credential-free GET per Streamlit app, cooldown, and opaque status not claimed ready',async()=>{
 const p=[project('https://test-unique.streamlit.app/'),project('https://test-unique.streamlit.app/')],calls=[],storage=new Map(),api={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 const fetcher=async(u,opts)=>{calls.push([u,opts]);return {type:'opaque',ok:false}};
 await W.warm(p,{fetcher,storage:api,now:1000});await W.warm(p,{fetcher,storage:api,now:2000});
 assert.equal(calls.length,1);assert.equal(calls[0][1].method,'GET');assert.equal(calls[0][1].credentials,'omit');assert.equal(calls[0][1].referrerPolicy,'no-referrer');assert.equal(W.state(W.target(p[0]).id),'requested');
});
test('running Hugging Face receives only public metadata request; sleeping free Space gets direct GET',async()=>{
 const list=[project('https://huggingface.co/spaces/amr552/testing-running'),project('https://huggingface.co/spaces/amr552/testing-sleeping')],calls=[];
 const fetcher=async(u,opts)=>{calls.push([u,opts]);if(u.includes('/api/spaces/')){const name=u.split('/').pop();return {ok:true,json:async()=>({id:'amr552/'+name,private:false,host:'https://amr552-'+name+'.hf.space',runtime:{stage:name.endsWith('running')?'RUNNING':'SLEEPING',hardware:{current:'cpu-basic'}}})}}return {type:'opaque'}};
 await W.warm(list,{fetcher,now:20000});assert.equal(calls.length,3);assert.ok(!calls.some(([u])=>u.includes('testing-running.hf.space')));assert.ok(calls.some(([u])=>u==='https://amr552-testing-sleeping.hf.space/'));assert.equal(W.state(W.target(list[0]).id),'running');assert.equal(W.state(W.target(list[1]).id),'requested');assert.ok(calls.every(([,o])=>o.credentials==='omit'&&o.method==='GET'));
});
test('skip network on reduced-data setting',async()=>{let calls=0;const p=[project('https://skip-test.streamlit.app/')];await W.warm(p,{skip:true,fetcher:async()=>{calls++}});assert.equal(calls,0);assert.equal(W.state(W.target(p[0]).id),'skipped')});
test('permission switches protect reviews at database and UI layers',()=>{
 const sql=read('supabase/basira_reviews_permission.sql');
 assert.match(sql,/reviews_enabled boolean not null default false/);assert.match(sql,/p\.reviews_enabled and c\.public_consent/g);
 assert.match(read('assets/js/project-v4.js'),/if\(company&&p\.reviews_enabled===true\)/);
 assert.match(read('assets/js/home-v4.js'),/reviews_enabled===true/);
 assert.match(read('assets/js/admin-v4.js'),/Enable customer reviews only after permission is confirmed/);
 assert.match(read('assets/js/basira-data-v4.js'),/reviews_enabled:kind==='client'&&reviews_enabled===true/);
});

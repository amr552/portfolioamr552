(function(root){
'use strict';
const cfg=root.BasiraConfig||{}, enabled=cfg.enabled===true && !!cfg.url && !!cfg.key;
const storage='basira.session.v4';let session=null;
try{session=JSON.parse(sessionStorage.getItem(storage)||'null')}catch{}
function save(s){session=s;try{s?sessionStorage.setItem(storage,JSON.stringify(s)):sessionStorage.removeItem(storage)}catch{}return s}
async function request(path,{method='GET',body,auth=false,token,prefer,headers={}}={}){
 if(!enabled)throw Error('Database connection unavailable.');
 if(auth&&!token)token=await access();
 if(token)headers.Authorization='Bearer '+token;
 headers.apikey=cfg.key;headers['Content-Type']='application/json';if(prefer)headers.Prefer=prefer;
 const res=await fetch(cfg.url.replace(/\/$/,'')+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
 const raw=await res.text();let data;try{data=raw?JSON.parse(raw):null}catch{data=null}
 if(!res.ok)throw Error(data?.msg||data?.message||data?.error_description||'Request failed ('+res.status+').');
 return data;
}
function accept(s){if(!s?.access_token||!s.refresh_token)throw Error('No authenticated session.');return save({...s,expires_at:s.expires_at||Date.now()/1000+s.expires_in})}
async function access(){if(!session)throw Error('Sign in first.');if(session.expires_at<Date.now()/1000+60){try{accept(await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}}))}catch(e){save(null);throw e}}return session.access_token}
const auth={session:()=>session,signin:async(email,password)=>accept(await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}})),signup:async(email,password)=>{const s=await request('/auth/v1/signup',{method:'POST',body:{email,password}});if(s?.access_token)accept(s);return s},signout:async()=>{try{if(session)await request('/auth/v1/logout',{method:'POST',auth:true})}finally{save(null)}},admin:()=>rpc('basira_admin_status',{}),mayReview:pid=>rpc('basira_review_status',{pid})};
const reviewCols='id,project_id,reviewer_display,rating,body,language,consent,status,created_at';
const api=(table,query='',options={})=>request('/rest/v1/'+table+(query?'?'+query:''),options);
const rpc=(name,body)=>request('/rest/v1/rpc/'+name,{method:'POST',body,auth:true});
const normalize=row=>({...row.data,id:row.id,kind:row.kind,company_id:row.company_id,published:row.published,archived:row.archived,featured:row.featured,reviews_enabled:row.reviews_enabled===true});
async function publicData(){
 if(!enabled){const r=await fetch('assets/data/projects.json?v=4',{cache:'no-cache'});if(!r.ok)throw Error('Catalog unavailable');return {projects:(await r.json()).map(p=>({...p,kind:'portfolio'})),companies:[],reviews:[]}}
 const [p,c,r]=await Promise.all([api('basira_projects','select=*&published=eq.true&archived=eq.false&order=featured.desc,id.asc'),api('basira_companies','select=*&public_consent=eq.true'),api('basira_reviews','select='+reviewCols+'&status=eq.approved&consent=eq.true&order=created_at.desc')]);return {projects:p.map(normalize),companies:c,reviews:r}
}
async function adminData(){if(!await auth.admin())throw Error('Administrator access required.');const [p,c,r]=await Promise.all([api('basira_projects','select=*&order=updated_at.desc',{auth:true}),api('basira_companies','select=*&order=name',{auth:true}),api('basira_reviews','select='+reviewCols+'&order=created_at.desc',{auth:true})]);return {projects:p.map(normalize),companies:c,reviews:r}}
const eq=id=>'id=eq.'+encodeURIComponent(id);
async function write(table,body,id){return api(table,id?eq(id):'',{method:id?'PATCH':'POST',auth:true,body,prefer:'return=representation'})}
async function saveProject(p,existing){const {id,kind,company_id,published,archived,featured,reviews_enabled,...data}=p;return write('basira_projects',{id,kind,company_id:company_id||null,published:!!published,archived:!!archived,featured:!!featured,reviews_enabled:kind==='client'&&reviews_enabled===true,data,updated_at:new Date().toISOString()},existing?id:null)}
async function patchProject(id,body){return write('basira_projects',{...body,updated_at:new Date().toISOString()},id)}
const submitReview=body=>api('basira_reviews','',{method:'POST',auth:true,body,prefer:'return=minimal'});
root.BasiraData={enabled,auth,publicData,adminData,saveProject,patchProject,saveCompany:(body,id)=>write('basira_companies',body,id),moderate:(id,status)=>api('basira_reviews',eq(id),{method:'PATCH',auth:true,body:{status},prefer:'return=minimal'}),invite:(pid,em,active)=>rpc('basira_set_invite',{pid,em,active}),submitReview};
})(window);

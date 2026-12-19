(function(root){
'use strict';
const known=new Set(['rail','crm','car','tips']);
function url(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
function image(value){return typeof value==='string'&&/^assets\/images\/[a-zA-Z0-9_./% ()-]+\.(png|jpe?g|webp|gif)$/i.test(value)&&!value.includes('..')?value:null}
function route(p){return typeof p.projectPath==='string'&&/^projects\/[a-z0-9-]+\/$/.test(p.projectPath)?p.projectPath:'project.html?id='+encodeURIComponent(p.id)}
function website(p){return url(p.links?.website)}
function guided(p){return known.has(p.nativeDemo)}
function create(tag,txt,cls){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n}
function ext(label,href,cls='hub-secondary'){const safe=url(href);if(!safe)return null;const a=create('a',label,cls);a.href=safe;a.target='_blank';a.rel='noopener noreferrer';return a}
function append(parent,...children){children.filter(Boolean).forEach(n=>parent.append(n))}
function tags(p,limit=99){const box=create('div',null,'hub-tags');(Array.isArray(p.tech)?p.tech:[]).slice(0,limit).forEach(t=>box.append(create('span',String(t))));return box}
const category=p=>p.hubCategory||'Other';
const data={url,image,route,website,guided,create,ext,append,tags,category};
if(typeof module!=='undefined')module.exports=data;else root.BasiraProjects=data;
})(typeof window==='undefined'?globalThis:window);

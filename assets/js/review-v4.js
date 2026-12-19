(async function(){
const D=BasiraData,U=BasiraUI,{t,el,a,message,title}=U,{field,button,status,login}=BasiraAccount,host=document.getElementById('review');
const project=new URLSearchParams(location.search).get('project');
if(!D.enabled){host.replaceChildren(message(t('Customer reviews are not connected yet.','Klantbeoordelingen zijn nog niet verbonden.')));return}
async function run(){
 if(!D.auth.session()){login(host,run);return}
 host.replaceChildren();const box=el('section',null,'case-panel auth-panel'),logout=button(t('Sign out','Uitloggen'),'button secondary');logout.onclick=async()=>{await D.auth.signout();run()};box.append(el('h1',t('Your project review','Uw projectbeoordeling')),logout);host.append(box);
 try{
 const {projects,companies}=await D.publicData();const candidates=projects.filter(p=>p.kind==='client'&&p.reviews_enabled===true);let allowed=[];for(const p of candidates){if(await D.auth.mayReview(p.id))allowed.push(p)}
 if(project)allowed=allowed.filter(p=>p.id===project);if(!allowed.length){box.append(message(t('No authorized project. Ask Basira for a customer invitation linked to this email address.','Geen gemachtigd project. Vraag Basira om een uitnodiging gekoppeld aan dit e-mailadres.')));return}
 box.append(el('p',t('Do not enter confidential information, personal contact details or client records in the review. Read our privacy information before submitting.','Vermeld geen vertrouwelijke informatie, persoonlijke contactgegevens of klantgegevens in de beoordeling. Lees onze privacy-informatie voordat u deze indient.')),a(t('Privacy information','Privacy-informatie'),'privacy.html','text-link'));const f=el('form'),msg=el('p',''),projectField=field(t('Project','Project'),'project',allowed[0].id,'select',{options:allowed.map(p=>[p.id,title(p)]),required:true});f.append(projectField,field(t('Display name or job title','Weergavenaam of functie'),'name','','text',{required:true,max:80}),field(t('Rating','Beoordeling'),'rating','5','select',{options:[1,2,3,4,5].map(x=>[x,String(x)])}),field(t('Your honest experience','Uw eerlijke ervaring'),'body','','textarea',{required:true,max:1200}),field(t('I consent to publication of this review, my display name, and the associated company name.','Ik geef toestemming voor publicatie van deze beoordeling, mijn weergavenaam en de bijbehorende bedrijfsnaam.'),'consent',false,'checkbox',{required:true}),button(t('Submit for approval','Indienen ter goedkeuring'),'button','submit'),msg);box.append(f);
 f.onsubmit=async e=>{e.preventDefault();let b=f.querySelector('button[type=submit]');b.disabled=true;const v=new FormData(f);try{await D.submitReview({project_id:v.get('project'),reviewer_display:v.get('name').trim(),rating:Number(v.get('rating')),body:v.get('body').trim(),language:U.lang,consent:true});f.replaceChildren(message(t('Thank you. Your review is pending approval and is not public yet.','Bedankt. Uw beoordeling wacht op goedkeuring en is nog niet openbaar.')))}catch(e){status(msg,e.message,true);b.disabled=false}};
 }catch(e){box.append(message(e.message,'notice error'))}
}
run();
})();

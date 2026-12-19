(function(root){
'use strict';
const base='assets/data/demo-v2/';
const nl={ 'Month':'Maand','Departure station':'Vertrekstation','Arrival station':'Aankomststation','Ticket type':'Tickettype','Journey status':'Reisstatus','Railcard':'Voordeelkaart','Ticket class':'Ticketklasse','Journeys by month':'Reizen per maand','Ticket types':'Tickettypen','Departures by hour':'Vertrek per uur','Delay reasons':'Vertragingsredenen','Year':'Jaar','Quarter':'Kwartaal','Manager':'Manager','Sector':'Sector','Product':'Product','Deal stage':'Verkoopfase','Deal stages':'Verkoopfasen','Opportunities by sector':'Kansen per sector','Won revenue by product':'Gewonnen omzet per product','Won revenue by manager':'Gewonnen omzet per manager','Won revenue by quarter':'Gewonnen omzet per kwartaal','The original 31,653 journey records (January–April 2024) are already loaded. Filter only real values—no uploads, no generated data.':'De oorspronkelijke 31.653 reizen (januari–april 2024) zijn geladen. Filter alleen echte waarden, zonder uploads of gegenereerde gegevens.','Explore the original 8,800 sales opportunities. Filters are limited to combinations present in the supplied dataset.':'Verken de oorspronkelijke 8.800 verkoopkansen. Filters zijn beperkt tot combinaties in de aangeleverde gegevens.','Reset filters':'Filters herstellen','Original dataset ↗':'Originele dataset ↗','Interactive dashboard':'Interactief dashboard','All':'Alle','Journeys':'Reizen','Ticket revenue':'Ticketomzet','On time':'Op tijd','Refund requests':'Terugbetalingsverzoeken','Opportunities':'Kansen','Won revenue (dataset units)':'Gewonnen omzet (data-eenheden)','Win rate (all deals)':'Winstpercentage (alle deals)','Open deals':'Open deals','Top 8 routes':'Top 8 routes','Peak vs off-peak journeys':'Spits- en dalreizen','Peak (06–08 / 16–18)':'Spits (06–08 / 16–18)','Off-peak':'Daluren','No matching values.':'Geen overeenkomende waarden.','Run prediction':'Voorspelling uitvoeren','Clear comparisons':'Vergelijkingen wissen','Choose an example and run the original model.':'Kies een voorbeeld en voer het oorspronkelijke model uit.','Ready to predict.':'Klaar om te voorspellen.','Model prediction':'Modelvoorspelling','Compared predictions':'Vergeleken voorspellingen','Prediction complete.':'Voorspelling voltooid.','Guided prediction':'Begeleide voorspelling','Choose a supported example':'Kies een ondersteund voorbeeld','Loading verified project assets…':'Geverifieerde projectgegevens laden…','Unable to load the project assets. Please retry.':'Kan projectgegevens niet laden. Probeer opnieuw.','Retry':'Opnieuw proberen','Not recorded':'Niet geregistreerd' };
const translate=s=>typeof document!=='undefined'&&document.documentElement.lang==='nl'?(nl[s]||s):s;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=translate(text);if(cls)n.className=cls;return n};
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const fetchJSON=async name=>{const r=await fetch(base+name);if(!r.ok)throw Error('Asset not available: '+name);return r.json()};
const cache=new Map();
function load(kind){
 if(cache.has(kind))return cache.get(kind);
 const p=(async()=>{if(['rail','crm'].includes(kind)){const m=await fetchJSON(kind+'-manifest.json');const rows=(await Promise.all(m.parts.map(fetchJSON))).flat();if(rows.length!==m.rows)throw Error('Dataset is incomplete');return {m,rows}}return fetchJSON(kind+'-model.json')})();
 cache.set(kind,p);p.catch(()=>cache.delete(kind));return p;
}
function predict(model,index){
 if(!Number.isInteger(index)||!model.scenarios[index])throw Error('Select a supported example.');
 const values=model.scenarios[index].features;
 function visit(n){if(n.length===1)return n[0];return visit(Math.fround(values[n[0]])<=n[1]?n[2]:n[3]);}
 const raw=model.trees.reduce((t,node)=>t+visit(node),0)/model.trees.length;
 const t=model.transform;
 return t.type==='expm1'?Math.expm1(raw):Math.max(t.minimum,raw*t.scale+t.mean);
}
const configs={
 rail:{filters:[[0,'Month','month'],[2,'Departure station','station'],[3,'Arrival station','station'],[4,'Ticket type','ticket'],[6,'Journey status','status'],[9,'Railcard','railcard'],[10,'Ticket class','ticketClass']],dimension:[[0,'Journeys by month','month'],[6,'Journey status','status'],[4,'Ticket types','ticket'],[1,'Departures by hour',null],[8,'Delay reasons','reason']],description:'The original 31,653 journey records (January–April 2024) are already loaded. Filter only real values—no uploads, no generated data.'},
 crm:{filters:[[0,'Year','year'],[1,'Quarter','quarter'],[2,'Manager','manager'],[3,'Sector','sector'],[4,'Product','product'],[5,'Deal stage','stage']],dimension:[[5,'Deal stages','stage'],[3,'Opportunities by sector','sector'],[4,'Won revenue by product','product','revenue'],[2,'Won revenue by manager','manager','revenue']],description:'Explore the original 8,800 sales opportunities. Filters are limited to combinations present in the supplied dataset.'}
};
function matches(rows,filters,except=-1){return rows.filter(r=>Object.entries(filters).every(([i,v])=>Number(i)===except||v===null||r[i]===v))}
function metrics(kind,rows){
 const count=rows.length;if(kind==='rail'){let revenue=0,on=0,refund=0;for(const r of rows){revenue+=r[5];on+=+(r[6]===0);refund+=r[7]}return {count,revenue,on,refund}}
 let revenue=0,win=0,open=0;for(const r of rows){revenue+=r[7];win+=r[6];open+=+(r[5]===1)}return {count,revenue,win,open}
}
function select(label, options, val, change){const l=el('label',label),s=el('select');s.setAttribute('aria-label',translate(label));for(const [v,t] of options){const o=el('option',t);o.value=v;s.append(o)}s.value=String(val);s.addEventListener('change',()=>change(s.value));l.append(s);return l}
function kpis(values){const b=el('div',null,'basira-kpis');for(const [name,value] of values){const card=el('div',null,'basira-kpi');card.append(el('span',name),el('strong',value));b.append(card)}return b}
function chart(title,entries,format=fmt){const box=el('div',null,'basira-chart');box.append(el('h4',title));let max=Math.max(1,...entries.map(x=>x[1]));for(const [name,value] of entries){const row=el('div',null,'basira-bar'),track=el('div',null,'basira-track'),fill=el('div',null,'basira-fill');fill.style.width=(100*value/max)+'%';track.append(fill);row.append(el('span',name),track,el('strong',format(value)));box.append(row)}if(!entries.length)box.append(el('p','No matching values.'));return box}
function dashboard(kind,{m,rows},container){
 const c=configs[kind],filters={},controls=el('div',null,'basira-fields'),output=el('div',null,'basira-demo-output');
 const status=el('p');status.setAttribute('role','status');
 const button=el('button','Reset filters','hub-secondary');button.type='button';button.addEventListener('click',()=>{Object.keys(filters).forEach(k=>delete filters[k]);render()});
 const action=el('div',null,'basira-controls');action.append(button,status);
 const details=el('a','Original dataset ↗','hub-text-link');details.href=m.source;details.target='_blank';details.rel='noopener noreferrer';
 container.append(el('h3','Interactive dashboard'),el('p',c.description),controls,action,output,details);
 const labels=(dict,v)=>dict?(m.dictionaries[dict][v]??'Not recorded'):String(v).padStart(2,'0')+':00';
 const numeric=(dict,v)=>String(labels(dict,v));
 function grouped(rs,idx,dict,sumIndex){const g=new Map();for(const r of rs){const key=numeric(dict,r[idx]);g.set(key,(g.get(key)||0)+(sumIndex==null?1:r[sumIndex]));}return [...g].sort((a,b)=>b[1]-a[1]).slice(0,idx===1&&kind==='rail'?24:12)}
 function render(){
  
  controls.replaceChildren();
  for(const [idx,name,dict] of c.filters){const allowed=[...new Set(matches(rows,filters,idx).map(r=>r[idx]))].sort((a,b)=>numeric(dict,a).localeCompare(numeric(dict,b),undefined,{numeric:true}));
   const l=select(name,[['all','All'],...allowed.map(v=>[v,numeric(dict,v)])],filters[idx]??'all',value=>{filters[idx]=value==='all'?null:Number(value);render();controls.querySelectorAll('select')[c.filters.findIndex(f=>f[0]===idx)]?.focus()});controls.append(l)}
  const subset=matches(rows,filters);const q=metrics(kind,subset);status.textContent=fmt(q.count)+(document.documentElement.lang==='nl'?' van ':' of ')+fmt(m.rows)+(document.documentElement.lang==='nl'?' records':' records');
  const pct=(n,d)=>d?(n/d*100).toFixed(1)+'%':'—';
  output.replaceChildren(kind==='rail'?kpis([['Journeys',fmt(q.count)],['Ticket revenue','£'+fmt(q.revenue)],['On time',pct(q.on,q.count)],['Refund requests',fmt(q.refund)]]):kpis([['Opportunities',fmt(q.count)],['Won revenue (dataset units)',fmt(q.revenue)],['Win rate (all deals)',pct(q.win,q.count)],['Open deals',fmt(q.open)]]));
  const charts=el('div',null,'basira-charts');
  for(const [idx,title,dict,method] of c.dimension){const entries=grouped(kind==='rail'&&idx===8?subset.filter(r=>r[6]!==0):subset,idx,dict,method==='revenue'?7:null);if(kind==='rail'&&idx===0)entries.sort((a,b)=>a[0].localeCompare(b[0]));if(kind==='rail'&&idx===1)entries.sort((a,b)=>a[0].localeCompare(b[0]));charts.append(chart(title,entries))}
  if(kind==='rail'){const g=new Map();for(const r of subset){const name=labels('station',r[2])+' → '+labels('station',r[3]);g.set(name,(g.get(name)||0)+1)}charts.append(chart('Top 8 routes',[...g].sort((a,b)=>b[1]-a[1]).slice(0,8)));const peak=subset.filter(r=>(r[1]>=6&&r[1]<=8)||(r[1]>=16&&r[1]<=18)).length;charts.append(chart('Peak vs off-peak journeys',[['Peak (06–08 / 16–18)',peak],['Off-peak',subset.length-peak]]))}
  else {const g=new Map();for(const r of subset){const name=labels('year',r[0])+' · Q'+labels('quarter',r[1]);g.set(name,(g.get(name)||0)+r[7])}charts.append(chart('Won revenue by quarter',[...g].sort((a,b)=>a[0].localeCompare(b[0]))))}
  output.append(charts);
 }
 render();
}
function modelDemo(kind,model,container){
 let index=0,history=[];
 const fields=el('div',null,'basira-example'),result=el('div'),log=el('div'),action=el('div',null,'basira-controls');
 const button=el('button','Run prediction','hub-primary');button.type='button';
 const clear=el('button','Clear comparisons','hub-secondary');clear.type='button';clear.onclick=()=>{history=[];log.replaceChildren()};
 const status=el('p','Choose an example and run the original model.');status.setAttribute('role','status');
 function show(){fields.replaceChildren(...Object.entries(model.scenarios[index].fields).map(([k,v])=>{const b=el('div');b.append(el('span',k),el('strong',String(v)));return b}));result.replaceChildren();status.textContent=translate('Ready to predict.')}
 const money=v=>kind==='tips'?'$'+fmt(v):kind==='car'?'₹'+fmt(v):fmt(v)+' '+model.unit;
 button.onclick=()=>{try{const value=predict(model,index);if(!Number.isFinite(value)||value<0)throw Error('This model returned an invalid price. Prediction is disabled.');result.replaceChildren(kpis([['Model prediction',money(value)]]));history=history.filter(x=>x[0]!==model.scenarios[index].label);history.push([model.scenarios[index].label,value]);log.replaceChildren(chart('Compared predictions',history,money));status.textContent=translate('Prediction complete.')}catch(e){status.textContent=e.message}};
 action.append(button,clear,status);
 container.append(el('h3','Guided prediction'),el('p',model.notice),select('Choose a supported example',model.scenarios.map((s,i)=>[i,s.label]),0,v=>{index=Number(v);show()}),fields,action,result,log,el('p','Model: '+model.model+' · Exact inference for the supported examples; no arbitrary inputs.'));
 show();
}
async function mount(kind,container){container.replaceChildren(el('p','Loading verified project assets…'));try{const data=await load(kind);if(!container.isConnected)return;container.replaceChildren();if(['rail','crm'].includes(kind))dashboard(kind,data,container);else modelDemo(kind,data,container)}catch(e){container.replaceChildren(el('p','Unable to load the project assets. Please retry.'));const b=el('button','Retry','hub-secondary');b.onclick=()=>mount(kind,container);container.append(b)}}
const API={mount,load,predict,matches,metrics};if(typeof module!=='undefined')module.exports=API;else root.BasiraDemo=API;
})(typeof window==='undefined'?globalThis:window);

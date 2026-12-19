const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const hub = require('../assets/js/hub.js');
const projects = JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'../assets/data/projects.json'),'utf8'));
const defaults = {query:'',skill:null,category:'all',availability:'all',sort:'featured'};
test('unique project IDs and categories; duplicate CRM excluded',()=>{
  const visible=hub.visibleProjects(projects);
  assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
  assert.equal(visible.length,22);
  assert.equal(visible.filter(p=>p.links.github==='https://github.com/amr552/CRM-Sales-Opportunities').length,1);
  assert.ok(visible.every(p=>hub.categories.includes(hub.categoryOf(p))));
});
test('only five independently documented Streamlit URLs are preloaded',()=>{
  const apps=hub.uniqueStreamlit(projects), expected=['https://pdxgl7tx9y5gbqyrdncawc.streamlit.app/','https://hwnmvk2yfjex8vmuesooij.streamlit.app/','https://carpricepredictionmlmodel-gqpfs42t2efevhkspnavfu.streamlit.app/','https://pizzaprice.streamlit.app/','https://exdkc9bhlltxnwp2nqengp.streamlit.app/'];
  assert.deepEqual(apps.map(p=>hub.streamlitURL(p.links.demo)).sort(),expected.sort());
  assert.equal(hub.uniqueStreamlit([...projects,...apps]).length,5);
  assert.equal(hub.embedURL(expected[0]),expected[0]+'?embed=true');
});
test('allow HTTPS; reject lookalike domains and unsafe URL schemes',()=>{
  for(const u of ['javascript:alert(1)','http://demo.streamlit.app','https://streamlit.app.evil.test','https://streamlit.app','https://attacker@demo.streamlit.app'])assert.equal(hub.streamlitURL(u),null,u);
  assert.equal(hub.embedURL('https://demo.streamlit.app/?x=1'),'https://demo.streamlit.app/?x=1&embed=true');
});
test('combining search, category, skill and published demo works',()=>{
  const results=hub.getFiltered(projects,{...defaults,query:'rail python',category:'Data Analytics',skill:'Python',availability:'demo'});
  assert.deepEqual(results.map(x=>x.id),['UK_Railway_streamlit_project3']);
});
test('availability, sort, empty and reset results',()=>{
  const demo=hub.getFiltered(projects,{...defaults,availability:'demo'});
  assert.equal(demo.length,7);assert.ok(demo.every(hub.demoOf));
  const source=hub.getFiltered(projects,{...defaults,availability:'source'});assert.equal(source.length,15);
  assert.equal(hub.getFiltered(projects,{...defaults,query:'not-a-real-project'}).length,0);
  assert.equal(hub.getFiltered(projects,defaults).length,22);
  const sorted=hub.getFiltered(projects,{...defaults,sort:'title'}).map(x=>x.title); assert.deepEqual(sorted,[...sorted].sort((a,b)=>a.localeCompare(b)));
});

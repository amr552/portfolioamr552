from pathlib import Path
import json,html
root=Path(__file__).resolve().parents[1]
projects=json.loads((root/'assets/data/projects.json').read_text())
def page(p=None):
 esc=lambda v:html.escape(str(v),quote=True)
 title=esc(p['title']+' | Basira') if p else 'Project | Basira'
 desc=esc(p.get('description','')) if p else 'Explore the project, approach and outcomes.'
 base='../../' if p else './'
 pid=' data-project-id="'+esc(p['id'])+'"' if p else ''
 fallback='<noscript><h1>'+esc(p['title'])+'</h1><p>'+desc+'</p><p>Please enable JavaScript to view project availability.</p></noscript>' if p else ''
 return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base href="{base}"><title>{title}</title><meta name="description" content="{desc}"><link rel="stylesheet" href="assets/css/basira-v4.css"></head>
<body{pid}><header id="site-header"></header><main class="shell case-main"><div id="case-back"></div><div id="case-content" aria-live="polite"><p>Loading project…</p>{fallback}</div></main><footer id="site-footer"></footer>
<script src="assets/js/basira-config.js"></script><script src="assets/js/basira-data-v4.js"></script><script src="assets/js/basira-ui-v4.js"></script><script src="assets/js/demo-v2.1.js"></script><script src="assets/js/project-v4.js"></script></body></html>'''
for p in projects:
 if p.get('projectPath'):
  f=root/p['projectPath']/'index.html';f.parent.mkdir(parents=True,exist_ok=True);f.write_text(page(p))
(root/'project.html').write_text(page())

from pathlib import Path
import json,html
root=Path(__file__).resolve().parents[1]
projects=json.loads((root/'assets/data/projects.json').read_text())
def page(p=None):
 esc=lambda v:html.escape(str(v),quote=True)
 title=esc(p['title']+' | Basira Project Hub') if p else 'Project | Basira Project Hub'
 desc=esc(p.get('description','')) if p else 'Explore the project, methodology, results and original application.'
 base='../../' if p else './'
 pid=' data-project-id="'+esc(p['id'])+'"' if p else ''
 fallback='<noscript><h1>'+esc(p['title'])+'</h1><p>'+desc+'</p><p>Please enable JavaScript to view project details.</p></noscript>' if p else ''
 return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base href="{base}"><title>{title}</title><meta name="description" content="{desc}"><link rel="stylesheet" href="assets/css/styles.css"><link rel="stylesheet" href="assets/css/hub-v2.css"><link rel="stylesheet" href="assets/css/case-v3.css"></head>
<body class="case-page"{pid}>
<header class="case-nav"><div class="case-nav-inner"><a class="case-brand" href="index.html">Basira <span>Data &amp; AI</span></a><nav aria-label="Project navigation"><a href="index.html#projects">All projects</a><a href="index.html#skills">Expertise</a></nav><button id="case-theme" type="button" class="hub-secondary">Dark mode</button></div></header>
<main class="case-main"><a class="case-back" href="index.html#projects">← Project hub</a><div id="case-content" aria-live="polite"><p>Loading project…</p>{fallback}</div></main>
<footer class="case-footer"><a href="index.html#projects">Explore all projects</a> · <a href="https://github.com/amr552" target="_blank" rel="noopener noreferrer">GitHub</a> · <a href="https://www.linkedin.com/in/amr552/" target="_blank" rel="noopener noreferrer">LinkedIn</a></footer>
<script src="assets/js/project-common-v3.js"></script><script src="assets/js/demo-v2.1.js"></script><script src="assets/js/project-page-v3.js"></script></body></html>'''
for p in projects:
 path=p.get('projectPath')
 if path:
  f=root/path/'index.html';f.parent.mkdir(parents=True,exist_ok=True);f.write_text(page(p))
(root/'project.html').write_text(page())

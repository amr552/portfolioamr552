# Basira Project Hub — V1

This update is designed for the existing GitHub Pages repository `amr552/portfolioamr552`. It retains the original portfolio, skills, timeline, certificates and theme, and replaces the project browser with the English-language hub. It requires no server, paid service, API key, or install step.

## Apply to your existing repository

1. Clone or open the existing repository. The original source inspected was commit `521a3ebe6eb2be8166d0e5c2629c0253577716ad` on `main`.
2. Start a new branch: `git switch -c basira-project-hub-v1`.
3. Extract the update ZIP **into the repository root** so `index.html` and the `assets/` subfolders update the appropriate files. Keep all existing images, data, certificates and other repository files.
4. From the repository root run `node --test tests/hub.test.cjs` and `node --check assets/js/main.js`.
5. Run `python -m http.server 8000` and open `http://localhost:8000/` to verify the updated site. Do not open the HTML file directly because JSON loading requires HTTP.
6. Commit these changes and push the branch; open a pull request to `main`. Review the changes before merging, since the current Pages configuration publishes the main site.

## Content management

Edit `assets/data/projects.json` to add or change a project. Keep the ID unique. Set `hubCategory` to one of Data Analytics, Data Science, Machine Learning, Computer Vision, Generative AI & NLP, Software Engineering. Use `links.github` for the public repository, `links.demo` only for a documented public demo or project page, and an HTTPS URL. `featured` promotes a project; `hubHidden` excludes duplicates without removing historical IDs. Images are optional and should reference genuine project screenshots within `assets/images/`.

## Visitor-triggered Streamlit preloading

The hub automatically creates a single eager embedded-frame request per distinct documented `*.streamlit.app` demo, staggered after page entry. It reuses that frame when the visitor opens the corresponding demo. Non-selected background frames expire after 90 seconds; there is no recurring keep-alive or wake-up service, no API key or secret, and no new hosting fee. Visitors can pause and enable preloading, and browsers requesting reduced data usage start paused. This is a best-effort performance optimization, not a readiness check.

Streamlit Community Cloud hibernates inactive apps; the supported wake-up path can require the visitor to click the wake-up button. Cross-origin restrictions prevent the portfolio from automatically clicking or verifying this button. If the embedded frame is asleep, unavailable or blocked, the project dialog provides **Open Streamlit directly**. Do not mark an app ready merely because the iframe's load event fired. See https://docs.streamlit.io/deploy/streamlit-community-cloud/manage-your-app and https://docs.streamlit.io/deploy/streamlit-community-cloud/share-your-app/embed-your-app.

The five Streamlit links were checked against the individual repositories' README files. The plant disease Gradio/Hugging Face demo and Stack Overflow GitHub Pages link are also documented in their sources. Other projects have source and documentation access only unless their public deployment is confirmed. API-backed projects may incur separate provider usage costs if deployed later.

## Validation

- 22 non-duplicate displayed projects, 6 categories, 7 documented published links, 5 distinct Streamlit domains.
- Five Node tests cover inventory, URL safety and deduplication, combined search/filtering, availability and sorting.
- Browser preview checked 5/5 preload requests, search, details, correct embedded URL selection for all five Streamlit demos, pause toggle and dark mode. UK Rail rendered the actual interactive app in the preview. Other apps' backend readiness was not established.

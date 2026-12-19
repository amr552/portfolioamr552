# Basira Project Hub V3
- All 22 repositories were inspected for README, repository About/deployment information and explicit application URLs. Eight documented external addresses are offered; notes distinguish loading screens, running Space, disconnected API and unverified access. Do not equate documented URL with a fully functional app.
- 22 individually addressable case-study pages in projects/<slug>/; built by scripts/build-project-pages.py. Project details are loaded from assets/data/projects.json; owner-added projects without a prebuilt projectPath use project.html?id=... automatically.
- Generated editorial photography is stored as 22 individual WebP covers, clearly distinct from original project screenshot evidence. Existing screenshot assets preserved.
- Original hosted website links always open in a separate tab. Verified guided demos remain embedded in their own case-study pages. No arbitrary data or leaf uploads added. Pizza and potato guidance remains disabled pending model verification.
- Manage Projects supports website URL, cover path, screenshot path, catalog edit/draft/export. Owner-supplied new links are explicitly marked unverified.
- Run `python scripts/build-project-pages.py` and `node --test tests/hub-v2.test.cjs tests/hub-v3.test.cjs` to validate.

# Basira Project Hub V2
- Public catalog: assets/data/projects.json. Owner editor: manage-projects.html; browser draft, then authenticated GitHub commit. No client-side credentials, no pretend publishing.
- Browser demos: Rail and CRM use all original source rows, projected to the columns needed for dashboard filters; source links and row and aggregate integrity checks live in the manifests. No file uploads. Filter options are dependent on real data.
- Car, tips, pizza use original trained sklearn tree artifacts and preprocessing; JSON exports preserve exact decision paths for supported examples only. Each exposed prediction is independently checked against the original Python model. The exposed car/tips examples are original records; pizza examples are supported-input illustrations, not verified menu items. Currency conflict: pizza original UI uses rupee, metadata rupiah; display dataset price units.
- Plant disease: no potato upload/prediction until potato-specific model and samples are verified. Other projects retain detail/source views without pretend live demos.
- Browser preloads first-party data/models after entry; guided demos do not require Streamlit wake-up. Original apps remain separate.
- Run: node --test tests/hub-v2.test.cjs

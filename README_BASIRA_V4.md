# Basira — company website and secure content management
The public website is hosted on GitHub Pages; the separate Supabase project provides authenticated database writes and public approved content. Never commit an administrator email, password, private customer information, or service role key. The frontend uses only the publishable key.

- Owner: open `admin.html`, create the first account using the administrator email already authorized privately in the database, confirm the email, then sign in. No passwords are stored in the repository.
- Projects: add / edit / publish / unpublish / archive / restore projects; archive is non-destructive. Existing public URLs are retained; new projects use the dynamic case-study route. Use original public URLs only. An archived page stops displaying its project; material historically published in GitHub is not retroactively made private.
- Client projects: create a company, record permission only when actually obtained, add permitted logo URL, then create a client project. No private customer files or personal records belong in these public project descriptions. Reviews are tied to the customer's authenticated, authorized email and project; customers submit reviews for moderation. Reviews cannot be edited by admins, only approved or hidden.
- Brand positioning: business intelligence, predictive analytics and automation; experiments remain in the technical portfolio.
- English and Dutch site UI. Original reviews and external project sites retain their own language.
- Search: canonical metadata, organization structured data, sitemap and robots. The GitHub Pages project subpath does not control robots.txt at the apex. A future custom domain needs Search Console, updated canonicals, sitemap and DNS, and real content/evidence. No ranking is guaranteed.
- Backend SQL: `supabase/basira_setup.sql` serves as a clean setup reference; the live schema was applied to the separate Basira project. Public data requests fail closed if the configured backend is unavailable instead of revealing old archived content.

## First owner login and production email
The database contains an allowlist for the owner email (not in this repository). Use the Supabase Authentication dashboard to create your own account if email confirmation cannot be delivered by the built-in SMTP service. Set the Site URL to the public Basira website and add its redirect URL. Never share your password. Supabase default email sending is limited to authorized project-team addresses; verified external customer registration, password recovery and invitations require custom SMTP configured on the project (choose a suitable free provider when the real domain is ready). Do not disable confirmation as a workaround.

## BikeCare Workshop
The draft is stored privately in the Basira database and must remain unpublished pending client identity/logo permission and the exact public booking URL. The original BikeCare repository and production project are private and separate. A public showcase repository should contain a new, sanitized case study or demo with synthetic data only — never clone or change the visibility of the private production repository.

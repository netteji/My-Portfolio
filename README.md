# Portfolio Site

A Next.js portfolio with a Supabase-backed admin CMS, mandatory authenticator-app 2FA, media uploads, and a GitHub-to-Vercel deployment path.

## What the admin can edit

- SEO title and description
- Name, role, availability, headline, introduction, portrait, and primary CTA
- Social links
- About copy and statistics
- Experience timeline
- Technical stack
- Projects, links, and images
- Writing/publications
- Contact details and footer
- Save drafts and publish changes independently

## Portfolio sections

In **Sections & navigation**, use the arrows to reorder the page and its menu together. Add a Blog, Public repositories, Certificates, Testimonials, or Custom section, then add entries. Blog posts can contain their full text or link to another site. Repositories are added by pasting public URLs. Certificates can include an uploaded image or credential link. Testimonials use a name and quote.

Empty sections and incomplete entries are hidden from the public page. **Save draft** keeps your changes private and **Save & publish** applies them to the portfolio. Existing Supabase installations can use these features without an additional migration.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project.
3. In the Supabase SQL Editor, run `supabase/migrations/202612220001_portfolio_cms.sql`.
4. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key from Supabase **Connect**.
5. In Supabase Authentication, create the admin user with email and password.
6. Add that user to the admin allowlist:

   ```sql
   insert into public.portfolio_admins (user_id)
   select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
   ```

7. Start the app:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000/admin/login`. After signing in with your password for the first time, select **Set up authenticator**, scan the QR code, and enter its six-digit code. Each fresh login requires a code. Supabase RLS requires assurance level `aal2` to read drafts, edit content, or upload media.

**Save draft** stores edits in the editor. **Save & publish** updates the public portfolio. Uploaded media uses a public bucket so it can be displayed on the site.

## GitHub and Vercel

1. Create a GitHub repository and push this folder.
2. Import that repository in Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel Project Settings → Environment Variables for Production, Preview, and Development.
4. In Supabase Authentication → URL Configuration, set the production Site URL to the Vercel domain and add `http://localhost:3000/**` plus your Vercel preview pattern as redirect URLs.
5. Deploy. Vercel will run `next build` automatically.

No Supabase secret/service-role key is used by the application. Admin authorization is enforced with Supabase Auth, TOTP MFA, an explicit `portfolio_admins` allowlist, and Row Level Security.

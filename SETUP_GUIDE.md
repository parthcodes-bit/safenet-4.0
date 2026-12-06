# SafeNet 4.0 — Public Cloud Edition

This edition keeps the SafeNet 3.1 interface (based on the SafeNet 2.4 design) and replaces the local Node account store with Supabase Auth and a persistent PostgreSQL JSONB store. It is a static web app: no local server is required after deployment.

## Important status and limitations

- Cloud registration/login and session persistence are implemented through Supabase Auth.
- Contacts, schedule, profile and theme are synchronized to the signed-in user's `user_data` row when the app writes them, and loaded after sign-in.
- The current SOS flow, location view and assistant remain demonstrations. This build does **not** send emergency calls/SMS, share live location with contacts, or dispatch help.
- Use a test project and test accounts first. Do not enter sensitive real-world information until you have completed a privacy/security review.

## 1. Create the free cloud database and authentication project

1. Create a project at https://supabase.com/ (Free plan).
2. In the project dashboard, open **SQL Editor** → **New query**.
3. Copy all of `supabase/schema.sql` into the editor and click **Run**.
4. Open **Project Settings** → **API** (or **Data API** / **API Keys**, depending on dashboard layout).
5. Copy the **Project URL** and the **anon/public** key. Never use `service_role` or a secret key in browser code.
6. Open `config.js` and replace the two placeholders:
   - `supabaseUrl`: your Project URL, e.g. `https://abcdefgh.supabase.co`
   - `supabaseAnonKey`: your anon/public key.
7. In Supabase **Authentication** → **URL Configuration**, set the Site URL to your deployed Netlify URL. Add that URL to Redirect URLs. During local testing, also add `http://localhost:8888/**` if needed.
8. In Authentication → Providers → Email, keep email confirmation enabled for public users. Configure SMTP before production; default provider limits are suitable only for initial testing and may be restricted.

## 2. Deploy the website free on Netlify

1. Create a free account at https://www.netlify.com/.
2. Sign in and choose **Add new site** → **Deploy manually** (or drag-and-drop deploy).
3. Drag the **contents** of this `SafeNet_4_0` folder into the deploy area. Make sure `index.html`, `auth.js`, and `config.js` are at the published root, not one folder deeper.
4. Netlify assigns a public URL such as `https://your-site-name.netlify.app`.
5. Copy that URL into Supabase Authentication → URL Configuration as the Site URL and an allowed Redirect URL.
6. Open the Netlify URL in a private/incognito browser and test account creation, email confirmation, login, logout and login again.

## 3. Update a deployment

After editing files, redeploy the same folder contents in Netlify. Keep `config.js` configured with the same Supabase project URL and anon/public key.

## 4. Local preview (optional)

You can use VS Code Live Server or Python's static server. From this folder run:

```bash
python -m http.server 8888
```

Then open http://localhost:8888. Supabase still handles authentication online, so internet access is required.

## 5. Security checklist before inviting users

- Never publish a Supabase service-role key, database password, SMTP password, or private API key.
- Confirm Row Level Security is enabled on `public.user_data` and policies in `supabase/schema.sql` are present.
- Configure production SMTP and test confirmation and password recovery flows.
- Review privacy notice, data retention, account deletion and consent before collecting personal/location data.
- Test with separate accounts and verify one account cannot read another account's row.
- Add rate limiting / abuse protections and a monitored support process before a public launch.
- Do not describe SOS, location tracking or AI as operational emergency response; these are not connected to emergency providers in this version.

## Troubleshooting

- **Cloud setup is not finished:** check `config.js`; both placeholders must be replaced.
- **Invalid API key / fetch error:** verify Project URL and anon/public key, and ensure internet access.
- **Email not confirmed:** click the Supabase confirmation email; check spam and Auth user records.
- **Database permission error:** rerun `supabase/schema.sql` and confirm RLS policies exist.
- **Site works locally but not after deployment:** ensure `config.js` is deployed at the same root as `index.html`; check Supabase Site URL and Redirect URLs.

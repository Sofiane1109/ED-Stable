# Stable

Personal dashboard to track dev projects (personal and freelance demos) in one place.

## Stack

- React + Vite
- Tailwind v4
- Supabase (Postgres + Auth)
- Netlify (deployment)

## Setup

1. Create a Supabase project.
2. Apply the migration in [supabase/migrations](supabase/migrations) (SQL editor, or `supabase db push` with the CLI).
3. In Supabase Authentication, add yourself as a user (email/password) — there is no public sign-up flow, this is a single-user dashboard.
4. Copy `.env.local.example` to `.env.local` and fill in your project URL and anon key (Project Settings → API).
5. `npm install`
6. `npm run dev`

## Deployment

Deploys to Netlify via [netlify.toml](netlify.toml) (build command `npm run build`, publish `dist`, with an SPA redirect for client-side routing). Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables in the Netlify site settings.

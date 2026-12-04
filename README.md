# Allmark Local Platform

Allmark is a Next.js local business discovery platform with a public directory, business onboarding flow, and an internal moderation dashboard backed by Supabase.

## Current Mode

- Public business submissions currently publish directly to the website after a successful upload.
- Public UI hides pricing and payment messaging for now.
- The admin dashboard remains available as an internal moderation tool.
- Future-ready approval and plan/payment code is still kept in the project.

## Future Mode

- Admin approval workflow can be turned back on when needed.
- Pricing and payment features can be added back into the public merchant flow later.
- Existing `status`, `plan_type`, and `is_featured` fields are preserved for that rollout.

## What Works

- Public pages for home, search, business detail, favorites, login, and business onboarding
- Live business loading from Supabase with static fallback data for seeded/demo content
- Direct-publish business submission with validation, slug generation, and image uploads
- Internal admin login with role-based access backed by Supabase Auth and signed cookies
- Admin moderation APIs for list, approve, reject, feature, and delete actions
- Saved favorites, preferred city, and recent search state stored locally in the browser
- Responsive UI with a shared Allmark brand system

## Stack

- Next.js 15
- React 19
- Tailwind CSS 4
- Supabase
- Motion
- Base UI / shadcn-style components

## Local Development

On this machine, PowerShell blocks the `npm` PowerShell shim, so use `npm.cmd`:

```bash
npm.cmd install
npm.cmd run dev
```

The app runs on `http://localhost:3000`.

## Production Checks

```bash
npm.cmd run lint
npm.cmd run build
```

The current production build passes successfully.

## Notes

- The public website is intentionally in direct-publish mode right now.
- Approval, featured, and plan-related backend structures are preserved for future rollout.
- Pricing and payment wording is intentionally hidden from the public flow until that phase starts.

## Next Integration Steps

1. Convert the remaining static fallback paths to fully live Supabase-backed flows where needed.
2. Replace the demo user login/signup screen with real user authentication.
3. Decide when to switch public submissions from direct publish back to approval mode.
4. Add pricing and payment steps to merchant onboarding when that phase begins.

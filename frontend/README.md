# GARTH front end

The screens built in Lovable (React, TanStack Router, Tailwind, shadcn/ui). Only the files written for GARTH are here. The generated scaffold (shadcn components, router config, Supabase client, build config) is not copied.

| File | What it does |
|---|---|
| `src/routes/index.tsx` | Main screen: question box, answer, citation cards, "Also see, not shown here" cards, review note, thumbs feedback, intro panel, admin "View as invited user" switch |
| `src/routes/login.tsx` | Invite-only sign in and "Forgot password" (no sign-up) |
| `src/routes/reset-password.tsx` | Set a new password after the reset email |
| `src/lib/garth.ts` | Types for the `ask` reply, and the parsers that turn an answer into lead, bullets and `[n]` citation markers |
| `src/test/garth.test.ts` | Unit tests for the parsers |

The screen holds no keys. It calls the `ask` edge function (see `supabase/functions/ask`) with the signed-in user's session. The Supabase URL and public key come from environment variables set in Lovable.

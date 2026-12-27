# Prized Supabase setup

Use a separate Supabase project for the walkthrough. The project URL and a publishable client key are all Expo needs to connect. The dashboard URL identifies the project; use the API URL, in the form `https://<project-ref>.supabase.co`, in the app. Keep service-role keys, database credentials, and actual employee PINs outside the app and repository.

1. In Supabase, open **SQL Editor → New query**. Paste the complete [Prized foundation migration](migrations/20261227000000_prized_foundation.sql) and run it once. It is one transaction and uses Prized-specific names. Stop if an object already exists, since the project may already have the migration or a conflicting setup.
2. Enable **Anonymous Sign-Ins** under **Authentication → Sign In / Providers** in the demo project. For wide external access, set up Supabase’s recommended CAPTCHA or abuse controls and wire the app to them before distribution. The fixture PIN unlocks only the demo experience. Supabase creates a separate identity and database activity for each browser or installation.
3. For a local run, copy the repository's `.env.example` to `.env.local` and fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Restart Expo after changing them. For a GitHub Actions IPA, add those two values as repository **Actions variables**, then run **Build Prized IPA**. Leaving both blank produces the bundled in-memory demo.
4. Open the app, use the fictional PIN **246810**, and save a request or complete a checklist item. Close and reopen the app on the same device. The saved walkthrough should return. **More → Restart demo** deletes the current demo's activity and takes you back to Rosie. It keeps the anonymous sign-in session available for a fresh walkthrough.

The demo loads the fixture profile, training item, schedule, directory, checklist templates, rewards, bounties, and feed from Supabase. It saves tasks, bounty claims, requests and posts, reactions, reward purchases and balance, training completion, appearance, and the sample leader preview. It refreshes on launch and when the app returns to the foreground. If the backend fails to load or save, the app shows an error and avoids reporting success for an unconfirmed write. Without the two public settings, activity stays in memory as in the original demo.

## Database map

| Feature | Tables and ownership |
|---|---|
| Stores and access | Stores, memberships, additional capabilities, approval requests, public-to-staff profiles, and private account settings. Anonymous demo users cannot become employee members. |
| Profiles, menu and streaks | 195 menu/sauce/catering entries, department and position IDs, editable favorite labels, themes, font selections, playlist links, daily sign-in records, and streak tier thresholds. Recording verified employee sign-ins and calculating Sunday-aware streaks require the production sign-in flow. |
| Scheduling | Shift date and time, publish state, scheduled member and department, and assignment time ranges. Assignment overlap and bounds are checked for a shift. Scheduler capacity suggestions are seeded separately from permissions. |
| Calendar and resources | Three event types, publishing controls, source IDs for possible imports, and the provided policy links. Links start unpublished for the future staff workspace. Calendar sync and Slack integration require approved providers. |
| Baton and bounties | Checklist templates and daily completions, bounty claim and review states, before/after object keys, deadlines, and reward points. |
| Forms and training | Private employee requests including call-offs and availability, and separate training items, assignments, and restricted ratings. |
| Team and Moolah | Posts, announcements, shout-outs, photos via bounties, song links, reactions, balances, ledger entries, shop items, and receipts. The shout-out transfer and shop redemption functions apply changes transactionally and accept a repeatable request ID. |
| Private records | Infraction rules and history, waivers, distinct medical notes and reviewer access, and audit event storage. Medical document access requires the submitting employee or the separate reviewer capability. |
| Files | Private avatar, bounty, and medical buckets. Reads follow the corresponding permitted app record. Wire uploads through authorized server routes before using real files. |

## Before using real employee data

The Waterfront production store is seeded **disabled**, with no employee identities or live records. Screen access alone grants no production privileges. Turn on a real store only after the operator approves the roster, the verified sign-in method, role and scheduler access, private-record reviewers, and the applicable rules. The live PIN exchange, production profile and scheduling edits, review routes, file submissions, and external integrations are future app work. Short employee PINs are not client credentials and should not be seeded into this migration.

[Supabase client keys](https://supabase.com/docs/guides/api/api-keys) · [Anonymous sign-ins](https://supabase.com/docs/guides/auth/auth-anonymous) · [Row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)

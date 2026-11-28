# Future work

This file lists the work we deferred at launch. Each entry names what triggers it and where to start. Nothing here blocks production. We left each one for a reason, and that reason is written next to it.

## End-to-end test coverage

The e2e suite once drove the mock member portal, so when #222 removed that portal it took the feature-flow specs with it. The auth suite is back, because it now mints the session cookie programmatically instead of clicking through a fake login. The rest still needs rebuilding against the real flow.

Worth restoring, roughly in priority order: messaging, referral submission, email preferences, events, notifications, the SMS gate, and role-based sidebar visibility with collapse persistence. Each needs a green browser run behind it. A spec that only compiles does not exercise the flow. Start from `e2e/` and the auth setup in `playwright/.auth/`, which already shows the cookie-mint pattern to copy.

## Responsive and mobile

Every protected page renders at desktop width today. None has had its own responsive pass, and none ships a dedicated mobile viewport. So a phone user sees a desktop layout scaled down.

Take one page at a time. Audit it at a phone width, fix the layout, then add a mobile viewport to its e2e project so the breakpoint stays covered. The home, groups, messages, events, settings, and referral-database pages each need this.

## SMS

The SMS path is built and TCPA-compliant, but it is off at launch because `SMS_ENABLED` is unset. Turning it on is not a code change. It needs an A2P 10DLC campaign registered with the carriers, and that campaign ties to the co-op's legal entity, so it requires the legal name and EIN and takes a week or two to clear.

Once the campaign is approved, set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, and `SMS_ENABLED=true`. The consent records, the STOP handling, and the rate limits are already in place.

## TanStack Table and the React Compiler lint rule

`eslint.config.mjs` turns off `react-hooks/incompatible-library`. The rule ships in the react-hooks recommended config and flags libraries that use interior mutability, and TanStack Table v8 is one of them. So we suppress it to keep `npm run lint` green over the data-table code.

The fix arrives with TanStack Table v9, which reworks the table around that pattern. v9 is now stable (`9.3.1` as of November 2026), but its API changed enough that the upgrade touches every data-table file, so it was left out of the move to this repo. We stay on v8 (`8.21.3`) for now. When you upgrade, also move `@tanstack/match-sorter-utils` to v9, delete the three comment lines and the `"react-hooks/incompatible-library": "off"` line together, then confirm lint stays green.

## Tailwind v4 (done)

The move to this repo migrated Tailwind v3 to v4. The theme that lived in `tailwind.config.js` (brand colors, fonts, radius) is now an `@theme inline` block at the top of `src/app/globals.css`, PostCSS uses `@tailwindcss/postcss`, and `tailwindcss-animate` was replaced by `tw-animate-css`. Classes whose meaning changed in v4 were renamed (`outline-none` to `outline-hidden`, `shadow-sm` to `shadow-xs`, `shadow` to `shadow-sm`, bare `rounded` to `rounded-sm`, and `[--var]` arbitrary values to `(--var)`). `rounded-sm/md/lg` keep their names because the theme overrides them. A small compatibility layer in `globals.css` keeps the v3 pointer cursor on buttons and the v3 placeholder color. Write new code against the [v4 docs](https://tailwindcss.com/docs).

## Deferred major upgrades

The move to Node 24 / Next 16.4 / React 19.3 kept every dependency within its current major, except Tailwind. These majors were out at the time and each needs its own focused pass:

- `@tanstack/react-table` 9 (see above)
- `typescript` 7 (the native compiler), `eslint` 10, `vitest` 5, `jsdom` 31
- `lucide-react` 1.x (icon renames), `react-day-picker` 10, `twilio` 6, `temporal-polyfill` 1.0
- `prisma` 8 (still a release candidate)

`package.json` also overrides `effect` to `^3.22.5` to clear a ReDoS advisory in the version the Prisma 7 CLI pins. Drop that override once Prisma ships a fixed `@prisma/config`.

## Dependency deprecation warnings

Two Node deprecation warnings may print during build and test. Neither is ours, and each clears when the upstream package upgrades:

- DEP0144 (`module.parent`) from Next's `next.config.ts` loader.
- The deprecated `scmp` package, pulled in transitively by twilio. It only loads when SMS runs, which is off at launch.

We see them, and they are safe to ignore until the owning package moves.

## Dependabot alerts

The repo shows a long list of Dependabot alerts, and almost all of them are stale. They target Next.js below 15 and a `mongoose` dependency, but we run Next 16 and carry no mongoose, so they do not apply. The one real finding was vitest below 4.1.0 (GHSA-5xrq-8626-4rwp, dev-only), which we already bumped past. So the count overstates the real exposure. Read each alert against the version we actually ship before acting.

## Production database constraints

The co-op runs the app against MariaDB 5.5.62, which sits below the version Prisma documents as supported. We tested it and it works. But three constraints follow from that version, and the next team should keep them in mind.

First, the schema is hand-created from our DDL with every `DATETIME(3)` changed to plain `TIMESTAMP`, so the production build drops `prisma migrate deploy` and there is no migration ledger on that server. Second, `TIMESTAMP` truncates sub-second precision and rejects dates past 2038-01-19, which is the column's ceiling. Third, the server has SSL disabled, so `DATABASE_URL` must not include `?ssl=true`. Add it and every connection fails with `ER_SERVER_SSL_DISABLED` and every database page returns 500.

## Repository access and handoff

This repo lives in the `hack4impact-calpoly` GitHub org, and GitHub does not let anyone self-assign admin. Each year, the Hack4Impact Cal Poly president adds the two incoming tech leads as admin collaborators on this repo.

The `develop` branch requires a reviewed pull request and a passing CI build to merge, and only repo admins can bypass that.

## Remaining co-op handoff items

Three operational items sit on the co-op's side, none of them in this codebase:

- The member portal's Referrals-tab link still points at the retired referral app and signs the `cs` parameter with the old scheme, so it errors when a member clicks it. Repoint it at the signed prfc-outreach referral URL.
- Profile photo upload needs a Vercel Blob store created in the project's Storage tab, which injects `BLOB_READ_WRITE_TOKEN`. Without it, uploads fail with "Vercel Blob: No token found."
- One test referral row remains in the production referral table and should be deleted.

The co-op owns the production accounts (the Vercel project, the MariaDB database, Brevo, Upstash). Their credentials and the account-ownership map stay outside version control, with the departing lead.

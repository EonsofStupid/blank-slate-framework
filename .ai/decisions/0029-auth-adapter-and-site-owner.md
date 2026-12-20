<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0029: authAdapter, a cookie session, and the first account owns the site (ADR-ADAPTER-005)

Date: 2026-12-20
Status: accepted, by the owner's build brief of 2026-12-20 ("build this now")

## Decision

- Sign-in is a fourth adapter, `authAdapter`: `signUp`, `signIn`, `verify`, `refresh`, `signOut`. Providers: `memory` and `supabase` (Supabase Auth over plain `fetch`, no SDK). `AUTH_PROVIDER` names it; unset, it is Supabase when `SUPABASE_URL` is set, else memory.
- The memory provider forgets every account on restart and is refused when the stage is production.
- The session is two cookies the browser's scripts cannot read (`cl_access`, `cl_refresh`), `Secure` and `SameSite=None` because Lovable's preview runs in a frame. Every request asks the provider whose session it is.
- What a person may do is the site's own data: `cl_user_roles`, roles `admin` and `editor`. No profile table: an author is content (`cl_authors`), not an account.
- The first person to sign in to a site nobody owns becomes its admin. The sign-in page offers to create an account only until then.
- Every admin read and change is checked three times: the `/admin` route, the server function (`requireEditor`), and the service (`editing`). On Supabase the row rules are a fourth.
- The files Lovable generated for Supabase are not used by this; they stay as they are ([0014](0014-platform-generated-supabase.md)).

## Why

A cookie session is one transport for every provider and lets the server gate `/admin` before anything is drawn. Roles in the site's own table keep "who may edit" the same on every database.

## What it costs

- A self-hosted production site has no sign-in until a provider that stores accounts exists.
- A browser that blocks cookies inside frames cannot sign in inside Lovable's editor preview; a tab of its own works.
- Nobody but the first account gets a role from the app; there is no screen for people yet.

## Checks

`src/test/adapters/auth.contract.ts`, `src/test/cms/session.test.ts`, `src/test/app-routing.test.tsx` ("the admin gate"), `src/test/cms/content.test.ts` ("only an editor changes the site").

## Supersedes

Nothing. It adds `authAdapter` to the adapters named in the root rules.

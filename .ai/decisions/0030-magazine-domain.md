<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0030: The magazine: a `cms` domain, public pages from layout rows, an admin in plain words (ADR-UI-006)

Date: 2026-12-20
Status: accepted, by the owner's build brief of 2026-12-20 ("build this now")

## Decision

- The first product domain is `cms`, with three features: `content` (the service and what the browser may call), `site` (the public page) and `admin` (the editor's screens).
- A public page is asked for as one thing: `getPage({ type, slug, query })` answers the site's name and menus and the page's sections in order, each with the data it needs and the section style its layout row gives it. One component, `SitePage`, draws any page type.
- Addresses: `/`, `/posts/$slug`, `/category/$slug`, `/tag/$slug`, `/author/$slug`, `/search?q=`, `/$slug` for pages. A page that is not there, and any other address, answers 404 with the `not-found` layout.
- The admin lives at `/admin` inside the `frame` kind: overview, posts, pages, categories, tags, menus, layouts, settings. Its words are post, page, category, tag, menu; no table or type name is shown.
- A post's text is plain: an empty line starts a paragraph and `## ` starts a heading.
- Only existing kinds are used. Where none fits, the closest is used: text of several lines and a hidden password are patterns drawn as `text-field`; yes/no is a `select`; picking categories is a row of `button`s; a list of posts is `card`s.
- The showcase moves from `/` to `/dev/showcase`, a developer screen.

## Why

Layout as data is what makes "choose a layout" an editor's job. One page request keeps every public route a few lines and makes the database round trips the service's business.

## What it costs

- No pictures: `cl_media` exists and nothing draws it, because there is no image kind.
- Every page view reads up to 200 published posts and joins them in code. No paging.

## Checks

`src/test/cms/content.test.ts`, `src/test/cms/screens.test.tsx`, `src/test/app-routing.test.tsx` ("Magazine addresses"). The browser run is in [the Pass 6a proof](../plans/pass-6a-proof.md).

## Supersedes

In [0024](0024-showcase-frame-and-kinds.md): the showcase as the home page.

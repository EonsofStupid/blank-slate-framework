<!-- kind: plan | parent: pass-6a.md | owner: project | status: record -->

# Pass 6a: proof

Output of commands run on 2026-12-20 for [Pass 6a](pass-6a.md). The gate and build output is in the closing report of the pass and is re-run by the workflow.

## Real PostgreSQL 17, from the deploy scripts

```text
migrate: apply  0001_cl_records
migrate: apply  0002_cms
migrate: 2 applied.
seed: demo content is in place.
seed: demo content is in place.
cl_entries 14, cl_user_roles 0, cl_records gone: t
TEST_DATABASE_URL set: Tests 19 passed (19)   (the contract through the real driver; none skipped)
```

## The live Supabase database, as a visitor (read-only script through the provider)

```text
ping                                                   true
visitor sees published posts and pages                 14
where + in + order + limit                             ["news","food"]
search, any case                                       ["the-lighthouse-keepers-log"]
times come back as ISO text                            true
visitor insert into cl_authors                         "DbAccessError"
visitor update of cl_settings changes rows             0
visitor delete of cl_entries removes rows              0
visitor insert into cl_user_roles                      "DbAccessError"
visitor read of cl_user_roles                          []
a made-up user token is refused                        "DbAccessError"
site name after all that                               "The Tidewater Ledger"
server access reads the roles table (rows)             0
auth: a made-up token belongs to nobody                null
auth: a wrong email and password sign nobody in        null
```

## Browser: the public site on Supabase (preview, port 8080), 14 of 14

```text
PASS front page answers 200 with the site's name as its title  [The Tidewater Ledger]
PASS sections in layout order  [Top stories, Latest, News, Food, Outdoors]
PASS retro, glass and flat cards differ in corner and typeface  [0px ui-monospace | 24px ui-sans-serif | 6px ui-serif]
PASS three top stories
PASS a post opens without reloading the page
PASS the author page lists his four posts
PASS the Food category lists its posts
PASS search finds the one post and keeps the words in the address  [/search?q=lighthouse]
PASS /posts/no-such-post, /no/such/address, /nothing-here answer 404 with the not-found layout
PASS the About page answers 200
PASS /admin sends a visitor to sign in
PASS no page errors
```

## Browser: the editor's journey on PostgreSQL 17 with the in-memory sign-in provider (port 8091), 27 of 27

The same fourteen public checks passed there, then:

```text
PASS the first account lands on the overview                 (made with "Create the first account" on a site with no owner)
PASS the posts list shows the twelve demo posts
PASS a post missing a needed field is refused in plain words  ("Kind of story is needed.")
PASS saving a new post moves to its own address               [/admin/content/posts/c7b3e28d-...]
PASS the new post shows its text, author, category and custom fields
PASS the new post leads its category
PASS the front page follows the saved layout (Latest first, Top stories in glass)
PASS the new name and the new menu link show                  [The Bay Courier]
PASS the new, empty category has a page
PASS once the site has an owner, the form no longer offers a first account
PASS after signing out, /admin pages send back to sign in
PASS a wrong password is refused
PASS no page errors
```

Screenshots looked at: the front page on Supabase (retro, plain, flat and glass sections with the demo posts) and the admin overview.

## Rules broken on purpose (each restored)

| Break                                                           | Test that failed                                                       |
| --------------------------------------------------------------- | ---------------------------------------------------------------------- |
| The service stops checking the editor's role                    | refuses every change and every admin read from an account with no role |
| The adapter's schema gains a column no migration creates        | has the same tables, columns, types and nullable columns               |
| The Postgres migration drifts from what Supabase was built from | the Supabase database was built from 0002_cms.sql, word for word       |
| The admin gate lets an account with no role through             | sends a visitor, and an account with no role, to the sign-in page      |
| Drafts are read for the public site                             | keeps a draft off the site, then publishes it                          |
| The Supabase provider stops telling a repeat from other errors  | rejects a row that repeats a key or a unique value                     |
| The public page ignores the layout's section style              | draws the front page's sections in order, each inside its style        |
| A migration creates a table without the `cl_` prefix            | finds the tables it is meant to check                                  |
| Custom field values are stored unchecked                        | says in plain words why a post cannot be saved, and saves nothing      |
| A second account can claim the site                             | makes the first person admin and nobody after them                     |
| The Postgres provider puts a value into the statement text      | stores text that looks like SQL as text                                |

A test written in this pass asserted the wrong thing (that an unknown address matches no route) and was removed; the 404 is proven by the browser run instead.

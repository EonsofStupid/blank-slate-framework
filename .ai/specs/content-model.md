<!-- kind: spec | parent: ../MAP.md | owner: project | status: partial -->

# The content model, the site and the admin

Decisions: [0028](../decisions/0028-content-model-and-table-contract.md), [0029](../decisions/0029-auth-adapter-and-site-owner.md), [0030](../decisions/0030-magazine-domain.md). One database is one site.

## Tables

| Table                                         | Holds                                                                                  |
| --------------------------------------------- | -------------------------------------------------------------------------------------- |
| `cl_content_types`                            | `post` and `page`                                                                      |
| `cl_field_groups`, `cl_fields`                | Custom fields of a content type: text, long text, number, yes/no, choice, link         |
| `cl_entries`                                  | Posts and pages; `fields` is the custom values as JSON; `status` is draft or published |
| `cl_taxonomies`, `cl_terms`, `cl_entry_terms` | `category` and `tag`, their terms, and which entry has which                           |
| `cl_authors`, `cl_media`                      | Bylines, and picture records nothing draws yet                                         |
| `cl_menus`, `cl_menu_items`                   | `main` and `footer`, and their links in order                                          |
| `cl_layouts`                                  | One row per page type; `sections` is a JSON list                                       |
| `cl_settings`                                 | One row: site name, tagline, footer text, posts on a list page                         |
| `cl_user_roles`                               | Who may edit: `admin` or `editor`                                                      |
| `cl_owner`                                    | Singleton first-admin reservation, accessed by the server only                         |

The SQL is in [`deploy/postgres/migrations/`](../../deploy/postgres/migrations/) and, for Supabase only, [`deploy/supabase/access.sql`](../../deploy/supabase/access.sql) and [owner access](../../deploy/supabase/owner-access.sql). The demo content is [`deploy/postgres/seeds/demo.sql`](../../deploy/postgres/seeds/demo.sql), run by `deploy/postgres/seed.sh`; it can be run twice.

## Layouts

A section is `{ id, kind, style, title?, term?, count? }`. `style` is `none`, `retro`, `glass` or `flat`. Which kinds a page type may hold is `SECTIONS_FOR` in [`src/domain/cms/content/schema.ts`](../../src/domain/cms/content/schema.ts).

| Page type                   | Sections it may hold                                             |
| --------------------------- | ---------------------------------------------------------------- |
| `home`                      | featured grid, latest list, category block                       |
| `post`                      | post header, post body, post details, related posts, latest list |
| `page`                      | post header, post body, latest list                              |
| `category`, `tag`, `author` | archive header, archive list                                     |
| `search`                    | search form, archive list                                        |
| `not-found`                 | message, latest list                                             |

## Who may do what

| Who                       | Reads                                          | Changes                 |
| ------------------------- | ---------------------------------------------- | ----------------------- |
| A visitor                 | Everything published, menus, layouts, settings | Nothing                 |
| An account with no role   | The same as a visitor                          | Nothing                 |
| An `admin` or an `editor` | Drafts too                                     | Everything but roles    |
| The server                | Roles                                          | Roles (the first admin) |

## Checks

| Must                                                                  | Check                                     |
| --------------------------------------------------------------------- | ----------------------------------------- |
| Every provider passes one suite                                       | `src/test/adapters/adapters.test.ts`      |
| The adapter's schema is the schema the migrations build               | `src/test/adapters/postgres.test.ts`      |
| Supabase was built from the same SQL as plain Postgres                | `src/test/governance/self-hosted.test.ts` |
| Every table is prefixed `cl_`, and none lists sites                   | same                                      |
| A draft never reaches a public page                                   | `src/test/cms/content.test.ts`            |
| Custom field values are checked before they are stored                | same                                      |
| Only an account with an editing role reads or changes anything admin  | same, and `src/test/app-routing.test.tsx` |
| The first account owns the site and no later one does                 | `src/test/cms/session.test.ts`            |
| Published detail and archive queries do not depend on the home window | `src/test/cms/published-history.test.ts`  |
| A page draws its sections in the style its layout row names           | `src/test/cms/screens.test.tsx`           |

Status is partial: what is rough or unproven is in [the magazine parking lot](../parking-lot-magazine.md).

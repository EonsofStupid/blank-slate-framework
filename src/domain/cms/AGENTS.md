# Rules inside src/domain/cms/

Adds to the root rules; repeats none of them. Write here only what is true in this domain and nowhere else.

- One database is one site ([decision 0020](../../../.ai/decisions/0020-site-isolation.md)): nothing here takes a site id.
- Data is reached only through `getDb()` from `src/lib/db.server.ts`, and only in `content/content.server.ts`.
- Every operation that changes the site takes the signed-in account and refuses one without an editing role, whatever the database would allow.
- A screen an editor sees uses plain words: post, page, category, tag, menu. No table, column or type name is shown.
- A screen arranges ColdLight components and never paints: no color, size or type value of its own.

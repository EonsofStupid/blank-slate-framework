-- Demo content for a fresh site: a small regional magazine. Every id is worked out from a
-- name, so running this twice changes nothing. Dates count back from the day it is run.
insert into cl_settings (id, site_name, tagline, footer_text, posts_per_page) values
  (1, 'The Tidewater Ledger', 'News, culture and life along the water', 'Demo content. Replace it with your own.', 10)
on conflict do nothing;

insert into cl_content_types (id, slug, name, plural) values
  (md5('cl:type:post')::uuid, 'post', 'Post', 'Posts'),
  (md5('cl:type:page')::uuid, 'page', 'Page', 'Pages')
on conflict do nothing;

insert into cl_field_groups (id, content_type_id, slug, name, position) values
  (md5('cl:group:story')::uuid, md5('cl:type:post')::uuid, 'story-details', 'Story details', 0)
on conflict do nothing;

insert into cl_fields (id, group_id, key, label, type, required, options, help, position) values
  (md5('cl:field:subtitle')::uuid, md5('cl:group:story')::uuid, 'subtitle', 'Subtitle', 'text', false, '[]', 'A second line under the headline.', 0),
  (md5('cl:field:reading_time')::uuid, md5('cl:group:story')::uuid, 'reading_time', 'Minutes to read', 'number', false, '[]', '', 1),
  (md5('cl:field:kind')::uuid, md5('cl:group:story')::uuid, 'kind', 'Kind of story', 'choice', true, '["News", "Feature", "Opinion"]', '', 2),
  (md5('cl:field:sponsored')::uuid, md5('cl:group:story')::uuid, 'sponsored', 'Paid for by a sponsor', 'yes_no', false, '[]', '', 3),
  (md5('cl:field:source')::uuid, md5('cl:group:story')::uuid, 'source', 'Link to the source', 'link', false, '[]', '', 4)
on conflict do nothing;

insert into cl_authors (id, slug, name, bio) values
  (md5('cl:author:maya-okafor')::uuid, 'maya-okafor', 'Maya Okafor', 'Covers county government, schools and the people who run them.'),
  (md5('cl:author:daniel-reyes')::uuid, 'daniel-reyes', 'Daniel Reyes', 'Writes about boats, bridges and everything that floats.'),
  (md5('cl:author:priya-nair')::uuid, 'priya-nair', 'Priya Nair', 'Food, music and weekend plans.')
on conflict do nothing;

insert into cl_taxonomies (id, slug, name, plural) values
  (md5('cl:tax:category')::uuid, 'category', 'Category', 'Categories'),
  (md5('cl:tax:tag')::uuid, 'tag', 'Tag', 'Tags')
on conflict do nothing;

insert into cl_terms (id, taxonomy_id, slug, name, description, position)
select md5('cl:term:' || v.tax || ':' || v.slug)::uuid, md5('cl:tax:' || v.tax)::uuid, v.slug, v.name, v.description, v.position
from (values
  ('category', 'news', 'News', 'What happened, and what it means for the county.', 0),
  ('category', 'business', 'Business', 'Shops, farms, boatyards and the people behind them.', 1),
  ('category', 'culture', 'Culture', 'Music, books, art and local history.', 2),
  ('category', 'food', 'Food', 'Where to eat and what is in season.', 3),
  ('category', 'outdoors', 'Outdoors', 'On the water and in the woods.', 4),
  ('tag', 'waterfront', 'Waterfront', '', 0),
  ('tag', 'schools', 'Schools', '', 1),
  ('tag', 'weekend', 'Weekend', '', 2),
  ('tag', 'oysters', 'Oysters', '', 3),
  ('tag', 'history', 'History', '', 4),
  ('tag', 'small-business', 'Small business', '', 5)
) as v (tax, slug, name, description, position)
on conflict do nothing;

insert into cl_entries (id, content_type_id, slug, title, excerpt, body, status, author_id, featured, fields, published_at)
select md5('cl:entry:' || v.slug)::uuid, md5('cl:type:post')::uuid, v.slug, v.title, v.excerpt,
  v.body || E'\n\n## What happens next\n\n' || v.next, 'published', md5('cl:author:' || v.author)::uuid, v.featured,
  jsonb_build_object('subtitle', v.subtitle, 'reading_time', v.minutes, 'kind', v.kind, 'sponsored', false),
  now() - make_interval(days => v.days_ago)
from (values
  ('ferry-returns-to-the-island', 'The ferry returns to the island after eleven years', 'A twelve-car ferry starts running again in May, and the island''s one shop is already ordering more ice cream.', 'For eleven years the only way across was the long road round the creek. The new boat carries twelve cars and makes the crossing in nine minutes. Islanders say it changes what a school morning looks like.', 'The county votes on a winter timetable in September. Fares stay at four dollars until then.', 'maya-okafor', true, 'Nine minutes instead of forty', 4, 'News', 1),
  ('oyster-season-opens-early', 'Oyster season opens two weeks early', 'Cold water and a strong spat set mean the tongs come out before the leaves turn.', 'Watermen on the lower river reported the best survey counts in a decade. The early opening covers public bars only; leased beds follow their own calendar.', 'Restaurants expect local oysters on the menu by the first weekend of October.', 'daniel-reyes', true, 'The best survey counts in a decade', 3, 'News', 2),
  ('the-bakery-that-never-closes', 'The bakery that never closes', 'Three sisters, two ovens and a line out the door at four in the morning.', 'It started as a way to feed the night shift at the boatyard. Twenty years on, the sisters bake nine hundred rolls a night and know most customers by their order.', 'A second counter opens by the marina this summer, with the same hours.', 'priya-nair', true, 'Nine hundred rolls a night', 5, 'Feature', 3),
  ('school-board-backs-later-start', 'School board backs a later start for high schools', 'Classes would begin at 8:45 from next fall if the bus plan holds together.', 'The board voted five to two after a year of surveys. Parents of younger children asked for the change to be phased in, and the board agreed to a one-year trial.', 'Bus routes are published in June, and families can comment until the end of July.', 'maya-okafor', false, 'A one-year trial from next fall', 3, 'News', 4),
  ('boatyard-hires-apprentices', 'The boatyard is hiring apprentices again', 'Six paid places for people who want to learn to build in wood.', 'The yard stopped training in 2009 when orders dried up. A run of restoration work has brought them back, and the foreman wants people who can sharpen a plane.', 'Applications close at the end of the month; no experience is asked for.', 'daniel-reyes', false, 'Six paid places, no experience needed', 4, 'Feature', 5),
  ('farmers-market-moves-indoors', 'The farmers market moves indoors for winter', 'The old tobacco barn takes forty stalls from November to March.', 'Stallholders asked for a roof after two seasons of washed-out Saturdays. The barn has parking for two hundred cars and a wood stove at each end.', 'The first indoor market is the Saturday after Thanksgiving.', 'priya-nair', false, 'Forty stalls under one roof', 2, 'News', 6),
  ('a-walk-along-the-old-rail-line', 'A walk along the old rail line', 'Seven flat miles, three trestles and one very good sandwich stop.', 'The trail follows the bed of a railway that carried tobacco to the wharf until 1954. It is flat enough for a pushchair and shaded for most of its length.', 'A two-mile extension to the state park opens next spring.', 'daniel-reyes', false, 'Seven flat miles and three trestles', 6, 'Feature', 7),
  ('the-lighthouse-keepers-log', 'What the lighthouse keeper wrote down', 'A logbook found in an attic records forty years of weather, wrecks and visitors.', 'The entries run from 1887 to 1926 in the same careful hand. The historical society is scanning every page and asking readers to help read the hard ones.', 'The first hundred pages go online in the new year.', 'maya-okafor', false, 'Forty years in one careful hand', 7, 'Feature', 8),
  ('crab-cakes-ranked', 'Eleven crab cakes, ranked', 'We ate them so you can argue about them.', 'The rules were simple: no filler you can see, no sauce on top, and it has to hold together on the fork. Two places tied for first, which settled nothing.', 'Tell us who we missed; a second round is planned for July.', 'priya-nair', false, 'Two places tied for first', 5, 'Opinion', 9),
  ('new-life-for-the-old-cinema', 'New life for the old cinema on Main Street', 'A volunteer group has the keys and a plan for 180 seats.', 'The building has been dark since 2011. The group has raised enough for a new roof and wants to show films on Fridays and host bands on Saturdays.', 'Doors open for a first look during the autumn street fair.', 'priya-nair', false, 'Films on Fridays, bands on Saturdays', 3, 'News', 10),
  ('kayaking-the-back-creeks', 'Kayaking the back creeks at high tide', 'Where to put in, when to go, and how not to get stuck in the mud.', 'The creeks behind the point are only deep enough for two hours either side of high water. Go early for herons and the chance of an otter.', 'A marked paddling route with three landing spots is due by summer.', 'daniel-reyes', false, 'Two hours either side of high water', 4, 'Feature', 11),
  ('hardware-store-turns-100', 'The hardware store on the corner turns 100', 'Four generations, one counter and a drawer of keys nobody can identify.', 'The family still cuts glass and mixes paint by eye. They say the secret is selling one screw at a time to people who only need one.', 'A birthday open house is planned for the first Saturday in June.', 'maya-okafor', false, 'One screw at a time', 4, 'Feature', 12)
) as v (slug, title, excerpt, body, next, author, featured, subtitle, minutes, kind, days_ago)
on conflict do nothing;

insert into cl_entries (id, content_type_id, slug, title, excerpt, body, status, published_at) values
  (md5('cl:entry:about')::uuid, md5('cl:type:page')::uuid, 'about', 'About', 'Who we are and how to reach us.', E'The Tidewater Ledger is a demo magazine. Everything here was made up to show what the site can do.\n\n## Write to us\n\nReplace this page with your own words from the admin screens.', 'published', now()),
  (md5('cl:entry:contact')::uuid, md5('cl:type:page')::uuid, 'contact', 'Contact', 'How to send us a tip.', 'Tips, corrections and letters are welcome. This page is demo content.', 'published', now())
on conflict do nothing;

insert into cl_entry_terms (entry_id, term_id)
select md5('cl:entry:' || v.entry)::uuid, md5('cl:term:' || v.tax || ':' || v.term)::uuid
from (values
  ('ferry-returns-to-the-island', 'category', 'news'), ('ferry-returns-to-the-island', 'tag', 'waterfront'),
  ('oyster-season-opens-early', 'category', 'news'), ('oyster-season-opens-early', 'tag', 'oysters'), ('oyster-season-opens-early', 'tag', 'waterfront'),
  ('the-bakery-that-never-closes', 'category', 'food'), ('the-bakery-that-never-closes', 'tag', 'small-business'),
  ('school-board-backs-later-start', 'category', 'news'), ('school-board-backs-later-start', 'tag', 'schools'),
  ('boatyard-hires-apprentices', 'category', 'business'), ('boatyard-hires-apprentices', 'tag', 'waterfront'), ('boatyard-hires-apprentices', 'tag', 'small-business'),
  ('farmers-market-moves-indoors', 'category', 'business'), ('farmers-market-moves-indoors', 'tag', 'weekend'),
  ('a-walk-along-the-old-rail-line', 'category', 'outdoors'), ('a-walk-along-the-old-rail-line', 'tag', 'weekend'), ('a-walk-along-the-old-rail-line', 'tag', 'history'),
  ('the-lighthouse-keepers-log', 'category', 'culture'), ('the-lighthouse-keepers-log', 'tag', 'history'),
  ('crab-cakes-ranked', 'category', 'food'), ('crab-cakes-ranked', 'tag', 'weekend'),
  ('new-life-for-the-old-cinema', 'category', 'culture'), ('new-life-for-the-old-cinema', 'tag', 'history'),
  ('kayaking-the-back-creeks', 'category', 'outdoors'), ('kayaking-the-back-creeks', 'tag', 'waterfront'),
  ('hardware-store-turns-100', 'category', 'business'), ('hardware-store-turns-100', 'tag', 'small-business'), ('hardware-store-turns-100', 'tag', 'history')
) as v (entry, tax, term)
on conflict do nothing;

insert into cl_menus (id, slug, name) values
  (md5('cl:menu:main')::uuid, 'main', 'Main menu'),
  (md5('cl:menu:footer')::uuid, 'footer', 'Footer menu')
on conflict do nothing;

insert into cl_menu_items (id, menu_id, label, url, position)
select md5('cl:item:' || v.menu || ':' || v.url)::uuid, md5('cl:menu:' || v.menu)::uuid, v.label, v.url, v.position
from (values
  ('main', 'Home', '/', 0), ('main', 'News', '/category/news', 1), ('main', 'Business', '/category/business', 2),
  ('main', 'Culture', '/category/culture', 3), ('main', 'Food', '/category/food', 4), ('main', 'Outdoors', '/category/outdoors', 5),
  ('main', 'Search', '/search', 6),
  ('footer', 'About', '/about', 0), ('footer', 'Contact', '/contact', 1)
) as v (menu, label, url, position)
on conflict do nothing;

insert into cl_layouts (id, page_type, name, sections) values
  (md5('cl:layout:home')::uuid, 'home', 'Front page', '[
    {"id": "featured", "kind": "featured-grid", "style": "retro", "title": "Top stories", "count": 3},
    {"id": "latest", "kind": "latest-list", "style": "none", "title": "Latest", "count": 6},
    {"id": "news", "kind": "category-block", "style": "flat", "title": "News", "term": "news", "count": 3},
    {"id": "food", "kind": "category-block", "style": "glass", "title": "Food", "term": "food", "count": 3},
    {"id": "outdoors", "kind": "category-block", "style": "flat", "title": "Outdoors", "term": "outdoors", "count": 3}
  ]'),
  (md5('cl:layout:post')::uuid, 'post', 'A post', '[
    {"id": "header", "kind": "post-header", "style": "flat"},
    {"id": "body", "kind": "post-body", "style": "none"},
    {"id": "details", "kind": "post-details", "style": "retro", "title": "Story details"},
    {"id": "related", "kind": "related-posts", "style": "none", "title": "More like this", "count": 3}
  ]'),
  (md5('cl:layout:page')::uuid, 'page', 'A page', '[
    {"id": "header", "kind": "post-header", "style": "none"},
    {"id": "body", "kind": "post-body", "style": "none"}
  ]'),
  (md5('cl:layout:category')::uuid, 'category', 'A category', '[
    {"id": "header", "kind": "archive-header", "style": "retro"},
    {"id": "list", "kind": "archive-list", "style": "none"}
  ]'),
  (md5('cl:layout:tag')::uuid, 'tag', 'A tag', '[
    {"id": "header", "kind": "archive-header", "style": "flat"},
    {"id": "list", "kind": "archive-list", "style": "none"}
  ]'),
  (md5('cl:layout:author')::uuid, 'author', 'An author', '[
    {"id": "header", "kind": "archive-header", "style": "glass"},
    {"id": "list", "kind": "archive-list", "style": "none"}
  ]'),
  (md5('cl:layout:search')::uuid, 'search', 'Search', '[
    {"id": "form", "kind": "search-form", "style": "flat", "title": "Search"},
    {"id": "results", "kind": "archive-list", "style": "none"}
  ]'),
  (md5('cl:layout:not-found')::uuid, 'not-found', 'Page not found', '[
    {"id": "message", "kind": "message", "style": "retro", "title": "We could not find that page"},
    {"id": "latest", "kind": "latest-list", "style": "none", "title": "Read something else", "count": 3}
  ]')
on conflict do nothing;

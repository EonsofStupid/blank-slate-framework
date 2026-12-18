# Rules inside src/lib/coldlight/

Adds to the root rules; repeats none of them. Overview: [README.md](README.md).

- Child folders import only from the ones before them: generated, resolver, primitives, components, patterns, templates.
- A component takes data through props. It never fetches, and never imports a feature or a route.
- Colors, type, spacing and shadows come from generated tokens. Tailwind classes here are for layout only.
- Nothing in `generated/` is edited by hand.

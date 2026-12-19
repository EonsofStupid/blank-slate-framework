<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0020: A deployed site stands alone (ADR-PLATFORM-001)

Date: 2026-12-19
Status: accepted, by the owner's instruction and approval of the Pass 3c plan

## Decision

- Each deployed site has its own database and its own instance. Sites are not tenants of one shared database or one shared app.
- A site is linked to a multi-site dashboard, which is where its owner sees and manages it beside their other sites.
- The owner of a site can disconnect it from the dashboard. A disconnected site keeps running on its own database and instance.
- A site imports nothing from the factory (what builds sites) or from ops (the management plane). The link is an outside connection, not a code dependency.

## Why

A site that shares a database or code with the platform cannot leave it. Separate databases and instances make the worst failure one site wide, and make "disconnect" a matter of removing a link.

## Invariants

- No site reads or writes another site's database.
- Removing the factory and ops from a site's package leaves it building and running.

## Not built

Nothing: no dashboard, no link, no site package, no factory or ops folder. This decision settles the model only.

## Checks

None yet; the import rule is guidance. No such folder exists, so there is nothing to check. The check is item 26 in [the parking lot](../parking-lot.md) and is written with the first of those folders.

## Supersedes

Parking-lot item 5 (where a newly built site lives). Lovable hosting stays supported: [hosting and providers](../specs/hosting-and-providers.md).

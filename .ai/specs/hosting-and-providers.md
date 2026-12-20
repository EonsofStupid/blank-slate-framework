<!-- kind: spec | parent: ../MAP.md | owner: owner | status: guidance -->

# Hosting and provider catalogs

Direction stated by the owner on 2026-12-18. Nothing here is built except the self-hosted server below. No product names appear in these contracts.

## Hosts

- Lovable is always a supported host. It is built in and is never optional.
- Other hosts are reached by deploying the prepared GitHub package to a service that was pre-configured through that service's connector, driven by a workflow.

```text
this project  --sync-->  GitHub repository  --workflow-->  pre-configured host
      |                                                         ^
      +--publish--> Lovable hosting (always)        connector holds the credentials
```

## A server you own

Built for one site: a Node build, a health route, a Postgres provider and a `deploy/` folder for Ubuntu. How: [self-hosting](self-hosting.md). It is run by hand on the server; no connector or workflow deploys it yet.

## Sites

Decided in [decision 0020](../decisions/0020-site-isolation.md): each deployed site has its own database and its own instance, is linked to a multi-site dashboard, and can be disconnected by its owner. Nothing is built for it.

## Provider catalogs, in the owner's order

| #   | Catalog        | Example operations (not a contract yet)               |
| --- | -------------- | ----------------------------------------------------- |
| 1   | Email and SMS  | send a message, read delivery status                  |
| 2   | Domain and DNS | check a name, create and change records               |
| 3   | Host           | create a site, deploy a build, read status, roll back |
| 4   | AI             | generate text (`aiAdapter` already exists)            |

Each catalog repeats the adapter shape from [`.ai/specs/adapters.md`](adapters.md): one contract, one factory, several providers, one contract test suite every provider must pass.

## What must be true before any of this is built

These are facts about the tools, written here so the design does not assume them away:

- **The build is host-specific.** This project's build targets Lovable's hosting (Cloudflare Workers) by default. Another host needs its own build target, and server code that works on one runtime can fail on another. "The same package everywhere" has to be proven per host, not assumed.
- **A connector is the builder's own account.** A connector linked to this project lets the app act with the workspace owner's credentials. A person using the platform to deploy their own site to their own account needs per-user authorization instead. Which of the two is meant decides the design.
- **Deploying is usually the host's job, not ours.** The common practice is that the host builds from the GitHub repository on every push, or a GitHub Actions workflow deploys it. A host provider would then configure that link once, rather than upload builds itself.
- **Email from the app's own domain** has a Lovable-managed path already. A third-party email provider is an addition to it, not a replacement, unless the owner says otherwise.

Open questions are items 7, 8 and 9 in [`.ai/parking-lot.md`](../parking-lot.md).

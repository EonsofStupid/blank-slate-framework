# deploy/

Job: everything an Ubuntu server needs to run this app with its own Postgres. Nothing here is used by Lovable's hosting. How it fits together: [self-hosting](../.ai/specs/self-hosting.md).

| File                        | Does                                                                          |
| --------------------------- | ----------------------------------------------------------------------------- |
| `postgres/setup.sh`         | Creates the database and its role, runs the migrations, prints `DATABASE_URL` |
| `postgres/migrate.sh`       | Applies the migrations that have not run yet                                  |
| `postgres/migrations/*.sql` | The tables. Every table is prefixed `cl_`                                     |
| `env.example`               | Every setting the server reads, with placeholders                             |
| `install.sh`                | Builds for Node, installs the service and the nginx site, starts them         |
| `systemd/app.service`       | The service, filled in by `install.sh`                                        |
| `nginx/site.conf`           | The reverse proxy, filled in by `install.sh`                                  |

## First install

```text
sudo apt-get install -y postgresql git
git clone <your repository> && cd <its folder>
sudo deploy/postgres/setup.sh              # prints DB_PROVIDER and DATABASE_URL
sudo mkdir -p /etc/site && sudo cp deploy/env.example /etc/site/env
sudo nano /etc/site/env                    # paste DATABASE_URL, pick the stage
sudo SERVER_NAME=example.com deploy/install.sh
sudo certbot --nginx -d example.com        # HTTPS
```

## Update

```text
git pull
sudo DATABASE_URL=... deploy/postgres/migrate.sh   # only when a migration was added
sudo SERVER_NAME=example.com SKIP_PACKAGES=1 deploy/install.sh
```

## Rules

- No filled-in environment file, password or key is committed. Check: `src/test/governance/self-hosted.test.ts`.
- A new setting the server reads gets a line in `env.example`.
- A new table is a new migration file, prefixed `cl_`; an applied migration is never edited.
- Names stay generic (`site`): set `APP_NAME`, `DB_NAME` and `DB_USER` to rename.

What has and has not been run for real: [the server parking lot](../.ai/parking-lot-server.md).

## Content

`postgres/migrations/0002_cms.sql` creates the site's tables and `postgres/seed.sh` fills them with the demo magazine; both can be run again. `0003_site_owner.sql` reserves the first administrator atomically. `supabase/access.sql` and `supabase/owner-access.sql` supply the Supabase-only access rules. A self-hosted production site has no sign-in yet: see item 50 in [the magazine parking lot](../.ai/parking-lot-magazine.md).

<!-- kind: decision | parent: README.md | owner: owner | status: accepted -->

# 0002: What was kept from the platform scaffold

Date: 2026-12-18
Status: accepted

The scaffold as received is listed in `docs/architecture/scaffold-inventory.md`.

## Removed

- shadcn/ui: `components.json`, all 46 files in `src/components/ui`, `src/hooks/use-mobile.tsx`, `src/lib/utils.ts`.
- Its packages: every `@radix-ui/*`, class-variance-authority, clsx, tailwind-merge, tw-animate-css, cmdk, vaul, sonner, lucide-react, embla-carousel-react, input-otp, react-day-picker, react-resizable-panels, recharts, react-hook-form, @hookform/resolvers, date-fns.
- Zod (replaced by ArkType, decision 0003).
- ESLint and Prettier with their configs and plugins (replaced by Biome).
- The borrowed color theme in `src/styles.css`, the template README files and the placeholder home page.

## Kept, and why

| File                                                                                                                       | Why                                                                   |
| -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `src/router.tsx`, `src/routes/__root.tsx`, `src/routes/index.tsx`, `src/routeTree.gen.ts`                                  | Required by TanStack Start                                            |
| `src/server.ts`, `src/start.ts`, `src/lib/error-page.ts`, `src/lib/error-capture.ts`, `src/lib/lovable-error-reporting.ts` | Platform error handling and request protection for the hosted runtime |
| `vite.config.ts`, `tsconfig.json`, `bunfig.toml`, `bun.lock`                                                               | Build and install configuration the platform expects                  |
| `vitest.config.ts`, `src/test/setup.ts`, `src/test/app-routing.test.tsx`                                                   | Test runner, reused                                                   |
| `@tanstack/react-query`                                                                                                    | Used by the root layout and the platform's data-loading convention    |
| Tailwind v4                                                                                                                | Styling engine, with an empty theme                                   |
| `public/favicon.ico`, `public/robots.txt`                                                                                  | Harmless defaults until branding exists                               |

## Enforcement

`src/test/governance/blank-start.test.ts` fails if any removed file or package returns.

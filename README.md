# Zomato Lite — Ludhiana Burrito

A small educational Next.js 15 application based on the provided BRD. Two screens, two REST APIs, and exactly two PostgreSQL tables. The design is a restrained, mobile-first original implementation.

## Run locally

Requires Node.js 20+ and npm.

1. Run `npm ci`.
2. Create a fresh Neon project. Copy `.env.example` to `.env.local`, and replace its placeholder with the new database connection string. Never commit this file or share a database password.
3. Run `npm run db:setup` against an empty database. This seeds one restaurant and three reviews. Existing tables are protected from accidental overwrite.
4. Run `npm run dev` and open http://localhost:3000.

`/restaurant/1` shows the restaurant and reviews; `/review/1` allows submission.

## Verify

```sh
npm test
npm run typecheck
npm run build
curl -i http://localhost:3000/api/restaurants/1
curl -i http://localhost:3000/api/restaurants/999
curl -i -X POST http://localhost:3000/api/reviews -H 'Content-Type: application/json' -d '{"restaurantId":1,"rating":5,"comment":"Great"}'
curl -i -X POST http://localhost:3000/api/reviews -H 'Content-Type: application/json' -d '{"restaurantId":1,"rating":500,"comment":"Great"}'
curl -i -X POST http://localhost:3000/api/reviews -H 'Content-Type: application/json' -d '{"restaurantId":1,"rating":4,"comment":"   "}'
curl -i -X POST http://localhost:3000/api/reviews -H 'Content-Type: application/json' -d '{"restaurantId":999,"rating":4,"comment":"Great"}'
curl -i http://localhost:3000/api/restaurants/1
```

Tests run SQL on a temporary test-only PostgreSQL engine (PGlite); production uses Neon through its serverless driver. Tests do not touch production data.

## Deploy

Rotate any credentials previously pasted into the BRD. Create or use your GitHub repository, commit the source without `.env.local`, and push using your normal authenticated Git client. Import the repository in Vercel as a Next.js project, add `DATABASE_URL` as a secret environment variable, then deploy. Without it, APIs return a 500 error. Once online, repeat the invalid-rating curl test against the live URL; HTTP 400 must be returned. Avoid committing secrets to Git.

## Where logic lives

| Path | Layer | Purpose |
| --- | --- | --- |
| app/restaurant/[id]/page.tsx | Frontend | Renders the restaurant API response, latest review and older reviews. |
| app/review/[restaurantId]/page.tsx | Frontend | Collects stars and comments and submits them. |
| app/page.tsx | Frontend | Redirects to the restaurant page. |
| app/layout.tsx, app/globals.css | Frontend | Shared layout and original styling. |
| app/api/reviews/route.ts | Backend | POST reviews, status codes and errors. |
| app/api/restaurants/[id]/route.ts | Backend | GET restaurant details. |
| lib/reviews.ts | Backend | Validation, insert, AVG, COUNT and chronological ordering. |
| lib/contracts.ts | Backend | Shared API types. |
| lib/db.ts | Database | Neon connection and parameterized raw SQL. |
| db/schema.sql, db/seed.sql | Database | Defines two tables and seeds facts. |
| scripts/setup-db.mjs | Database | Safely initializes a new database. |
| tests/reviews.test.ts | Backend | Tests SQL logic, validation and empty results. |
| package.json, package-lock.json, tsconfig.json, next-env.d.ts, next.config.ts, postcss.config.mjs, tailwind.config.ts | Config | Runtime, TypeScript and styling setup. |
| .gitignore, .env.example | Config | Protects credentials and documents required settings. |
| README.md | Deployment | Setup, validation and deployment instructions. |

The database stores facts only. The average and count are computed by SQL every time the restaurant API is called. The frontend simply prints `restaurant.averageRating`.

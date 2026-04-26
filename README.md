# SVS Commit Ticker

A live scrolling ticker that streams the latest GitHub commits across all your repos — formatted like a stock ticker. Each entry shows the repo name, commit SHA, message, and author. Hovering pauses the scroll.

## Stack

- Next.js 15 / TypeScript
- GitHub REST API
- CSS keyframe animation (no JS animation library needed)

## Setup

```bash
cp .env.local.example .env.local
# Fill in GITHUB_TOKEN and GITHUB_REPOS in .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Description |
|----------|-------------|
| `GITHUB_TOKEN` | Personal access token — `read:public_repo` scope is enough |
| `GITHUB_REPOS` | Comma-separated `owner/repo` pairs, e.g. `acme/web,acme/api` |

## How the ticker works

- `/api/commits` fetches the 5 most recent commits from each repo in `GITHUB_REPOS`, merges and sorts them by date, and returns up to 30 total.
- `CommitTicker` duplicates the array and applies `translateX(-50%)` CSS animation — when it scrolls exactly one full set it snaps back seamlessly to the start.
- Animation duration scales with commit count: `max(30, count × 6)` seconds.
- `onMouseEnter` sets `animationPlayState: paused`; `onMouseLeave` resumes.
- The API is refetched every 60 seconds via `setInterval`.

## Add to SVS Headquarters

1. Copy these two files:
   - `components/CommitTicker.tsx` → `SVS Headquarters/components/CommitTicker.tsx`
   - `app/api/commits/route.ts` → `SVS Headquarters/app/api/commits/route.ts`

2. **Modify the API route for SVS HQ** — instead of reading `GITHUB_REPOS` from env, query your Supabase `projects` table for `github_repo_url` values:
   ```ts
   // Replace the env-var section with:
   import { createClient } from '@/lib/supabase/server'
   const supabase = createClient()
   const { data } = await supabase.from('projects').select('github_repo_url').not('github_repo_url', 'is', null)
   const repos = data?.map(p => p.github_repo_url.replace('https://github.com/', '')) ?? []
   ```

3. Add the Tailwind animation to `SVS Headquarters/tailwind.config.ts`:
   ```ts
   animation: { ticker: 'ticker 60s linear infinite' },
   keyframes: {
     ticker: {
       '0%':   { transform: 'translateX(0)' },
       '100%': { transform: 'translateX(-50%)' },
     },
   },
   ```

4. Add `<CommitTicker />` wherever you want it (e.g. bottom of the public layout, or the homepage).

5. Set `GITHUB_TOKEN` in SVS HQ's `.env.local`.

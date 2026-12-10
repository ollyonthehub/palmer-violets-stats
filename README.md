# V63 — December Results Data Sync Fix

This release fixes an **update-only packaging issue**: the V62 update-only download did not include the refreshed match data. The full V62 website did have the correct data; V63 puts the complete database into **both** downloads.

## Important — upload ALL these files to the website root

- `index.html`
- `app.js`
- `style.css`
- `data.js`
- `data.json`

Replace the existing files of the same name on GitHub (do not put the files inside an additional nested folder). Commit/deploy the changes, then reload the website. The `index.html` references versioned scripts and stylesheet (`?v=63`) to bypass stale browser caches.

The updated database includes 58 played matches, 271 Palmer Violets goals, 9 upcoming fixtures, the 4 December HBC results and the 8 December WW Mixed results, including Cayden Steffener's two goals vs Straight Outta Warkworth. The Guess the Player game, all career insights, legacy numbers, images and other site features remain intact.

---

# Palmer Violets — V61: Player Career Insights (10 December 2026)

Based on V60. Adds a prominent, responsive **Career Insights** section to every player profile, without altering underlying match data:

- **Hat-tricks:** matches scoring 3 or more goals (not just exactly 3).
- **Favourite teammate:** other player with the greatest number of **shared recorded appearances**; ties broken alphabetically by first name, then full name; clickable profile link.
- **Favourite competition:** most career goals in a competition, with appearances as the first tie-breaker, then competition name. Tournaments use their actual distinct event competition names. Players with no goals still get the most-played competition.
- **Braces:** games with exactly 2 goals; **Scoring games:** games scoring at least once; **Best scoring game:** largest recorded goals tally in one match, linking to the match details (most recent when tied).
- Career Insights always use all seasons and competitions including tournament matches, independent of page filters. The existing performance metrics and match history keep their existing season and competition filters.
- All figures calculate from the existing match archive; no manually maintained player stats, data duplicates, or double-counted games.

Existing profiles, records, legacy register, 58 matches, 271 total team goals, 9 future fixtures, 33 MVP votes and tournament features are preserved.

## Deploy update-only

Replace **app.js** and **style.css** in the V60 site. README.md is optional.

## V62 — Guess the Player

The new **Guess the Player** page uses a five-guess, five-clue game drawn exclusively from the existing verified archive. It uses career, season, competition, teammate, goalscoring, match, debut, legacy and shirt-number information. A wrong guess reveals the next clue; a correct guess wins. Search or click a player to select, then submit. Incorrect names are disabled for the rest of the round. At the end the full player and player-profile link are revealed, and another round can begin. The game tracks wins and streaks in memory for the current browsing session. No club data was modified.

## V53 — Bigger Legacy Number Player Grid (2 December 2026)

- Replaced the Records → Legacy Numbers table with a responsive portrait-card **grid** (multiple cards per row on desktop and phones where practical).
- Each card displays a **much larger player photo** (or player initials for anyone without a portrait), an oversized **legacy number**, player name, debut date and first opponent.
- Each card remains clickable to open its player profile. The approved first-nine ordering and all 33 legacy numbers are unchanged.
- This is a **presentation-only update**, with zero changes to match results, statistics, awards, fixtures, tournament records or player identities.
- To install V53 Update Only over V52, replace **app.js** and **style.css**. README.md is optional.

---

## V52 — Founding Nine Legacy Numbers (2 December 2026)

- **Manual, club-approved founding nine order:** #1 Connor Passingham, #2 Oliver Graham (Olly), #3 Jamison Lawrence (Jamo), #4 Will Turner, #5 Max Boundy, #6 William Healey, #7 Joy Alinese, #8 David Kim, #9 Deja Pareta.
- All legacy assignments **#10 through #33 remain unchanged**. For all other players debuting on the same day, the first-name alphabetical tie-break continues to apply.
- The Records page explanatory note now explicitly recognises this exception; individual player profiles automatically display the new assigned number.
- All 54 match records, 265 team goals, 13 upcoming fixtures, 33 men's MVP votes, player statistics, tournament history and other website features remain unchanged.
- To install V52 Update Only over V51, replace **app.js, data.json and data.js**; README.md is optional. No CSS or image files need replacing.

---

## V51 — Club Legacy Numbers (2 December 2026)

- **Every player has a permanent legacy number**, starting at #1 for the earliest club debutant, with an approved manual order for the nine founding players from 5 November 2024, and first-name alphabetical order (then full name) for all other same-day debutants.
- 33 historical debutants currently have verified numbers (#1 Connor Passingham through #33 Leo Cunneen). The authoritative numbers are stored in `data.json` as `legacyNumbersByPlayer` and mirrored in `data.js`.
- **Player profiles** show three facts: club debut, illustrated shirt number, and legacy number (linked to Records).
- **Records** contains the complete, numbered legacy register with portraits, debut dates, first recorded opponents, and clickable player rows.
- Numbers remain attached to the original player even if earlier match records are corrected. A new player who has an appearance but no stored legacy number is allocated the next available number automatically when the website renders. When committing a new debutant, add their number to `legacyNumbersByPlayer` in `data.json` to lock it in permanently; regenerate `data.js`. If historical data is corrected in a way that changes the true order of debuts, resolve the numbering deliberately rather than silently renumbering existing legacy players.
- Legacy numbers are an all-time register; season and competition filters do not change them. The current register comes from the **recorded archive** and is not a claim about unrecorded early club members.
- Install the Update Only ZIP over **V50**: replace `app.js`, `style.css`, `data.json`, `data.js`; README optional.
- All match, player, tournament, MVP and fixture data are unchanged other than adding the new `legacyNumbersByPlayer` field.

---

## V50 — Tournament match order correction (2 December 2026)

- Albany matches are ordered by their play sequence: Group Games 1–4, Plate quarter-final, Plate semi-final.
- Correction confirmed: there were **four**, not five, group games. There is no missing match; all six tournament results are included.
- Match archive, 2026/27 results and player match-history views use the explicit sequence for same-day tournament games (latest first in reverse-chronological views; earliest first on the tournament page). Winning-streak calculations also respect the sequence.
- The six recorded match results remain six; all previous career/season stats, goals, MVP and tournament honours are preserved.
- To install V49 Update Only over V48, replace **app.js**, **style.css**, **data.js** and **data.json**. README.md is optional.

---

## V48 — Player Match History goals column (2 December 2026)

- Added **GOALS** between COMPETITION and MOTM on individual player profiles’ Match History tables only.
- Every ⚽ icon represents **one goal scored by that player in that game**. Games with no goals leave the column empty.
- All six player-match-history columns share the available width evenly; DATE and SCORE are aligned to the outside edges and the middle four columns are centred.
- On small screens the player-match-history list uses responsive cards with a dedicated goals field; on compact desktop/tablet widths the table can scroll within its panel if required.
- No result, player, league, tournament, fixture, MVP vote or statistics data has changed from V47.
- To install the update-only ZIP on an existing V47 site: replace **app.js** and **style.css**. README.md is optional.

---

# Palmer Violets — Statistics Website

A read-only, responsive static website for Palmer Violets FC historical stats.

## Open locally

Double-click `index.html` in your browser. No installation or server is required.

## Deploy

Upload the contents of this folder to a static website host such as Netlify, GitHub Pages or Vercel. No build step is required.

## Pages

- Overview — combined stats, recent matches, leaders
- Match archive — filter by season and competition; click for goalscorers and line-up
- Players — search and view individual stats and season/competition splits
- Records — rankings, highest-scoring matches and head-to-head opponent profiles
- Seasons — season cards and separate competition context
- Awards — Player of the Season, Goal of the Season and Top Scorer by season

## Updating data

The website is deliberately **read-only**. Add or amend verified match records in `data.json` and regenerate `data.js` with this command (from the folder):

```bash
python -c "from pathlib import Path; p=Path('.'); (p/'data.js').write_text('window.PV_DATA='+ (p/'data.json').read_text()+';\\n')"
```

A match has a unique ID, season, competition, phase, date, opponent and opponentId, GF, GA, ownGoals and a list of players (`name`, `goals`, `motm`). Shared MOTM credits are **1 for each player**. Do not assign goals for opposition own goals to a player. A missing award is represented by no player with `motm:1`; when MOTM is still unconfirmed, include `motmStatus:'unconfirmed'`.

### Sources and limitations

- 2024/25: WW Mixed (20 audited matches)
- 2025/26: HBC Men's (14 audited matches, with league/finals only as phases)
- 2026/27: HBC Men's (1 audited match), HBC Mixed (1 audited match), WW Mixed (no recorded matches yet)
- HBC Mixed Running on Prosecco took place on 16 October 2026 (same day as Rushed Intercourse); Cayden Steffener was MOTM.
- The unnamed goalkeeper vs HOTShots is omitted from player stats on request.
- Historic opponents The Playful Puppies / Funky Eh are merged under one opponent ID.
- Assists are not tracked.

No admin panel, log-in or on-site data entry is included.

## Updating season awards

The `awards` object in `data.json` contains one entry per season. `playerOfTheSeason` and `goalOfTheSeason` are left `null` until the winners are supplied; do **not** invent winners. The goal award can be a name string or an object such as `{"player": "Example Player", "description": "vs Example FC"}`. Top Scorer is calculated automatically from match goals (including League and Finals together in the same competition). Current-season Top Scorer is labelled provisional. Once awards are updated, regenerate `data.js` using the command above.

## Confirmed historical award winners

- 2024/25: Player of the Season — Oliver Graham; Goal of the Season — Max Boundy vs Kiri Crew.
- 2025/26: Player of the Season — Fabiano Jesus; Goal of the Season — Connor Passingham vs Diddy Dribblers FC.
- Goal of the Season text uses the provided award description; historical archive retains its existing opponent label.


V5 branding update: official provided Palmer Violets circular badge replaces the square PV icon, appears on homepage, and supplies website favicons. All stats and navigation remain unchanged.

## Upcoming fixtures
Upcoming fixtures are read-only and defined in `data.json` / `data.js` under `upcomingFixtures`. The Overview and Match Archive show their fixture cards; they do not affect completed-match statistics. If the opponent exists in the historical match database, an H2H summary appears. If there is no prior record, no H2H summary is displayed.

Current upcoming fixtures (16 November 2026): four fixtures on 17 and 20 November. The 13 November matches have been completed, and the previously cancelled 6 November fixtures were removed.


## V12 — Responsive / QA pass (4 November 2026)

- Records boards stay fully visible without horizontal scrolling: true two-column tables, compact numbers, wrapping names, responsive 3-column desktop / stacked tablet and phone presentation.
- All six sections reflow for narrow screens, including wrap-around mobile navigation and card-based statistics tables.
- Player summary totals use the selected player's record (not the first player in the aggregate).
- Opponent profiles respect the active season and competition filters.
- Unknown match dates sort after dated fixtures; season goals display is calculated from the underlying match records.
- Audited data unchanged: 36 matches, 28 players, 163 credited player goals + 1 own goal.
- Automated JavaScript syntax/data-integrity/page-render checks pass.
- A visual cross-browser screenshot check could not be completed in the build environment; review on actual mobile and desktop after deployment.

### Updating GitHub from V11

Replace only `app.js` and `style.css` in your repository (both files are included in the V12 update-only ZIP). No match or player data changed.


## V13 — 2026/27 hub

Added seventh tab 2026/27, with 2026/27 fixtures, 2026/27 results, and top-10 goals/appearances/MOTM tables. Competition dropdown filters all 2026/27 content. Upcoming fixtures moved from Overview and Match Archive. All-time Records remain separate.

### Version 14: Full competition names
All competition labels and filters use Warkworth Mixed, Hibiscus Coast Mens and Hibiscus Coast Mixed. The match data and builder are updated consistently.


## Version 16 — No-scroll leaderboards and gold leaders

The 2026/27 and Records leaderboards now use fixed two-column list rows (player, relevant stat) rather than tables that force horizontal scrolling. The top-ranked player in each leaderboard has a gold name and tally; equal totals are ordered alphabetically by first name. No match data changed in this release. To update an existing GitHub deployment, replace only `app.js` and `style.css`.


### Player portraits (V17)

Approved portraits are stored as web-optimised WebP files under `images/players/` as `pfp-*.webp`.
The `playerPortraits` mapping in `app.js` associates each confirmed player name with a portrait.
For other players the website automatically displays their initials over a matching lavender/pink background.
When adding new portraits, keep a square crop and add the relative path `images/players/pfp-name.webp` to the map; no match statistics need to change.

### V18 — Player image organisation and fixture date

- The 13 approved WebP portraits now live under `images/players/`; `app.js` uses the new relative paths.
- Running on Prosecco (Hibiscus Coast Mixed, 14–3) was played **16 October 2026**, the same day as Rushed Intercourse. Cayden Steffener was MOTM.
- Updating an existing GitHub repository: upload the complete `images/players/` folder and replace `app.js`, `data.js`, `data.json` and `build_data.py`. To finish tidying, remove the old root-level `pfp-*.webp` images once the site is working.

### V19 changes
The Overview, Records and 2026/27 leaderboards show the approved portrait from `images/players/`, or a lavender initials placeholder when no portrait exists, alongside player name and the relevant tally. The user-facing label for Joy Alinese is **Joy A.**; the canonical underlying name in the match data is preserved for historical continuity.


## 2026/27 MVP tracker (updated V29)

**MVP voting applies only to 2026/27 Hibiscus Coast Mens matches.** Every vote cast for MOTM is one MVP point. The official MOTM award is tracked separately. In Warkworth Mixed and Hibiscus Coast Mixed, one MOTM winner is selected but **no voting points exist**. Never label a Mixed fixture as awaiting MVP votes.

The full-width cumulative MVP line graph on the 2026/27 page shows **Men's competition votes only**, irrespective of the selected competition filter. Only players with at least one vote appear. The chart auto-scales as points increase and groups vote totals by match week.

Votes are stored by Men's match ID under `mvpVotesByMatch` in `data.json` and `data.js`. For a Men's match, a missing entry means votes have not been reported (pending); a missing entry for a Mixed match is expected and not pending. Current records:

- 16 October 2026, Rushed Intercourse: Connor Passingham 5, Fabiano Jesus 4, Cayden Steffener 2.
- 13 November 2026, Optimate Me: Christian Collins 5, Cayden Steffener 5, William Healey 1, Connor Passingham 1.

Men's match details display the fourth `MVP PTS` line-up column and a vote summary. Mixed and historical match details display the original three columns (PLAYER, GOALS, MOTM), with no voting message. The official MOTM trophy remains counted normally across all competitions.

### Vote Breakdown table (formerly V22)

The competition-by-competition Vote Breakdown table has been **removed** at the user's request in V29. The cumulative chart, player portraits and its legend remain. The voting data itself has been retained, so a breakdown can be reintroduced later if desired.

## Match-list MOTM portraits (V23)

Every completed match list now has the columns `DATE`, `OPPONENT`, `COMPETITION`, `MOTM`, `SCORE`. The new MOTM column uses the match record's official `players[].motm` value; it does **not** use cumulative MVP vote points. An award with no recorded recipient shows a dash, and one explicitly marked `motmStatus: 'unconfirmed'` displays `Pending`. If multiple players shared MOTM, their portraits appear together in the cell. Approved photos load from `images/players/`, while players without a photo show the usual lavender initials.

This applies consistently to the Overview recent results, 2026/27 results, Match archive, highest-scoring matches, opponent history and player match history. V23 requires updating only `app.js` and `style.css` from the V22 website; match stats and player image assets did not change.


## V25 — Player debut and 2026/27 shirt numbers

Player profiles now show the player's **club debut**, calculated from their earliest *dated* appearance in the full match archive, not from the current season/competition filter. When players have two games on the same day, the debut date is shared rather than guessing an earlier kick-off. The appearance date updates automatically when older matches are added.

The `shirtNumbersBySeason` object in `data.json` holds season-specific shirt numbers (currently 2026/27). Future seasons can be added as separate keys without overwriting history. The 2026/27 entries are Will Turner #1, Christian Collins #7, Cayden Steffener #11, Connagh Webb #14, Fabiano Jesus #20, William Healey #23, Connor Passingham #26, Oliver Graham #30, Max Boundy #49, Jamison Lawrence #56, Jesse Attwood #64 and Taj Oliver #99. Players without supplied shirt numbers show **Not recorded**.

To update from V24, replace `app.js`, `style.css`, `data.js`, `data.json` and `build_data.py`. `README.md` is updated documentation (optional).


## V26 — 2026/27 illustrated squad shirts

The player profile now shows a small illustrated **back of the 2026/27 Palmer Violets kit** with the relevant squad number, and the season label **2026/27** beneath it. This replaces the text-only shirt-number display. The illustration is derived from the user's approved 14-shirt composite; names, sponsors and extraneous text are not part of the individual graphics. Each shirt is a separate transparent WebP in `images/shirts/2026-27/` to avoid fetching the full composite per player.

Added **Blake Boundy #27** and **Tom Barnett #8** to the season-specific mapping. Existing twelve numbers and all historical match records remain as before. If a player has no 2026/27 number recorded, the profile continues to indicate that no number has been recorded.

**GitHub update from V25:** replace `app.js`, `style.css`, `data.js`, and `data.json`; upload the whole new `images/shirts/2026-27/` folder (14 WebP files). `README.md` is documentation only. No changes to the player portraits or match stats.


## V28 — Week 2 2026/27 results (13 November 2026)

Two fixtures from the prior upcoming schedule are now completed and recorded as `26-3` and `26-4`. Upcoming entries for 13 November were removed.

- **Hibiscus Coast Mixed vs West Orewa Knights:** 5–0 win; 9 players; goals Cayden Steffener ×3, Max Boundy ×1, Taj Oliver ×1. Cayden official MOTM. As a Mixed match, no MVP vote points are awarded; `26-3` correctly has no entry in `mvpVotesByMatch`.
- **Hibiscus Coast Mens vs Optimate Me:** 12–1 win; 9 players; goals Cayden ×4, Oliver Graham ×3, Christian Collins ×3, Connor Passingham ×1, Taj Oliver ×1. MVP votes Christian ×5, Cayden ×5, William Healey ×1, Connor ×1 (12 total). Christian and Cayden were equal leading vote recipients and both have `motm:1` for the match (shared MOTM).
- Original scorer shorthand **“Cp x1”** has been expanded to **Connor Passingham ×1**.
- All player appearances, goals and awards derive from the two new match entries and update existing leaderboards, player profiles, match archive, Records and current-season statistics automatically. The MVP chart derives from the Men’s fixtures in `mvpVotesByMatch`.
- Source builder `build_data.py` updated to preserve these 2026/27 results on data regeneration (requires the original historical XLSX inputs).

**GitHub update from V27:** Replace `data.json`, `data.js` and `app.js` (the latter removes an outdated “two fixtures so far” sentence on the Seasons page). Update `build_data.py` too if you retain the source builder in your repository. No image, HTML or stylesheet change is required.

## V29 — Men's-only MVP voting; breakdown removed

The 2026/27 MVP chart is now labelled HBC Men’s only. The competition breakdown table is removed; the chart and legend are retained. Only Men's matches display MVP points in line-ups, and Mixed match pages never show “votes pending”. The existing 23 points remain unchanged. See the MVP tracker section above for the rules.

**GitHub update from V28:** replace `app.js`, `style.css`, `data.js`, `data.json`, and optionally `README.md`. No images or `build_data.py` changes are required.


## V31 — Week 2 appearance corrections (15 November 2026)

- **HBC Mixed vs West Orewa Knights (`26-3`)**: Jamison Lawrence did **not** appear; Sofia Barnett **did** appear. Corrected total: **9** player appearances. No goals or MOTM changes.
- **HBC Mens vs Optimate Me (`26-4`)**: Jamison Lawrence did **not** appear. Corrected total: **8** player appearances. No goals, MOTM, or MVP vote changes.
- **Sofia Barnett** is the confirmed spelling, replacing the original `Sophia Barnett` in the 16 October Running on Prosecco match (`26-2`) so her two appearances aggregate under one player.
- **Jamison Lawrence** now has 1 HBC Men’s and 1 HBC Mixed appearance in 2026/27 (2 total), both from Week 1. His 2 goals remain from Running on Prosecco.
- **Deploy from V30:** Replace `data.js` and `data.json`. Update `build_data.py` as well to preserve these corrections when regenerating the database. No `app.js`, `style.css`, player portraits, or shirt graphics need changing.


## V32 — 2026/27 Week 3 upcoming fixtures (16 November 2026)

- **Tuesday 17 November · Shoesmith Domain · Warkworth Mixed:** vs Shoesmith United (5:45pm) and Wirtz Case Scenario (6:30pm).
- **Friday 20 November · Stanmore Bay Park:** HBC Mens vs Real Mid (6:00pm) and HBC Mixed vs Bare Biscuits (6:45pm).
- The 2026/27 page shows the four fixtures with their date, venue and kick-off. Fixtures are read-only and do not count towards recorded stats until results are supplied.
- **Deploy from V31:** replace `data.json`, `data.js`, `app.js` and `style.css`. `README.md` is optional. Existing portraits, shirt illustrations, recorded results, MVP votes and awards remain intact.


## V33 — Full Warkworth Mixed schedule and fixture fields (16 November 2026)

The upcoming fixtures database includes all **13** Warkworth Mixed fixtures from the
club's supplied Shoesmith Domain schedule (17 November 2026–19 January 2027).
Each includes an exact kickoff time and field label (`SF1`–`SF7`).

The two 20 November Hibiscus Coast fixtures were first retained without field numbers in V33.
Those field numbers, plus an additional 27 November Mixed fixture, were verified
against the screenshots in V34.

Fixture head-to-head cards now recognise confirmed 2026/27 rebrands:
- `Keep Fat '26` refers to the historical `Keep Fat` opponent.
- `Oysters` refers to the historical `Matakana FC` opponent.

Past match results and the historical displayed opponent names are unchanged.
When recording a future result against these teams, use the existing historical
`opponentId` to preserve combined head-to-head records. All existing match data,
player statistics, awards and MVP voting remain unchanged.


## V34 — HBC fixture times and fields (16 November 2026)

The two user-supplied Hibiscus Coast screenshots confirm the following **Palmer Violets** fixtures at Stanmore Bay Park:

| Date | Competition | Opponent | Kickoff | Field |
|---|---|---|---|---|
| 20 November 2026 | Hibiscus Coast Mens | Real Mid | 6:00pm | 4B |
| 20 November 2026 | Hibiscus Coast Mixed | Bare Biscuits | 6:45pm | 2B |
| 27 November 2026 | Hibiscus Coast Mixed | Coastie Sevens | 6:00pm | 2B |

The unrelated HBC Mixed matches shown in the schedule screenshot were intentionally excluded.
All **13** Warkworth Mixed fixtures from V33 are preserved unchanged, giving **16** upcoming fixtures total.
The V33 fixture-card implementation already displays the venue, kickoff and field; no application/style updates are necessary.
The 38-match archive, player stats, awards and 23 recorded MVP votes are unchanged.


## One-day tournament support (V36)

Tournament records are listed in `data.json` under `tournaments` and mirrored in `data.js`.
Each entry can contain: `id` (stable slug), `name` (distinct competition name), `shortName`,
`season`, `date`, `location`, `venue`, `format`, and `notes`. The `#tournaments` page
lists each event, and `#tournaments/<id>` is its dedicated page.

When its schedule is known, add normal items to `upcomingFixtures` using:
- `tournamentId`: the exact event `id`
- `competition`: the exact tournament `name`
- `season`, `date`, `opponent`, `kickoff`, `field`, `venue` (as available)

As results arrive, remove played upcoming fixtures and add standard match records to
`matches` with the SAME `tournamentId`, event `name` as `competition`, and the usual
`season`, `phase` (e.g. Group or Knockout), `date`, `opponent`, `gf`, `ga`, `players`
(with `goals` and `motm`), and optional `ownGoals`. Existing match pages, all-time
leaderboards, goal droughts, seasonal totals, and player profiles all include these
matches automatically and exactly once. Every tournament remains separately
filterable by event name, with a combined Tournaments category for convenience.

No tournament match should be added to `mvpVotesByMatch`: the MVP vote race is
exclusively for Hibiscus Coast Mens fixtures. Tournament MOTM awards count as
ordinary MOTM honours when confirmed.

**First registered event:** Football Fix Albany Summer Tournament 2026,
28 November 2026. Opponents, times, format and results not yet provided.

**Rebuild note:** `build_data.py` preserves newer-season match records and `tournaments`
when rebuilding from the historic audit spreadsheets. Always edit `data.json` and
regenerate `data.js` together.


## V37 — Longest winning streaks

The **Records** page now displays the top five all-time consecutive-win runs,
including dates, opponents, results, and each streak's goals scored/conceded.
The club-record run and any currently active run are labelled. Clicking a match
opens its existing match-detail page.

These runs are recalculated from the full recorded-match archive in `app.js`;
there is no separate streak data to update when new results are added.
Streaks combine all competitions/seasons, and are unaffected by Records page
filters. Where two matches have the same date, their original archive order is
used. Ties share rank numbers (for example, two streaks ranked #2=).


## V38 — 20 November match results & top-three winning streaks

- HBC Men's vs Real Mid: 10–0 win. Lineup: Max Boundy, Blake Boundy, Oliver Graham, Jamison Lawrence, Fabiano Jesus, Connagh Webb, Taj Oliver, Connor Passingham, Cayden Steffener, William Healey. Goals: Jamison Lawrence 4, Cayden Steffener 3, Max Boundy 1, Fabiano Jesus 1, Connagh Webb 1. MOTM William Healey (7 votes), with Jamison Lawrence receiving 3 votes. Only this match adds to MVP votes.
- HBC Mixed vs Bare Biscuits: 10–3 win. Lineup: Max Boundy, Blake Boundy, Oliver Graham, Jamison Lawrence, Fabiano Jesus, Connagh Webb, Taj Oliver, Connor Passingham, Cayden Steffener, Niva Smith, Mika, Sofia Barnett. Goals: Cayden Steffener 4, Mika 1, Niva Smith 1, Connor Passingham 1, Taj Oliver 1, Connagh Webb 1, plus one opposition own goal. MOTM Oliver Graham, chosen outright, **no MVP votes**.
- 'Sophia' from the match report is mapped to existing player 'Sofia Barnett' in the archive; 'Mika' is stored as provided pending a confirmed full name.
- Both games on 20 November 2026 are removed from upcoming fixtures.
- Records page now displays the top **three** winning streaks rather than five. New eight-match active run becomes the all-time club record.
- Updated totals: 42 matches historically, 209 club goals, eight 2026/27 wins from eight games, 63 scored and 10 conceded in 2026/27, 12 upcoming fixtures, 33 recorded Men's MVP votes.

To update an existing V37 GitHub deployment: replace `app.js`, `data.js` and `data.json`. `README.md` is also included for recordkeeping.


## V39 — 24 November 2026 Warkworth Mixed results

- **Vardy's Party (26-9):** 8–1 W. Lineup: Jamison Lawrence, Cayden Steffener, Joshua Passingham, Tama Coory, William Healey, Tom Barnett, Connor Passingham, Max Boundy, Oliver Graham and debutant Daniel Saric (10 appearances). Goals: Cayden 3, Joshua 3, Jamison 2. MOTM: Tama Coory. Daniel's first career and season appearance, with zero goals/MOTM.
- **WWPest (26-10):** 9–1 W. Same squad as above **except Daniel Saric**, nine appearances. Goals: Oliver Graham 3, Jamison 2, Cayden 2, Joshua Passingham 1, Max Boundy 1. MOTM: Tom Barnett.
- **Name consistency:** The supplied short form Josh Passingham uses existing archived name **Joshua Passingham** so his historical, current-season and all-time figures remain joined. The opponent is now consistently named **WWPest**, combining its historical and current head-to-head record.
- Both 24 November completed fixtures removed from `upcomingFixtures`. The next listed fixture is HBC Mixed vs Coastie Sevens on 27 November.
- The two matches add 17 scored, two conceded, 19 appearances and two selected MOTM awards. Current totals: **44 all-time matches, 226 goals scored; 2026/27 has 10 matches, 10 wins, 80 scored and 12 conceded; 10 fixtures remain upcoming; men's MVP remains 33 votes**.
- The Records page **automatically** displays the three longest club winning streaks, now including the active 10-match winning run. The registered Albany tournament and all existing records/assets remain unchanged.

**GitHub update from V38:** Replace `data.json` and `data.js` only. `README.md` is optional documentation. No changes to `app.js`, `style.css`, images, or `build_data.py` are necessary.


## V40 — WWPest opponent-name consolidation

- Confirmed earlier and recent opponent-name variants refer to the **same side**. Every match now uses the exact display name and opponent ID **WWPest**.
- The matches on 14 January 2025, 11 February 2025, and 24 November 2026 are unified in the head-to-head profile: **3 played, 3 wins, 17 goals for, 3 goals against**.
- All match results, player statistics, tournament records, current streaks and MVP points are unchanged.
- **GitHub update from V39:** Replace `data.json` and `data.js`; `README.md` is optional.


## V41 — HBC Week 4 results, PRIMETIME consolidation

- **Coastie Sevens (26-11), Hibiscus Coast Mixed:** 10–3 W, 13 recorded appearances, 10 player goals, selected MOTM Niva Smith. Removed the completed 27 November 2026 upcoming fixture.
- **PRIMETIME (26-12), Hibiscus Coast Mens:** 13–1 W, 10 recorded appearances, 12 player goals plus one opposition own goal, official MOTM Connagh Webb. There was no MVP vote breakdown supplied for this match, so none was invented; existing points remain at 33 and the men's chart labels this fixture's voting as pending.
- **Opponent consolidation:** `25-9` (5 December 2025, 12–0) was historically named **Prime Time Players**. That name and opponent ID are now **PRIMETIME**, shared with `26-12`. The two-game head-to-head record is 2 wins, 25 goals for and 1 against. The spreadsheet rebuild script also preserves the confirmed PRIMETIME and WWPest names for historical games.
- **Week 4 date convention:** Coastie Sevens was already scheduled for Friday 27 November 2026 in the V40 archive. PRIMETIME was supplied as the other Week 4 result without a separate calendar date, so it is provisionally recorded on 27 November as the same matchday. Correct that date if a different day is subsequently confirmed.
- **Updated totals:** 46 all-time games, 249 team goals; 2026/27: 12 wins, 103 scored, 16 conceded; 9 remaining listed fixtures, 33 recorded HBC men's MVP votes. The club's ongoing winning run is now 12 matches. Existing tournament pages and top-three winning streaks remain intact.

**GitHub update from V40:** Replace `data.json` and `data.js` for the live site. Update `build_data.py` if you retain that source rebuild utility. README is optional. No application, stylesheet, portrait or shirt assets were changed.


## V42 — Football Fix Albany Summer Tournament results (28 November 2026)

Built from the full V41 archive, preserving all past seasons, player portraits, shirt-number
art, WWPest/PRIMETIME H2H aliases, winning-streak cards and MVP votes.

Tournament: **Football Fix Albany Summer Tournament 2026**, 28 November 2026, Albany,
finished **Plate semi-finalists**. Games, in exact play order (all are separate matches with
`competition` set to the registered tournament name and the same `tournamentId`):

1. `26-13` Game 1 — Last Minute FC **2–0 W**, Leo Cunneen and Cayden Steffener scored (9 players).
2. `26-14` Game 2 — Trolls United **0–4 L** (9 players).
3. `26-15` Game 3 — Washed FC **0–3 L** (10 players incl. William Healey).
4. `26-16` Game 4 — William Green Boys FC **0–6 L** (10 players).
5. `26-17` Plate quarter-final — Raw Beef **4–2 W** (10 players). Cayden Steffener
   scored twice, Connor Passingham once and Christian Collins once. All four goals
   now have confirmed scorers; `ownGoals` remains 0, with no `unassignedGoals` field.
6. `26-18` Plate semi-final — Koru Black Ops **0–1 L** (9 players, Oliver Graham
   absent; William Healey present).

Lineups resolve Olly=Oliver Graham, Cayden=Cayden Steffener, Connor=Connor Passingham,
Christian=Christian Collins, Fabi=Fabiano Jesus, Connagh=Connagh Webb, Tom=Tom Barnett,
William=William Healey. The players previously recorded as `Connor B` and `Leo`
are now confirmed as **Connor Benest** and **Leo Cunneen**. They are separate player
records with six appearances each; do not merge Connor Benest into Connor Passingham.

**Tom Barnett: overall Tournament MOTM** (one tournament award, `tournamentMOTM`).
No individual game's MOTM was supplied; all six games use `motmStatus:'not-recorded'`
with `motm:0` for their players. `allPlayers` now adds the one overall tournament
MOTM to Tom once **per included event** in the season, tournament and career
leaderboards — no double count across six games. His player profile and the tournament
page show the honour explicitly. No MVP votes are added.

Tournament totals: **6 played, 2 wins, 0 draws, 4 losses, 6 GF, 16 GA, 57
appearances** (match appearances). Season 2026/27 now **18 played, 14 wins, 0 draws,
4 losses, 109 GF, 32 GA**; career **52 played, 255 GF**. The first tournament win
extends the longest winning streak from 12 to **13** (then Trolls United ends it).
The three longest winning streaks remain the only streaks shown on Records.

For future results: include `unassignedGoals` only when the final team score
is higher than credited player goals plus confirmed opposition own goals. A
tournament-wide MOTM belongs on `tournaments[].tournamentMOTM`, not on each match.


## V43 — Albany scorer and player-name corrections (1 December 2026)

Built from V42. In `26-17` vs Raw Beef (4–2 W), Cayden Steffener is credited with
**two goals**, Connor Passingham with **one**, and Christian Collins with **one**.
Removed the formerly unassigned fourth goal (`unassignedGoals`) because the scorer
is now known. Team score and overall GF remain unchanged.

Renamed the six Albany appearances of `Connor B` to **Connor Benest**, and the six
appearances of `Leo` to **Leo Cunneen**, including Leo's goal vs Last Minute FC.
These remain distinct players from other Connors. All 52 matches, tournament awards,
33 MVP votes, and previous results remain untouched. Club team total is still
255 all-time goals across 52 matches.

**GitHub update from V42:** Replace `data.json` and `data.js`. README is optional.


## V44 — 1 December 2026 Warkworth Mixed match reports (pending)

The two 1 December games are displayed in **2026/27 → Fixtures & pending scorecards** and linked from the overview. Both have confirmed scorers and selected MOTM awards, but full final scores (including opponents' goals) and complete appearances were not provided. They are stored in `data.json` as `partialMatchReports`, keyed by existing fixture IDs. They are not stored in `matches`, and therefore do **not** change goals, appearances, MOTM, match counts, opponent H2H, or winning streaks prematurely. Once the results and lineups arrive, promote each report to a completed `matches` record and remove both the report and its upcoming fixture.

- Welcome to BP: Joshua Passingham 1 goal; selected MOTM Joshua Passingham. Final score and all appearances pending.
- First IX: Max Boundy 1, Tama Coory 2, Joshua Passingham 2, Cayden Steffener 2, Tom Barnett 1, Connor Passingham 1; selected MOTM Tama Coory. Final score and all appearances pending.

All previous V43 website features and statistics have been retained unchanged.


## V45 — 1 December 2026 WW Mixed scores confirmed

- **Welcome to BP** — 1–2 loss. Joshua Passingham scored and received match MOTM.
- **First IX** — 9–1 win. Tama Coory 2, Joshua Passingham 2, Cayden Steffener 2, Max Boundy 1, Tom Barnett 1, Connor Passingham 1. Tama Coory was match MOTM.
- Both V44 provisional fixtures are now completed match records, removed from the upcoming list. The goals and awards count towards all relevant 2026/27 and career totals, and the results count towards the head-to-head and win-streak archive.
- **Full appearance lists are still pending**: both new matches have `lineupStatus: "partial"`. Only confirmed scorers/MOTM are present in the player arrays, so any other participants are not credited until confirmed; avoid treating the current lineup lengths as the final squad sizes.
- The archived men's MVP votes and tournament records remain unchanged.


## V46 — Complete lineups for 1 December 2026 WW Mixed

Using V45 as the base, the previously incomplete lineups for the Welcome to BP (1–2) and First IX (9–1) games are confirmed as the same nine players: Oliver Graham, Connor Passingham, William Healey, Max Boundy, Tama Coory, Joshua Passingham, Jamison Lawrence, Cayden Steffener and Tom Barnett. Each has one appearance per match. The incomplete-lineup flags are removed from both matches, adding 11 appearances to the previously confirmed 7 (18 total appearances across the two games). All match goals, outcomes, MOTM selections and other statistics are unchanged.

To update V45, replace only `data.json` and `data.js`.


## V47 — HBC December fixture update (2 December 2026)

Built from the full V46 website. Added six newly confirmed 2026/27 HBC pool fixtures, taken from screenshots of the published league fixture list; matches not involving Palmer Violets were excluded.

**Hibiscus Coast Mens:**
- Fri 4 Dec 2026, 6:15pm, vs Northern Soul — Stanmore Bay Park, field 3A.
- Fri 11 Dec 2026, 7:00pm, vs Real Mid — Stanmore Bay Park, field 2A.
- Fri 18 Dec 2026, 6:15pm, vs Optimate Me — Stanmore Bay Park, field 2C.

**Hibiscus Coast Mixed:**
- Fri 4 Dec 2026, 7:00pm, vs Two Spoons — Stanmore Bay Park, field 2B.
- Fri 11 Dec 2026, 6:15pm, vs West Orewa Knights M — Stanmore Bay Park, field 3B.
- Fri 18 Dec 2026, 7:00pm, vs Running On Prosecco — Stanmore Bay Park, field 2B.

Seven previously scheduled Warkworth Mixed games are unchanged; now 13 upcoming fixtures in total. The archive retains 54 completed matches, 265 all-time goals, 33 recorded HBC Men's MVP votes, and the 13-match longest winning streak. No site source files were changed.

**Update from V46:** replace `data.json` and `data.js`. `README.md` is optional.

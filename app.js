(()=>{
'use strict';
const db=window.PV_DATA||{matches:[]};const matches=db.matches;const upcoming=db.upcomingFixtures||[];const partialMatchReports=db.partialMatchReports||[];const incompleteLineupMatches=matches.filter(m=>m.lineupStatus==='partial');const tournaments=db.tournaments||[];const seasons=['All seasons','2026/27','2025/26','2024/25'];const comps=['All competitions','Warkworth Mixed',"Hibiscus Coast Mens",'Hibiscus Coast Mixed','Tournaments',...tournaments.map(t=>t.name)];const $=s=>document.querySelector(s);const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const displayPlayerName=name=>name==='Joy Alinese'?'Joy A.':name;
const res=m=>m.gf>m.ga?'W':m.gf<m.ga?'L':'D';const title={overview:'Overview',current:'2026/27',tournaments:'Tournaments',matches:'Match archive',players:'Players',guess:'Guess the Player',records:'Records',seasons:'Seasons',awards:'Awards'};const state={page:'overview',currentCompetition:'All competitions',season:'All seasons',competition:'All competitions',search:'',sort:'apps',player:'',match:'',opponent:''};const fmtDate=d=>d?new Date(d+'T12:00:00').toLocaleDateString('en-NZ',{day:'numeric',month:'short',year:'numeric'}):'Date not recorded';const playerInitial=n=>n.split(' ').map(x=>x[0]).slice(0,2).join('');
function competitionMatches(m,selected){
 if(selected==='All competitions')return true;
 if(selected==='Tournaments')return !!m.tournamentId||tournaments.some(t=>t.name===m.competition);
 return m.competition===selected;
}
function filtered(ms=matches){return ms.filter(m=>(state.season==='All seasons'||m.season===state.season)&&competitionMatches(m,state.competition))}
function tournamentById(id){return tournaments.find(t=>t.id===id)}
function tournamentMatches(id){return matches.filter(m=>m.tournamentId===id)}
function tournamentFixtures(id){return upcoming.filter(f=>f.tournamentId===id).sort(fixtureOrder)}
function nzToday(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Pacific/Auckland',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function tournamentStatus(t){const games=tournamentMatches(t.id);if(games.length)return t.finish?'Completed':'Results recorded';return t.date>=nzToday()?'Upcoming':'Awaiting results'}
function competitionLabel(name){const t=tournaments.find(t=>t.name===name);return t?t.shortName||t.name:name}
// A tournament may contain multiple games on one day. Use its explicit match
// sequence before archive insertion order, so all same-day views are consistent.
const matchArchiveIndex=new Map(matches.map((m,i)=>[m.id,i]));
function matchChronology(a,b){
 const dateOrder=(a.date||'').localeCompare(b.date||'');
 if(dateOrder)return dateOrder;
 if(a.tournamentId&&a.tournamentId===b.tournamentId){
  const aOrder=Number(a.tournamentOrder),bOrder=Number(b.tournamentOrder);
  if(Number.isFinite(aOrder)&&Number.isFinite(bOrder)&&aOrder!==bOrder)return aOrder-bOrder;
 }
 return (matchArchiveIndex.get(a.id)||0)-(matchArchiveIndex.get(b.id)||0);
}


function totals(ms){return {played:ms.length,wins:ms.filter(m=>res(m)==='W').length,draws:ms.filter(m=>res(m)==='D').length,losses:ms.filter(m=>res(m)==='L').length,gf:ms.reduce((a,m)=>a+m.gf,0),ga:ms.reduce((a,m)=>a+m.ga,0),cs:ms.filter(m=>m.ga===0&&!m.forfeit).length,apps:ms.reduce((a,m)=>a+m.players.length,0)}}
function allPlayers(ms){
 const map=new Map();
 ms.forEach(m=>m.players.forEach(p=>{const v=map.get(p.name)||{name:p.name,apps:0,goals:0,motm:0,played:[]};v.apps++;v.goals+=p.goals;v.motm+=p.motm;v.played.push(m);map.set(p.name,v)}));
 // An overall tournament MOTM award is ONE award for the tournament, not one
 // award per game. Credit it once to the eligible player if this event is in
 // the selected season/competition, independent of individual match awards.
 const selectedTournamentIds=new Set(ms.map(m=>m.tournamentId).filter(Boolean));
 tournaments.forEach(t=>{if(t.tournamentMOTM&&selectedTournamentIds.has(t.id)&&map.has(t.tournamentMOTM)){map.get(t.tournamentMOTM).motm+=1}});
 return [...map.values()];
}
const lastUpdatedFooter=document.getElementById('last-data-updated');if(lastUpdatedFooter)lastUpdatedFooter.textContent='Last data update: '+fmtDate(db.lastUpdated)+' · Read-only archive';
function sortedPlayers(ms,field='goals'){return allPlayers(ms).sort((a,b)=>b[field]-a[field]||b.apps-a.apps||a.name.localeCompare(b.name))}
// Approved square squad portraits. Any player without one retains a matching lavender initials tile.
const playerPortraits=Object.freeze({"Cayden Steffener": "images/players/pfp-cayden-steffener.webp", "Christian Collins": "images/players/pfp-christian-collins.webp", "Connagh Webb": "images/players/pfp-connagh-webb.webp", "Connor Passingham": "images/players/pfp-connor-passingham.webp", "Fabiano Jesus": "images/players/pfp-fabiano-jesus.webp", "Jamison Lawrence": "images/players/pfp-jamison-lawrence.webp", "Jesse Attwood": "images/players/pfp-jesse-attwood.webp", "Max Boundy": "images/players/pfp-max-boundy.webp", "Micah Gibson": "images/players/pfp-micah-gibson.webp", "Oliver Graham": "images/players/pfp-oliver-graham.webp", "Taj Oliver": "images/players/pfp-taj-oliver.webp", "Will Turner": "images/players/pfp-will-turner.webp", "William Healey": "images/players/pfp-william-healey.webp"});
// Club debut is the earliest dated appearance across the entire recorded archive,
// regardless of the active season or competition filters. Same-day fixtures share a date.
function recordedDebut(name){
 const appearances=matches.filter(m=>m.date&&m.players.some(p=>p.name===name));
 if(!appearances.length)return null;
 return appearances.reduce((earliest,m)=>m.date<earliest.date?m:earliest);
}
// Legacy numbers are unique, permanent club IDs. The original assignments are
// stored in data.json and are not recalculated when old results are amended.
// For a brand-new debutant absent from the registry, allocate the next number
// (chronological debut, then alphabetical first name on the same day).
function firstRecordedAppearances(){
 const debutMatches=new Map();
 [...matches].filter(m=>m.date).sort(matchChronology).forEach(m=>m.players.forEach(p=>{
  if(!debutMatches.has(p.name))debutMatches.set(p.name,m);
 }));
 return debutMatches;
}
function legacyNameCompare(a,b){
 const firstA=a.split(/\s+/)[0],firstB=b.split(/\s+/)[0];
 return firstA.localeCompare(firstB,'en',{sensitivity:'base'})||a.localeCompare(b,'en',{sensitivity:'base'});
}
function buildLegacyRegister(){
 const debutMatches=firstRecordedAppearances();
 const saved=db.legacyNumbersByPlayer||{};
 const entries=[];const used=new Set();
 Object.entries(saved).forEach(([name,number])=>{
  if(!debutMatches.has(name)||!Number.isInteger(number)||number<1||used.has(number))return;
  used.add(number);entries.push({name,number,debut:debutMatches.get(name)});
 });
 // Future newly recorded players do not cause existing legacy numbers to shift.
 let next=entries.reduce((max,e)=>Math.max(max,e.number),0);
 const unassigned=[...debutMatches.keys()].filter(name=>!entries.some(e=>e.name===name))
  .sort((a,b)=>debutMatches.get(a).date.localeCompare(debutMatches.get(b).date)||legacyNameCompare(a,b));
 unassigned.forEach(name=>entries.push({name,number:++next,debut:debutMatches.get(name)}));
 return entries.sort((a,b)=>a.number-b.number);
}
const legacyRegister=buildLegacyRegister();
const legacyByPlayer=new Map(legacyRegister.map(e=>[e.name,e]));
function legacyRegisterHTML(){
 const cards=legacyRegister.map(e=>`<button type="button" class="legacy-card" data-player="${esc(e.name)}" aria-label="Open ${esc(displayPlayerName(e.name))}, legacy number ${e.number}, player profile">
   <span class="legacy-card-photo">${portraitHTML(e.name)}<span class="legacy-card-number" aria-hidden="true"><small>#</small>${String(e.number).padStart(2,'0')}</span></span>
   <span class="legacy-card-body"><strong class="legacy-card-name">${esc(displayPlayerName(e.name))}</strong><span class="legacy-card-meta"><span>CLUB DEBUT</span><time datetime="${esc(e.debut.date)}">${esc(fmtDate(e.debut.date))}</time></span><span class="legacy-card-meta legacy-card-opponent"><span>FIRST OPPONENT</span><strong>${esc(e.debut.opponent)}</strong></span></span>
  </button>`).join('');
 return `<section id="legacy-number-register" class="legacy-register" aria-label="All-time Palmer Violets legacy numbers"><div class="legacy-register-intro"><div><span class="legacy-register-kicker">PERMANENT CLUB IDENTITIES</span><p>One legacy number for every Palmer Violets debutant, from our first game to the newest arrival.</p></div><div class="legacy-register-count"><strong>${legacyRegister.length}</strong><span>PLAYERS</span></div></div><div class="legacy-card-grid">${cards}</div></section><p class="footnote">Legacy numbers are awarded by first recorded club appearance, across all seasons and competitions. The founding nine from 5 November 2024 follow the club’s approved legacy order; other same-day debutants are ordered alphabetically by first name (then full name). Numbers are unique and remain reserved for their original players. Select a card to open its player profile.</p>`;
}
// The goal-drought stat always uses the full recorded archive, independent of filters.
// A match only counts when the player has at least one recorded goal.
function mostRecentGoalMatch(name){
 const scoring=matches.filter(m=>m.date&&m.players.some(p=>p.name===name&&Number(p.goals)>0));
 if(!scoring.length)return null;
 const lastDate=scoring.reduce((latest,m)=>m.date>latest?m.date:latest,scoring[0].date);
 // Multiple games can be recorded on one date with no verified kickoff order.
 // Include every opponent scored against that day rather than guessing which was last.
 return {date:lastDate,opponents:[...new Set(scoring.filter(m=>m.date===lastDate).map(m=>m.opponent))]};
}
// Count calendar days in New Zealand, rather than 24-hour periods, so daylight-saving
// changes and the viewer's computer timezone cannot create off-by-one results.
function daysSinceNZ(date){
 const dateParts=new Intl.DateTimeFormat('en-NZ',{timeZone:'Pacific/Auckland',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const part=type=>Number(dateParts.find(p=>p.type===type).value);
 const today=Date.UTC(part('year'),part('month')-1,part('day'));
 const [year,month,day]=date.split('-').map(Number);
 return Math.max(0,Math.round((today-Date.UTC(year,month-1,day))/86400000));
}
function goalDroughtMetric(name){
 const last=mostRecentGoalMatch(name);
 const hasUndatedScoredGoal=matches.some(m=>!m.date&&m.players.some(p=>p.name===name&&Number(p.goals)>0));
 const label='Days since last goal';
 if(!last)return metric(label,'—',hasUndatedScoredGoal?'Goal date not recorded':'No goals recorded');
 return metric(label,daysSinceNZ(last.date),`Last scored ${esc(fmtDate(last.date))} · ${last.opponents.map(esc).join(' & ')}`);
}
function playerProfileFacts(name){
 const debut=recordedDebut(name);
 const number=db.shirtNumbersBySeason?.['2026/27']?.[name];
 const legacy=legacyByPlayer.get(name);
 return `<div class="profile-facts" aria-label="Player information">
  <div class="profile-fact"><div class="profile-fact-label">CLUB DEBUT</div><div class="profile-fact-value">${debut?esc(fmtDate(debut.date)):'Not recorded'}</div><div class="profile-fact-note">${debut?`First recorded appearance · ${esc(debut.season)}`:'No dated appearances in the archive'}</div></div>
  <div class="profile-fact profile-fact-number">${Number.isInteger(number)?`
    <img class="profile-shirt-image" src="images/shirts/2026-27/number-${String(number).padStart(2,'0')}.webp" alt="Palmer Violets 2026/27 shirt, number ${number}" loading="lazy" decoding="async">
    <div class="profile-shirt-season">2026/27</div>`:`<div class="profile-fact-label">SHIRT NUMBER</div><div class="profile-fact-value">Not recorded</div><div class="profile-shirt-season">2026/27</div>`}</div>
  <div class="profile-fact profile-fact-legacy"><div class="profile-fact-label">LEGACY NUMBER</div><div class="profile-legacy-value">${legacy?`<span class="profile-legacy-hash">#</span>${String(legacy.number).padStart(2,'0')}`:'—'}</div><div class="profile-fact-note">${legacy?'Permanent club identity':'No recorded debut yet'}</div>${legacy?'<a class="profile-legacy-link" href="#records" data-legacy-jump>View all legacy numbers ↗</a>':''}</div>
 </div>`;
}
function tournamentHonoursHTML(name){
 const honours=tournaments.filter(t=>t.tournamentMOTM===name&&tournamentMatches(t.id).some(m=>m.players.some(p=>p.name===name)));
 if(!honours.length)return '';
 return `<div class="tournament-player-honours"><span class="tournament-honour-symbol">★</span><div><strong>TOURNAMENT MOTM</strong>${honours.map(t=>`<a href="#tournaments/${encodeURIComponent(t.id)}">${esc(t.name)} ↗</a>`).join('')}</div></div>`;
}
function portraitHTML(name,detail=false){
 const src=playerPortraits[name];
 return src
  ? `<img class="player-photo${detail?' profile-photo':''}" src="${src}" alt="${detail?'Portrait of '+esc(name):''}" loading="lazy" decoding="async">`
  : `<span class="player-photo-fallback${detail?' profile-photo':''}" aria-hidden="true"><span>${esc(playerInitial(name))}</span></span>`;
}
function playerNameHTML(name){
 name=displayPlayerName(name);
 const idx=name.indexOf(' ');
 const first=idx<0?name:name.slice(0,idx);
 const last=idx<0?'':name.slice(idx+1);
 return `<span class="player-firstname">${esc(first)}</span><span class="player-lastname">${esc(last)}</span>`;
}
function allOpponents(ms){const map=new Map();ms.forEach(m=>{const v=map.get(m.opponentId)||{name:m.opponentId,ms:[]};v.ms.push(m);map.set(m.opponentId,v)});return [...map.values()].sort((a,b)=>b.ms.length-a.ms.length||a.name.localeCompare(b.name))}
function opts(arr,val){return arr.map(s=>`<option value="${esc(s)}" ${s===val?'selected':''}>${esc(s)}</option>`).join('')}
function filtersHTML(search=false){return `<div class="filters"><select class="select" data-filter="season" aria-label="Filter season">${opts(seasons,state.season)}</select><select class="select" data-filter="competition" aria-label="Filter competition">${opts(comps,state.competition)}</select>${search?`<input class="search" data-filter="search" placeholder="Search ${state.page==='players'?'players':'opponents'}..." value="${esc(state.search)}" aria-label="Search">`:''}</div>`}
function metric(label,num,note=''){return `<div class="metric"><div class="metric-label">${label}</div><div class="metric-num">${num}</div>${note?`<div class="metric-note">${note}</div>`:''}</div>`}
function sectionHeading(label,link='',dest=''){return `<div class="section-head"><h2>${label}</h2>${link?`<a class="small-link" href="#${dest}">${link} ↗</a>`:''}</div>`}
function table(headers,rows,empty='No results found'){return `<div class="table-wrap ${headers.length>2?'responsive-table':''}"><table><thead><tr>${headers.map((h,i)=>`<th ${i>0&&['Apps','Goals','MOTM','GF','GA','P','W','D','L','GD','%'].includes(h)?'class="numeric"':''}>${h}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.join(''):`<tr><td colspan="${headers.length}" class="empty">${empty}</td></tr>`}</tbody></table></div>`}
function tag(m){return `<span class="pill ${res(m)}">${res(m)}</span>`}
// Match-list MOTM portraits come from the actual awarded player(s), never MVP vote totals.
// Unconfirmed awards are clearly pending; older matches with no recorded award use a dash.
function matchMotmPortraits(m){
 if(m.motmStatus==='unconfirmed')return '<span class="match-motm-pending">Pending</span>';
 const winners=m.players.filter(p=>Number(p.motm)>0);
 if(!winners.length)return '<span class="match-motm-none" title="No MOTM award recorded">—</span>';
 const names=winners.map(p=>displayPlayerName(p.name)).join(' & ');
 return `<span class="match-motm-photos${winners.length>1?' match-motm-multiple':''}" role="img" aria-label="MOTM: ${esc(names)}" title="MOTM: ${esc(names)}">${winners.map(p=>`<span class="match-motm-photo">${portraitHTML(p.name)}</span>`).join('')}</span>`;
}
// Match history on a PLAYER profile displays only THAT player's goals, not the team's total.
// One football emoji per recorded goal; a goalless appearance leaves the cell empty.
function playerMatchGoalIcons(m,playerName){
 const appearance=m.players.find(p=>p.name===playerName);
 const goals=appearance?Math.max(0,Math.floor(Number(appearance.goals)||0)):0;
 if(!goals)return '';
 return `<span class="player-history-goal-icons" role="img" aria-label="${goals} ${goals===1?'goal':'goals'}" title="${goals} ${goals===1?'goal':'goals'}">${'<span aria-hidden="true">⚽</span>'.repeat(goals)}</span>`;
}
function matchRow(m,detail=true,playerName=null){return `<tr ${detail?`class="rowclick" data-match="${esc(m.id)}" title="View match details"`:''}><td class="match-date-col"><span class="muted mini">${esc(fmtDate(m.date))}</span></td><td class="match-opponent-col"><strong>${esc(m.opponent)}</strong><div class="muted mini">${esc(m.season)}${m.forfeit?' · FORFEIT (awarded 3–0)':''}${m.lineupStatus==='partial'?' · Lineup pending':''}${m.tournamentId?` · ${esc(m.phase)}`:m.phase==='Finals'?' · Finals':''}</div></td><td class="match-comp-col"><span class="competition-cell">${esc(competitionLabel(m.competition))}</span></td>${playerName!==null?`<td class="match-goals-col">${playerMatchGoalIcons(m,playerName)}</td>`:''}<td class="match-motm-col">${matchMotmPortraits(m)}</td><td class="match-score-col numeric"><strong>${m.gf}–${m.ga}</strong> &nbsp;${tag(m)}</td></tr>`}
function matchTable(ms,empty='No results found',playerName=null){
 return `<div class="match-results-table${playerName!==null?' player-match-history':''}">${table(playerName!==null?['DATE','OPPONENT','COMPETITION','GOALS','MOTM','SCORE']:['DATE','OPPONENT','COMPETITION','MOTM','SCORE'],ms.map(m=>matchRow(m,true,playerName)),empty)}</div>`;
}
// Current opponent names can differ from the name in historical match results.
// Alias only the two confirmed rebrands; the archive keeps the names used then.
function canonicalFixtureOpponent(name){
 const aliases={"Keep Fat '26":'Keep Fat',Oysters:'Matakana FC'};
 return (aliases[name]||name).toLowerCase();
}
function kickoffOrder(f){
 const m=String(f.kickoff||'').match(/^(\d{1,2}):(\d{2})(am|pm)$/i);
 if(!m)return 2400;
 return (Number(m[1])%12+(m[3].toLowerCase()==='pm'?12:0))*60+Number(m[2]);
}
function fixtureOrder(a,b){return a.date.localeCompare(b.date)||kickoffOrder(a)-kickoffOrder(b)||a.competition.localeCompare(b.competition)}
function fixtureCard(f){
 const opponentId=canonicalFixtureOpponent(f.opponent);
 const historical=matches.filter(m=>canonicalFixtureOpponent(m.opponentId)===opponentId||canonicalFixtureOpponent(m.opponent)===opponentId);
 const h=historical.length?totals(historical):null;
 const report=partialMatchReports.find(r=>r.fixtureId===f.id);
 const hasReportedScore=!!(report&&report.reportedScore);
 const details=[f.venue?`<span>${esc(f.venue)}</span>`:'',f.kickoff?`<span>${esc(f.kickoff)}</span>`:'',f.field?`<span class="fixture-field" title="Field">Field ${esc(f.field)}</span>`:''].join('');
 const scorerList=report?(report.scorers||[]).map(p=>`<button type="button" data-player="${esc(p.name)}" class="partial-scorer">${esc(displayPlayerName(p.name))} <strong>×${Number(p.goals)}</strong></button>`).join(''):'';
 const reportedLineup=report&&Array.isArray(report.appearances)?`<p class="partial-report-label">Reported appearances (${report.appearances.length})</p><div class="partial-report-lineup">${report.appearances.map(name=>`<span>${esc(displayPlayerName(name))}</span>`).join('')}</div>`:'';
 const scoreText=hasReportedScore?`<p class="partial-report-score">Reported result: ${Number(report.reportedScore.gf)}–${Number(report.reportedScore.ga)} ${Number(report.reportedScore.gf)>Number(report.reportedScore.ga)?'W':Number(report.reportedScore.gf)<Number(report.reportedScore.ga)?'L':'D'} <span>· not yet counted in official statistics</span></p>`:'';
 const opponentWarning=report&&report.reportedOpponent&&report.reportedOpponent!==f.opponent?`<p class="partial-report-note"><strong>Opponent to confirm:</strong> Your report says ${esc(report.reportedOpponent)}, but this HBC Mixed fixture is scheduled against ${esc(f.opponent)}.</p>`:'';
 const scorers=report?(scorerList?`<p class="partial-report-label">Reported goalscorers</p><div class="partial-report-scorers">${scorerList}</div>`:hasReportedScore&&Number(report.reportedScore.gf)>0?'<p class="partial-report-note">Goalscorer not supplied for the reported Palmer Violets goal. No player has been credited.</p>':''):'';
 const motm=report&&report.motm?`<div class="partial-report-motm"><span>MOTM</span><button type="button" data-player="${esc(report.motm)}">${esc(displayPlayerName(report.motm))}</button></div>`:'';
 const reportHTML=report?`<section class="partial-match-report" aria-label="Provisional match report"><div class="partial-report-heading"><span>PROVISIONAL MATCH REPORT</span><strong>${hasReportedScore?(Number(report.reportedScore.gf)===0?'Opponent confirmation pending':'Opponent / scorer pending'):'Final score pending'}</strong></div>${scoreText}${opponentWarning}${scorers}${motm}${reportedLineup}<p class="partial-report-note">Not included in season, career, MVP or head-to-head totals until the result is fully identified and confirmed.</p></section>`:'';
 return `<article class="fixture-card${report?' fixture-card-partial':''}"><div class="fixture-top"><span class="fixture-comp">${esc(competitionLabel(f.competition))}</span><span class="fixture-date">${esc(fmtDate(f.date))}</span></div><div class="fixture-match"><img src="logo.png" class="fixture-crest" alt="Palmer Violets badge"><div class="fixture-match-copy"><span class="fixture-label">${report?(hasReportedScore?'PROVISIONAL RESULT':'SCORE PENDING'):'UPCOMING FIXTURE'}</span><strong>Palmer Violets <span class="vs">vs</span> ${esc(f.opponent)}</strong></div></div>${details?`<div class="fixture-info">${details}</div>`:''}${reportHTML}${h?`<div class="fixture-history"><span>PREVIOUS MEETINGS</span><strong>${h.played} played · ${h.wins}W ${h.draws}D ${h.losses}L</strong><span>Goals: ${h.gf}–${h.ga}</span></div>`:''}</article>`;
}
function upcomingSection(){const fixtures=upcoming.filter(f=>(state.season==='All seasons'||f.season===state.season)&&competitionMatches(f,state.competition)).sort(fixtureOrder);return fixtures.length?`${sectionHeading('Upcoming fixtures')}<div class="fixture-grid">${fixtures.map(fixtureCard).join('')}</div>`:''}
function rowPlayer(p,i){return `<tr class="rowclick" data-player="${esc(p.name)}"><td><span class="rank">${String(i+1).padStart(2,'0')}</span><strong>${esc(displayPlayerName(p.name))}</strong></td><td class="numeric">${p.apps}</td><td class="numeric"><strong>${p.goals}</strong></td><td class="numeric">${p.motm}</td></tr>`}
function recordPlayerRow(p,i,field){
 const columns=field==='goals'?['goals','apps','motm']:field==='apps'?['apps','goals','motm']:['motm','apps','goals'];
 return `<tr class="rowclick" data-player="${esc(p.name)}"><td><span class="rank">${String(i+1).padStart(2,'0')}</span><strong>${esc(displayPlayerName(p.name))}</strong></td>${columns.map((key,j)=>`<td class="numeric${j===0?' record-focus':''}">${j===0?`<strong class="record-value">${p[key]}</strong>`:p[key]}</td>`).join('')}</tr>`;
}
function recordPlayerTable(players,field){
 const headers=field==='goals'?['PLAYER','GOALS','APPS','MOTM']:field==='apps'?['PLAYER','APPS','GOALS','MOTM']:['PLAYER','MOTM','APPS','GOALS'];
 return table(headers,players.map((p,i)=>recordPlayerRow(p,i,field)));
}
function seasonGoalBars(){const bySeason=seasons.slice(1).reverse().map(season=>({season,goals:totals(matches.filter(m=>m.season===season)).gf}));const max=Math.max(1,...bySeason.map(x=>x.goals));return bySeason.map(x=>`<div class="chart-line"><span class="label">${esc(x.season)}</span><div class="chart-track"><div class="chart-fill" style="width:${x.goals/max*100}%"></div></div><b>${x.goals}</b></div>`).join('')}
function overview(){const ms=filtered(),t=totals(ms);const current=matches.filter(m=>m.season==='2026/27');const ct=totals(current);const recent=[...ms].sort((a,b)=>matchChronology(b,a)).slice(0,5);const leaders=sortedPlayers(ms,'goals').slice(0,6);return `<div class="hero"><img class="hero-logo" src="logo.png" alt="Palmer Violets club badge"><div class="hero-copy"><div class="eyebrow">EST. 2024 <span>✦</span> THE VIOLET ERA</div><h1>Every game.<br>Every goal. <span style="color:#bda5ff">Every Violet.</span></h1><p>The home of Palmer Violets statistics. Three seasons, one club, all the numbers that matter.</p></div><a class="btn hero-action" href="#records">Explore records ↗</a></div><a href="#guess" class="gp-home-cta"><span><small>NEW · THE VIOLET VAULT</small><strong>Think you know every Palmer Violet?</strong><em>Five clues. Five guesses. One mystery player.</em></span><b>GUESS THE PLAYER ↗</b></a>${filtersHTML()}<div class="metrics">${metric('Matches played',t.played,'Across selected competitions')}${metric('Goals scored',t.gf,`${(t.played?t.gf/t.played:0).toFixed(2)} per match`)}${metric('Wins',t.wins,`${(t.played?100*t.wins/t.played:0).toFixed(0)}% win rate`)}${metric('Clean sheets',t.cs,'Matches without conceding')}</div>${incompleteLineupMatches.length?`<div class="partial-summary-notice">${incompleteLineupMatches.length} completed WW Mixed matches from 1 December have confirmed scores, scorers and MOTM, but their full lineups are still pending. Player appearances currently include only players confirmed by a goal or MOTM award. <a href="#current">See the results ↗</a></div>`:''}${sectionHeading('Latest results','View all matches','matches')}<div class="cols"><div class="panel">${matchTable(recent)}</div><div class="panel"><div class="panel-heading"><h3>2026/27 at a glance</h3><span class="tag">CURRENT SEASON</span></div><div class="panel-pad"><div class="metrics" style="grid-template-columns:repeat(2,1fr);gap:10px">${metric('Played',ct.played)}${metric('Wins',ct.wins)}${metric('Goals for',ct.gf)}${metric('Goals against',ct.ga)}</div><div class="badge-note">League and tournament results are combined in the current-season totals. Upcoming tournament games are counted only when played.</div></div></div></div>${sectionHeading('Leading goalscorers','Full leaderboard','records')}<div class="cols">${leaderboardPanel(leaders,'goals','Leading goalscorers','No goals recorded yet','TOP 6')}<div class="panel"><div class="panel-heading"><h3>Club by the numbers</h3></div><div class="charts">${seasonGoalBars()}<p class="footnote">Goals scored by season. Current season figures are ongoing.</p><div class="notice" style="margin:18px 0 0">Statistics are read-only, with results added from our verified match records.</div></div></div></div>`}
// Shared, overflow-proof leaderboards for the Records and 2026/27 pages.
// The list layout deliberately avoids the global min-width applied to match tables.
function leaderboardPanel(players, field, heading, emptyText='No statistics recorded yet', badgeText='TOP 10'){
 const label=field==='goals'?'GOALS':field==='apps'?'APPS':'MOTM';
 const rows=players.map((p,i)=>{
  const isLeader=i===0;
  return `<li class="leader-entry${isLeader?' leader-top':''}">
   <button type="button" class="leader-person" data-player="${esc(p.name)}" aria-label="View ${esc(displayPlayerName(p.name))}'s profile">
    <span class="leader-avatar" aria-hidden="true">${portraitHTML(p.name)}<span class="leader-rank">${String(i+1).padStart(2,'0')}</span></span>
    <span class="leader-name">${esc(displayPlayerName(p.name))}</span>
   </button>
   <span class="leader-total" aria-label="${p[field]} ${label.toLowerCase()}">${p[field]}</span>
  </li>`;
 }).join('');
 return `<section class="panel record-board" aria-label="${esc(heading)} leaderboard">
  <div class="panel-heading"><h3>${esc(heading)}</h3><span class="record-count">${esc(badgeText)}</span></div>
  <div class="leader-header"><span>PLAYER</span><span>${label}</span></div>
  ${rows?`<ol class="leader-list">${rows}</ol>`:`<div class="leader-empty">${esc(emptyText)}</div>`}
 </section>`;
}
// Only Hibiscus Coast Mens matches award MVP vote points; mixed matches award a chosen MOTM only.
// Missing Men's vote records remain pending, independently from official MOTM awards.
const mvpResults=db.mvpVotesByMatch||{};
function mvpResult(m){return m.competition==='Hibiscus Coast Mens'&&Object.prototype.hasOwnProperty.call(mvpResults,m.id)?mvpResults[m.id]:null}
function mvpWeekKey(date){const d=new Date(date+'T12:00:00Z');const day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day);return d.toISOString().slice(0,10)}
function mvpSeries(){
 const games=matches.filter(m=>m.season==='2026/27'&&m.competition==='Hibiscus Coast Mens'&&m.date&&mvpResult(m)!==null).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 const byWeek=new Map();
 for(const m of games){const k=mvpWeekKey(m.date);if(!byWeek.has(k))byWeek.set(k,{key:k,lastDate:m.date,votes:{},games:[]});const week=byWeek.get(k);week.lastDate=m.date;week.games.push(m);for(const [name,amount] of Object.entries(mvpResult(m))){week.votes[name]=(week.votes[name]||0)+amount}}
 const weeks=[...byWeek.values()].sort((a,b)=>a.key.localeCompare(b.key));
 const cumulative=new Map();const members=new Map();
 weeks.forEach((w,i)=>{for(const [name,v] of Object.entries(w.votes)){cumulative.set(name,(cumulative.get(name)||0)+v)}for(const [name,v] of cumulative){if(v>0){if(!members.has(name))members.set(name,Array(weeks.length+1).fill(0));members.get(name)[i+1]=v}}});
 // Cumulative values carry forward for every week, including weeks when a player receives no votes.
 for(const [name,arr] of members){let last=0;for(let i=1;i<arr.length;i++){last=arr[i]||last;arr[i]=last}}
 const players=[...members].map(([name,values])=>({name,values,total:values[values.length-1]||0})).filter(p=>p.total>0).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,undefined,{sensitivity:'base'}));
 return {weeks,players,games};
}
function mvpSvg(series,compact=false){
 const players=series.players,weeks=series.weeks;
 const W=compact?440:1060,L=compact?41:64,R=compact?370:976,T=39,H=Math.max(compact?306:336,players.length*40+130),B=H-47;
 const max=Math.max(1,...players.map(p=>p.total));
 const step=Math.max(1,Math.ceil((max+1)/4));const upper=step*4;
 const xFor=i=>L+(R-L)*i/Math.max(1,weeks.length);
 const yFor=n=>B-(B-T)*n/upper;
 const colours=['#AE791D','#7433B3','#118B91','#C74F79','#3979B7','#879331','#A64D31','#C47B37'];
 const grid=Array.from({length:5},(_,i)=>{const val=i*step,y=yFor(val);return `<line x1="${L}" y1="${y}" x2="${R}" y2="${y}" class="mvp-grid-line"/><text x="${L-11}" y="${y+4}" class="mvp-axis" text-anchor="end">${val}</text>`}).join('');
 const labs=[{label:'START',x:L},...weeks.map((w,i)=>({label:new Date(w.lastDate+'T12:00:00Z').toLocaleDateString('en-NZ',{day:'numeric',month:'short'}).toUpperCase(),x:xFor(i+1)}))].map(l=>`<text x="${l.x}" y="${B+28}" class="mvp-axis mvp-x" text-anchor="middle">${esc(l.label)}</text>`).join('');
 const n=players.length;const endpoints=players.map((p,i)=>({index:i,name:p.name,y:yFor(p.total)})).sort((a,b)=>a.y-b.y);
 const space=compact?30:39;const minY=T+20,maxY=B-15;
 for(let i=0;i<endpoints.length;i++){endpoints[i].labelY=Math.max(endpoints[i].y,i?endpoints[i-1].labelY+space:minY)}
 const overflow=endpoints.length?endpoints[endpoints.length-1].labelY-maxY:0;
 if(overflow>0){for(const e of endpoints)e.labelY-=overflow}
 const endpointY=Object.fromEntries(endpoints.map(e=>[e.name,e.labelY]));
 const lines=players.map((p,i)=>{
  const col=colours[i%colours.length];const xy=p.values.map((val,j)=>[xFor(j),yFor(val)]);
  const poly=xy.map(v=>v.map(n=>n.toFixed(1)).join(',')).join(' ');
  const dots=xy.slice(1).map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="${compact?4:5}" fill="${col}" stroke="#fff" stroke-width="2"><title>${esc(p.name)} · ${p.values[j+1]} points · ${esc(weeks[j].lastDate)}</title></circle>`).join('');
  const last=xy[xy.length-1],src=playerPortraits[p.name],cy=endpointY[p.name],r=compact?13:16;
  const clip=`mvp-avatar-${compact?'mobile':'desktop'}-${i}`;
  const avatar=src?`<defs><clipPath id="${clip}"><circle cx="${last[0]+r+6}" cy="${cy}" r="${r}"/></clipPath></defs><image href="${esc(src)}" x="${last[0]+6}" y="${cy-r}" width="${r*2}" height="${r*2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})"/>`:`<circle cx="${last[0]+r+6}" cy="${cy}" r="${r}" fill="#e2c5e8"/><text x="${last[0]+r+6}" y="${cy+4}" text-anchor="middle" font-size="${compact?10:12}" font-weight="900" fill="#51277a">${esc(playerInitial(p.name))}</text>`;
  return `<g class="mvp-series"><polyline points="${poly}" stroke="${col}" stroke-width="${compact?3.4:4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><line x1="${last[0]}" y1="${last[1]}" x2="${last[0]+6}" y2="${cy}" stroke="${col}" stroke-width="1.5" opacity=".5"/>${dots}<a href="#players/${encodeURIComponent(p.name)}" aria-label="${esc(p.name)}: ${p.total} MVP points"><title>${esc(p.name)} · ${p.total} MVP points</title>${avatar}<circle cx="${last[0]+r+6}" cy="${cy}" r="${r}" stroke="${col}" stroke-width="2.5" fill="none"/></a></g>`;
 }).join('');
 return `<svg class="mvp-chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Cumulative MVP points by week: ${esc(players.map(p=>p.name+' '+p.total).join(', '))}"><rect x="0" y="0" width="${W}" height="${H}" fill="#fbf8ff"/>${grid}<line x1="${L}" y1="${T}" x2="${L}" y2="${B}" class="mvp-axis-line"/><line x1="${L}" y1="${B}" x2="${R}" y2="${B}" class="mvp-axis-line"/>${lines}${labs}</svg>`;
}
function mvpTracker(){
 const {players,weeks,games}=mvpSeries();
 const pending=matches.filter(m=>m.season==='2026/27'&&m.competition==='Hibiscus Coast Mens'&&!m.forfeit&&mvpResult(m)===null).length;
 if(!players.length) return `${sectionHeading('MVP Tracker')}<div class="panel panel-pad">No MVP votes recorded yet. Players will appear here after their first vote.</div>`;
 const colours=['#AE791D','#7433B3','#118B91','#C74F79','#3979B7','#879331','#A64D31','#C47B37'];
 const totalVotes=players.reduce((s,p)=>s+p.total,0);
 const legend=players.map((p,i)=>`<button class="mvp-person" type="button" data-player="${esc(p.name)}" aria-label="View ${esc(displayPlayerName(p.name))}'s profile"><span class="mvp-portrait" style="--mvp-player-colour:${colours[i%colours.length]}">${portraitHTML(p.name)}</span><span class="mvp-person-name">${esc(displayPlayerName(p.name))}</span><span class="mvp-person-score">${p.total} <small>pts</small></span></button>`).join('');
 return `<section class="mvp-tracker" aria-label="2026/27 MVP points tracker"><div class="mvp-section-heading"><div><div class="eyebrow">PLAYER OF THE YEAR RACE</div><h2>MVP Tracker<span class="mvp-spark">★</span></h2><p>Cumulative MOTM votes · Hibiscus Coast Men’s only</p></div><div class="mvp-stamp"><strong>${totalVotes}</strong><span>VOTES RECORDED</span></div></div><div class="panel mvp-chart-panel"><div class="mvp-chart-head"><span>2026/27 MVP POINTS OVER TIME</span><span>${games.length} ${games.length===1?'MATCH':'MATCHES'} WITH VOTES</span></div><div class="mvp-chart-wide">${mvpSvg({players,weeks},false)}</div><div class="mvp-chart-compact">${mvpSvg({players,weeks},true)}</div><div class="mvp-chart-legend">${legend}</div><p class="mvp-footnote">Only Hibiscus Coast Men’s matches use MVP voting. Every vote earns 1 point. Mixed matches award a chosen MOTM but no vote points. Lines show cumulative points by week; players appear after their first vote.${pending?` Voting pending for ${pending} HBC Men’s ${pending===1?'match':'matches'}; those points are not assumed to be zero.`:''}</p></div></section>`;
}
function currentSeasonPage(){
 const currentSeason='2026/27';
 const currentMatches=matches.filter(m=>m.season===currentSeason&&competitionMatches(m,state.currentCompetition));
 const currentFixtures=upcoming.filter(f=>f.season===currentSeason&&competitionMatches(f,state.currentCompetition)).sort(fixtureOrder);
 const t=totals(currentMatches);
 const sorted=[...currentMatches].sort((a,b)=>matchChronology(b,a));
 const rank=field=>allPlayers(currentMatches).filter(p=>p[field]>0).sort((a,b)=>b[field]-a[field]||a.name.localeCompare(b.name,undefined,{sensitivity:'base'})).slice(0,10);
 const board=(field,heading)=>leaderboardPanel(rank(field),field,heading,field==='motm'?'No MOTM awards recorded yet':'No recorded players yet');
 const choose=`<div class="filters current-filters"><label for="current-comp" class="filter-caption">COMPETITION</label><select id="current-comp" class="select" data-current-competition aria-label="Filter current season competition">${opts(comps,state.currentCompetition)}</select></div>`;
 return `<div class="eyebrow">MATCHDAY CENTRAL · 2026/27</div><h1 class="headline">2026/27<span style="color:var(--purple)">.</span></h1><p class="subtitle">The 2026/27 season in one place: upcoming fixtures, completed results and player leaderboards across league fixtures and one-day tournaments.</p>${choose}<div class="metrics">${metric('Matches',t.played)}${metric('Wins',t.wins)}${metric('Goals scored',t.gf)}${metric('Goal difference',(t.gf-t.ga)>0?'+'+(t.gf-t.ga):t.gf-t.ga)}</div>${sectionHeading('Fixtures & pending scorecards')}<div class="fixture-grid">${currentFixtures.length?currentFixtures.map(fixtureCard).join(''):'<div class="panel panel-pad current-empty">No upcoming fixtures recorded for this competition.</div>'}</div>${tournamentTeasers('2026/27',state.currentCompetition)}${sectionHeading('2026/27 results')}<div class="panel">${matchTable(sorted,'No results recorded in this competition yet.')}</div>${sectionHeading('Season leaderboards')}<p class="current-board-note">2026/27 only · ${esc(state.currentCompetition)} · Equal totals are ordered alphabetically by first name.</p><div class="record-leaderboards current-boards">${board('goals','Golden Boot')}${board('apps','Appearances')}${board('motm','MOTM Awards')}</div>${mvpTracker()}<p class="footnote">Completed match scores and confirmed scorers/MOTM count immediately. Official results include confirmed appearances and goals. Provisional scorecards are not included in cumulative totals until confirmed.</p>`;
}
function matchPage(){if(state.match){const m=matches.find(x=>x.id===state.match);if(m)return matchDetail(m)}const ms=filtered().filter(m=>m.opponent.toLowerCase().includes(state.search.toLowerCase())).sort((a,b)=>matchChronology(b,a));return `<div class="eyebrow">THE FULL HISTORY</div><h1 class="headline">Match archive<span style="color:var(--purple)">.</span></h1><p class="subtitle">Every recorded Palmer Violets fixture. Select a match to view its line-up, goalscorers and awards.</p>${filtersHTML(true)}<div class="panel">${matchTable(ms)}</div><p class="footnote">${ms.length} matches shown. Historic opponent names are retained, with aliases combined for head-to-head records.</p>`}
function compactPlayer(name,more='',extra=''){
 return `<button type="button" class="squad-person ${extra}" data-player="${esc(name)}" aria-label="View ${esc(displayPlayerName(name))}'s profile"><span class="squad-avatar" aria-hidden="true">${portraitHTML(name)}</span><span class="squad-name">${esc(displayPlayerName(name))}</span>${more}</button>`;
}
function matchDetail(m){
 const sc=m.players.filter(p=>p.goals).sort((a,b)=>b.goals-a.goals||a.name.localeCompare(b.name));
 const motm=m.players.filter(p=>p.motm);
 const scorers=sc.map(p=>`<li class="scorer-entry">${compactPlayer(p.name)}<strong class="scorer-total" aria-label="${p.goals} goals">${p.goals}</strong></li>`);
 if(m.ownGoals) scorers.push(`<li class="scorer-entry scorer-own-goal"><span class="squad-avatar own-goal-avatar" aria-hidden="true">OG</span><span class="squad-name">Opposition own goal</span><strong class="scorer-total">${m.ownGoals}</strong></li>`);
 if(m.unassignedGoals) scorers.push(`<li class="scorer-entry scorer-unassigned"><span class="squad-avatar own-goal-avatar" aria-hidden="true">?</span><span class="squad-name">Goalscorer not confirmed (not counted as an own goal)</span><strong class="scorer-total">${m.unassignedGoals}</strong></li>`);
 const scorersHTML=m.forfeit?'<p class="lineup-empty">Result awarded 3–0 by forfeit. No individual goalscorers are credited.</p>':scorers.length?`<ul class="scorer-list">${scorers.join('')}</ul>`:'<p class="lineup-empty">No Palmer Violets goals in this match</p>';
 const motmHTML=m.forfeit?'<strong>Not applicable (forfeit)</strong>':m.motmStatus==='unconfirmed'?'<strong>Not confirmed</strong>':m.motmStatus==='not-recorded'?'<strong>Not recorded</strong>':motm.length?`<div class="match-motm-list">${motm.map(p=>compactPlayer(p.name,'','motm-person')).join('')}</div>`:'<strong>None awarded</strong>';
 const ordered=[...m.players].sort((a,b)=>b.goals-a.goals||a.name.localeCompare(b.name));
 const showMvp=!m.forfeit&&m.season==='2026/27'&&m.competition==='Hibiscus Coast Mens';
 const voting=mvpResult(m);
 const lineupHTML=ordered.map(p=>`<li class="lineup-entry${showMvp?' lineup-with-mvp':''}"><div class="lineup-player">${compactPlayer(p.name)}</div><span class="lineup-number${p.goals?' has-goals':''}" aria-label="${p.goals} goals">${p.goals||'—'}</span><span class="lineup-number${p.motm?' has-motm':''}" aria-label="${p.motm?'MOTM award':'No MOTM award'}">${p.motm?'★':'—'}</span>${showMvp?`<span class="lineup-number${voting&&voting[p.name]?' has-mvp':''}" aria-label="${voting?((voting[p.name]||0)+' MVP points'):'MVP votes pending'}">${voting?(voting[p.name]||'—'):'—'}</span>`:''}</li>`).join('');
 const votesSorted=voting?Object.entries(voting).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])):[];
 const mvpMatchSummary=showMvp?`<div class="thin-label">MVP POINTS (VOTES)</div><div class="match-mvp-summary">${voting?votesSorted.length?votesSorted.map(([name,pts])=>`<div class="match-mvp-recipient">${compactPlayer(name)}<strong>${pts} pts</strong></div>`).join(''):'No votes awarded':'Voting not recorded yet'}</div>`:'';
 return `<button class="back" data-back="matches">← Back to match archive</button>${m.tournamentId?`<a class="tournament-match-back" href="#tournaments/${encodeURIComponent(m.tournamentId)}">↗ View this tournament</a>`:''}<div class="eyebrow">${esc(m.competition)} <span>✦</span> ${esc(m.season)} ${m.phase==='Finals'?'· FINALS':''}</div><h1 class="headline">Palmer Violets <span class="vs">vs</span> ${esc(m.opponent)}</h1><p class="subtitle">${fmtDate(m.date)} · ${esc(m.phase)} phase${m.forfeit?' · 3–0 forfeit awarded to Palmer Violets':''}</p><div class="panel panel-pad" style="margin-bottom:17px"><div class="result-header"><div><div class="muted mini">FULL TIME</div><div class="score-big">${m.gf} <span class="vs">–</span> ${m.ga}</div></div>${tag(m)}</div></div><div class="split"><div class="panel"><div class="panel-heading"><h3>Goalscorers</h3></div>${scorersHTML}</div><div class="panel"><div class="panel-heading"><h3>Match details</h3></div><div class="panel-pad"><div class="thin-label">MAN OF THE MATCH</div><div class="match-motm-field">${motmHTML}</div><div class="thin-label">RECORDED APPEARANCES</div><p><strong>${m.players.length}</strong>${m.forfeit?' · Match not played (forfeit)':''}${m.lineupStatus==='partial'?' confirmed players so far (full lineup pending)':''}</p>${mvpMatchSummary}<div class="thin-label">OPPONENT PROFILE</div><p><button class="back" style="margin:6px 0 0" data-opponent="${esc(m.opponentId)}">View head-to-head →</button></p></div></div></div>${sectionHeading(m.lineupStatus==='partial'?'Confirmed players · partial lineup':'Match line-up')}${m.lineupStatus==='partial'?`<p class="footnote" style="margin-bottom:16px">${esc(m.lineupNote||'The score, named goalscorers and MOTM are confirmed. The full appearance list has not been provided. Only these confirmed players are credited with appearances; totals may increase when the lineup is completed.')}</p>`:''}<section class="panel lineup-panel" aria-label="Match line-up"><div class="lineup-header${showMvp?' lineup-with-mvp':''}"><span>PLAYER</span><span>GOALS</span><span>MOTM</span>${showMvp?'<span>MVP PTS</span>':''}</div><ul class="lineup-list">${lineupHTML|| (m.forfeit?'<li class="lineup-empty">Fixture was forfeited. No players made an appearance.</li>':'')}</ul></section>${showMvp&&!voting?'<p class="footnote">MVP voting for this game has not been recorded yet. Dashes do not mean zero votes.</p>':''}${m.motmStatus==='unconfirmed'?'<p class="footnote">MOTM is awaiting confirmation for this match.</p>':''}${m.unassignedGoals?`<p class="footnote">${m.unassignedGoals} goal(s) are included in the team score but have no confirmed scorer. They are not recorded as own goals or credited to a player.</p>`:''}${m.motmStatus==='not-recorded'?'<p class="footnote">No match-specific MOTM was supplied. The overall tournament MOTM is shown on the tournament page.</p>':''}${m.forfeit?'<p class="footnote">This is an official 3–0 administrative victory. As no match was played, no player goals, appearances, match MOTM, or MVP votes are counted. It is also excluded from on-field clean sheets.</p>':''}`;
}
function playerPage(){if(state.player){return playerDetail(state.player)}const ps=sortedPlayers(filtered(),'apps').filter(p=>(p.name+' '+displayPlayerName(p.name)).toLowerCase().includes(state.search.toLowerCase()));return `<div class="eyebrow">THE PEOPLE BEHIND THE NUMBERS</div><h1 class="headline">Player database<span style="color:var(--purple)">.</span></h1><p class="subtitle">Explore appearances, goals and MOTM awards. Select any player to see their season-by-season breakdown.</p>${filtersHTML(true)}<div class="player-grid">${ps.map(p=>`<button class="player-card" data-player="${esc(p.name)}" aria-label="Open ${esc(displayPlayerName(p.name))} player profile"><span class="player-art">${portraitHTML(p.name)}<span class="player-nameplate">${playerNameHTML(p.name)}</span></span><span class="player-card-info"><span class="player-status">${p.played.some(m=>m.season==='2026/27')?'2026/27 squad':'Club player'}</span><span class="player-stats"><span><b>${p.apps}</b> Apps</span><span><b>${p.goals}</b> Goals</span><span><b>${p.motm}</b> MOTM</span></span></span></button>`).join('')}</div>${ps.length?'':`<div class="empty">No players match those filters.</div>`}`}
// Career insights use the entire completed-match archive, independently of the
// player page's season/competition filters. A tournament game counts as one match.
function playerCareerInsights(name){
 const games=matches.filter(m=>m.players.some(p=>p.name===name));
 const teammateCounts=new Map(),competitionCounts=new Map();
 let hattricks=0,braces=0,scoringGames=0,bestGoals=0,bestGame=null;
 games.forEach(m=>{
  const appearance=m.players.find(p=>p.name===name);
  const goals=Math.max(0,Number(appearance.goals)||0);
  if(goals>=3)hattricks++;
  if(goals===2)braces++;
  if(goals>0)scoringGames++;
  if(goals>bestGoals||(goals>0&&goals===bestGoals&&(!bestGame||matchChronology(m,bestGame)>0))){bestGoals=goals;bestGame=m;}
  // Use the actual recorded lineup, with each teammate counted only once per game.
  new Set(m.players.map(p=>p.name).filter(other=>other!==name)).forEach(other=>{
   teammateCounts.set(other,(teammateCounts.get(other)||0)+1);
  });
  const c=competitionCounts.get(m.competition)||{name:m.competition,goals:0,apps:0};
  c.goals+=goals;c.apps++;
  competitionCounts.set(m.competition,c);
 });
 const teammates=[...teammateCounts].map(([name,apps])=>({name,apps})).sort((a,b)=>b.apps-a.apps||legacyNameCompare(a.name,b.name));
 const competitions=[...competitionCounts.values()].sort((a,b)=>b.goals-a.goals||b.apps-a.apps||a.name.localeCompare(b.name));
 const teammate=teammates[0]||null,competition=competitions[0]||null;
 const teammateTies=teammate?teammates.filter(p=>p.apps===teammate.apps).length:0;
 const compTies=competition?competitions.filter(c=>c.goals===competition.goals&&c.apps===competition.apps).length:0;
 return {hattricks,braces,scoringGames,bestGoals,bestGame,teammate,teammateTies,competition,compTies};
}
function playerCareerInsightsHTML(name){
 const s=playerCareerInsights(name);
 const tm=s.teammate;
 const teammateCard=tm?`<button type="button" class="career-insight-teammate" data-player="${esc(tm.name)}" aria-label="Open ${esc(displayPlayerName(tm.name))}'s profile">
  <span class="career-insight-portrait">${portraitHTML(tm.name)}</span>
  <span class="career-insight-person-name">${esc(displayPlayerName(tm.name))}</span>
  <span class="career-insight-person-link" aria-hidden="true">↗</span>
 </button><p class="career-insight-stat"><strong>${tm.apps}</strong> matches played together</p>${s.teammateTies>1?`<span class="career-insight-fine">Joint-highest with ${s.teammateTies-1} other ${s.teammateTies===2?'player':'players'}</span>`:''}`:
 `<p class="career-insight-empty">No shared matches recorded</p>`;
 const comp=s.competition;
 const compCard=comp?`<div class="career-insight-compname">${esc(competitionLabel(comp.name))}</div><p class="career-insight-stat"><strong>${comp.goals}</strong> ${comp.goals===1?'goal':'goals'} <span class="career-insight-stat-dot">·</span> <strong>${comp.apps}</strong> ${comp.apps===1?'appearance':'appearances'}</p>${s.compTies>1?'<span class="career-insight-fine">Joint-top competition after the appearance tie-break</span>':''}`:
 '<p class="career-insight-empty">No appearances yet</p>';
 const best=s.bestGame?`<button type="button" class="career-stat-game" data-match="${esc(s.bestGame.id)}" aria-label="View match vs ${esc(s.bestGame.opponent)}">vs ${esc(s.bestGame.opponent)} · ${esc(fmtDate(s.bestGame.date))} ↗</button>`:'No goals recorded';
 return `<section class="career-insights" aria-label="In-depth career statistics">
  <div class="career-insights-title"><div><span class="career-insights-eyebrow">THE NUMBERS BEHIND THE PLAYER</span><h2>Career insights<span>.</span></h2></div><span class="career-insights-scope">ALL SEASONS · ALL COMPETITIONS</span></div>
  <div class="career-insight-grid">
   <article class="career-insight-card career-insight-hattricks"><div class="career-insight-top"><span>01 / GOALSCORING</span><span aria-hidden="true">⚽</span></div><h3>Hat-tricks</h3><div class="career-insight-number">${s.hattricks}</div><p class="career-insight-sub">Matches scoring 3 or more goals</p></article>
   <article class="career-insight-card"><div class="career-insight-top"><span>02 / TEAM CHEMISTRY</span><span aria-hidden="true">♟</span></div><h3>Favourite teammate</h3>${teammateCard}<p class="career-insight-sub">Most appearances together</p></article>
   <article class="career-insight-card"><div class="career-insight-top"><span>03 / WHERE THEY THRIVE</span><span aria-hidden="true">★</span></div><h3>Favourite competition</h3>${compCard}<p class="career-insight-sub">Most goals · appearances break ties</p></article>
  </div>
  <div class="career-insight-more" aria-label="More career goalscoring statistics">
   <div class="career-insight-small"><span class="career-insight-small-label">BRACES</span><strong>${s.braces}</strong><span class="career-insight-small-note">Exactly 2 goals in a match</span></div>
   <div class="career-insight-small"><span class="career-insight-small-label">SCORING GAMES</span><strong>${s.scoringGames}</strong><span class="career-insight-small-note">Games with at least one goal</span></div>
   <div class="career-insight-small"><span class="career-insight-small-label">BEST SCORING GAME</span><strong>${s.bestGoals}</strong><span class="career-insight-small-note">${best}</span></div>
  </div>
  <p class="career-insights-footnote">Career figures include all recorded league and tournament matches. Teammate ties are displayed alphabetically by first name; competition ties are decided by appearances, then name. These insights stay all-time when you change the filters above.</p>
 </section>`;
}
// V62 — a self-contained five-guess football quiz. All questions are derived
// from the same verified match records that power player profiles. No external
// service, account, leaderboard or invented player data is required.
const quizRoster=allPlayers(matches).map(p=>p.name).sort(legacyNameCompare);
const quizSession={rounds:0,wins:0,streak:0,bestStreak:0,seen:[]};
let quizRound=null;
function quizShuffle(arr){
 const copy=[...arr];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
 return copy;
}
function quizClues(name){
 const played=[...matches].filter(m=>m.players.some(p=>p.name===name)).sort(matchChronology);
 const profile=allPlayers(matches).find(p=>p.name===name);
 const career=playerCareerInsights(name);
 const debut=played[0];
 const latest=played[played.length-1];
 const legacy=legacyByPlayer.get(name);
 const shirt=db.shirtNumbersBySeason?.['2026/27']?.[name];
 const activeSeason=played.filter(m=>m.season==='2026/27');
 const scoring=played.filter(m=>m.players.some(p=>p.name===name&&p.goals>0));
 const goalCount=ms=>ms.reduce((sum,m)=>sum+(m.players.find(p=>p.name===name)?.goals||0),0);
 const involved=kind=>played.filter(m=>res(m)===kind).length;
 const clean=played.filter(m=>m.ga===0).length;
 const competitions=[...new Set(played.map(m=>m.competition))];
 const seasonCount=[...new Set(played.map(m=>m.season))].length;
 const mostPlayed=[...new Map(competitions.map(comp=>[comp,played.filter(m=>m.competition===comp).length])).entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0];
 const compGoals=[...new Set(played.map(m=>m.competition))].map(comp=>({comp,goals:goalCount(played.filter(m=>m.competition===comp))})).filter(c=>c.goals>0).sort((a,b)=>b.goals-a.goals||a.comp.localeCompare(b.comp));
 const tournamentApps=played.filter(m=>!!m.tournamentId);
 const tournamentGoals=goalCount(tournamentApps);
 const tournamentHonours=tournaments.filter(t=>t.tournamentMOTM===name).length;
 const decisive=played.filter(m=>!m.tournamentId&&m.gf>m.ga&&(m.players.find(p=>p.name===name)?.goals||0)>=(m.gf-m.ga)).length;
 const teammateCount=new Set(played.flatMap(m=>m.players.filter(p=>p.name!==name).map(p=>p.name))).size;
 const clues=[];
 const add=(id,topic,label,value)=>clues.push({id,topic,label,value:String(value)});
 add('apps','APPEARANCES','Career appearances',`${profile.apps} matches`);
 add('goals','GOALSCORING','Career goals',`${profile.goals} goals`);
 add('motm','HONOURS','Career MOTM awards',`${profile.motm} awards`);
 add('goalRate','GOALSCORING','Goals per appearance',`${(profile.goals/profile.apps).toFixed(2)} goals per game`);
 add('win','RESULTS','Wins they featured in',`${involved('W')} wins`);
 add('draw','RESULTS','Draws they featured in',`${involved('D')} draws`);
 add('defeats','RESULTS','Losses they featured in',`${involved('L')} losses`);
 add('clean','RESULTS','Clean sheets when playing',`${clean} matches`);
 add('scoringGames','GOALSCORING','Matches with a goal',`${career.scoringGames} scoring games`);
 add('hatTricks','GOALSCORING','Hat-tricks',`${career.hattricks} games with 3+ goals`);
 add('braces','GOALSCORING','Two-goal games',`${career.braces} braces`);
 add('biggestHaul','GOALSCORING','Most goals in a game',`${career.bestGoals} goals`);
 add('decisive','GOALSCORING','Decisive league games',`${decisive} matches`);
 add('debutDate','DEBUT','Club debut date',fmtDate(debut.date));
 add('debutOpp','DEBUT','First opponent',`vs ${debut.opponent}`);
 add('debutSeason','DEBUT','Debut season',debut.season);
 add('legacy','IDENTITY','Legacy number',`#${String(legacy?.number??'—').padStart(2,'0')}`);
 add('playedSeasons','EXPERIENCE','Seasons represented',`${seasonCount} ${seasonCount===1?'season':'seasons'}`);
 add('competitions','EXPERIENCE','Competitions played',`${competitions.length} different competitions`);
 add('clubmates','TEAMWORK','Different teammates',`${teammateCount} different players`);
 add('latestDate','MATCH HISTORY','Most recent appearance',fmtDate(latest.date));
 add('latestOpp','MATCH HISTORY','Most recent opponent',`vs ${latest.opponent}`);
 add('seasonApps','2026/27','Appearances this season',`${activeSeason.length} matches`);
 add('seasonGoals','2026/27','Goals this season',`${goalCount(activeSeason)} goals`);
 add('bestCompApps','COMPETITIONS','Most-played competition',`${competitionLabel(mostPlayed[0])} · ${mostPlayed[1]} apps`);
 add('tournamentApps','TOURNAMENTS','Tournament appearances',`${tournamentApps.length} matches`);
 if(career.teammate)add('teammate','TEAMWORK','Most-played-with teammate',`${displayPlayerName(career.teammate.name)} · ${career.teammate.apps} matches together`);
 if(career.competition)add('favComp','COMPETITIONS','Favourite competition',`${competitionLabel(career.competition.name)} · ${career.competition.goals} goals, ${career.competition.apps} apps`);
 if(Number.isInteger(shirt))add('shirt','IDENTITY','2026/27 shirt number',`#${shirt}`);
 if(scoring.length){
  const last=scoring[scoring.length-1];
  add('lastGoalDate','GOALSCORING','Date of most recent goal',fmtDate(last.date));
  add('lastGoalOpp','GOALSCORING','Last opponent scored against',`vs ${last.opponent}`);
 }
 if(career.bestGame&&career.bestGoals>0)add('bestGame','GOALSCORING','Best scoring-game opponent',`vs ${career.bestGame.opponent} · ${career.bestGoals} goals`);
 if(compGoals.length)add('compGoals','COMPETITIONS','Most goals in one competition',`${compGoals[0].goals} in ${competitionLabel(compGoals[0].comp)}`);
 if(tournamentApps.length){
  add('tournamentGoals','TOURNAMENTS','Tournament goals',`${tournamentGoals} goals`);
  add('tournamentDate','TOURNAMENTS','Tournament match date',fmtDate(tournamentApps[0].date));
 }
 if(tournamentHonours)add('tournamentHonour','HONOURS','Tournament MOTM awards',`${tournamentHonours} award${tournamentHonours===1?'':'s'}`);
 // Use five different clues. Stats change automatically as the archive grows.
 const shuffled=quizShuffle(clues),picked=[],topics=new Set();
 for(const c of shuffled){if(!topics.has(c.topic)){picked.push(c);topics.add(c.topic);}if(picked.length===5)break;}
 if(picked.length<5)for(const c of shuffled){if(!picked.includes(c))picked.push(c);if(picked.length===5)break;}
 return quizShuffle(picked);
}
function quizStart(){
 if(!quizRoster.length)return;
 let available=quizRoster.filter(n=>!quizSession.seen.includes(n));
 if(!available.length){quizSession.seen=[];available=quizRoster;}
 const target=available[Math.floor(Math.random()*available.length)];
 quizSession.seen.push(target);
 quizRound={target,clues:quizClues(target),guesses:[],selected:'',query:'',over:false,won:false};
}
function quizSubmit(){
 const r=quizRound;
 if(!r||r.over||!r.selected||r.guesses.includes(r.selected))return;
 const pick=r.selected;
 r.guesses.push(pick);r.selected='';r.query='';
 if(pick===r.target){r.won=true;r.over=true;quizSession.wins++;quizSession.streak++;quizSession.bestStreak=Math.max(quizSession.bestStreak,quizSession.streak);quizSession.rounds++;}
 else if(r.guesses.length===5){r.over=true;quizSession.streak=0;quizSession.rounds++;}
 render();
 if(r.over){document.querySelector('.gp-finish')?.scrollIntoView({behavior:'smooth',block:'nearest'});}
 else{document.querySelector('.gp-clue-current')?.scrollIntoView({behavior:'smooth',block:'nearest'});}
}
function quizOptionsHTML(){
 const r=quizRound;
 const options=quizRoster.filter(n=>!r.guesses.includes(n)&&n.toLowerCase().includes(r.query.toLowerCase().trim()));
 return options.map(n=>`<button type="button" class="gp-option${r.selected===n?' selected':''}" data-quiz-pick="${esc(n)}" aria-pressed="${r.selected===n?'true':'false'}"><span class="gp-option-photo">${portraitHTML(n)}</span><span class="gp-option-name">${esc(displayPlayerName(n))}</span>${r.selected===n?'<span class="gp-option-check" aria-hidden="true">✓</span>':''}</button>`).join('')||'<p class="gp-no-options">No players match that search.</p>';
}
function quizGamePage(){
 if(!quizRound)quizStart();
 const r=quizRound;
 if(!r)return '<h1 class="headline">Guess the Player</h1><p>No players have been recorded yet.</p>';
 const revealed=Math.min(5,r.guesses.length+1);
 const left=5-r.guesses.length;
 const goal=r.over?allPlayers(matches).find(p=>p.name===r.target):null;
 const end=r.over?`<section class="gp-finish ${r.won?'gp-finish-win':'gp-finish-loss'}" aria-live="polite"><span class="gp-finish-kicker">${r.won?'✦ PLAYER IDENTIFIED':'FULL TIME · OUT OF GUESSES'}</span><h2>${r.won?`You got it in ${r.guesses.length}!`:'The mystery player was…'}</h2><div class="gp-reveal"><span class="gp-reveal-photo">${portraitHTML(r.target)}</span><div><strong>${esc(displayPlayerName(r.target))}</strong><span>Legacy #${legacyByPlayer.get(r.target)?.number??'—'} · ${goal.apps} apps · ${goal.goals} goals · ${goal.motm} MOTM</span></div></div><div class="gp-finish-actions"><button type="button" class="gp-primary" data-quiz-new>PLAY ANOTHER ROUND <span aria-hidden="true">↗</span></button><button type="button" class="gp-quiet" data-player="${esc(r.target)}">VIEW PLAYER PROFILE ↗</button></div></section>`:'';
 const clues=r.clues.map((c,i)=>{
  const open=r.over||i<revealed;
  return `<li class="gp-clue${open?' gp-clue-open':''}${i===revealed-1&&!r.over?' gp-clue-current':''}"><span class="gp-clue-n">${String(i+1).padStart(2,'0')}</span>${open?`<span class="gp-clue-body"><span class="gp-clue-topic">${esc(c.topic)}</span><strong>${esc(c.label)}</strong><span>${esc(c.value)}</span></span>`:`<span class="gp-clue-locked"><span aria-hidden="true">⌑</span> Locked clue <small>Revealed after an incorrect guess</small></span>`}</li>`;
 }).join('');
 const history=r.guesses.length?`<div class="gp-history"><span class="gp-caption">YOUR GUESSES</span><div class="gp-history-list">${r.guesses.map(n=>`<span class="gp-history-chip ${n===r.target?'right':'wrong'}"><span aria-hidden="true">${n===r.target?'✓':'×'}</span> ${esc(displayPlayerName(n))}</span>`).join('')}</div></div>`:'';
 return `<div class="gp-hero"><div><div class="gp-eyebrow">THE PALMER VIOLETS VAULT · PLAYER QUIZ</div><h1>GUESS <em>THE</em><br><span>PLAYER.</span></h1><p>Five randomly selected clues. Five chances to name the Violet. Every stat is taken from the club's real match archive.</p></div><div class="gp-hero-seal"><img src="logo.png" alt="" aria-hidden="true"><span>WHO'S THAT VIOLET?</span></div></div>
 <div class="gp-scoreboard" aria-label="Quiz session statistics"><div><span>GAMES WON</span><strong>${quizSession.wins}<small> / ${quizSession.rounds}</small></strong></div><div><span>CURRENT STREAK</span><strong>${quizSession.streak}</strong></div><div><span>BEST STREAK</span><strong>${quizSession.bestStreak}</strong></div><div><span>${r.over?'ROUND COMPLETE':'GUESSES LEFT'}</span><strong>${r.over?'—':left}<small>${r.over?'':' / 5'}</small></strong></div></div>
 <div class="gp-layout"><section class="gp-clue-panel" aria-label="Mystery player clues"><div class="gp-section-heading"><div><span class="gp-kicker">01 / THE CLUES</span><h2>PLAYER INTEL</h2></div><span class="gp-count">${r.over?5:revealed}<small> / 5 REVEALED</small></span></div><div class="gp-clue-dots">${r.clues.map((c,i)=>`<span class="${i<revealed||r.over?'on':''}" title="Clue ${i+1}${i<revealed||r.over?' revealed':' locked'}"></span>`).join('')}</div><ol class="gp-clue-list">${clues}</ol><p class="gp-clue-foot">${r.over?'All five clues revealed.':'A new clue unlocks after every incorrect guess.'}</p></section>
 <section class="gp-choice-panel" aria-label="Make your guess"><div class="gp-section-heading"><div><span class="gp-kicker">02 / YOUR MOVE</span><h2>${r.over?'ROUND RESULTS':'PICK A PLAYER'}</h2></div>${!r.over?`<span class="gp-count">${String(r.guesses.length+1).padStart(2,'0')}<small> / 05</small></span>`:''}</div>
 ${r.over?`<div class="gp-complete-note">${r.won?'Nicely played. Can you keep the streak going?':'No worries — the next mystery Violet is ready.'}</div>`:`<p class="gp-choice-intro">Search or select a squad member, then lock in your guess. Incorrect guesses reveal another clue.</p><label class="gp-search-label" for="gp-player-search">SEARCH THE PLAYER DATABASE</label><input type="search" autocomplete="off" autocapitalize="off" spellcheck="false" id="gp-player-search" class="gp-search" placeholder="Type a player name…" value="${esc(r.query)}"><div class="gp-option-count"><span>${quizRoster.length-r.guesses.length} players remaining</span><span>SELECT ONE BELOW</span></div><div class="gp-options" id="gp-options">${quizOptionsHTML()}</div><button type="button" class="gp-primary gp-submit" data-quiz-submit ${r.selected?'':'disabled'}>LOCK IN GUESS <span aria-hidden="true">→</span></button><button type="button" class="gp-giveup" data-quiz-giveup>Reveal player and end round</button>`}
 ${history}</section></div>${end}<p class="gp-notice">Clues are randomly selected from recorded appearances, goals, MOTM awards, hat-tricks, braces, teammates, competitions, debut records, shirt and legacy numbers, and more. All-time figures include tournament matches. Quiz streaks last for this browsing session; playing does not change official club statistics.</p>`;
}

function playerDetail(name){
 const global=sortedPlayers(matches,'apps').find(p=>p.name===name);if(!global)return '<p>No player found.</p>';
 const ms=filtered().filter(m=>m.players.some(p=>p.name===name));
 const p=allPlayers(ms).find(player=>player.name===name)||{apps:0,goals:0,motm:0};
 const stats=seasons.slice(1).map(season=>{const pp=allPlayers(matches.filter(m=>m.season===season)).find(p=>p.name===name);return {season,...(pp||{apps:0,goals:0,motm:0})}});
 const breakdown=comps.slice(1).filter(c=>c==='Tournaments'||!tournaments.some(t=>t.name===c)).map(competition=>{const pp=allPlayers(matches.filter(m=>competitionMatches(m,competition))).find(p=>p.name===name);return {competition,...(pp||{apps:0,goals:0,motm:0})}});
 return `<button class="back" data-back="players">← All players</button><div class="detail-head"><div class="profile-portrait">${portraitHTML(name,true)}</div><div class="profile-heading"><div class="eyebrow">PLAYER PROFILE</div><h1>${playerNameHTML(name)}</h1><span class="muted">Palmer Violets FC</span></div></div>${playerProfileFacts(name)}${tournamentHonoursHTML(name)}${filtersHTML()}
 <div class="career-basic-heading"><span>PLAYER PERFORMANCE</span><span>SELECTED FILTERS</span></div>
 <div class="metrics player-detail-metrics">${metric('Appearances',p.apps)}${metric('Goals',p.goals)}${metric('MOTM awards',p.motm)}${metric('Goals / match',p.apps?(p.goals/p.apps).toFixed(2):'0.00')}${goalDroughtMetric(name)}</div>
 ${playerCareerInsightsHTML(name)}
 <div class="split" style="margin-top:20px"><div class="panel"><div class="panel-heading"><h3>By season · All competitions</h3></div>${table(['SEASON','APPS','GOALS','MOTM'],stats.map(x=>`<tr><td><strong>${x.season}</strong></td><td class="numeric">${x.apps}</td><td class="numeric">${x.goals}</td><td class="numeric">${x.motm}</td></tr>`))}</div><div class="panel"><div class="panel-heading"><h3>By competition · All seasons</h3></div>${table(['COMPETITION','APPS','GOALS','MOTM'],breakdown.map(x=>`<tr><td><strong>${esc(x.competition)}</strong></td><td class="numeric">${x.apps}</td><td class="numeric">${x.goals}</td><td class="numeric">${x.motm}</td></tr>`))}</div></div>${sectionHeading('Match history')}<div class="panel">${matchTable([...ms].sort((a,b)=>matchChronology(b,a)),'No results found',name)}</div>`;
}

// Club-wide winning runs are computed from the dated match archive, not from a
// manually maintained record. Same-day fixtures retain their archive sequence.
// This is an all-time record: page-level competition/season filters do not alter it.
function winningStreaks(){
 const dated=matches.map((m,position)=>({m,position})).filter(x=>x.m.date)
  .sort((a,b)=>matchChronology(a.m,b.m)||a.position-b.position);
 const runs=[];let run=[];
 function flush(){if(run.length){runs.push({games:run,first:run[0].date,last:run[run.length-1].date,wins:run.length,gf:run.reduce((sum,m)=>sum+m.gf,0),ga:run.reduce((sum,m)=>sum+m.ga,0),active:false});run=[]}}
 for(const {m} of dated){if(res(m)==='W')run.push(m);else flush()}
 flush();
 if(runs.length&&dated.length&&res(dated[dated.length-1].m)==='W')runs[runs.length-1].active=true;
 // Equal length: earlier run first, including runs that straddle seasons.
 return runs.sort((a,b)=>b.wins-a.wins||a.first.localeCompare(b.first));
}
function winningStreaksHTML(){
 const top=winningStreaks().slice(0,3);
 if(!top.length)return '<div class="panel panel-pad">No winning streaks recorded yet.</div>';
 return `<div class="win-streaks" aria-label="Three longest winning streaks">${top.map((run,i)=>{
  const rank=1+top.slice(0,i).filter(other=>other.wins>run.wins).length;
  const tied=top.some((other,j)=>i!==j&&other.wins===run.wins);
  const period=run.first===run.last?fmtDate(run.first):`${fmtDate(run.first)} – ${fmtDate(run.last)}`;
  return `<article class="streak-card${i===0?' streak-record':''}${run.active?' streak-active':''}">
   <div class="streak-head">
    <div class="streak-place"><span class="streak-rank">#${rank}${tied?'=':''}</span><span class="streak-wins"><strong>${run.wins}</strong> consecutive wins</span></div>
    <div class="streak-flags">${i===0?'<span class="streak-flag streak-best">CLUB RECORD</span>':''}${run.active?'<span class="streak-flag streak-live">ACTIVE STREAK</span>':''}</div>
   </div>
   <div class="streak-summary"><span>📅 ${esc(period)}</span><span>⚽ ${run.gf} goals scored</span><span>🛡️ ${run.ga} conceded</span></div>
   <div class="streak-list">${run.games.map(m=>`<button class="streak-match" type="button" data-match="${esc(m.id)}" aria-label="${esc(fmtDate(m.date))}, Palmer Violets beat ${esc(m.opponent)}, ${m.gf} to ${m.ga}, open match">
     <time datetime="${esc(m.date)}">${esc(fmtDate(m.date))}</time><span class="streak-opponent">${esc(m.opponent)}</span><span class="streak-result">${m.gf}–${m.ga} <span class="streak-win">W</span></span>
    </button>`).join('')}</div>
  </article>`;
 }).join('')}</div><p class="footnote">All-time club record across competitions and seasons, calculated from completed matches. Same-day games follow the match archive order. Select a result to view its match details.</p>`;
}
function records(){
 const ms=filtered();
 const rank=field=>allPlayers(ms).sort((a,b)=>b[field]-a[field]||a.name.localeCompare(b.name,undefined,{sensitivity:'base'})).slice(0,10);
 const leaders=rank('goals'),apps=rank('apps'),awards=rank('motm');
 const opp=allOpponents(ms);
 const big=[...ms].sort((a,b)=>b.gf-a.gf).slice(0,5);
 if(state.opponent)return opponentPage(state.opponent);
 const rankingTable=(items,field,heading)=>leaderboardPanel(items,field,heading);
 return `<div class="eyebrow">THE RECORD BOOK</div><h1 class="headline">Statistics & records<span style="color:var(--purple)">.</span></h1><p class="subtitle">All-time and filtered leaderboards, standout performances and head-to-head records.</p>${filtersHTML()}<div class="record-leaderboards">${rankingTable(leaders,'goals','Golden Boot')}${rankingTable(apps,'apps','Most Appearances')}${rankingTable(awards,'motm','Most MOTM Awards')}</div><p class="footnote">Ranked by each category only. Equal totals are ordered alphabetically by first name.</p>${sectionHeading('Legacy numbers')}${legacyRegisterHTML()}${sectionHeading('Longest winning streaks')}${winningStreaksHTML()}${sectionHeading('Highest-scoring matches')}<div class="panel">${matchTable(big)}</div>${sectionHeading('Opponent head-to-head')}<div class="panel">${table(['OPPONENT','P','W','D','L','GF','GA'],opp.map(o=>{const t=totals(o.ms);return `<tr class="rowclick" data-opponent="${esc(o.name)}"><td><strong>${esc(o.name)}</strong></td><td class="numeric">${t.played}</td><td class="numeric">${t.wins}</td><td class="numeric">${t.draws}</td><td class="numeric">${t.losses}</td><td class="numeric">${t.gf}</td><td class="numeric">${t.ga}</td></tr>`}))}</div><p class="footnote">Opponent aliases are grouped into one profile. For example, The Playful Puppies and Funky Eh share head-to-head history.</p>`;
}
function opponentPage(name){const ms=filtered().filter(m=>m.opponentId===name),t=totals(ms);return `<button class="back" data-back="records">← All records</button><div class="eyebrow">OPPONENT PROFILE</div><h1 class="headline">${esc(name)}</h1><p class="subtitle">Palmer Violets head-to-head history</p><div class="metrics">${metric('Played',t.played)}${metric('Wins',t.wins)}${metric('Goals for',t.gf)}${metric('Goals against',t.ga)}</div>${sectionHeading('Head-to-head matches')}<div class="panel">${matchTable(ms)}</div>`}
function seasonPage(){const cards=seasons.slice(1).map(s=>{const ms=matches.filter(m=>m.season===s),t=totals(ms),competitions=[...new Set(ms.map(m=>m.competition))];return `<div class="season-card"><div class="eyebrow">${s==='2026/27'?'CURRENT SEASON':'COMPLETED SEASON'}</div><h3>${s}</h3><div class="muted mini">${competitions.map(esc).join(' · ')}</div><div class="big">${t.played}</div><div class="thin-label">MATCHES PLAYED</div><div class="season-stats"><span><b>${t.wins}</b> wins</span><span><b>${t.losses}</b> losses</span><span><b>${t.gf}</b> goals</span></div><p>${s==='2026/27'?'Verified results are shown here as each competition progresses. Tournament matches also count towards season and career statistics.':'Full audited season archive including appearances, scorers and match details.'}</p><button class="btn btn-secondary" data-seasonpage="${s}">Explore season ↗</button></div>`}).join('');return `<div class="eyebrow">OUR JOURNEY SO FAR</div><h1 class="headline">Season archive<span style="color:var(--purple)">.</span></h1><p class="subtitle">From our first Warkworth Mixed campaign to a full calendar of leagues and tournaments in 2026/27.</p><div class="season-cards">${cards}</div><div class="notice" style="margin-top:22px">2025/26 League and Finals are phases of the same <b>Hibiscus Coast Mens</b> competition; their statistics are combined. No separate Finals competition is created. One-day tournaments each have a separate competition record and a dedicated Tournaments page.</div>`}

// One-day tournaments are stored independently from leagues, but each completed match is
// part of the main archive with its own season, competition and tournamentId.
function tournamentTeasers(season,selectedCompetition='All competitions'){
 const events=tournaments.filter(t=>t.season===season&&(selectedCompetition==='All competitions'||selectedCompetition==='Tournaments'||selectedCompetition===t.name));
 if(!events.length)return '';
 return `<section class="tournament-teasers" aria-label="Season tournaments"><div class="section-head"><h2>One-day tournaments</h2><a class="small-link" href="#tournaments">All tournaments ↗</a></div><div class="tournament-teaser-grid">${events.map(t=>`<a class="tournament-teaser" href="#tournaments/${encodeURIComponent(t.id)}"><span class="tournament-teaser-symbol">✦</span><span class="tournament-teaser-copy"><span class="mini muted">${esc(fmtDate(t.date))} · ${esc(t.season)}</span><strong>${esc(t.name)}</strong><span class="mini">${esc(tournamentStatus(t))} · View tournament →</span></span></a>`).join('')}</div></section>`;
}
function tournamentsPage(){
 if(state.tournament){const t=tournamentById(state.tournament);if(t)return tournamentDetail(t)}
 const events=[...tournaments].sort((a,b)=>b.date.localeCompare(a.date));
 return `<div class="eyebrow">THE ONE-DAY COLLECTION</div><h1 class="headline">Tournaments<span style="color:var(--purple)">.</span></h1><p class="subtitle">Every one-day tournament has its own competition record, match list and player statistics. Games also contribute to that season and the club's all-time totals.</p>${events.length?`<div class="tournament-list">${events.map(t=>{
  const played=tournamentMatches(t.id),stats=totals(played);
  return `<a class="tournament-event" href="#tournaments/${encodeURIComponent(t.id)}"><div class="tournament-event-badge"><span>✦</span><small>PV</small></div><div class="tournament-event-main"><div class="eyebrow">${esc(t.season)} · ${esc(t.format||'Tournament')}</div><h2>${esc(t.name)}</h2><div class="tournament-event-meta"><span>◷ ${esc(fmtDate(t.date))}</span>${t.location?`<span>◉ ${esc(t.location)}</span>`:''}</div></div><div class="tournament-event-right"><span class="tournament-status ${tournamentStatus(t)==='Upcoming'?'tournament-upcoming':''}">${esc(tournamentStatus(t))}</span>${t.finish?`<span class="tournament-finish">${esc(t.finish)}</span>`:''}<span class="tournament-event-stats">${stats.played} recorded · ${stats.gf} goals${t.unreportedGames?.length?' · result pending':''}</span><span class="tournament-view">Explore →</span></div></a>`;
 }).join('')}</div>`:`<div class="panel panel-pad">No tournaments have been registered yet.</div>`}<p class="footnote">Tournaments are distinct from the Warkworth Mixed, Hibiscus Coast Men’s and Hibiscus Coast Mixed leagues. Results are never counted twice.</p>`;
}
function tournamentResultsTable(t,played){
 const unreported=(t.unreportedGames||[]).map(g=>({order:Number(g.order),report:g}));
 const entries=[...played.map(m=>({order:Number(m.tournamentOrder),match:m})),...unreported]
  .sort((a,b)=>a.order-b.order);
 const rows=entries.map(entry=>{
  if(entry.match)return matchRow(entry.match);
  const report=entry.report;
  return `<tr class="tournament-unreported-row" aria-label="${esc(report.phase)} details not yet supplied"><td class="match-date-col"><span class="muted mini">${esc(fmtDate(t.date))}</span></td><td class="match-opponent-col"><strong>${esc(report.phase)} · Unreported</strong><div class="muted mini">Opponent and match details not supplied</div></td><td class="match-comp-col"><span class="competition-cell">${esc(competitionLabel(t.name))}</span></td><td class="match-motm-col"><span class="muted">—</span></td><td class="match-score-col numeric"><span class="tournament-pending-tag">RESULT PENDING</span></td></tr>`;
 });
 return `<div class="match-results-table tournament-results-table">${table(['DATE','OPPONENT','COMPETITION','MOTM','SCORE'],rows)}</div>`;
}
function tournamentDetail(t){
 const played=[...tournamentMatches(t.id)].sort(matchChronology);
 const future=tournamentFixtures(t.id);
 const stats=totals(played);
 const leaders=allPlayers(played).sort((a,b)=>b.goals-a.goals||a.name.localeCompare(b.name,undefined,{sensitivity:'base'})).filter(p=>p.goals>0).slice(0,10);
 const apps=allPlayers(played).sort((a,b)=>b.apps-a.apps||a.name.localeCompare(b.name,undefined,{sensitivity:'base'})).slice(0,10);
 const honour=t.tournamentMOTM?`<div class="tournament-honours"><span class="tournament-honour-symbol">★</span><div><div class="eyebrow">TOURNAMENT PLAYER OF THE TOURNAMENT / MOTM</div>${compactPlayer(t.tournamentMOTM)}<p class="muted mini">One tournament-wide award. Counted once toward season and career MOTM totals, not assigned to an individual match.</p></div></div>`:'';
 return `<a class="back" href="#tournaments">← All tournaments</a><div class="tournament-detail-hero"><div class="tournament-detail-symbol">✦<span>PV</span></div><div><div class="eyebrow">TOURNAMENT RECORD · ${esc(t.season)}</div><h1 class="headline">${esc(t.name)}<span style="color:var(--purple)">.</span></h1><div class="tournament-detail-facts"><span>◷ ${esc(fmtDate(t.date))}</span>${t.location?`<span>◉ ${esc(t.location)}</span>`:''}${t.venue?`<span>⌖ ${esc(t.venue)}</span>`:''}<span class="tournament-status ${tournamentStatus(t)==='Upcoming'?'tournament-upcoming':''}">${esc(tournamentStatus(t))}</span>${t.finish?`<span class="tournament-finish">${esc(t.finish)}</span>`:''}</div></div></div><div class="metrics tournament-metrics">${metric('Matches recorded',stats.played)}${metric('Wins',stats.wins)}${metric('Goals scored',stats.gf)}${metric('Goals conceded',stats.ga)}</div>${honour}${future.length?`${sectionHeading('Scheduled matches')}<div class="fixture-grid">${future.map(fixtureCard).join('')}</div>`:''}${!played.length&&!future.length?`<div class="tournament-placeholder"><div class="tournament-placeholder-icon">▦</div><div><h3>Match schedule coming soon</h3><p>Opponents and kickoff times haven't been confirmed yet. When the tournament games are recorded, they'll appear here and in the 2026/27 season and all-time leaderboards.</p></div></div>`:''}${played.length?`${sectionHeading('Tournament results')}${t.unreportedGames?.length?`<p class="tournament-order-note">Group Games 1–5, then Plate quarter-final and Plate semi-final. Game 5’s opponent, score and lineup have not yet been provided, so it is not included in the statistics.</p>`:''}<div class="panel">${tournamentResultsTable(t,played)}</div><div class="record-leaderboards tournament-boards">${leaderboardPanel(leaders,'goals','Tournament goals','No goals recorded','TOP SCORERS')}${leaderboardPanel(apps,'apps','Tournament appearances','No appearances recorded','APPEARANCES')}</div>${t.notes?`<div class="tournament-data-note">${esc(t.notes)}</div>`:''}`:''}<p class="footnote">All completed tournament matches count once toward season and all-time appearances and goals. Tournament-wide MOTM awards count once toward season and all-time MOTM totals; no match-specific recipient is inferred. MVP voting points remain exclusive to Hibiscus Coast Men’s league matches.</p>`;
}

function awardPortrait(name){return `<span class="award-portrait" aria-hidden="true">${portraitHTML(name)}</span>`;}
function awardWinner(name,staticName=false){
 if(!name)return '<span class="award-tbd">Not recorded yet</span>';
 const label=esc(displayPlayerName(name));
 return staticName
  ? `<span class="award-person-static">${awardPortrait(name)}<span class="award-player-static">${label}</span></span>`
  : `<button type="button" class="award-person" data-player="${esc(name)}" aria-label="View ${label}'s profile">${awardPortrait(name)}<span class="award-player">${label}<span aria-hidden="true"> ↗</span></span></button>`;
}
function awardsPage(){
 const seasonsInOrder=['2026/27','2025/26','2024/25'];
 const cards=seasonsInOrder.map(season=>{
  const ms=matches.filter(m=>m.season===season);
  const winners=(db.awards||{})[season]||{};
  const ps=sortedPlayers(ms,'goals');
  const topScore=ps.length?ps[0].goals:0;
  const leaders=ps.filter(p=>p.goals===topScore && topScore>0);
  const current=season==='2026/27';
  const competition=[...new Set(ms.map(m=>m.competition))].join(' · ');
  const pots=winners.playerOfTheSeason;
  const gots=winners.goalOfTheSeason;
  const goalPlayer=gots?(typeof gots==='string'?gots:gots.player||''):'';
  const goalDesc=gots && typeof gots==='object' && gots.description?`<span class="award-meta">${esc(gots.description)}</span>`:'';
  const scorerLabel=leaders.length?leaders.map(p=>awardWinner(p.name)).join(''):'<span class="award-tbd">No goals recorded</span>';
  return `<article class="award-season"><div class="award-season-head"><div><div class="eyebrow">${current?'CURRENT SEASON':'SEASON HONOURS'}</div><h2>${esc(season)}</h2><div class="muted mini">${esc(competition)}</div></div><span class="award-status ${current?'ongoing':''}">${current?'In progress':'Completed'}</span></div><div class="award-trio"><div class="award-tile"><div class="award-symbol">♛</div><div class="award-category">PLAYER OF THE SEASON</div>${awardWinner(pots)}<p>Chosen end-of-season award</p></div><div class="award-tile"><div class="award-symbol">✦</div><div class="award-category">GOAL OF THE SEASON</div>${awardWinner(goalPlayer)}${goalDesc}<p>Chosen end-of-season goal</p></div><div class="award-tile award-golden"><div class="award-symbol">⚽</div><div class="award-category">TOP SCORER</div><div class="award-winners">${scorerLabel}</div><div class="award-score">${topScore} <span>${topScore===1?'goal':'goals'}${current?' · so far':''}</span></div><p>${current?'Current leading goalscorer':'Calculated from verified matches'}</p></div></div></article>`;
 }).join('');
 return `<div class="eyebrow">THE VIOLET HONOURS BOARD</div><h1 class="headline">Season awards<span style="color:var(--purple)">.</span></h1><p class="subtitle">Three awards for every season: Player of the Season, Goal of the Season, and Top Scorer. The goalscoring award uses verified match statistics; voted awards are listed when confirmed.</p><div class="awards-list">${cards}</div><p class="footnote">2026/27 is ongoing, so its leading scorer is provisional. League and Finals matches contribute together to the 2025/26 Hibiscus Coast Mens tally.</p>`;
}

function decorateTables(){document.querySelectorAll('.responsive-table').forEach(wrap=>{const heads=[...wrap.querySelectorAll('thead th')].map(th=>th.textContent.trim());wrap.querySelectorAll('tbody tr').forEach(row=>[...row.querySelectorAll('td')].forEach((cell,i)=>{cell.dataset.label=heads[i]||''}))})}
function render(){const fragment=(location.hash.slice(1)||'overview').split('/'),page=title[fragment[0]]?fragment[0]:'overview';state.page=page; if(page==='players')state.player=decodeURIComponent(fragment[1]||'');else state.player='';if(page==='matches')state.match=decodeURIComponent(fragment[1]||'');else state.match='';if(page==='records')state.opponent=decodeURIComponent(fragment[1]||'');else state.opponent='';if(page==='tournaments')state.tournament=decodeURIComponent(fragment[1]||'');else state.tournament='';$('#crumb').textContent=title[page].toUpperCase();document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.dataset.page===page));$('#app').innerHTML=`<div class="content">${({overview,current:currentSeasonPage,tournaments:tournamentsPage,matches:matchPage,players:playerPage,guess:quizGamePage,records,seasons:seasonPage,awards:awardsPage})[page]()}</div>`;decorateTables();document.title=title[page]+' — Palmer Violets';}
window.addEventListener('hashchange',()=>{state.search='';render();window.scrollTo({top:0,behavior:'instant'})});document.addEventListener('click',e=>{const qpick=e.target.closest('[data-quiz-pick]');const qsubmit=e.target.closest('[data-quiz-submit]');const qnew=e.target.closest('[data-quiz-new]');const qgiveup=e.target.closest('[data-quiz-giveup]');if(qpick&&quizRound&&!quizRound.over){quizRound.selected=qpick.dataset.quizPick;document.querySelectorAll('[data-quiz-pick]').forEach(b=>{const yes=b.dataset.quizPick===quizRound.selected;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',yes?'true':'false');b.querySelector('.gp-option-check')?.remove();if(yes)b.insertAdjacentHTML('beforeend','<span class="gp-option-check" aria-hidden="true">✓</span>');});const submit=document.querySelector('[data-quiz-submit]');if(submit)submit.disabled=false;return;}if(qsubmit){quizSubmit();return;}if(qnew){quizStart();render();window.scrollTo({top:0,behavior:'smooth'});return;}if(qgiveup&&quizRound&&!quizRound.over){quizRound.over=true;quizRound.won=false;quizSession.rounds++;quizSession.streak=0;render();document.querySelector('.gp-finish')?.scrollIntoView({behavior:'smooth',block:'nearest'});return;}const player=e.target.closest('[data-player]');const match=e.target.closest('[data-match]');const opp=e.target.closest('[data-opponent]');const back=e.target.closest('[data-back]');const sp=e.target.closest('[data-seasonpage]');if(player){location.hash='#players/'+encodeURIComponent(player.dataset.player)}else if(match){location.hash='#matches/'+encodeURIComponent(match.dataset.match)}else if(opp){location.hash='#records/'+encodeURIComponent(opp.dataset.opponent)}else if(back){location.hash='#'+back.dataset.back}else if(sp){state.season=sp.dataset.seasonpage;state.competition='All competitions';location.hash='#matches'}});document.addEventListener('change',e=>{if(e.target.matches('[data-current-competition]')){state.currentCompetition=e.target.value;render();return}if(e.target.matches('[data-filter]')){state[e.target.dataset.filter]=e.target.value;render()}});document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='gp-player-search'&&quizRound&&!quizRound.over){e.preventDefault();if(quizRound.selected){quizSubmit();return;}const first=document.querySelector('[data-quiz-pick]');if(first)first.click();}});document.addEventListener('input',e=>{if(e.target.id==='gp-player-search'&&quizRound&&!quizRound.over){quizRound.query=e.target.value;quizRound.selected='';const options=document.querySelector('#gp-options');if(options)options.innerHTML=quizOptionsHTML();const submit=document.querySelector('[data-quiz-submit]');if(submit)submit.disabled=true;return;}if(e.target.matches('[data-filter="search"]')){let pos=e.target.selectionStart;state.search=e.target.value;render();const el=$('[data-filter="search"]');if(el){el.focus();el.setSelectionRange(pos,pos)}}});render();
})();

// Jump to the legacy register after the hash-router has rendered Records.
document.addEventListener('click',e=>{
 const link=e.target.closest('[data-legacy-jump]');if(!link)return;
 if(location.hash==='#records'){e.preventDefault();document.getElementById('legacy-number-register')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
 const jump=()=>{window.removeEventListener('hashchange',jump);requestAnimationFrame(()=>document.getElementById('legacy-number-register')?.scrollIntoView({behavior:'smooth',block:'start'}));};
 window.addEventListener('hashchange',jump);
});

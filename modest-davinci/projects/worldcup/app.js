// World Cup 2026 Predictor Logic

// Country code mappings for FlagCDN
const FLAG_MAP = {
  "Mexico": "mx",
  "South Africa": "za",
  "South Korea": "kr",
  "Czechia": "cz",
  "Canada": "ca",
  "Bosnia and Herzegovina": "ba",
  "Qatar": "qa",
  "Switzerland": "ch",
  "Brazil": "br",
  "Morocco": "ma",
  "Haiti": "ht",
  "Scotland": "gb-sct",
  "USA": "us",
  "Paraguay": "py",
  "Australia": "au",
  "Türkiye": "tr",
  "Germany": "de",
  "Curaçao": "cw",
  "Ivory Coast": "ci",
  "Ecuador": "ec",
  "Netherlands": "nl",
  "Japan": "jp",
  "Sweden": "se",
  "Tunisia": "tn",
  "Belgium": "be",
  "Egypt": "eg",
  "Iran": "ir",
  "New Zealand": "nz",
  "Spain": "es",
  "Cape Verde": "cv",
  "Saudi Arabia": "sa",
  "Uruguay": "uy",
  "France": "fr",
  "Senegal": "sn",
  "Iraq": "iq",
  "Norway": "no",
  "Argentina": "ar",
  "Algeria": "dz",
  "Austria": "at",
  "Jordan": "jo",
  "Portugal": "pt",
  "DR Congo": "cd",
  "Uzbekistan": "uz",
  "Colombia": "co",
  "England": "gb-eng",
  "Croatia": "hr",
  "Ghana": "gh",
  "Panama": "pa"
};

// Initial groups data
const INITIAL_GROUPS = {
  A: ["Mexico", "South Africa", "South Korea", "Czechia"],
  B: ["Canada", "Bosnia and Herzegovina", "Qatar", "Switzerland"],
  C: ["Brazil", "Morocco", "Haiti", "Scotland"],
  D: ["USA", "Paraguay", "Australia", "Türkiye"],
  E: ["Germany", "Curaçao", "Ivory Coast", "Ecuador"],
  F: ["Netherlands", "Japan", "Sweden", "Tunisia"],
  G: ["Belgium", "Egypt", "Iran", "New Zealand"],
  H: ["Spain", "Cape Verde", "Saudi Arabia", "Uruguay"],
  I: ["France", "Senegal", "Iraq", "Norway"],
  J: ["Argentina", "Algeria", "Austria", "Jordan"],
  K: ["Portugal", "DR Congo", "Uzbekistan", "Colombia"],
  L: ["England", "Croatia", "Ghana", "Panama"]
};

// Global App State
const state = {
  step: 1, // 1: Group Stage, 2: Wildcards, 3: Knockouts, 4: Summary
  groups: {}, // groupLetter -> array of team objects { name, flag }
  wildcards: [], // array of group letters for the 8 selected 3rd-place teams
  knockouts: {
    r32: [], // 16 matches
    r16: [], // 8 matches
    qf: [],  // 4 matches
    sf: [],  // 2 matches
    third: null, // 1 match
    final: null  // 1 match
  }
};

// R32 Match Definitions matching the FIFA 2026 structure (bracket order)
const R32_MATCH_DEFS = [
  { id: 73, t1: { type: 'runnerUp', grp: 'A' }, t2: { type: 'runnerUp', grp: 'B' } },
  { id: 75, t1: { type: 'winner', grp: 'F' }, t2: { type: 'runnerUp', grp: 'C' } },
  { id: 74, t1: { type: 'winner', grp: 'E' }, t2: { type: 'third', slotId: 74 } },
  { id: 77, t1: { type: 'winner', grp: 'I' }, t2: { type: 'third', slotId: 77 } },
  { id: 76, t1: { type: 'winner', grp: 'C' }, t2: { type: 'runnerUp', grp: 'F' } },
  { id: 78, t1: { type: 'runnerUp', grp: 'E' }, t2: { type: 'runnerUp', grp: 'I' } },
  { id: 79, t1: { type: 'winner', grp: 'A' }, t2: { type: 'third', slotId: 79 } },
  { id: 80, t1: { type: 'winner', grp: 'L' }, t2: { type: 'third', slotId: 80 } },
  { id: 83, t1: { type: 'winner', grp: 'G' }, t2: { type: 'third', slotId: 83 } },
  { id: 84, t1: { type: 'winner', grp: 'D' }, t2: { type: 'third', slotId: 84 } },
  { id: 81, t1: { type: 'winner', grp: 'H' }, t2: { type: 'runnerUp', grp: 'J' } },
  { id: 82, t1: { type: 'runnerUp', grp: 'K' }, t2: { type: 'runnerUp', grp: 'L' } },
  { id: 86, t1: { type: 'winner', grp: 'B' }, t2: { type: 'third', slotId: 86 } },
  { id: 88, t1: { type: 'runnerUp', grp: 'D' }, t2: { type: 'runnerUp', grp: 'G' } },
  { id: 85, t1: { type: 'winner', grp: 'J' }, t2: { type: 'runnerUp', grp: 'H' } },
  { id: 87, t1: { type: 'winner', grp: 'K' }, t2: { type: 'third', slotId: 87 } }
];

// Initialize Application
function init() {
  // Populate groups from template
  for (const grp in INITIAL_GROUPS) {
    state.groups[grp] = INITIAL_GROUPS[grp].map(name => ({
      name: name,
      flag: FLAG_MAP[name] || "un"
    }));
  }
  
  // Render Step 1
  renderGroups();
  updateProgressNav();
  setupEventListeners();
}

// Render the 12 Groups
function renderGroups() {
  const container = document.getElementById('groups-grid');
  container.innerHTML = '';

  for (const grp in state.groups) {
    const groupCard = document.createElement('div');
    groupCard.className = 'group-card';
    
    let teamsHTML = '';
    state.groups[grp].forEach((team, idx) => {
      const posClass = idx === 0 ? 'pos-1st' : idx === 1 ? 'pos-2nd' : idx === 2 ? 'pos-3rd' : 'pos-4th';
      const badgeText = idx === 0 ? '1st' : idx === 1 ? '2nd' : idx === 2 ? '3rd' : '4th';
      
      teamsHTML += `
        <div class="team-row ${posClass}" data-team="${team.name}">
          <div class="team-info">
            <span class="pos-badge">${badgeText}</span>
            <img class="team-flag" src="https://flagcdn.com/w40/${team.flag}.png" alt="${team.name}" onerror="this.src='https://flagcdn.com/w40/un.png'">
            <span class="team-name">${team.name}</span>
          </div>
          <div class="rank-controls">
            <button class="btn-rank up" onclick="moveTeam('${grp}', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} aria-label="Move team up">
              <i class="fas fa-chevron-up"></i>
            </button>
            <button class="btn-rank down" onclick="moveTeam('${grp}', ${idx}, 1)" ${idx === 3 ? 'disabled' : ''} aria-label="Move team down">
              <i class="fas fa-chevron-down"></i>
            </button>
          </div>
        </div>
      `;
    });

    groupCard.innerHTML = `
      <h3>Group ${grp}</h3>
      <div class="group-teams">
        ${teamsHTML}
      </div>
    `;
    container.appendChild(groupCard);
  }
}

// Move team up or down in group ranking
window.moveTeam = function(groupLetter, index, direction) {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex > 3) return;
  
  // Swap teams
  const temp = state.groups[groupLetter][index];
  state.groups[groupLetter][index] = state.groups[groupLetter][targetIndex];
  state.groups[groupLetter][targetIndex] = temp;
  
  renderGroups();
  
  // If we have selected wildcards, update the references because the 3rd place teams might have changed
  if (state.wildcards.length > 0) {
    renderWildcards();
  }
};

// Step Navigation
function goToStep(stepNum) {
  // Validate transitions
  if (stepNum === 2 && state.step < 2) {
    renderWildcards();
  }
  
  if (stepNum === 3) {
    if (state.wildcards.length !== 8) {
      alert("Please select exactly 8 third-place teams to advance!");
      return;
    }
    generateKnockouts();
  }

  state.step = stepNum;
  
  // Update view visibility
  document.querySelectorAll('.step-view').forEach(view => {
    view.classList.remove('active');
  });
  document.getElementById(`step-${stepNum}`).classList.add('active');
  
  // Scroll to top of view
  window.scrollTo({ top: 0, behavior: 'smooth' });
  
  updateProgressNav();
}

window.goToStep = goToStep;

function updateProgressNav() {
  document.querySelectorAll('.nav-step').forEach(node => {
    const nodeStep = parseInt(node.getAttribute('data-step'));
    node.classList.remove('active', 'completed');
    if (nodeStep === state.step) {
      node.classList.add('active');
    } else if (nodeStep < state.step) {
      node.classList.add('completed');
    }
  });
}

// Render Step 2: Wildcard list
function renderWildcards() {
  const container = document.getElementById('wildcards-container');
  container.innerHTML = '';
  
  const nextBtn = document.getElementById('btn-to-step3');
  nextBtn.disabled = state.wildcards.length !== 8;
  
  document.getElementById('wildcard-count').innerText = state.wildcards.length;

  for (const grp in state.groups) {
    const team = state.groups[grp][2]; // 3rd place team
    const isSelected = state.wildcards.includes(grp);
    
    const card = document.createElement('div');
    card.className = `wildcard-card ${isSelected ? 'selected' : ''}`;
    card.onclick = () => toggleWildcard(grp);
    
    card.innerHTML = `
      <div class="wildcard-selection-indicator">
        <i class="fas ${isSelected ? 'fa-check-circle' : 'fa-circle'}"></i>
      </div>
      <img class="team-flag" src="https://flagcdn.com/w80/${team.flag}.png" alt="${team.name}" onerror="this.src='https://flagcdn.com/w80/un.png'">
      <span class="wildcard-group-label">Group ${grp} 3rd</span>
      <span class="wildcard-team-name">${team.name}</span>
    `;
    
    container.appendChild(card);
  }
}

// Toggle wildcard selection
function toggleWildcard(groupLetter) {
  const idx = state.wildcards.indexOf(groupLetter);
  if (idx !== -1) {
    // Remove
    state.wildcards.splice(idx, 1);
  } else {
    // Add if less than 8
    if (state.wildcards.length >= 8) {
      // Alert or flash animation
      const countLabel = document.querySelector('.wildcard-status');
      countLabel.classList.add('pulse-error');
      setTimeout(() => countLabel.classList.remove('pulse-error'), 500);
      return;
    }
    state.wildcards.push(groupLetter);
  }
  
  renderWildcards();
}

// Backtracking solver for 3rd place allocations (Annex C Solver)
function solveThirdPlaceAllocation(selectedGroups) {
  const slots = [
    { id: 74, eligible: ['A', 'B', 'C', 'D', 'F'] },
    { id: 77, eligible: ['C', 'D', 'F', 'G', 'H'] },
    { id: 79, eligible: ['C', 'E', 'F', 'H', 'I'] },
    { id: 80, eligible: ['E', 'H', 'I', 'J', 'K'] },
    { id: 83, eligible: ['A', 'E', 'H', 'I', 'J'] },
    { id: 84, eligible: ['B', 'E', 'F', 'I', 'J'] },
    { id: 86, eligible: ['E', 'F', 'G', 'I', 'J'] },
    { id: 87, eligible: ['D', 'E', 'I', 'J', 'L'] }
  ];

  const assignment = {};
  const used = new Set();

  function backtrack(idx) {
    if (idx === slots.length) return true;
    const slot = slots[idx];
    for (const group of selectedGroups) {
      if (!used.has(group) && slot.eligible.includes(group)) {
        used.add(group);
        assignment[slot.id] = group;
        if (backtrack(idx + 1)) return true;
        used.delete(group);
        delete assignment[slot.id];
      }
    }
    return false;
  }

  if (backtrack(0)) {
    return assignment;
  }
  
  // Guaranteed mathematical fallback
  const fallback = {};
  const remaining = [...selectedGroups];
  slots.forEach(slot => {
    const matchIdx = remaining.findIndex(g => slot.eligible.includes(g));
    if (matchIdx !== -1) {
      fallback[slot.id] = remaining[matchIdx];
      remaining.splice(matchIdx, 1);
    } else {
      fallback[slot.id] = remaining.shift();
    }
  });
  return fallback;
}

// Generate the initial Round of 32 knockout matches
function generateKnockouts() {
  const allocation = solveThirdPlaceAllocation(state.wildcards);
  
  // Construct R32
  state.knockouts.r32 = R32_MATCH_DEFS.map(def => {
    let team1 = null;
    let team2 = null;
    
    // Team 1 mapping
    if (def.t1.type === 'winner') {
      team1 = state.groups[def.t1.grp][0];
    } else if (def.t1.type === 'runnerUp') {
      team1 = state.groups[def.t1.grp][1];
    }
    
    // Team 2 mapping
    if (def.t2.type === 'runnerUp') {
      team2 = state.groups[def.t2.grp][1];
    } else if (def.t2.type === 'third') {
      const assignedGroup = allocation[def.t2.slotId];
      team2 = state.groups[assignedGroup][2]; // 3rd place team
    }
    
    return {
      id: def.id,
      team1: { ...team1, source: getSourceLabel(def.t1, allocation) },
      team2: { ...team2, source: getSourceLabel(def.t2, allocation) },
      winner: null
    };
  });
  
  // Initialize other rounds with empty slots
  state.knockouts.r16 = Array.from({ length: 8 }, (_, i) => ({ id: 89 + i, team1: null, team2: null, winner: null }));
  state.knockouts.qf = Array.from({ length: 4 }, (_, i) => ({ id: 97 + i, team1: null, team2: null, winner: null }));
  state.knockouts.sf = Array.from({ length: 2 }, (_, i) => ({ id: 101 + i, team1: null, team2: null, winner: null }));
  state.knockouts.third = { id: 103, team1: null, team2: null, winner: null };
  state.knockouts.final = { id: 104, team1: null, team2: null, winner: null };
  
  renderBracket();
  
  // Set default view tab for mobile
  switchMobileRound('r32');
}

function getSourceLabel(teamDef, allocation) {
  if (teamDef.type === 'winner') return `1st Group ${teamDef.grp}`;
  if (teamDef.type === 'runnerUp') return `2nd Group ${teamDef.grp}`;
  if (teamDef.type === 'third') {
    const grp = allocation[teamDef.slotId];
    return `3rd Group ${grp}`;
  }
  return '';
}

// Render Bracket columns
function renderBracket() {
  renderRoundColumn('r32', state.knockouts.r32);
  renderRoundColumn('r16', state.knockouts.r16);
  renderRoundColumn('qf', state.knockouts.qf);
  renderRoundColumn('sf', state.knockouts.sf);
  
  // Render Final and Third place
  renderFinalsMatch('final', state.knockouts.final);
  renderFinalsMatch('third', state.knockouts.third);
  
  // Hook up hover effects for paths
  setupBracketHoverEffects();
}

function renderRoundColumn(roundName, matches) {
  const container = document.getElementById(`bracket-${roundName}`);
  container.innerHTML = '';
  
  matches.forEach((match, idx) => {
    const card = document.createElement('div');
    card.className = 'match-card';
    card.setAttribute('data-match-id', match.id);
    
    const t1Name = match.team1 ? match.team1.name : "TBD";
    const t2Name = match.team2 ? match.team2.name : "TBD";
    
    const t1Flag = match.team1 ? `https://flagcdn.com/w40/${match.team1.flag}.png` : '';
    const t2Flag = match.team2 ? `https://flagcdn.com/w40/${match.team2.flag}.png` : '';
    
    const t1Class = match.team1 ? (match.winner === 0 ? 'winner' : (match.winner === 1 ? 'loser' : '')) : 'disabled';
    const t2Class = match.team2 ? (match.winner === 1 ? 'winner' : (match.winner === 0 ? 'loser' : '')) : 'disabled';
    
    card.innerHTML = `
      <div class="match-meta">Match ${match.id}</div>
      <div class="match-teams">
        <div class="bracket-team ${t1Class}" onclick="selectWinner('${roundName}', ${idx}, 0)" data-team-name="${t1Name}">
          <div class="team-details">
            ${t1Flag ? `<img class="team-flag" src="${t1Flag}" alt="" onerror="this.src='https://flagcdn.com/w40/un.png'">` : `<div class="team-flag-placeholder"></div>`}
            <span class="team-name">${t1Name}</span>
          </div>
          ${match.team1 && match.team1.source ? `<span class="team-source">${match.team1.source}</span>` : ''}
        </div>
        <div class="match-divider"></div>
        <div class="bracket-team ${t2Class}" onclick="selectWinner('${roundName}', ${idx}, 1)" data-team-name="${t2Name}">
          <div class="team-details">
            ${t2Flag ? `<img class="team-flag" src="${t2Flag}" alt="" onerror="this.src='https://flagcdn.com/w40/un.png'">` : `<div class="team-flag-placeholder"></div>`}
            <span class="team-name">${t2Name}</span>
          </div>
          ${match.team2 && match.team2.source ? `<span class="team-source">${match.team2.source}</span>` : ''}
        </div>
      </div>
    `;
    
    container.appendChild(card);
  });
}

function renderFinalsMatch(roundName, match) {
  const container = document.getElementById(`bracket-${roundName}`);
  container.innerHTML = '';
  
  if (!match) return;
  
  const card = document.createElement('div');
  card.className = `match-card ${roundName}-card`;
  
  const t1Name = match.team1 ? match.team1.name : "TBD";
  const t2Name = match.team2 ? match.team2.name : "TBD";
  
  const t1Flag = match.team1 ? `https://flagcdn.com/w40/${match.team1.flag}.png` : '';
  const t2Flag = match.team2 ? `https://flagcdn.com/w40/${match.team2.flag}.png` : '';
  
  const t1Class = match.team1 ? (match.winner === 0 ? 'winner' : (match.winner === 1 ? 'loser' : '')) : 'disabled';
  const t2Class = match.team2 ? (match.winner === 1 ? 'winner' : (match.winner === 0 ? 'loser' : '')) : 'disabled';
  
  card.innerHTML = `
    <div class="match-meta">${roundName === 'final' ? 'Championship' : 'Third Place Play-off'}</div>
    <div class="match-teams">
      <div class="bracket-team ${t1Class}" onclick="selectWinner('${roundName}', 0, 0)" data-team-name="${t1Name}">
        <div class="team-details">
          ${t1Flag ? `<img class="team-flag" src="${t1Flag}" alt="" onerror="this.src='https://flagcdn.com/w40/un.png'">` : `<div class="team-flag-placeholder"></div>`}
          <span class="team-name">${t1Name}</span>
        </div>
      </div>
      <div class="match-divider"></div>
      <div class="bracket-team ${t2Class}" onclick="selectWinner('${roundName}', 0, 1)" data-team-name="${t2Name}">
        <div class="team-details">
          ${t2Flag ? `<img class="team-flag" src="${t2Flag}" alt="" onerror="this.src='https://flagcdn.com/w40/un.png'">` : `<div class="team-flag-placeholder"></div>`}
          <span class="team-name">${t2Name}</span>
        </div>
      </div>
    </div>
  `;
  
  container.appendChild(card);
}

// Select match winner and propagate
window.selectWinner = function(roundName, matchIdx, teamIdx) {
  let match, winningTeam, losingTeam;
  
  if (roundName === 'final') {
    match = state.knockouts.final;
  } else if (roundName === 'third') {
    match = state.knockouts.third;
  } else {
    match = state.knockouts[roundName][matchIdx];
  }
  
  if (!match) return;
  
  winningTeam = teamIdx === 0 ? match.team1 : match.team2;
  losingTeam = teamIdx === 0 ? match.team2 : match.team1;
  
  if (!winningTeam) return; // Cannot select TBD
  
  match.winner = teamIdx;
  
  // Propagate to next rounds
  propagateWinner(roundName, matchIdx, winningTeam, losingTeam);
  
  renderBracket();
  
  // Check if championship is decided
  if (roundName === 'final') {
    triggerCelebration(winningTeam);
  }
};

function propagateWinner(roundName, matchIdx, winner, loser) {
  // R32 -> R16
  if (roundName === 'r32') {
    const nextMatchIdx = Math.floor(matchIdx / 2);
    const slotKey = matchIdx % 2 === 0 ? 'team1' : 'team2';
    
    // Clear downstream predictions if the team is changing
    const currentTeam = state.knockouts.r16[nextMatchIdx][slotKey];
    if (currentTeam && currentTeam.name !== winner.name) {
      clearDownstream(16, nextMatchIdx, slotKey);
    }
    
    state.knockouts.r16[nextMatchIdx][slotKey] = { ...winner };
  }
  
  // R16 -> QF
  if (roundName === 'r16') {
    const nextMatchIdx = Math.floor(matchIdx / 2);
    const slotKey = matchIdx % 2 === 0 ? 'team1' : 'team2';
    
    const currentTeam = state.knockouts.qf[nextMatchIdx][slotKey];
    if (currentTeam && currentTeam.name !== winner.name) {
      clearDownstream(8, nextMatchIdx, slotKey);
    }
    
    state.knockouts.qf[nextMatchIdx][slotKey] = { ...winner };
  }
  
  // QF -> SF
  if (roundName === 'qf') {
    const nextMatchIdx = Math.floor(matchIdx / 2);
    const slotKey = matchIdx % 2 === 0 ? 'team1' : 'team2';
    
    const currentTeam = state.knockouts.sf[nextMatchIdx][slotKey];
    if (currentTeam && currentTeam.name !== winner.name) {
      clearDownstream(4, nextMatchIdx, slotKey);
    }
    
    state.knockouts.sf[nextMatchIdx][slotKey] = { ...winner };
  }
  
  // SF -> Final & Third Place
  if (roundName === 'sf') {
    const slotKey = matchIdx === 0 ? 'team1' : 'team2';
    
    // Winner goes to Final
    const currentFinalTeam = state.knockouts.final[slotKey];
    if (currentFinalTeam && currentFinalTeam.name !== winner.name) {
      state.knockouts.final.winner = null;
      // If final was completed, reset step 4
      if (state.step === 4) {
        state.step = 3;
        document.getElementById('step-4').classList.remove('active');
        document.getElementById('step-3').classList.add('active');
        updateProgressNav();
      }
    }
    state.knockouts.final[slotKey] = { ...winner };
    
    // Loser goes to Third Place
    if (loser) {
      state.knockouts.third[slotKey] = { ...loser };
      state.knockouts.third.winner = null;
    }
  }
}

// Clear downstream node predictions recursively to prevent ghost lines
function clearDownstream(prevCount, prevIdx, slotKey) {
  if (prevCount === 16) { // clearing R16 slot
    state.knockouts.r16[prevIdx].winner = null;
    const nextMatchIdx = Math.floor(prevIdx / 2);
    const nextSlotKey = prevIdx % 2 === 0 ? 'team1' : 'team2';
    if (state.knockouts.qf[nextMatchIdx][nextSlotKey]) {
      clearDownstream(8, nextMatchIdx, nextSlotKey);
      state.knockouts.qf[nextMatchIdx][nextSlotKey] = null;
    }
  } else if (prevCount === 8) { // clearing QF slot
    state.knockouts.qf[prevIdx].winner = null;
    const nextMatchIdx = Math.floor(prevIdx / 2);
    const nextSlotKey = prevIdx % 2 === 0 ? 'team1' : 'team2';
    if (state.knockouts.sf[nextMatchIdx][nextSlotKey]) {
      clearDownstream(4, nextMatchIdx, nextSlotKey);
      state.knockouts.sf[nextMatchIdx][nextSlotKey] = null;
    }
  } else if (prevCount === 4) { // clearing SF slot
    state.knockouts.sf[prevIdx].winner = null;
    const nextSlotKey = prevIdx === 0 ? 'team1' : 'team2';
    if (state.knockouts.final[nextSlotKey]) {
      state.knockouts.final[nextSlotKey] = null;
      state.knockouts.final.winner = null;
    }
    if (state.knockouts.third[nextSlotKey]) {
      state.knockouts.third[nextSlotKey] = null;
      state.knockouts.third.winner = null;
    }
  }
}

// Highlight team paths when hovering
function setupBracketHoverEffects() {
  document.querySelectorAll('.bracket-team').forEach(el => {
    const name = el.getAttribute('data-team-name');
    if (!name || name === 'TBD') return;
    
    el.addEventListener('mouseenter', () => {
      document.querySelectorAll(`.bracket-team[data-team-name="${CSS.escape(name)}"]`).forEach(item => {
        item.classList.add('highlight-path');
      });
    });
    
    el.addEventListener('mouseleave', () => {
      document.querySelectorAll(`.bracket-team[data-team-name="${CSS.escape(name)}"]`).forEach(item => {
        item.classList.remove('highlight-path');
      });
    });
  });
}

// Champions Celebration & Confetti
function triggerCelebration(champion) {
  // Run confetti multiple times
  const duration = 3 * 1000;
  const end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#d4af37', '#fbbf24', '#1e3f20']
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#d4af37', '#fbbf24', '#1e3f20']
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }());
  
  // Wait 1.5s for drama, then go to summary step
  setTimeout(() => {
    goToStep(4);
    renderSummary();
  }, 1200);
}

// Render the final summary screen
function renderSummary() {
  const champ = state.knockouts.final.winner === 0 ? state.knockouts.final.team1 : state.knockouts.final.team2;
  const runnerUp = state.knockouts.final.winner === 0 ? state.knockouts.final.team2 : state.knockouts.final.team1;
  
  let third = null;
  let fourth = null;
  if (state.knockouts.third.winner !== null) {
    third = state.knockouts.third.winner === 0 ? state.knockouts.third.team1 : state.knockouts.third.team2;
    fourth = state.knockouts.third.winner === 0 ? state.knockouts.third.team2 : state.knockouts.third.team1;
  }
  
  const summaryCard = document.getElementById('summary-card');
  summaryCard.innerHTML = `
    <div class="champion-glow-ring"></div>
    <div class="champ-trophy">
      <i class="fas fa-trophy"></i>
    </div>
    <h2>WORLD CHAMPION</h2>
    <img class="summary-champ-flag" src="https://flagcdn.com/w160/${champ.flag}.png" alt="${champ.name}" onerror="this.src='https://flagcdn.com/w160/un.png'">
    <h1 class="summary-champ-name">${champ.name}</h1>
    
    <div class="podium-grid">
      <div class="podium-item silver">
        <span class="podium-pos">2nd Place</span>
        <img class="team-flag" src="https://flagcdn.com/w40/${runnerUp.flag}.png" alt="" onerror="this.src='https://flagcdn.com/w40/un.png'">
        <span class="team-name">${runnerUp.name}</span>
      </div>
      
      ${third ? `
      <div class="podium-item bronze">
        <span class="podium-pos">3rd Place</span>
        <img class="team-flag" src="https://flagcdn.com/w40/${third.flag}.png" alt="" onerror="this.src='https://flagcdn.com/w40/un.png'">
        <span class="team-name">${third.name}</span>
      </div>
      ` : ''}
      
      ${fourth ? `
      <div class="podium-item runner">
        <span class="podium-pos">4th Place</span>
        <img class="team-flag" src="https://flagcdn.com/w40/${fourth.flag}.png" alt="" onerror="this.src='https://flagcdn.com/w40/un.png'">
        <span class="team-name">${fourth.name}</span>
      </div>
      ` : ''}
    </div>
  `;
}

// Share text prediction
window.copyPredictionText = function() {
  const champ = state.knockouts.final.winner === 0 ? state.knockouts.final.team1 : state.knockouts.final.team2;
  const runnerUp = state.knockouts.final.winner === 0 ? state.knockouts.final.team2 : state.knockouts.final.team1;
  const third = state.knockouts.third.winner === 0 ? state.knockouts.third.team1 : state.knockouts.third.team2;
  
  if (!champ) return;
  
  let shareText = `🏆 My FIFA World Cup 2026 Prediction! 🏆\n\n`;
  shareText += `🥇 CHAMPION: ${champ.name}\n`;
  shareText += `🥈 Runner-Up: ${runnerUp.name}\n`;
  if (third) shareText += `🥉 3rd Place: ${third.name}\n`;
  
  shareText += `\nBracket Path:\n`;
  shareText += `• SF1 Winner: ${state.knockouts.final.team1 ? state.knockouts.final.team1.name : 'TBD'}\n`;
  shareText += `• SF2 Winner: ${state.knockouts.final.team2 ? state.knockouts.final.team2.name : 'TBD'}\n`;
  shareText += `\nPredict yours now! ⚽️🌎`;
  
  navigator.clipboard.writeText(shareText).then(() => {
    const copyBtn = document.querySelector('.btn-share');
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = `<i class="fas fa-check"></i> Prediction Copied!`;
    copyBtn.style.background = 'var(--accent-neon)';
    copyBtn.style.color = 'var(--bg-primary)';
    setTimeout(() => {
      copyBtn.innerHTML = originalText;
      copyBtn.style.background = '';
      copyBtn.style.color = '';
    }, 2500);
  }).catch(err => {
    alert("Could not copy text automatically. Here it is:\n\n" + shareText);
  });
};

// Reset Predictor to scratch
window.resetPredictor = function() {
  if (confirm("Are you sure you want to reset all your predictions?")) {
    state.step = 1;
    state.wildcards = [];
    state.knockouts = {
      r32: [], r16: [], qf: [], sf: [], third: null, final: null
    };
    
    // Reset groups back to initial order
    init();
    
    // Go to first step
    goToStep(1);
  }
};

// Toggle between rounds in mobile view
window.switchMobileRound = function(roundName) {
  document.querySelectorAll('.bracket-round').forEach(col => {
    col.classList.remove('mobile-active');
  });
  document.getElementById(`bracket-${roundName}`).classList.add('mobile-active');
  
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  const activeBtn = document.querySelector(`.tab-btn[onclick*="${roundName}"]`);
  if (activeBtn) activeBtn.classList.add('active');
};

// Event Listeners setup
function setupEventListeners() {
  // Any standard listeners
}

// Start app on DOM load
document.addEventListener('DOMContentLoaded', init);

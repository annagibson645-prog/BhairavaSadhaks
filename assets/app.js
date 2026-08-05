/* ============================================================
   BHAIRAVA ANUGRAHA — Sadhaka Portal Prototype
   Shared state, seed data, and demo-control logic.
   All state lives in localStorage — no backend. This is a
   clickable design prototype, not the production app.
   ============================================================ */

const STORAGE_KEY = 'daiva_proto_state_v1';
const THEME_KEY = 'daiva_proto_theme';

/* ---------- Theme (light / dark) ----------
   Applied immediately (not on DOMContentLoaded) so the page never
   flashes the wrong theme before paint. */
(function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
})();

function renderThemeToggle() {
  const current = localStorage.getItem(THEME_KEY) || 'dark';
  const btn = document.createElement('button');
  btn.className = 'theme-toggle-fab';
  btn.id = 'themeToggleFab';
  btn.title = 'Toggle light / dark mode';
  btn.textContent = current === 'dark' ? '☀' : '🌙';
  btn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    btn.textContent = next === 'dark' ? '☀' : '🌙';
  });
  document.body.appendChild(btn);
}

const STAGE_TEMPLATES = {
  bhairava: [
    {
      id: 1,
      title: 'Prathama Charaṇa',
      subtitle: 'The First Step toward Grace',
      desc: 'Initiation into the foundational path of Sādhanā. Śuddhi, Sankalpa, and the essential preparatory guidance for entering the Bhairava mandala.',
      days: [48, 144],
      mandala: 'Maṇḍala I'
    },
    {
      id: 2,
      title: 'Dvitīya Charaṇa',
      subtitle: 'The Second Step toward Deeper Connection',
      desc: 'A refined layer of the Sādhanā — deeper mantra work, discipline reminders, and the beginning of Daiva Bhāva.',
      days: [144, 240],
      mandala: 'Maṇḍala II'
    },
    {
      id: 3,
      title: 'Tṛtīya Charaṇa',
      subtitle: 'The Third Step into Divine Grace',
      desc: 'Entering the fullness of Daiva Anugraha through dedicated, sustained Sādhanā.',
      days: [240, 384],
      mandala: 'Maṇḍala III'
    }
  ],
  devi: [
    {
      id: 1,
      title: 'Prathama Upāsanā',
      subtitle: 'First Communion with the Divine Mother',
      desc: 'Foundational Devi worship — establishing the seat of the Mother within, preparatory japa and offerings.',
      days: [48, 144],
      mandala: 'Maṇḍala I'
    },
    {
      id: 2,
      title: 'Dvitīya Upāsanā',
      subtitle: 'Deepening Devotion',
      desc: 'Extended sādhanā drawing the sadhaka closer into Devi Bhāva, with refined ritual and inward stillness.',
      days: [144, 240],
      mandala: 'Maṇḍala II'
    },
    {
      id: 3,
      title: 'Tṛtīya Upāsanā',
      subtitle: 'Union in Grace',
      desc: 'The culminating stage of Devi Upāsanā — sustained communion and the fruit of consistent devotion.',
      days: [240, 384],
      mandala: 'Maṇḍala III'
    }
  ]
};

const DOCS_BY_STAGE = {
  1: [{ title: 'Sādhanā Paddhati — Foundational Guidelines', type: 'PDF · 12 pages' }, { title: 'Sankalpa & Preparatory Rites', type: 'PDF · 4 pages' }],
  2: [{ title: 'Dvitīya Charaṇa — Extended Viniyoga', type: 'PDF · 18 pages' }, { title: 'Mantra Śuddhi Notes', type: 'PDF · 6 pages' }],
  3: [{ title: 'Tṛtīya Charaṇa — Advanced Anuṣṭhāna', type: 'PDF · 22 pages' }, { title: 'Homa & Nyāsa Reference', type: 'PDF · 9 pages' }]
};

function defaultState() {
  return {
    onboarded: false,
    user: { name: 'Ananda Kumar', spiritualName: 'Śivadās', initial: 'A' },
    path: null,                 // 'bhairava' | 'devi'
    dualPathRequested: false,
    dualPathUnlocked: false,
    currentStageId: 1,          // stage the sadhaka is actively on
    dayInStage: 62,
    stageStatus: {},            // { [stageId]: 'pending_unlock' } overrides
    japaLog: [
      { date: '2026-08-03', count: 108, mantra: 'Bhairava Mūla Mantra', notes: '' },
      { date: '2026-08-02', count: 216, mantra: 'Bhairava Mūla Mantra', notes: 'Evening sitting felt steady.' },
      { date: '2026-08-01', count: 108, mantra: 'Bhairava Mūla Mantra', notes: '' }
    ],
    journalLog: [
      { date: '2026-08-02', text: 'A quieter mind today. The count came easily after the first mala, as though the breath itself remembered the mantra before I did.' },
      { date: '2026-07-29', text: 'Restless start to the sitting — outside noise, a wandering attention. Stayed with it anyway. Finished the count.' }
    ],
    calendarRequests: []
  };
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const s = defaultState();
    saveState(s);
    return s;
  }
  try {
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch (e) {
    const s = defaultState();
    saveState(s);
    return s;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
}

let STATE = loadState();

function persist() { saveState(STATE); }

function stagesForPath(path) {
  return STAGE_TEMPLATES[path || 'bhairava'];
}

function getStageStatus(stageId) {
  if (STATE.stageStatus[stageId]) return STATE.stageStatus[stageId]; // e.g. 'pending_unlock'
  if (stageId < STATE.currentStageId) return 'completed';
  if (stageId === STATE.currentStageId) return 'current';
  return 'locked';
}

function requestStageUnlock(stageId) {
  STATE.stageStatus[stageId] = 'pending_unlock';
  STATE.calendarRequests.push({
    date: new Date().toISOString().slice(0, 10),
    reason: `Advance to Stage ${stageId}`,
    message: `Requesting Guruji's guidance to complete ${stagesForPath(STATE.path)[STATE.currentStageId - 1].subtitle.toLowerCase()} and begin the next stage.`,
    status: 'pending'
  });
  persist();
}

function approveNextStage() {
  // Simulates the guru conversation concluding and the admin advancing the sadhaka.
  const stages = stagesForPath(STATE.path);
  if (STATE.currentStageId < stages.length) {
    delete STATE.stageStatus[STATE.currentStageId + 1];
    STATE.currentStageId += 1;
    STATE.dayInStage = 1;
    if (STATE.calendarRequests.length) {
      STATE.calendarRequests[STATE.calendarRequests.length - 1].status = 'confirmed';
    }
    persist();
    location.reload();
  }
}

function toggleDualPath(on) {
  STATE.dualPathUnlocked = on;
  persist();
}

/* ---------- Toast ---------- */
function showToast(msg) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- Nav active state (Not used directly, handled dynamically in fillHeaderChrome) ---------- */
function markActiveNav() {
  // Navigation active states are handled dynamically in fillHeaderChrome
}

/* ---------- Login Modal Launcher ---------- */
function openLoginModal() {
  let modal = document.getElementById('loginModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.id = 'loginModal';
    modal.innerHTML = `
      <div class="modal-box" style="max-width: 480px;">
        <button class="modal-close" id="closeLoginModalBtn">×</button>
        <div class="mono-label" style="margin-bottom:12px; text-align: center;">Sadhaka Portal Entrance</div>
        <h2 style="font-family:var(--display); font-style:italic; font-size: 32px; text-align: center; margin: 0 0 24px; color: var(--gold-3);">Enter the Portal</h2>
        
        <div class="card" style="text-align:left;">
          <div class="field">
            <label for="nameInput">Name</label>
            <input type="text" id="nameInput" placeholder="Your name" value="Ananda Kumar">
          </div>
          <div class="field" style="margin-bottom:24px;">
            <label for="snameInput">Spiritual name (optional)</label>
            <input type="text" id="snameInput" placeholder="Given by Guruji" value="Śivadās">
          </div>
          <button class="btn btn-block" id="enterBtn"><span>Enter the Portal</span><span class="arrow">→</span></button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('closeLoginModalBtn').addEventListener('click', () => {
      modal.classList.remove('open');
    });

    document.getElementById('enterBtn').addEventListener('click', () => {
      const name = document.getElementById('nameInput').value.trim() || 'Ananda Kumar';
      const sname = document.getElementById('snameInput').value.trim();
      STATE.user.name = name;
      STATE.user.spiritualName = sname;
      STATE.user.initial = name.charAt(0).toUpperCase();
      STATE.onboarded = true;
      persist();
      modal.classList.remove('open');
      window.location.href = STATE.path ? 'dashboard.html' : 'choose-path.html';
    });
  }
  
  modal.classList.add('open');
}

/* ---------- Header injection helpers (path badge / user) ---------- */
function fillHeaderChrome() {
  const headerInner = document.querySelector('.site-header .header-inner');
  if (!headerInner) return;

  const currentPath = location.pathname.split('/').pop() || 'index.html';

  // Brand link
  const brandHref = STATE.onboarded && STATE.path ? 'dashboard.html' : 'index.html';
  
  let navHtml = '';
  let rightHtml = '';

  if (!STATE.onboarded) {
    // Public Navigation
    navHtml = `
      <a href="index.html" class="${currentPath === 'index.html' ? 'active' : ''}" data-page="index.html">Home</a>
    `;
    rightHtml = `
      <button class="btn btn-ghost" id="navLoginBtn" style="padding: 8px 16px;"><span>Enter Portal</span><span class="arrow">→</span></button>
    `;
  } else {
    // Logged in Navigation
    const pathBadgeText = !STATE.path ? 'Path Not Chosen' : (STATE.dualPathUnlocked ? 'Bhairava + Devi' : (STATE.path === 'bhairava' ? 'Bhairava Anugraha' : 'Devi Upāsanā'));
    
    // Check if path is chosen, if not show only Home and Logout
    if (!STATE.path) {
      navHtml = `
        <a href="index.html" class="${currentPath === 'index.html' ? 'active' : ''}" data-page="index.html">Home</a>
        <a href="choose-path.html" class="${currentPath === 'choose-path.html' ? 'active' : ''}" data-page="choose-path.html">Choose Path</a>
      `;
    } else {
      navHtml = `
        <a href="index.html" class="${currentPath === 'index.html' ? 'active' : ''}" data-page="index.html">Home</a>
        <a href="dashboard.html" class="${currentPath === 'dashboard.html' ? 'active' : ''}" data-page="dashboard.html">Dashboard</a>
        <a href="journey.html" class="${currentPath === 'journey.html' ? 'active' : ''}" data-page="journey.html">Journey</a>
        <a href="japa.html" class="${currentPath === 'japa.html' ? 'active' : ''}" data-page="japa.html">Japa</a>
        <a href="journal.html" class="${currentPath === 'journal.html' ? 'active' : ''}" data-page="journal.html">Journal</a>
        <a href="documents.html" class="${currentPath === 'documents.html' ? 'active' : ''}" data-page="documents.html">Documents</a>
        <a href="calendar.html" class="${currentPath === 'calendar.html' ? 'active' : ''}" data-page="calendar.html">Calendar</a>
      `;
    }

    rightHtml = `
      <span class="path-badge" data-path-badge>${pathBadgeText}</span>
      <div class="user-chip">
        <div class="user-avatar" data-user-avatar>${STATE.user.initial}</div>
        <div class="user-name-block">
          <div class="n" data-user-name>${STATE.user.spiritualName || STATE.user.name}</div>
          <div class="s" style="cursor: pointer; text-decoration: underline; color: var(--gold);" id="logoutBtn">Exit Portal</div>
        </div>
      </div>
    `;
  }

  headerInner.innerHTML = `
    <a href="${brandHref}" class="brand">
      <span class="brand-om">ॐ</span>
      <div class="brand-text">
        <div class="name">Bhairava Anugraha</div>
        <div class="tag">Sadhaka Portal</div>
      </div>
    </a>
    <nav class="main-nav" style="display: flex;">
      ${navHtml}
    </nav>
    <div class="header-right">
      ${rightHtml}
    </div>
  `;

  // Attach event listeners
  const loginBtn = document.getElementById('navLoginBtn');
  if (loginBtn) {
    loginBtn.addEventListener('click', () => {
      openLoginModal();
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      STATE.onboarded = false;
      STATE.user = { name: '', spiritualName: '', initial: '' };
      STATE.path = null;
      persist();
      window.location.href = 'index.html';
    });
  }
}

/* ---------- Demo control panel ---------- */
function renderDemoPanel() {
  const host = document.createElement('div');
  host.innerHTML = `
    <button class="demo-toggle" id="demoToggleBtn" title="Prototype demo controls">⚙</button>
    <div class="demo-panel" id="demoPanel">
      <h4>Prototype Controls</h4>
      <p class="dp-note">Simulates admin/guru actions so you can preview every state. Not part of the real product.</p>

      <div class="dp-row"><span>Current stage</span><b id="dpStageLabel" style="font-family:var(--mono);font-size:11px;color:var(--gold-3)"></b></div>
      <div class="dp-row"><span>Advance to next stage</span><button class="mini-btn" id="dpAdvance">Simulate Guru Approval →</button></div>
      <div class="dp-divider"></div>
      <div class="dp-row"><span>Dual-path unlock</span><button class="mini-btn" id="dpDual">Toggle</button></div>
      <div class="dp-divider"></div>
      <div class="dp-row"><span>Reset all demo data</span><button class="mini-btn" id="dpReset">Reset</button></div>
    </div>
  `;
  document.body.appendChild(host);

  const panel = document.getElementById('demoPanel');
  document.getElementById('demoToggleBtn').addEventListener('click', () => panel.classList.toggle('open'));
  document.getElementById('dpAdvance').addEventListener('click', () => {
    const stages = stagesForPath(STATE.path);
    if (STATE.currentStageId >= stages.length) { showToast('Already at the final stage.'); return; }
    approveNextStage();
  });
  document.getElementById('dpDual').addEventListener('click', () => {
    toggleDualPath(!STATE.dualPathUnlocked);
    showToast(STATE.dualPathUnlocked ? 'Dual-path practice unlocked by admin.' : 'Dual-path unlock revoked.');
    fillHeaderChrome();
  });
  document.getElementById('dpReset').addEventListener('click', resetState);

  const lbl = document.getElementById('dpStageLabel');
  if (lbl) lbl.textContent = STATE.path ? `${STATE.currentStageId} / ${stagesForPath(STATE.path).length}` : '—';
}

/* ---------- Authentication Check ---------- */
function checkAuth() {
  const pathName = location.pathname.split('/').pop() || 'index.html';
  const isPublic = pathName === 'index.html';

  if (!STATE.onboarded && !isPublic) {
    window.location.href = 'index.html';
  } else if (STATE.onboarded && !STATE.path && pathName !== 'choose-path.html' && !isPublic) {
    window.location.href = 'choose-path.html';
  }
}

/* ---------- Boot ---------- */
checkAuth();
document.addEventListener('DOMContentLoaded', () => {
  fillHeaderChrome();
  renderDemoPanel();
  renderThemeToggle();
});

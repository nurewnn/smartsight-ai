// =========================================================================
// SMARTSIGHTKIT — APPLICATION STATE, UI CONTROLLER, FLOWCHART & SIMULATOR
// =========================================================================
import { PARTS, STEPS, PIN_MAPS, FIRMWARE_CODE, FLOW_NODES } from './data.js';
import { SmartSightScene } from './scene3d.js';

// =========================================================================
// STATE
// =========================================================================
const state = {
  stepIndex: 0,
  driverVariant: 'mosfet', // 'mosfet' | 'tb6612'
  inspectedPartId: null,
  checkedBom: new Set(),
  checkedTasks: {},        // { stepId: Set<number> }
  activePinId: null,
  codeTab: 'esp32',        // 'esp32' | 'python'
  activeFlowId: 'check',

  // Simulator & Teacher Dashboard state
  level: 3,                // 1, 2, 3, 4 (Final)
  mlClass: 'C1',           // C1, C2, C3, C4
  obstacleDistCm: 55,
  streak: 0,
  awaitingTeacher: false,
  totalTrials: 0,
  firebaseLogs: [],
  serialLogs: [],
  gzHistory: new Array(90).fill(0),
  ayHistory: new Array(90).fill(0),
  autoEvalTimer: null,

  // Settings
  audioBuzz: true,
  laserBeam: true,
  partLabels: true,
  autoEval: false
};

// Web Audio Haptic Buzz Synthesizer
let audioCtx = null;
function playHapticBuzzSound() {
  if (!state.audioBuzz) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    [0, 0.22].forEach((offset) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(115, now + offset);
      gain.gain.setValueAtTime(0.06, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.15);
    });
  } catch (_) {}
}

function playSuccessChime() {
  if (!state.audioBuzz) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.05, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.22);
    });
  } catch (_) {}
}

// =========================================================================
// INITIALIZE 3D WORKBENCH & ARENA
// =========================================================================
const scene3d = new SmartSightScene(
  document.getElementById('threeContainer'),
  document.getElementById('labelOverlay'),
  {
    onPartClick: (partId) => {
      openPartInspector(partId);
    },
    onArenaTick: (sim) => {
      updateArenaTickUI(sim);
    },
    onAutoWalkArrived: () => {
      appendSerial('Aina reached the target zone along the tactile strip — evaluating 2s trial...', 'warn');
      evaluateTrial();
    }
  }
);

// =========================================================================
// MINI SVG THUMBNAILS FOR BOTTOM FILMSTRIP
// =========================================================================
function getStepThumbSvg(stepId) {
  const icons = {
    parts: `<svg viewBox="0 0 64 52" width="52" height="44">
      <rect x="4" y="6" width="56" height="40" rx="4" fill="#2d6a54"/>
      <line x1="10" y1="15" x2="54" y2="15" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="42" y1="15" x2="54" y2="15" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="10" y="22" width="14" height="10" rx="2" fill="#0e1932"/>
      <rect x="27" y="22" width="11" height="9" rx="2" fill="#1d4ed8"/>
      <rect x="41" y="22" width="12" height="9" rx="2" fill="#4c1d95"/>
      <rect x="10" y="35" width="20" height="7" rx="2" fill="#d97706"/>
      <circle cx="46" cy="38" r="4" fill="#cbd5e1"/>
    </svg>`,
    grip: `<svg viewBox="0 0 64 52" width="52" height="44">
      <line x1="8" y1="28" x2="56" y2="28" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
      <line x1="8" y1="28" x2="28" y2="28" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
      <circle cx="18" cy="21" r="6" fill="#fdc94f" stroke="#0e1932" stroke-width="1.5"/>
      <path d="M 11 12 Q 18 7 25 12" fill="none" stroke="#d9384a" stroke-width="2"/>
    </svg>`,
    brain: `<svg viewBox="0 0 64 52" width="52" height="44">
      <line x1="6" y1="32" x2="58" y2="32" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
      <rect x="16" y="15" width="32" height="17" rx="3" fill="#e2e8f0" stroke="#1e3a5c" stroke-width="2"/>
      <rect x="20" y="18" width="14" height="10" rx="1.5" fill="#0e1932"/>
      <rect x="36" y="19" width="9" height="8" rx="1.5" fill="#1d4ed8"/>
    </svg>`,
    tof: `<svg viewBox="0 0 64 52" width="52" height="44">
      <line x1="6" y1="30" x2="42" y2="30" stroke="#dc2626" stroke-width="5" stroke-linecap="round"/>
      <circle cx="44" cy="30" r="4" fill="#fff" stroke="#64748b" stroke-width="1.5"/>
      <rect x="26" y="19" width="11" height="9" rx="2" fill="#4c1d95"/>
      <polygon points="37,23 58,15 58,31" fill="rgba(31,154,120,0.35)"/>
    </svg>`,
    power: `<svg viewBox="0 0 64 52" width="52" height="44">
      <rect x="10" y="14" width="44" height="24" rx="4" fill="#e2e8f0" stroke="#1e3a5c" stroke-width="2"/>
      <rect x="14" y="19" width="18" height="14" rx="2" fill="#d97706"/>
      <rect x="36" y="19" width="13" height="14" rx="2" fill="#15803d"/>
    </svg>`,
    wiring: `<svg viewBox="0 0 64 52" width="52" height="44">
      <rect x="4" y="6" width="56" height="40" rx="4" fill="#2d6a54"/>
      <path d="M 14 26 Q 32 10 50 26" fill="none" stroke="#0ea5e9" stroke-width="2.6"/>
      <path d="M 14 30 Q 32 16 50 30" fill="none" stroke="#fdc94f" stroke-width="2.6"/>
      <path d="M 14 34 Q 32 24 50 34" fill="none" stroke="#ec4899" stroke-width="2.6"/>
    </svg>`,
    code: `<svg viewBox="0 0 64 52" width="52" height="44">
      <rect x="6" y="8" width="52" height="36" rx="5" fill="#0e1932"/>
      <text x="14" y="24" fill="#fdc94f" font-family="monospace" font-size="10" font-weight="bold">&lt;C++&gt;</text>
      <line x1="14" y1="31" x2="48" y2="31" stroke="#22b58e" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="14" y1="37" x2="36" y2="37" stroke="#60a5fa" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
    simulate: `<svg viewBox="0 0 64 52" width="52" height="44">
      <rect x="4" y="6" width="56" height="40" rx="4" fill="#f6f3e8"/>
      <circle cx="16" cy="28" r="6" fill="#1e3a5c"/>
      <line x1="20" y1="28" x2="40" y2="36" stroke="#0e1932" stroke-width="2.8" stroke-linecap="round"/>
      <polygon points="36,33 52,25 52,40" fill="rgba(31,154,120,0.35)"/>
      <rect x="50" y="20" width="9" height="22" rx="2" fill="#d4a373"/>
    </svg>`
  };
  return icons[stepId] || '';
}

function renderFilmstrip() {
  const container = document.getElementById('filmstripScroll');
  container.innerHTML = '';

  STEPS.forEach((step, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'step-thumb' + (idx === state.stepIndex ? ' active' : '');
    btn.dataset.stepIdx = idx;

    let pct = 0;
    if (step.id === 'parts') {
      pct = (state.checkedBom.size / PARTS.length) * 100;
    } else if (step.tasks) {
      const doneCount = state.checkedTasks[step.id]?.size || 0;
      pct = (doneCount / step.tasks.length) * 100;
    } else if (idx < state.stepIndex) {
      pct = 100;
    }

    btn.innerHTML = `
      <div class="thumb-art">${getStepThumbSvg(step.id)}</div>
      <div class="thumb-meta">
        <span class="thumb-num">${step.num}</span>
        <span class="thumb-label">${step.short}</span>
      </div>
      <div class="thumb-progress">
        <div class="thumb-progress-fill" style="width:${pct.toFixed(0)}%"></div>
      </div>
    `;
    btn.addEventListener('click', () => goToStep(idx));
    container.appendChild(btn);
  });

  // Scroll active thumb cleanly into view
  const activeThumb = container.querySelector('.step-thumb.active');
  activeThumb?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
}

// =========================================================================
// FLOWCHART RENDERING (MINI WIDGET + EXPANDABLE MODAL)
// =========================================================================
function buildFlowSvg(isMini = false) {
  const active = state.activeFlowId;
  const fillOf = (id, defFill) => (id === active ? '#fdc94f' : defFill);
  const strokeOf = (id, defStroke) => (id === active ? '#0e1932' : defStroke);
  const textOf = (id, defText) => (id === active ? '#0e1932' : defText);

  if (isMini) {
    return `<svg viewBox="0 0 240 52" width="100%" height="52">
      <line x1="28" y1="26" x2="218" y2="26" stroke="#94a3b8" stroke-width="1.8"/>
      <rect x="6" y="17" width="32" height="18" rx="9" fill="${fillOf('sample', '#0e1932')}" stroke="${strokeOf('sample', '#0e1932')}" stroke-width="1.5"/>
      <rect x="48" y="17" width="34" height="18" rx="5" fill="${fillOf('classify', '#fff')}" stroke="${strokeOf('classify', '#1d3557')}" stroke-width="1.5"/>
      <polygon points="108,11 126,26 108,41 90,26" fill="${fillOf('check', '#fff')}" stroke="${strokeOf('check', '#d97706')}" stroke-width="1.6"/>
      <rect x="136" y="6" width="30" height="15" rx="4" fill="${fillOf('gate', '#e8f7f2')}" stroke="${strokeOf('gate', '#1f9a78')}" stroke-width="1.4"/>
      <rect x="136" y="31" width="30" height="15" rx="4" fill="${fillOf('buzz', '#fdecef')}" stroke="${strokeOf('buzz', '#d9384a')}" stroke-width="1.4"/>
      <rect x="180" y="17" width="52" height="18" rx="9" fill="${fillOf('sync', '#e0f2fe')}" stroke="${strokeOf('sync', '#0284c7')}" stroke-width="1.5"/>
    </svg>`;
  }

  return `<svg viewBox="0 0 880 156" width="100%" height="152">
    <defs>
      <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/>
      </marker>
    </defs>
    <!-- Connectors -->
    <line x1="138" y1="78" x2="176" y2="78" stroke="#64748b" stroke-width="2" marker-end="url(#arr)"/>
    <line x1="312" y1="78" x2="352" y2="78" stroke="#64748b" stroke-width="2" marker-end="url(#arr)"/>
    <!-- YES branch up -->
    <path d="M 426 42 L 426 26 L 548 26" fill="none" stroke="#1f9a78" stroke-width="2" marker-end="url(#arr)"/>
    <text x="486" y="18" text-anchor="middle" fill="#1f9a78" font-size="10.5" font-weight="700">YES (C1 + Band)</text>
    <!-- NO branch down -->
    <path d="M 426 114 L 426 130 L 548 130" fill="none" stroke="#d9384a" stroke-width="2" marker-end="url(#arr)"/>
    <text x="486" y="148" text-anchor="middle" fill="#d9384a" font-size="10.5" font-weight="700">NO (Error / Dist)</text>
    <!-- Both merge to Firebase Sync -->
    <path d="M 692 26 L 722 26 L 722 62" fill="none" stroke="#64748b" stroke-width="2" marker-end="url(#arr)"/>
    <path d="M 692 130 L 722 130 L 722 94" fill="none" stroke="#64748b" stroke-width="2" marker-end="url(#arr)"/>
    <line x1="722" y1="78" x2="742" y2="78" stroke="#64748b" stroke-width="2" marker-end="url(#arr)"/>

    <!-- Node 1: Sample -->
    <g class="flow-svg-node" data-flow-id="sample">
      <rect x="14" y="54" width="124" height="48" rx="24" fill="${fillOf('sample', '#0e1932')}" stroke="${strokeOf('sample', '#0e1932')}" stroke-width="2.2"/>
      <text x="76" y="75" text-anchor="middle" fill="${textOf('sample', '#fff')}" font-size="12" font-weight="700">Sample 50 Hz</text>
      <text x="76" y="91" text-anchor="middle" fill="${textOf('sample', '#cbd5e1')}" font-size="10">IMU + VL53L0X</text>
    </g>

    <!-- Node 2: Classify -->
    <g class="flow-svg-node" data-flow-id="classify">
      <rect x="178" y="54" width="134" height="48" rx="10" fill="${fillOf('classify', '#fffdf7')}" stroke="${strokeOf('classify', '#1d3557')}" stroke-width="2.2"/>
      <text x="245" y="75" text-anchor="middle" fill="#0e1932" font-size="12" font-weight="700">Edge ML Tree</text>
      <text x="245" y="91" text-anchor="middle" fill="#5d6272" font-size="10">Classify C1–C4 (&lt;2ms)</text>
    </g>

    <!-- Node 3: Check Diamond -->
    <g class="flow-svg-node" data-flow-id="check">
      <polygon points="426,38 498,78 426,118 354,78" fill="${fillOf('check', '#fffdf7')}" stroke="${strokeOf('check', '#d97706')}" stroke-width="2.4"/>
      <text x="426" y="75" text-anchor="middle" fill="#0e1932" font-size="11.5" font-weight="700">C1 Sweep &amp;</text>
      <text x="426" y="90" text-anchor="middle" fill="#0e1932" font-size="11.5" font-weight="700">40–70 cm?</text>
    </g>

    <!-- Node 4A: 5/5 Gate -->
    <g class="flow-svg-node" data-flow-id="gate">
      <rect x="550" y="6" width="142" height="42" rx="10" fill="${fillOf('gate', '#e8f7f2')}" stroke="${strokeOf('gate', '#1f9a78')}" stroke-width="2.2"/>
      <text x="621" y="25" text-anchor="middle" fill="#0e1932" font-size="11.5" font-weight="700">Streak++ (5/5 Gate)</text>
      <text x="621" y="40" text-anchor="middle" fill="#1f9a78" font-size="9.5">Await Teacher Approval</text>
    </g>

    <!-- Node 4B: Buzz & Reset -->
    <g class="flow-svg-node" data-flow-id="buzz">
      <rect x="550" y="108" width="142" height="42" rx="10" fill="${fillOf('buzz', '#fdecef')}" stroke="${strokeOf('buzz', '#d9384a')}" stroke-width="2.2"/>
      <text x="621" y="127" text-anchor="middle" fill="#0e1932" font-size="11.5" font-weight="700">Buzz Grip Motor</text>
      <text x="621" y="142" text-anchor="middle" fill="#d9384a" font-size="9.5">GPIO 25 · Reset 0/5</text>
    </g>

    <!-- Node 5: Firebase Sync -->
    <g class="flow-svg-node" data-flow-id="sync">
      <rect x="744" y="54" width="122" height="48" rx="24" fill="${fillOf('sync', '#e0f2fe')}" stroke="${strokeOf('sync', '#0284c7')}" stroke-width="2.2"/>
      <text x="805" y="75" text-anchor="middle" fill="#0e1932" font-size="12" font-weight="700">Firebase Sync</text>
      <text x="805" y="91" text-anchor="middle" fill="#0369a1" font-size="10">HTTPS / Offline Queue</text>
    </g>
  </svg>`;
}

function renderFlowWidgets() {
  const miniWrap = document.getElementById('flowMiniSvgWrap');
  miniWrap.innerHTML = buildFlowSvg(true);

  const node = FLOW_NODES.find((n) => n.id === state.activeFlowId) || FLOW_NODES[0];
  document.getElementById('flowMiniTitle').textContent = node.short;
  document.getElementById('flowMiniSub').textContent = node.heading;

  // Modal diagram
  const modalDiag = document.getElementById('flowModalDiagram');
  modalDiag.innerHTML = buildFlowSvg(false);
  modalDiag.querySelectorAll('.flow-svg-node').forEach((g) => {
    g.addEventListener('click', () => {
      state.activeFlowId = g.dataset.flowId;
      renderFlowWidgets();
    });
  });

  document.getElementById('flowExplainPill').textContent = node.pill;
  document.getElementById('flowExplainHeading').textContent = node.heading;
  document.getElementById('flowExplainBody').textContent = node.body;
  document.getElementById('flowCodeMeta').textContent = `smartsight_esp32.ino · lines ${node.lines[0]}–${node.lines[1]}`;

  const pre = document.getElementById('flowCodePre');
  pre.innerHTML = node.snippet
    .map((ln) => {
      const escaped = ln.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const num = String(ln.n).padStart(3, ' ');
      return ln.hl
        ? `<span class="code-hl-line">${num}  ${escaped}</span>`
        : `<span>${num}  ${escaped}\n</span>`;
    })
    .join('');
}

// =========================================================================
// RIGHT SIDEBAR RENDERING (PER STEP + PART INSPECTOR)
// =========================================================================
function openPartInspector(partId) {
  state.inspectedPartId = partId;
  scene3d.setHoveredPart(partId);
  renderRightPanel();
}

function closePartInspector() {
  state.inspectedPartId = null;
  scene3d.setHoveredPart(null);
  renderRightPanel();
}

function renderRightPanel() {
  const scroll = document.getElementById('guideScroll');
  const footer = document.getElementById('guideFooter');

  // If inspecting a specific 3D part, show the roverkit-style Spec Card!
  if (state.inspectedPartId) {
    const part = PARTS.find((p) => p.id === state.inspectedPartId);
    if (part) {
      scroll.innerHTML = `
        <div class="inspector-top">
          <button type="button" class="back-pill" id="btnCloseInspector">← Back to step ${state.stepIndex + 1} · ${STEPS[state.stepIndex].short}</button>
          <kbd>Esc</kbd>
        </div>
        <div class="step-eyebrow">${part.category}</div>
        <h2 class="step-title" style="margin-bottom:10px;">${part.shortLabel.toUpperCase()}</h2>
        <p class="step-intro">${part.description}</p>
        <div class="section-bar"><span class="section-heading">SPECIFICATIONS</span></div>
        <div class="specs-table">
          ${part.specs.map(([k, v]) => `
            <div class="spec-row">
              <span class="spec-key">${k}</span>
              <span class="spec-val">${v}</span>
            </div>
          `).join('')}
        </div>
      `;

      document.getElementById('btnCloseInspector').addEventListener('click', closePartInspector);

      const targetStep = STEPS[part.fittedInStep - 1];
      footer.innerHTML = `
        <span style="font-size:0.82rem; color:var(--ink-muted);">Fitted in <strong>step ${part.fittedInStep} · ${targetStep.short}</strong></span>
        <button type="button" class="footer-btn-next" id="btnGoToFitted">Go to step ${part.fittedInStep} →</button>
      `;
      document.getElementById('btnGoToFitted').addEventListener('click', () => {
        state.inspectedPartId = null;
        goToStep(part.fittedInStep - 1);
      });
      return;
    }
  }

  // Standard Step Footer
  const step = STEPS[state.stepIndex];
  const nextStep = STEPS[state.stepIndex + 1];
  footer.innerHTML = `
    <button type="button" class="footer-btn-back" id="btnStepBack" ${state.stepIndex === 0 ? 'disabled' : ''}>← Back</button>
    <div class="kbd-hint"><kbd>←</kbd><kbd>→</kbd> <span>steps</span></div>
    <button type="button" class="footer-btn-next" id="btnStepNext">
      ${nextStep ? `Next: ${nextStep.short} →` : 'Start over ↺'}
    </button>
  `;
  document.getElementById('btnStepBack').addEventListener('click', () => {
    if (state.stepIndex > 0) goToStep(state.stepIndex - 1);
  });
  document.getElementById('btnStepNext').addEventListener('click', () => {
    if (state.stepIndex < STEPS.length - 1) goToStep(state.stepIndex + 1);
    else goToStep(0);
  });

  // Header block shared across all steps
  let html = `
    <div class="step-head">
      <div class="step-circle">${step.num}</div>
      <div>
        <div class="step-eyebrow">${step.eyebrow}</div>
        <h2 class="step-title">${step.title}</h2>
      </div>
    </div>
    <p class="step-intro">${step.intro}</p>
  `;

  // STEP 1: BILL OF MATERIALS
  if (step.id === 'parts') {
    html += `
      <div class="section-bar">
        <span class="section-heading">BILL OF MATERIALS</span>
        <span class="section-counter">${state.checkedBom.size} / ${PARTS.length}</span>
      </div>
      <div class="bom-list">
        ${PARTS.map((p) => {
          const isChecked = state.checkedBom.has(p.id);
          return `
            <div class="bom-row ${isChecked ? 'checked' : ''}" data-bom-id="${p.id}">
              <input type="checkbox" class="bom-check" ${isChecked ? 'checked' : ''} aria-label="Check ${p.shortLabel}" />
              <span class="qty-badge">${p.qty}</span>
              <span class="bom-name">${p.name}</span>
              <button type="button" class="bom-inspect-btn" data-inspect-id="${p.id}">Specs</button>
            </div>
          `;
        }).join('')}
      </div>
      <div class="note-card"><span class="note-pill">NOTE</span><span>${step.note}</span></div>
    `;
    scroll.innerHTML = html;

    scroll.querySelectorAll('.bom-row').forEach((row) => {
      const pid = row.dataset.bomId;
      row.addEventListener('mouseenter', () => scene3d.setHoveredPart(pid));
      row.addEventListener('mouseleave', () => scene3d.setHoveredPart(null));
      row.addEventListener('click', (e) => {
        if (e.target.closest('.bom-inspect-btn')) {
          openPartInspector(pid);
          return;
        }
        if (state.checkedBom.has(pid)) state.checkedBom.delete(pid);
        else state.checkedBom.add(pid);
        renderRightPanel();
        renderFilmstrip();
      });
    });
    return;
  }

  // STEPS 2–5: ASSEMBLY BUILD CHECKLISTS
  if (step.tasks) {
    if (!state.checkedTasks[step.id]) state.checkedTasks[step.id] = new Set();
    const doneSet = state.checkedTasks[step.id];

    html += `
      <div class="section-bar"><span class="section-heading">YOU'LL NEED</span></div>
      <div class="need-list">
        ${step.needs.map((n) => `
          <div class="need-row"><span class="qty-badge">${n.qty}</span><span>${n.label}</span></div>
        `).join('')}
      </div>

      <div class="section-bar">
        <span class="section-heading">DO THIS</span>
        <span class="section-counter">${doneSet.size} / ${step.tasks.length}</span>
      </div>
      <div class="do-list">
        ${step.tasks.map((t, i) => {
          const isDone = doneSet.has(i);
          return `
            <div class="do-row ${isDone ? 'done' : ''}" data-task-idx="${i}" data-focus="${t.focus}">
              <span class="do-num">${isDone ? '✓' : i + 1}</span>
              <div class="do-text">
                <div>${t.text}</div>
                <span class="do-focus-tag">◎ Focus camera on workbench</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="note-card"><span class="note-pill">NOTE</span><span>${step.note}</span></div>
    `;
    scroll.innerHTML = html;

    scroll.querySelectorAll('.do-row').forEach((row) => {
      row.addEventListener('click', () => {
        const idx = Number(row.dataset.taskIdx);
        const focus = row.dataset.focus;
        scene3d.focusPart(focus);
        if (doneSet.has(idx)) doneSet.delete(idx);
        else doneSet.add(idx);
        renderRightPanel();
        renderFilmstrip();
      });
    });
    return;
  }

  // STEP 6: X-RAY WIRING & PIN MAP
  if (step.id === 'wiring') {
    const pins = PIN_MAPS[state.driverVariant];
    html += `
      <div class="section-bar">
        <span class="section-heading">PIN MAP · ESP32 (${state.driverVariant === 'mosfet' ? 'MOSFET STAGE' : 'TB6612 BOARD'})</span>
        <span class="section-counter">${pins.length} lines</span>
      </div>
      <div class="pin-list">
        ${pins.map((p) => `
          <div class="pin-row ${state.activePinId === p.id ? 'active' : ''}" data-wire-id="${p.id}">
            <div class="pin-left">
              <span class="wire-swatch" style="background:${p.color};"></span>
              <span class="pin-desc">${p.desc}</span>
            </div>
            <span class="pin-badge">${p.badge}</span>
          </div>
        `).join('')}
      </div>
      <div class="note-card"><span class="note-pill">NOTE</span><span>${step.note}</span></div>
    `;
    scroll.innerHTML = html;

    scroll.querySelectorAll('.pin-row').forEach((row) => {
      const wid = row.dataset.wireId;
      row.addEventListener('mouseenter', () => scene3d.highlightWire(wid));
      row.addEventListener('mouseleave', () => {
        scene3d.highlightWire(state.activePinId);
      });
      row.addEventListener('click', () => {
        state.activePinId = state.activePinId === wid ? null : wid;
        scene3d.highlightWire(state.activePinId);
        renderRightPanel();
      });
    });
    return;
  }

  // STEP 7: UPLOAD CODE & EDGE ML
  if (step.id === 'code') {
    const codeText = FIRMWARE_CODE[state.codeTab];
    const filename = state.codeTab === 'esp32' ? 'smartsight_esp32.ino' : 'train_smartsight_ml.py';

    html += `
      <div class="code-tabs">
        <button type="button" class="code-tab ${state.codeTab === 'esp32' ? 'active' : ''}" data-code-tab="esp32">1 · ESP32 Firmware (.ino)</button>
        <button type="button" class="code-tab ${state.codeTab === 'python' ? 'active' : ''}" data-code-tab="python">2 · Python ML Trainer (.py)</button>
      </div>

      <div class="code-box">
        <div class="code-toolbar">
          <span>${filename}</span>
          <div class="code-toolbar-btns">
            <button type="button" class="code-action-btn" id="btnCopyCode">Copy</button>
            <button type="button" class="code-action-btn" id="btnDownloadCode">Download</button>
          </div>
        </div>
        <pre class="code-pre">${codeText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
      </div>

      <div class="section-bar"><span class="section-heading">IF SOMETHING'S WRONG</span></div>
      <div class="trouble-card">
        <div class="trouble-item">
          <strong>I²C scan finds only 1 sensor:</strong> Verify both MPU-6050 (0x68) and VL53L0X (0x29) share GPIO 21 (SDA) and GPIO 22 (SCL) with 3.3 V power and common GND.
        </div>
        <div class="trouble-item">
          <strong>ESP32 reboots when motor buzzes:</strong> Motor is drawing too much current from 3V3 or GPIO. Check MOSFET/TB6612 wiring and ensure the 1N4007 flyback diode is fitted.
        </div>
        <div class="trouble-item">
          <strong>Classifier mislabels sweeps:</strong> Re-run the 10-second stationary neutral calibration and check that MPU-6050 is rigidly mounted without wobble.
        </div>
      </div>
    `;
    scroll.innerHTML = html;

    scroll.querySelectorAll('.code-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.codeTab = btn.dataset.codeTab;
        renderRightPanel();
      });
    });

    document.getElementById('btnCopyCode').addEventListener('click', (e) => {
      navigator.clipboard?.writeText(codeText);
      e.target.textContent = 'Copied ✓';
      setTimeout(() => (e.target.textContent = 'Copy'), 1400);
    });

    document.getElementById('btnDownloadCode').addEventListener('click', () => {
      const blob = new Blob([codeText], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    });
    return;
  }

  // STEP 8: LIVE 3D CLASSROOM ARENA SIMULATOR
  if (step.id === 'simulate') {
    const useLaser = state.level >= 3;
    const inBand = state.obstacleDistCm >= 40 && state.obstacleDistCm <= 70;

    html += `
      <div class="section-bar">
        <span class="section-heading">1. CURRICULUM LEVEL (GAME STAGE)</span>
        <span class="section-counter">Level ${state.level}</span>
      </div>
      <div class="sim-grid-4">
        <button type="button" class="sim-choice-btn ${state.level === 1 ? 'active' : ''}" data-lvl="1">
          <span class="sim-choice-title">Level 1 · Cane Hold</span>
          <span class="sim-choice-sub">Posture &amp; basic IMU</span>
        </button>
        <button type="button" class="sim-choice-btn ${state.level === 2 ? 'active' : ''}" data-lvl="2">
          <span class="sim-choice-title">Level 2 · Sweep Only</span>
          <span class="sim-choice-sub">ML C1 check (Laser OFF)</span>
        </button>
        <button type="button" class="sim-choice-btn ${state.level === 3 ? 'active' : ''}" data-lvl="3">
          <span class="sim-choice-title">Level 3 · Sweep + Dist</span>
          <span class="sim-choice-sub">ML C1 + 40–70 cm ToF</span>
        </button>
        <button type="button" class="sim-choice-btn ${state.level === 4 ? 'active' : ''}" data-lvl="4">
          <span class="sim-choice-title">Final Assessment</span>
          <span class="sim-choice-sub">Combined + Audio cue</span>
        </button>
      </div>

      <div class="section-bar">
        <span class="section-heading">2. STUDENT SWEEP PATTERN (AI CLASS C1–C4)</span>
        <span class="section-counter">${state.mlClass === 'C1' ? 'PASS CLASS' : 'ERROR CLASS'}</span>
      </div>
      <div class="sim-grid-4">
        <button type="button" class="sim-choice-btn ${state.mlClass === 'C1' ? 'active-pass' : ''}" data-cls="C1">
          <span class="sim-choice-title">✓ C1 · Target Sweep</span>
          <span class="sim-choice-sub">Full ±30° smooth arc</span>
        </button>
        <button type="button" class="sim-choice-btn ${state.mlClass === 'C2' ? 'active-err' : ''}" data-cls="C2">
          <span class="sim-choice-title">✕ C2 · Incomplete</span>
          <span class="sim-choice-sub">Narrow ±11° arc → Buzz</span>
        </button>
        <button type="button" class="sim-choice-btn ${state.mlClass === 'C3' ? 'active-err' : ''}" data-cls="C3">
          <span class="sim-choice-title">✕ C3 · Reversed</span>
          <span class="sim-choice-sub">Wrong direction → Buzz</span>
        </button>
        <button type="button" class="sim-choice-btn ${state.mlClass === 'C4' ? 'active-err' : ''}" data-cls="C4">
          <span class="sim-choice-title">✕ C4 · Irregular</span>
          <span class="sim-choice-sub">Jerky &amp; lifted → Buzz</span>
        </button>
      </div>

      <div class="section-bar">
        <span class="section-heading">3. WALKING PRACTICE CONTROLS</span>
        <span class="section-counter" id="walkModeBadge">${state.level === 1 ? 'STATIC (LVL 1)' : 'WALK ENABLED'}</span>
      </div>
      <div class="actuator-row" style="margin-bottom:8px;">
        <button type="button" class="footer-btn-next" style="width:100%; justify-content:center; font-size:0.8rem; padding:8px 10px;" id="btnAutoWalk" ${state.level === 1 ? 'disabled' : ''}>
          🚶‍♀️ Auto-Walk &amp; Test
        </button>
        <div style="display:flex; gap:6px;">
          <button type="button" class="footer-btn-back" style="flex:1; padding:8px 6px; font-size:0.78rem;" id="btnWalkBack" title="Hold S to step back" ${state.level === 1 ? 'disabled' : ''}>◀ S</button>
          <button type="button" class="footer-btn-back" style="flex:1; padding:8px 6px; font-size:0.78rem;" id="btnWalkFwd" title="Hold W to walk forward" ${state.level === 1 ? 'disabled' : ''}>W ▶</button>
          <button type="button" class="footer-btn-back" style="padding:8px 8px; font-size:0.78rem;" id="btnResetWalk" title="Return to starting mat">↺</button>
        </div>
      </div>

      <div class="slider-card" style="opacity:${useLaser ? '1' : '0.45'}">
        <div class="slider-top">
          <span>VL53L0X Sensor-to-Obstacle</span>
          <span id="simObsDistLabel" style="font-family:var(--font-mono); color:${!useLaser ? 'var(--ink-muted)' : inBand ? 'var(--teal)' : 'var(--danger)'}">
            ${useLaser ? `${state.obstacleDistCm.toFixed(0)} cm (${inBand ? 'IN BAND' : 'OUT'})` : 'OFF (Level ' + state.level + ')'}
          </span>
        </div>
        <input type="range" id="simObsSlider" min="20" max="110" value="${Math.round(state.obstacleDistCm)}" ${useLaser ? '' : 'disabled'} />
      </div>

      <button type="button" class="record-cta" id="btnRecordTrial">
        🎯 RECORD 2-SECOND TRIAL &amp; EVALUATE (SPACE)
      </button>

      <div class="actuator-row">
        <div class="actuator-pill">
          <span>Haptic Motor</span>
          <button type="button" class="code-action-btn" style="background:var(--navy);color:#fff;" id="btnTestBuzz">Test Buzz (B)</button>
        </div>
        <div class="actuator-pill">
          <span>5-Success Gate</span>
          <button type="button" class="code-action-btn" style="background:${state.awaitingTeacher ? 'var(--teal)' : '#e5e0d1'};color:${state.awaitingTeacher ? '#fff' : 'var(--navy)'};" id="btnInlineDash">
            ${state.awaitingTeacher ? 'Approve 5/5!' : `${state.streak} / 5 → UI`}
          </button>
        </div>
      </div>

      <div class="wave-wrap">
        <div class="wave-head">
          <span>MPU-6050 LIVE WAVEFORM (50 Hz)</span>
          <span>CYAN: gz · GOLD: ay</span>
        </div>
        <canvas id="imuWaveCanvas" width="350" height="64"></canvas>
      </div>

      <div class="kbd-strip">
        <kbd>W</kbd>/<kbd>S</kbd> walk · <kbd>1</kbd>–<kbd>4</kbd> sweep · <kbd>Space</kbd> evaluate · <kbd>B</kbd> buzz · <kbd>C</kbd> cam
      </div>

      <div class="serial-box">
        <div class="serial-head">
          <span>ESP32 SERIAL MONITOR (115200 BAUD)</span>
          <button type="button" class="code-action-btn" id="btnClearSerial">Clear</button>
        </div>
        <div class="serial-log" id="serialLogBox"></div>
      </div>
    `;
    scroll.innerHTML = html;

    scroll.querySelectorAll('[data-lvl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.level = Number(btn.dataset.lvl);
        state.streak = 0;
        state.awaitingTeacher = false;
        scene3d.updateSimConfig({ level: state.level, streak: 0, awaitingTeacher: false });
        appendSerial(`Switched to Level ${state.level} · streak reset (0/5)`, 'warn');
        renderRightPanel();
        updateDashboardModalUI();
      });
    });

    scroll.querySelectorAll('[data-cls]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mlClass = btn.dataset.cls;
        scene3d.updateSimConfig({ mlClass: state.mlClass });
        if (state.mlClass !== 'C1') {
          scene3d.triggerBuzzVisual(28);
          playHapticBuzzSound();
          state.activeFlowId = 'buzz';
        } else {
          state.activeFlowId = 'classify';
        }
        renderFlowWidgets();
        renderRightPanel();
      });
    });

    const obsSlider = document.getElementById('simObsSlider');
    obsSlider?.addEventListener('input', (e) => {
      state.obstacleDistCm = Number(e.target.value);
      scene3d.updateSimConfig({ obstacleDistCm: state.obstacleDistCm, walkingAuto: false });
      renderRightPanel();
    });

    // Walking Practice Controls (Auto-Walk, Hold Forward W, Hold Back S, Reset Start)
    document.getElementById('btnAutoWalk')?.addEventListener('click', () => {
      if (state.level === 1) return;
      scene3d.startAutoWalk();
      appendSerial(`Aina walking along tactile paving strip (Level ${state.level})...`, 'ok');
    });

    const bindHoldWalk = (elId, dir) => {
      const btn = document.getElementById(elId);
      if (!btn) return;
      const start = () => scene3d.updateSimConfig({ walkDir: dir, walkingAuto: false });
      const stop = () => scene3d.updateSimConfig({ walkDir: 0 });
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointerleave', stop);
    };
    bindHoldWalk('btnWalkFwd', 1);
    bindHoldWalk('btnWalkBack', -1);

    document.getElementById('btnResetWalk')?.addEventListener('click', () => {
      scene3d.resetStudentWalk();
      state.obstacleDistCm = 108;
      appendSerial('Aina returned to starting mat (108 cm from obstacle)');
      renderRightPanel();
    });

    document.getElementById('btnRecordTrial').addEventListener('click', evaluateTrial);
    document.getElementById('btnTestBuzz').addEventListener('click', () => {
      scene3d.triggerBuzzVisual(36);
      playHapticBuzzSound();
      appendSerial('Manual actuator test: GPIO 25 PWM=200 (150ms pulse)', 'warn');
    });
    document.getElementById('btnInlineDash').addEventListener('click', openDashboardModal);
    document.getElementById('btnClearSerial').addEventListener('click', () => {
      state.serialLogs = [];
      renderSerialLogs();
    });

    renderSerialLogs();
  }
}

// =========================================================================
// TRIAL EVALUATION, SERIAL MONITOR & TEACHER DASHBOARD
// =========================================================================
function appendSerial(msg, tone = '') {
  const now = new Date();
  const ts = now.toTimeString().slice(0, 8);
  state.serialLogs.push({ ts, msg, tone });
  if (state.serialLogs.length > 40) state.serialLogs.shift();
  renderSerialLogs();
}

function renderSerialLogs() {
  const box = document.getElementById('serialLogBox');
  if (!box) return;
  box.innerHTML = state.serialLogs
    .map((l) => `<div class="serial-line ${l.tone}">[${l.ts}] ${l.msg}</div>`)
    .join('');
  box.scrollTop = box.scrollHeight;
}

function evaluateTrial() {
  const useLaser = state.level >= 3;
  const inBand = state.obstacleDistCm >= 40 && state.obstacleDistCm <= 70;
  const distOk = !useLaser || inBand;
  const moveOk = state.mlClass === 'C1';
  const passed = moveOk && distOk;

  state.totalTrials++;
  const classNames = {
    C1: 'C1_TARGET_SWEEP',
    C2: 'C2_INCOMPLETE_SWEEP',
    C3: 'C3_REVERSED_SWEEP',
    C4: 'C4_IRREGULAR_SWEEP'
  };

  if (passed) {
    if (state.streak < 5) state.streak++;
    state.awaitingTeacher = state.streak >= 5;
    state.activeFlowId = state.awaitingTeacher ? 'gate' : 'sync';
    playSuccessChime();
    scene3d.triggerTeacherFeedback(
      true,
      state.awaitingTeacher ? 'Yay 5/5! Ready! ★' : `Bagus Aina! (${state.streak}/5)`
    );
    appendSerial(
      `PASS | ${classNames[state.mlClass]} | ToF=${useLaser ? state.obstacleDistCm + 'cm' : 'N/A'} | Streak=${state.streak}/5`,
      'ok'
    );
    if (state.awaitingTeacher) {
      appendSerial('GATE REACHED: 5/5 consecutive! Awaiting Teacher Dashboard approval.', 'warn');
    }
  } else {
    state.streak = 0;
    state.awaitingTeacher = false;
    state.activeFlowId = 'buzz';
    scene3d.triggerBuzzVisual(52);
    playHapticBuzzSound();
    scene3d.triggerTeacherFeedback(false, !moveOk ? 'Try full sweep! ♡' : 'Check distance!');
    const why = !moveOk ? classNames[state.mlClass] : `DIST_${state.obstacleDistCm}CM_OUT_OF_BAND`;
    appendSerial(`FAIL | ${why} → GPIO 25 BUZZ | Streak reset 0/5`, 'err');
  }

  scene3d.updateSimConfig({ streak: state.streak, awaitingTeacher: state.awaitingTeacher });
  scene3d.spawnFirebasePacket(passed);

  // Push JSON record into Teacher Dashboard Firebase stream
  const payload = {
    trial_id: `T-${String(state.totalTrials).padStart(3, '0')}`,
    learner_code: 'LRN-042',
    level_id: state.level,
    predicted_class: classNames[state.mlClass],
    sensor_distance_cm: useLaser ? state.obstacleDistCm : null,
    trial_success: passed,
    consecutive_success_count: state.streak,
    level_status: state.awaitingTeacher ? 'AWAITING_TEACHER_APPROVAL' : 'IN_PROGRESS'
  };
  state.firebaseLogs.unshift(payload);
  if (state.firebaseLogs.length > 20) state.firebaseLogs.pop();

  renderFlowWidgets();
  updateDashboardModalUI();
  if (state.stepIndex === 7) renderRightPanel();
}

function updateDashboardModalUI() {
  document.getElementById('headerStreakMini').textContent = `${state.streak}/5`;
  const lvlNames = {
    1: 'Level 1 · Cane Familiarisation',
    2: 'Level 2 · Sweeping Pattern',
    3: 'Level 3 · Sweep + Distance',
    4: 'Final Assessment · Combined'
  };
  document.getElementById('dashLevelVal').textContent = lvlNames[state.level];
  document.getElementById('dashStreakVal').textContent = `${state.streak} / 5 Consecutive`;
  document.getElementById('dashTrialsVal').textContent = `${state.totalTrials} Recorded`;

  const gateEl = document.getElementById('dashGateStatus');
  const approveBtn = document.getElementById('dashApproveBtn');
  if (state.awaitingTeacher) {
    gateEl.textContent = 'Awaiting Approval!';
    gateEl.style.color = '#1f9a78';
    approveBtn.disabled = false;
  } else {
    gateEl.textContent = 'In Practice';
    gateEl.style.color = '#d97706';
    approveBtn.disabled = true;
  }

  const dots = document.querySelectorAll('#dashStreakRow .dash-dot');
  dots.forEach((dot, i) => {
    dot.classList.remove('pass', 'fail');
    if (i < state.streak) dot.classList.add('pass');
  });

  const list = document.getElementById('dashLogList');
  if (state.firebaseLogs.length === 0) {
    list.innerHTML =
      '<div class="dash-empty">No trials recorded yet. Go to Step 8 (Simulate) and click "Record 2-Second Trial" to stream live Firebase JSON packets!</div>';
  } else {
    list.innerHTML = state.firebaseLogs
      .map(
        (rec) => `
      <div class="dash-log-item ${rec.trial_success ? 'pass' : 'fail'}">
        <strong>PUT /trials/${rec.trial_id}.json</strong> · ${rec.trial_success ? 'SUCCESS ✓' : 'FAILED ✕'}<br/>
        class=${rec.predicted_class} · dist=${rec.sensor_distance_cm ?? 'OFF'}cm · streak=${rec.consecutive_success_count}/5
      </div>
    `
      )
      .join('');
  }
}

// =========================================================================
// LIVE ARENA HUD, MINIMAP & IMU WAVEFORM UPDATES (60 FPS)
// =========================================================================
let frameCounter = 0;
function updateArenaTickUI(sim) {
  frameCounter++;
  state.gzHistory.push(sim.gzDps);
  if (state.gzHistory.length > 90) state.gzHistory.shift();
  state.ayHistory.push(sim.ayG * 75);
  if (state.ayHistory.length > 90) state.ayHistory.shift();

  // Keep state.obstacleDistCm synced with Aina's live walking position!
  state.obstacleDistCm = sim.liveDistCm;

  // Update KPI HUD
  const useLaser = sim.level >= 3;
  const inBand = sim.liveDistCm >= 40 && sim.liveDistCm <= 70;
  const distEl = document.getElementById('hudDistance');
  distEl.innerHTML = useLaser ? `${sim.liveDistCm.toFixed(1)} <small>cm</small>` : 'OFF';
  distEl.className = 'kpi-value ' + (!useLaser ? '' : inBand ? 'ok' : 'warn');

  // Sync sidebar distance slider & label smoothly while Aina walks
  const sliderEl = document.getElementById('simObsSlider');
  const distLabel = document.getElementById('simObsDistLabel');
  if (sliderEl && document.activeElement !== sliderEl && useLaser) {
    sliderEl.value = String(Math.round(Math.min(110, Math.max(20, sim.liveDistCm))));
  }
  if (distLabel && useLaser) {
    distLabel.textContent = `${sim.liveDistCm.toFixed(0)} cm (${inBand ? 'IN BAND' : 'OUT'})`;
    distLabel.style.color = inBand ? 'var(--teal)' : 'var(--danger)';
  }

  const clsEl = document.getElementById('hudMlClass');
  clsEl.textContent = sim.mlClass;
  clsEl.className = 'kpi-value ' + (sim.mlClass === 'C1' ? 'ok' : 'warn');

  document.getElementById('hudLevel').textContent = sim.level === 4 ? 'FINAL' : `L${sim.level}`;
  const streakEl = document.getElementById('hudStreak');
  streakEl.textContent = `${state.streak} / 5`;
  streakEl.className = 'kpi-value ' + (state.streak >= 5 ? 'ok' : '');

  // Draw 2D Top-Down Classroom Minimap (Bottom-Left)
  drawMinimap(sim);

  // Draw IMU Oscilloscope Waveform in Right Panel
  if (frameCounter % 2 === 0) {
    drawImuWaveform();
  }
}

function drawMinimap(sim) {
  const canvas = document.getElementById('minimapCanvas');
  if (!canvas || canvas.offsetParent === null) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Grid
  ctx.strokeStyle = '#e5e0d1';
  ctx.lineWidth = 1;
  for (let i = 0; i <= w; i += 24) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
  }

  // Fixed foam obstacle on right of minimap (x = 122), Aina walks rightward from x = 20 -> x = 74!
  const obsX = 122;
  const pivotX = 18 + (sim.studentWalkX / 3.05) * 52;
  const pivotY = h / 2 + 8;
  const caneLen = 36;

  // Teacher's desk dot at top center of minimap
  ctx.fillStyle = '#14b8a6';
  ctx.fillRect(58, 12, 26, 12);
  ctx.fillStyle = '#0e1932';
  ctx.font = 'bold 8px sans-serif';
  ctx.fillText('CIKGU', 58, 10);

  // Target Distance Band (40–70cm in front of obstacle) if Level >= 3
  const useLaser = sim.level >= 3;
  if (useLaser) {
    const bandX1 = obsX - 42;
    const bandW = 20;
    ctx.fillStyle = 'rgba(31, 154, 120, 0.18)';
    ctx.fillRect(bandX1, 32, bandW, h - 44);
    ctx.strokeStyle = '#1f9a78';
    ctx.strokeRect(bandX1, 32, bandW, h - 44);
  }

  // Reference ±30 deg sweep fan moving with Aina!
  ctx.fillStyle = 'rgba(253, 201, 79, 0.25)';
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.arc(pivotX, pivotY, caneLen, -Math.PI / 6, Math.PI / 6);
  ctx.closePath();
  ctx.fill();

  // Student dot (pink for Aina!)
  ctx.fillStyle = '#ec4899';
  ctx.beginPath();
  ctx.arc(pivotX - 3, pivotY, 6.5, 0, Math.PI * 2);
  ctx.fill();

  // Sweeping cane vector
  const rad = (sim.sweepAngleDeg * Math.PI) / 180;
  const tipX = pivotX + Math.cos(rad) * caneLen;
  const tipY = pivotY + Math.sin(rad) * caneLen;
  ctx.strokeStyle = sim.mlClass === 'C1' ? '#1f9a78' : '#d9384a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  // Obstacle block + Laser ray
  if (useLaser) {
    const inBand = sim.liveDistCm >= 40 && sim.liveDistCm <= 70;
    ctx.strokeStyle = inBand ? '#1f9a78' : '#d9384a';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(obsX, tipY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#f4a261';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.fillRect(obsX, pivotY - 22, 14, 44);
    ctx.strokeRect(obsX, pivotY - 22, 14, 44);
  }
}

function drawImuWaveform() {
  const c = document.getElementById('imuWaveCanvas');
  if (!c) return;
  const ctx = c.getContext('2d');
  const w = c.width;
  const h = c.height;
  const mid = h / 2;
  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(w, mid); ctx.stroke();

  const plot = (arr, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i < arr.length; i++) {
      const x = (i / (arr.length - 1)) * w;
      const y = mid - (arr[i] / 120) * (mid - 6);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  plot(state.gzHistory, '#38bdf8');
  plot(state.ayHistory, '#fdc94f');
}

// =========================================================================
// NAVIGATION & STEP SWITCHING
// =========================================================================
function goToStep(idx, updateHash = true) {
  state.stepIndex = Math.max(0, Math.min(STEPS.length - 1, idx));
  state.inspectedPartId = null;
  const step = STEPS[state.stepIndex];

  if (updateHash) {
    history.replaceState(null, '', '#' + step.id);
  }

  scene3d.setStep(state.stepIndex);

  // Update top-left canvas badge
  document.getElementById('canvasBadgeTitle').textContent = step.badgeTitle;
  document.getElementById('canvasBadgeSub').textContent = step.badgeSub;
  document.getElementById('simLivePill').classList.toggle('hidden', state.stepIndex !== 7);

  // Toggle floating viewport buttons depending on step
  const isBuildStep = state.stepIndex >= 1 && state.stepIndex <= 5;
  const isSimStep = state.stepIndex === 7;
  const hasFlowCard = state.stepIndex === 6 || state.stepIndex === 7;

  document.getElementById('btnAnimPlayPause').classList.toggle('hidden', !isBuildStep);
  document.getElementById('btnAnimSpeed').classList.toggle('hidden', !isBuildStep);
  document.getElementById('btnExploded').classList.toggle('hidden', state.stepIndex === 0 || isSimStep);
  document.getElementById('btnExploded').classList.remove('active');
  document.getElementById('btnChaseCam').classList.toggle('hidden', !isSimStep);

  document.getElementById('arenaHud').classList.toggle('hidden', !isSimStep);
  document.getElementById('minimapCard').classList.toggle('hidden', !isSimStep);
  document.getElementById('flowMiniCard').classList.toggle('hidden', !hasFlowCard);
  document.getElementById('orbitHint').classList.toggle('hidden', isSimStep);

  if (isSimStep && state.serialLogs.length === 0) {
    appendSerial('SmartSight AI — ESP32-WROOM-32 @ 240 MHz', 'ok');
    appendSerial('I2C bus scan: MPU-6050 (0x68) OK · VL53L0X (0x29) OK', 'ok');
    appendSerial('Loaded Edge ML model: dt_v1.2_esp32 (4 classes, 1.8 ms)');
    appendSerial('Firebase RTDB connected · Learner: LRN-042');
  }

  renderFilmstrip();
  renderRightPanel();
  renderFlowWidgets();
}

// =========================================================================
// MODALS & GLOBAL EVENT LISTENERS
// =========================================================================
function openFlowModal() {
  renderFlowWidgets();
  document.getElementById('flowModalBackdrop').classList.remove('hidden');
}

function openDashboardModal() {
  updateDashboardModalUI();
  document.getElementById('dashboardModalBackdrop').classList.remove('hidden');
}

function openSettingsModal() {
  document.getElementById('settingsModalBackdrop').classList.remove('hidden');
}

function closeAllModals() {
  document.getElementById('flowModalBackdrop').classList.add('hidden');
  document.getElementById('dashboardModalBackdrop').classList.add('hidden');
  document.getElementById('settingsModalBackdrop').classList.add('hidden');
}

// Header controls
document.getElementById('brandHomeLink').addEventListener('click', (e) => {
  e.preventDefault();
  goToStep(0);
});

document.querySelectorAll('.seg-btn[data-driver]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.driverVariant = btn.dataset.driver;
    document.querySelectorAll('.seg-btn[data-driver]').forEach((b) =>
      b.classList.toggle('active', b === btn)
    );
    scene3d.setDriverVariant(state.driverVariant);
    renderRightPanel();
  });
});

document.getElementById('openDashboardBtn').addEventListener('click', openDashboardModal);
document.getElementById('openSettingsBtn').addEventListener('click', openSettingsModal);
document.getElementById('btnOpenFlowModal').addEventListener('click', openFlowModal);

document.getElementById('closeFlowModal').addEventListener('click', closeAllModals);
document.getElementById('closeDashboardModal').addEventListener('click', closeAllModals);
document.getElementById('closeSettingsModal').addEventListener('click', closeAllModals);
document.getElementById('btnApplySettings').addEventListener('click', closeAllModals);

// Click backdrop to close modals
['flowModalBackdrop', 'dashboardModalBackdrop', 'settingsModalBackdrop'].forEach((id) => {
  document.getElementById(id).addEventListener('click', (e) => {
    if (e.target.id === id) closeAllModals();
  });
});

// Teacher Dashboard Actions
document.getElementById('dashApproveBtn').addEventListener('click', () => {
  if (!state.awaitingTeacher) return;
  playSuccessChime();
  if (state.level < 4) {
    state.level++;
    state.streak = 0;
    state.awaitingTeacher = false;
    scene3d.updateSimConfig({ level: state.level, streak: 0, awaitingTeacher: false });
    scene3d.triggerTeacherFeedback(true, `Unlocked Level ${state.level}! ★`);
    appendSerial(`TEACHER APPROVED! Unlocked Level ${state.level}`, 'ok');
  } else {
    state.streak = 0;
    state.awaitingTeacher = false;
    scene3d.updateSimConfig({ streak: 0, awaitingTeacher: false });
    scene3d.triggerTeacherFeedback(true, 'Tahniah Aina! 🏆');
    appendSerial('FINAL ASSESSMENT CONFIRMED! Prerecorded audio feedback played.', 'ok');
  }
  updateDashboardModalUI();
  if (state.stepIndex === 7) renderRightPanel();
});

document.getElementById('dashPostponeBtn').addEventListener('click', () => {
  state.streak = 0;
  state.awaitingTeacher = false;
  scene3d.updateSimConfig({ streak: 0, awaitingTeacher: false });
  appendSerial('Teacher postponed progression · learner continues practice at current level', 'warn');
  updateDashboardModalUI();
  if (state.stepIndex === 7) renderRightPanel();
});

// Settings Switches
document.getElementById('optAudioBuzz').addEventListener('change', (e) => {
  state.audioBuzz = e.target.checked;
});
document.getElementById('optLaserBeam').addEventListener('change', (e) => {
  state.laserBeam = e.target.checked;
  scene3d.showLaserBeam = state.laserBeam;
});
document.getElementById('optPartLabels').addEventListener('change', (e) => {
  state.partLabels = e.target.checked;
  scene3d.showPartLabels = state.partLabels;
  document.getElementById('labelOverlay').style.display =
    state.stepIndex === 0 && state.partLabels ? 'block' : 'none';
});
document.getElementById('optAutoEval').addEventListener('change', (e) => {
  state.autoEval = e.target.checked;
  if (state.autoEvalTimer) clearInterval(state.autoEvalTimer);
  if (state.autoEval) {
    state.autoEvalTimer = setInterval(() => {
      if (state.stepIndex === 7) evaluateTrial();
    }, 4000);
  }
});
document.getElementById('btnResetAllSim').addEventListener('click', () => {
  state.checkedBom.clear();
  state.checkedTasks = {};
  state.streak = 0;
  state.awaitingTeacher = false;
  state.totalTrials = 0;
  state.firebaseLogs = [];
  state.serialLogs = [];
  updateDashboardModalUI();
  renderFilmstrip();
  renderRightPanel();
  closeAllModals();
});

// Viewport Floating Controls
document.getElementById('btnZoomIn').addEventListener('click', () => scene3d.zoom(1));
document.getElementById('btnZoomOut').addEventListener('click', () => scene3d.zoom(-1));
document.getElementById('btnResetCam').addEventListener('click', () => scene3d.resetCameraForStep());

document.getElementById('btnExploded').addEventListener('click', (e) => {
  const next = !scene3d.exploded;
  scene3d.setExploded(next);
  e.currentTarget.classList.toggle('active', next);
});

document.getElementById('btnChaseCam').addEventListener('click', (e) => {
  const next = !scene3d.chaseView;
  scene3d.setChaseView(next);
  e.currentTarget.classList.toggle('active', next);
});

document.getElementById('btnAnimPlayPause').addEventListener('click', () => {
  if (scene3d.stepAnimProgress >= 1) {
    scene3d.stepAnimProgress = 0;
    scene3d.animPlaying = true;
  } else {
    scene3d.animPlaying = !scene3d.animPlaying;
  }
  document.getElementById('animPlayIcon').textContent = scene3d.animPlaying ? '❚❚' : '▶';
});

document.getElementById('btnAnimSpeed').addEventListener('click', (e) => {
  const speeds = [1, 2, 0.5];
  const next = speeds[(speeds.indexOf(scene3d.animSpeed) + 1) % speeds.length];
  scene3d.animSpeed = next;
  e.target.textContent = `${next}×`;
});

// Filmstrip scroll arrows
document.getElementById('stripLeft').addEventListener('click', () => {
  document.getElementById('filmstripScroll').scrollBy({ left: -240, behavior: 'smooth' });
});
document.getElementById('stripRight').addEventListener('click', () => {
  document.getElementById('filmstripScroll').scrollBy({ left: 240, behavior: 'smooth' });
});

// Keyboard Shortcuts (matching RoverKit polish!)
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

  if (e.key === 'Escape') {
    closeAllModals();
    if (state.inspectedPartId) closePartInspector();
  } else if (e.key === 'ArrowRight') {
    if (state.stepIndex < STEPS.length - 1) goToStep(state.stepIndex + 1);
  } else if (e.key === 'ArrowLeft') {
    if (state.stepIndex > 0) goToStep(state.stepIndex - 1);
  } else if (e.key.toLowerCase() === 'e' && state.stepIndex > 0 && state.stepIndex < 7) {
    document.getElementById('btnExploded').click();
  } else if (e.key.toLowerCase() === 'r') {
    scene3d.resetCameraForStep();
  } else if (state.stepIndex === 7) {
    if (e.code === 'Space') {
      e.preventDefault();
      evaluateTrial();
    } else if (e.key.toLowerCase() === 'w') {
      scene3d.updateSimConfig({ walkDir: 1, walkingAuto: false });
    } else if (e.key.toLowerCase() === 's') {
      scene3d.updateSimConfig({ walkDir: -1, walkingAuto: false });
    } else if (['1', '2', '3', '4'].includes(e.key)) {
      state.mlClass = 'C' + e.key;
      scene3d.updateSimConfig({ mlClass: state.mlClass });
      renderRightPanel();
    } else if (e.key.toLowerCase() === 'b') {
      scene3d.triggerBuzzVisual(36);
      playHapticBuzzSound();
    } else if (e.key.toLowerCase() === 'c') {
      document.getElementById('btnChaseCam').click();
    }
  }
});

window.addEventListener('keyup', (e) => {
  if (['w', 's'].includes(e.key.toLowerCase())) {
    scene3d.updateSimConfig({ walkDir: 0 });
  }
});

// =========================================================================
// BOOTSTRAP FROM URL HASH
// =========================================================================
function bootFromHash() {
  const h = window.location.hash.replace('#', '').trim();
  const idx = STEPS.findIndex((s) => s.id === h);
  goToStep(idx >= 0 ? idx : 0, false);
}

window.addEventListener('hashchange', bootFromHash);
bootFromHash();

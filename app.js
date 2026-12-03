// app.js — Sheep Ledger application logic
// Sections: Constants, Utilities, Date/business-day logic, Data layer,
//           Rendering, Filter/sort, Form, Import/Export/Sample data,
//           Event wiring, Init

// --- CONSTANTS ---

const LS_KEY = 'sheep-ledger-entries';

const RISK_LEVELS = {
  OVERDUE:  'overdue',
  URGENT:   'urgent',
  WATCH:    'watch',
  SAFE:     'safe',
  COMPLETE: 'complete',
  MISSED:   'missed',
};

const CATEGORIES = ['Trial', 'VPS', 'Credit', 'Subscription', 'Hackathon', 'API', 'Other'];

const STAGE_STATUSES = ['done', 'pending', 'missed'];

// --- UTILITIES ---

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function todayStr() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm   = String(d.getMonth() + 1).padStart(2, '0');
  const dd   = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// Returns integer days from today: negative = past, 0 = today, positive = future.
function getDaysFromToday(dateStr) {
  const today = new Date(todayStr() + 'T00:00:00');
  const target = new Date(dateStr + 'T00:00:00');
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

// --- DATE / BUSINESS-DAY LOGIC ---

// subtractBusinessDays: steps backwards through weekdays only.
// Examples (from design doc):
//   subtractBusinessDays('2025-08-04', 2) === '2025-07-31'  (Mon-2bd = Thu)
//   subtractBusinessDays('2025-08-11', 1) === '2025-08-08'  (Mon-1bd = Fri, crosses weekend)
//   subtractBusinessDays('2025-08-01', 0) === '2025-08-01'  (Fri-0bd = Fri)
//   subtractBusinessDays('2025-08-04', 5) === '2025-07-28'  (Mon-5bd = Mon)
function subtractBusinessDays(dateStr, days) {
  if (days === 0) return dateStr;
  const d = new Date(dateStr + 'T00:00:00');
  let remaining = days;
  while (remaining > 0) {
    d.setDate(d.getDate() - 1);
    const dow = d.getDay(); // 0=Sun, 6=Sat
    if (dow !== 0 && dow !== 6) {
      remaining -= 1;
    }
  }
  const yyyy = d.getFullYear();
  const mm   = String(d.getMonth() + 1).padStart(2, '0');
  const dd   = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// Returns YYYY-MM-DD string or null if no pending stage.
function getLastSafeDate(entry) {
  const target = entry.stages.find(s => s.status === 'pending');
  if (!target) return null;
  return subtractBusinessDays(target.date, target.leadTimeDays);
}

function getRiskLevel(entry) {
  const hasPending = entry.stages.some(s => s.status === 'pending');
  const hasMissed  = entry.stages.some(s => s.status === 'missed');

  if (!hasPending) {
    return hasMissed ? RISK_LEVELS.MISSED : RISK_LEVELS.COMPLETE;
  }

  const lsd = getLastSafeDate(entry);
  if (!lsd) return RISK_LEVELS.COMPLETE;

  const days = getDaysFromToday(lsd);
  if (days < 0)       return RISK_LEVELS.OVERDUE;
  if (days <= 3)      return RISK_LEVELS.URGENT;
  if (days <= 7)      return RISK_LEVELS.WATCH;
  return RISK_LEVELS.SAFE;
}

// --- DATA LAYER ---

// T-38: loadEntries gracefully falls back to [] on parse error or missing key.
function loadEntries() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch (_) {
    return [];
  }
}

let lastSaved = null;

function saveEntries(entriesToSave) {
  localStorage.setItem(LS_KEY, JSON.stringify(entriesToSave));
  lastSaved = new Date();
  renderFooter();
}

function addEntry(entry) {
  entries.push(entry);
  saveEntries(entries);
}

function updateEntry(updated) {
  const idx = entries.findIndex(e => e.id === updated.id);
  if (idx !== -1) {
    entries[idx] = updated;
    saveEntries(entries);
  }
}

function deleteEntry(id) {
  entries = entries.filter(e => e.id !== id);
  saveEntries(entries);
}

// --- RENDERING ---

function renderTimeline(stages) {
  const nextPendingIdx = stages.findIndex(s => s.status === 'pending');

  const wrap = document.createElement('div');
  wrap.className = 'stage-timeline';

  stages.forEach((stage, i) => {
    const item = document.createElement('div');
    const isNext = i === nextPendingIdx;
    item.className = `stage-timeline__item stage-timeline__item--${stage.status}${isNext ? ' stage-timeline__item--next' : ''}`;

    const dot = document.createElement('div');
    dot.className = 'stage-timeline__dot';
    dot.title = stage.label;

    const label = document.createElement('div');
    label.className = 'stage-timeline__label';
    label.textContent = stage.label;

    const date = document.createElement('div');
    date.className = 'stage-timeline__date';
    date.textContent = formatDate(stage.date);

    item.appendChild(dot);
    item.appendChild(label);
    item.appendChild(date);
    wrap.appendChild(item);
  });

  return wrap;
}

function renderCard(entry) {
  const risk = getRiskLevel(entry);
  const lsd  = getLastSafeDate(entry);
  const days = lsd !== null ? getDaysFromToday(lsd) : null;

  const card = document.createElement('article');
  card.className = 'entry-card';
  card.dataset.entryId = entry.id;

  // Header: badge + name
  const header = document.createElement('div');
  header.className = 'entry-card__header';

  const name = document.createElement('h3');
  name.className = 'entry-card__name';
  name.textContent = entry.name;

  const badge = document.createElement('span');
  badge.className = `risk-badge risk-badge--${risk}`;
  badge.textContent = risk.charAt(0).toUpperCase() + risk.slice(1);

  header.appendChild(name);
  header.appendChild(badge);

  // Meta: provider · category
  const meta = document.createElement('div');
  meta.className = 'entry-card__meta';
  meta.textContent = `${entry.provider} · ${entry.category}`;

  // Countdown
  const countdown = document.createElement('div');
  let countdownText = '';
  let countdownClass = 'entry-card__countdown--none';

  if (days !== null) {
    if (days < 0) {
      countdownText = `Overdue by ${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''}`;
      countdownClass = 'entry-card__countdown--overdue';
    } else if (days === 0) {
      countdownText = 'Act today';
      countdownClass = 'entry-card__countdown--urgent';
    } else {
      countdownText = `Act within ${days} day${days !== 1 ? 's' : ''}`;
      countdownClass = `entry-card__countdown--${risk === RISK_LEVELS.OVERDUE ? 'overdue' : risk}`;
    }
  } else {
    countdownText = 'No pending stages';
  }

  countdown.className = `entry-card__countdown ${countdownClass}`;
  countdown.textContent = countdownText;

  // Last safe date line
  const safeDate = document.createElement('div');
  safeDate.className = 'entry-card__safe-date';
  if (lsd) {
    safeDate.textContent = `Last safe date: ${formatDate(lsd)}`;
  }

  // Next pending stage
  const nextPending = entry.stages.find(s => s.status === 'pending');
  let nextStageEl = null;
  if (nextPending) {
    nextStageEl = document.createElement('div');
    nextStageEl.className = 'entry-card__next-stage';

    const lbl = document.createElement('span');
    lbl.className = 'entry-card__next-stage-label';
    lbl.textContent = nextPending.label;

    const dt = document.createElement('span');
    dt.className = 'entry-card__next-stage-date';
    dt.textContent = formatDate(nextPending.date);

    nextStageEl.appendChild(document.createTextNode('Next: '));
    nextStageEl.appendChild(lbl);
    nextStageEl.appendChild(dt);
  }

  // Timeline
  const timeline = renderTimeline(entry.stages);

  // Notes
  let notesEl = null;
  if (entry.notes && entry.notes.trim()) {
    notesEl = document.createElement('div');
    notesEl.className = 'entry-card__notes';
    notesEl.textContent = entry.notes;
  }

  // Actions
  const actions = document.createElement('div');
  actions.className = 'entry-card__actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'btn btn--secondary btn--small';
  editBtn.type = 'button';
  editBtn.textContent = 'Edit';
  editBtn.dataset.action = 'edit';
  editBtn.dataset.entryId = entry.id;

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn btn--danger btn--small';
  deleteBtn.type = 'button';
  deleteBtn.textContent = 'Delete';
  deleteBtn.dataset.action = 'delete';
  deleteBtn.dataset.entryId = entry.id;

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  // Assemble card
  card.appendChild(header);
  card.appendChild(meta);
  card.appendChild(countdown);
  if (lsd) card.appendChild(safeDate);
  if (nextStageEl) card.appendChild(nextStageEl);
  card.appendChild(timeline);
  if (notesEl) card.appendChild(notesEl);
  card.appendChild(actions);

  return card;
}

function renderLedger(entriesToRender) {
  const grid = document.getElementById('ledger-grid');
  grid.innerHTML = '';

  if (entriesToRender.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';

    const icon = document.createElement('div');
    icon.className = 'empty-state__icon';
    icon.textContent = '🐑';

    const title = document.createElement('div');
    title.className = 'empty-state__title';

    const msg = document.createElement('div');
    msg.className = 'empty-state__message';

    if (entries.length === 0) {
      title.textContent = 'No entries yet';
      msg.textContent = 'Add one or load sample data to get started.';
    } else {
      title.textContent = 'No entries match the selected filter';
      msg.textContent = 'Try a different filter or select All.';
    }

    empty.appendChild(icon);
    empty.appendChild(title);
    empty.appendChild(msg);
    grid.appendChild(empty);
    return;
  }

  entriesToRender.forEach(entry => {
    grid.appendChild(renderCard(entry));
  });
}

function renderFooter() {
  const countEl = document.getElementById('footer-count');
  const savedEl = document.getElementById('footer-saved');

  const total = entries.length;

  if (total === 0) {
    countEl.textContent = '0 entries';
  } else if (filter !== 'all') {
    const filtered = applyFilterAndSort(entries, filter, sortAsc);
    const shown = filtered.length;
    countEl.textContent = `Showing ${shown} of ${total} entr${total === 1 ? 'y' : 'ies'}`;
  } else {
    countEl.textContent = `${total} entr${total === 1 ? 'y' : 'ies'}`;
  }

  if (lastSaved) {
    savedEl.textContent = `· Saved ${lastSaved.toLocaleTimeString()}`;
  } else {
    savedEl.textContent = '';
  }
}

// --- FILTER / SORT ---

// T-39: handles all-complete, all-overdue, mixed pending/null-safe-date edge cases.
function applyFilterAndSort(allEntries, activeFilter, asc) {
  let result = allEntries;

  if (activeFilter !== 'all') {
    result = result.filter(e => getRiskLevel(e) === activeFilter);
  }

  result = [...result].sort((a, b) => {
    const la = getLastSafeDate(a);
    const lb = getLastSafeDate(b);

    // null last-safe entries always sort to the end
    if (la === null && lb === null) return 0;
    if (la === null) return 1;
    if (lb === null) return -1;

    if (la < lb) return asc ? -1 : 1;
    if (la > lb) return asc ? 1 : -1;
    return 0;
  });

  return result;
}

// --- FORM ---

function buildStageBlock(stage, index, total) {
  const block = document.createElement('div');
  block.className = 'stage-block';
  block.dataset.stageId = stage.id;

  const header = document.createElement('div');
  header.className = 'stage-block__header';

  const idxLabel = document.createElement('span');
  idxLabel.className = 'stage-block__index';
  idxLabel.textContent = `Stage ${index + 1}`;

  const reorder = document.createElement('div');
  reorder.className = 'stage-block__reorder';

  const upBtn = document.createElement('button');
  upBtn.type = 'button';
  upBtn.className = 'btn btn--ghost btn--small';
  upBtn.textContent = '↑';
  upBtn.title = 'Move up';
  upBtn.disabled = index === 0;
  upBtn.dataset.action = 'stage-up';

  const downBtn = document.createElement('button');
  downBtn.type = 'button';
  downBtn.className = 'btn btn--ghost btn--small';
  downBtn.textContent = '↓';
  downBtn.title = 'Move down';
  downBtn.disabled = index === total - 1;
  downBtn.dataset.action = 'stage-down';

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'btn btn--danger btn--small';
  removeBtn.textContent = 'Remove';
  removeBtn.dataset.action = 'stage-remove';

  reorder.appendChild(upBtn);
  reorder.appendChild(downBtn);
  reorder.appendChild(removeBtn);
  header.appendChild(idxLabel);
  header.appendChild(reorder);

  const fields = document.createElement('div');
  fields.className = 'stage-block__fields';

  // Label field (full width)
  const labelField = document.createElement('div');
  labelField.className = 'form-field stage-block__field-full';
  const labelLbl = document.createElement('label');
  labelLbl.className = 'form-field__label';
  labelLbl.textContent = 'Label *';
  const labelInput = document.createElement('input');
  labelInput.type = 'text';
  labelInput.className = 'form-field__input stage-label';
  labelInput.placeholder = 'e.g. Redeem code';
  labelInput.value = stage.label || '';
  const labelErr = document.createElement('span');
  labelErr.className = 'form-field__error stage-label-err';
  labelField.appendChild(labelLbl);
  labelField.appendChild(labelInput);
  labelField.appendChild(labelErr);

  // Date field
  const dateField = document.createElement('div');
  dateField.className = 'form-field';
  const dateLbl = document.createElement('label');
  dateLbl.className = 'form-field__label';
  dateLbl.textContent = 'Deadline *';
  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateInput.className = 'form-field__input stage-date';
  dateInput.value = stage.date || '';
  const dateErr = document.createElement('span');
  dateErr.className = 'form-field__error stage-date-err';
  const dateWarn = document.createElement('span');
  dateWarn.className = 'form-field__warning stage-date-warn';
  dateField.appendChild(dateLbl);
  dateField.appendChild(dateInput);
  dateField.appendChild(dateErr);
  dateField.appendChild(dateWarn);

  // Status field
  const statusField = document.createElement('div');
  statusField.className = 'form-field';
  const statusLbl = document.createElement('label');
  statusLbl.className = 'form-field__label';
  statusLbl.textContent = 'Status *';
  const statusSel = document.createElement('select');
  statusSel.className = 'form-field__select stage-status';
  STAGE_STATUSES.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s;
    opt.textContent = s.charAt(0).toUpperCase() + s.slice(1);
    if (s === (stage.status || 'pending')) opt.selected = true;
    statusSel.appendChild(opt);
  });
  const statusErr = document.createElement('span');
  statusErr.className = 'form-field__error stage-status-err';
  statusField.appendChild(statusLbl);
  statusField.appendChild(statusSel);
  statusField.appendChild(statusErr);

  // Lead time field
  const leadField = document.createElement('div');
  leadField.className = 'form-field';
  const leadLbl = document.createElement('label');
  leadLbl.className = 'form-field__label';
  leadLbl.textContent = 'Lead time (business days) *';
  const leadInput = document.createElement('input');
  leadInput.type = 'number';
  leadInput.className = 'form-field__input stage-lead';
  leadInput.min = '0';
  leadInput.step = '1';
  leadInput.value = stage.leadTimeDays !== undefined ? String(stage.leadTimeDays) : '0';
  const leadErr = document.createElement('span');
  leadErr.className = 'form-field__error stage-lead-err';
  leadField.appendChild(leadLbl);
  leadField.appendChild(leadInput);
  leadField.appendChild(leadErr);

  fields.appendChild(labelField);
  fields.appendChild(dateField);
  fields.appendChild(statusField);
  fields.appendChild(leadField);

  // Warn on done+future date — live update
  function checkDoneWarn() {
    const isDone = statusSel.value === 'done';
    const dateVal = dateInput.value;
    if (isDone && dateVal && dateVal > todayStr()) {
      dateWarn.textContent = 'Warning: status is "done" but date is in the future.';
    } else {
      dateWarn.textContent = '';
    }
  }
  statusSel.addEventListener('change', checkDoneWarn);
  dateInput.addEventListener('change', checkDoneWarn);
  checkDoneWarn();

  block.appendChild(header);
  block.appendChild(fields);
  return block;
}

function refreshStageIndices() {
  const container = document.getElementById('stages-container');
  const blocks = container.querySelectorAll('.stage-block');
  const total = blocks.length;
  blocks.forEach((block, i) => {
    block.querySelector('.stage-block__index').textContent = `Stage ${i + 1}`;
    const upBtn   = block.querySelector('[data-action="stage-up"]');
    const downBtn = block.querySelector('[data-action="stage-down"]');
    if (upBtn)   upBtn.disabled   = i === 0;
    if (downBtn) downBtn.disabled = i === total - 1;
  });
}

function openForm(entry) {
  editingId = entry ? entry.id : null;

  const modal    = document.getElementById('form-modal');
  const title    = document.getElementById('form-modal-title');
  const nameIn   = document.getElementById('field-name');
  const provIn   = document.getElementById('field-provider');
  const catSel   = document.getElementById('field-category');
  const notesIn  = document.getElementById('field-notes');
  const stagesCt = document.getElementById('stages-container');

  title.textContent = entry ? 'Edit Entry' : 'Add Entry';

  nameIn.value  = entry ? entry.name     : '';
  provIn.value  = entry ? entry.provider : '';
  catSel.value  = entry ? entry.category : '';
  notesIn.value = entry ? entry.notes    : '';

  // Clear errors
  ['err-name', 'err-provider', 'err-category', 'err-stages'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });
  [document.getElementById('field-name'),
   document.getElementById('field-provider'),
   document.getElementById('field-category')].forEach(el => {
    if (el) el.classList.remove('form-field__input--error', 'form-field__select--error');
  });

  // Build stages
  stagesCt.innerHTML = '';
  const stagesToShow = entry ? entry.stages : [{ id: generateId(), label: '', date: '', status: 'pending', leadTimeDays: 0 }];
  stagesToShow.forEach((s, i) => {
    stagesCt.appendChild(buildStageBlock(s, i, stagesToShow.length));
  });

  modal.hidden = false;
  nameIn.focus();
}

function closeForm() {
  document.getElementById('form-modal').hidden = true;
  editingId = null;
}

function collectFormData() {
  const container = document.getElementById('stages-container');
  const blocks    = container.querySelectorAll('.stage-block');

  const stages = Array.from(blocks).map(block => ({
    id:           block.dataset.stageId || generateId(),
    label:        block.querySelector('.stage-label').value.trim(),
    date:         block.querySelector('.stage-date').value,
    status:       block.querySelector('.stage-status').value,
    leadTimeDays: parseInt(block.querySelector('.stage-lead').value, 10) || 0,
  }));

  return {
    id:       editingId || generateId(),
    name:     document.getElementById('field-name').value.trim(),
    provider: document.getElementById('field-provider').value.trim(),
    category: document.getElementById('field-category').value,
    notes:    document.getElementById('field-notes').value.trim(),
    stages,
  };
}

function validateForm(data) {
  let valid = true;

  function setErr(inputId, errId, msg) {
    const errEl = document.getElementById(errId);
    if (errEl) errEl.textContent = msg;
    const inEl = document.getElementById(inputId);
    if (inEl) {
      if (msg) {
        inEl.classList.add('form-field__input--error', 'form-field__select--error');
      } else {
        inEl.classList.remove('form-field__input--error', 'form-field__select--error');
      }
    }
  }

  setErr('field-name',     'err-name',     data.name     ? '' : 'Name is required.');
  setErr('field-provider', 'err-provider', data.provider ? '' : 'Provider is required.');
  setErr('field-category', 'err-category', data.category ? '' : 'Category is required.');

  if (!data.name)     valid = false;
  if (!data.provider) valid = false;
  if (!data.category) valid = false;

  const stagesErr = document.getElementById('err-stages');

  if (data.stages.length === 0) {
    stagesErr.textContent = 'At least one stage is required.';
    valid = false;
  } else {
    const container = document.getElementById('stages-container');
    const blocks    = container.querySelectorAll('.stage-block');
    let stageValid  = true;

    blocks.forEach((block, i) => {
      const stage = data.stages[i];

      const labelErr = block.querySelector('.stage-label-err');
      const dateErr  = block.querySelector('.stage-date-err');
      const leadErr  = block.querySelector('.stage-lead-err');

      const labelIn = block.querySelector('.stage-label');
      const dateIn  = block.querySelector('.stage-date');
      const leadIn  = block.querySelector('.stage-lead');

      if (!stage.label) {
        labelErr.textContent = 'Label is required.';
        labelIn.classList.add('form-field__input--error');
        stageValid = false;
      } else {
        labelErr.textContent = '';
        labelIn.classList.remove('form-field__input--error');
      }

      if (!stage.date) {
        dateErr.textContent = 'Date is required.';
        dateIn.classList.add('form-field__input--error');
        stageValid = false;
      } else {
        dateErr.textContent = '';
        dateIn.classList.remove('form-field__input--error');
      }

      if (isNaN(data.stages[i].leadTimeDays) || data.stages[i].leadTimeDays < 0) {
        leadErr.textContent = 'Lead time must be 0 or more.';
        leadIn.classList.add('form-field__input--error');
        stageValid = false;
      } else {
        leadErr.textContent = '';
        leadIn.classList.remove('form-field__input--error');
      }
    });

    if (!stageValid) {
      stagesErr.textContent = 'Fix the stage errors above.';
      valid = false;
    } else {
      stagesErr.textContent = '';
    }
  }

  return valid;
}

// --- IMPORT / EXPORT / SAMPLE DATA ---

function exportLedger() {
  const json = JSON.stringify(entries, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'sheep-ledger-export.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function validateImportedEntry(e) {
  if (typeof e !== 'object' || e === null) return false;
  if (typeof e.name !== 'string' || !e.name.trim()) return false;
  if (typeof e.provider !== 'string' || !e.provider.trim()) return false;
  if (!CATEGORIES.includes(e.category)) return false;
  if (!Array.isArray(e.stages) || e.stages.length === 0) return false;
  for (const s of e.stages) {
    if (typeof s.label !== 'string' || !s.label.trim()) return false;
    if (typeof s.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.date)) return false;
    if (!STAGE_STATUSES.includes(s.status)) return false;
    if (typeof s.leadTimeDays !== 'number' || s.leadTimeDays < 0) return false;
  }
  return true;
}

function importLedger(file) {
  const reader = new FileReader();
  reader.onload = function (e) {
    let parsed;
    try {
      parsed = JSON.parse(e.target.result);
    } catch (_) {
      alert('Import failed: the file is not valid JSON.');
      return;
    }

    if (!Array.isArray(parsed)) {
      alert('Import failed: the file must contain a JSON array.');
      return;
    }

    const invalid = parsed.filter(item => !validateImportedEntry(item));
    if (invalid.length > 0) {
      alert(`Import failed: ${invalid.length} entr${invalid.length === 1 ? 'y does' : 'ies do'} not match the required schema.`);
      return;
    }

    const confirmMsg = entries.length > 0
      ? `This will replace your current ${entries.length} entr${entries.length === 1 ? 'y' : 'ies'} with the ${parsed.length} imported. Continue?`
      : `Import ${parsed.length} entr${parsed.length === 1 ? 'y' : 'ies'}?`;

    if (!confirm(confirmMsg)) return;

    // Ensure every entry and stage has an id
    parsed.forEach(entry => {
      if (!entry.id) entry.id = generateId();
      entry.stages.forEach(s => {
        if (!s.id) s.id = generateId();
      });
    });

    entries = parsed;
    saveEntries(entries);
    re_render();
  };
  reader.readAsText(file);
}

function loadSampleData() {
  if (entries.length > 0) {
    if (!confirm(`This will replace your current ${entries.length} entr${entries.length === 1 ? 'y' : 'ies'} with the sample data. Continue?`)) {
      return;
    }
  }

  // Deep clone and re-generate IDs so each load is independent
  entries = JSON.parse(JSON.stringify(SAMPLE_ENTRIES)).map(entry => ({
    ...entry,
    id: generateId(),
    stages: entry.stages.map(s => ({ ...s, id: generateId() })),
  }));

  saveEntries(entries);
  re_render();
}

// --- EVENT WIRING ---

function re_render() {
  const filtered = applyFilterAndSort(entries, filter, sortAsc);
  renderLedger(filtered);
  renderFooter();
}

function wireEvents() {
  // Add entry
  document.getElementById('btn-add-entry').addEventListener('click', () => {
    openForm(null);
  });

  // Modal close button
  document.getElementById('btn-modal-close').addEventListener('click', closeForm);

  // Modal cancel button
  document.getElementById('btn-form-cancel').addEventListener('click', closeForm);

  // Click backdrop to close
  document.querySelector('.modal__backdrop').addEventListener('click', closeForm);

  // Escape key to close modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.getElementById('form-modal').hidden) {
      closeForm();
    }
  });

  // Form submission
  document.getElementById('entry-form').addEventListener('submit', e => {
    e.preventDefault();
    const data = collectFormData();
    if (!validateForm(data)) return;

    if (editingId) {
      updateEntry(data);
    } else {
      addEntry(data);
    }

    closeForm();
    re_render();
  });

  // Add Stage button
  document.getElementById('btn-add-stage').addEventListener('click', () => {
    const container = document.getElementById('stages-container');
    const blocks    = container.querySelectorAll('.stage-block');
    const total     = blocks.length;
    const newStage  = { id: generateId(), label: '', date: '', status: 'pending', leadTimeDays: 0 };
    container.appendChild(buildStageBlock(newStage, total, total + 1));
    refreshStageIndices();
  });

  // Stage container: event delegation for reorder + remove
  document.getElementById('stages-container').addEventListener('click', e => {
    const btn   = e.target.closest('[data-action]');
    if (!btn) return;

    const action    = btn.dataset.action;
    const container = document.getElementById('stages-container');
    const block     = btn.closest('.stage-block');
    if (!block) return;

    if (action === 'stage-remove') {
      const blocks = container.querySelectorAll('.stage-block');
      if (blocks.length <= 1) {
        document.getElementById('err-stages').textContent = 'At least one stage is required.';
        return;
      }
      block.remove();
      refreshStageIndices();
    } else if (action === 'stage-up') {
      const prev = block.previousElementSibling;
      if (prev && prev.classList.contains('stage-block')) {
        container.insertBefore(block, prev);
        refreshStageIndices();
      }
    } else if (action === 'stage-down') {
      const next = block.nextElementSibling;
      if (next && next.classList.contains('stage-block')) {
        container.insertBefore(next, block);
        refreshStageIndices();
      }
    }
  });

  // Filter pills (event delegation on toolbar)
  document.getElementById('filter-toolbar').addEventListener('click', e => {
    const pill = e.target.closest('.filter-pill');
    if (!pill) return;

    const clicked = pill.dataset.filter;

    if (filter === clicked && clicked !== 'all') {
      // Deselect — revert to All
      filter = 'all';
    } else {
      filter = clicked;
    }

    document.querySelectorAll('.filter-pill').forEach(p => {
      p.classList.toggle('filter-pill--active', p.dataset.filter === filter);
    });

    re_render();
  });

  // Sort toggle
  document.getElementById('sort-toggle').addEventListener('click', () => {
    sortAsc = !sortAsc;
    document.getElementById('sort-toggle').textContent =
      `Last safe date ${sortAsc ? '↑' : '↓'}`;
    re_render();
  });

  // Export
  document.getElementById('btn-export').addEventListener('click', exportLedger);

  // Import (visible button triggers hidden file input)
  document.getElementById('btn-import').addEventListener('click', () => {
    document.getElementById('file-import').value = '';
    document.getElementById('file-import').click();
  });

  document.getElementById('file-import').addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) importLedger(file);
  });

  // Load sample data
  document.getElementById('btn-sample').addEventListener('click', loadSampleData);

  // Ledger grid: event delegation for card edit / delete buttons
  document.getElementById('ledger-grid').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action  = btn.dataset.action;
    const entryId = btn.dataset.entryId;
    if (!entryId) return;

    if (action === 'edit') {
      const entry = entries.find(en => en.id === entryId);
      if (entry) openForm(entry);
    } else if (action === 'delete') {
      const entry = entries.find(en => en.id === entryId);
      if (!entry) return;
      if (confirm(`Delete "${entry.name}"? This cannot be undone.`)) {
        deleteEntry(entryId);
        re_render();
      }
    }
  });
}

// --- INIT ---

let entries   = [];
let filter    = 'all';
let sortAsc   = true;
let editingId = null;

function init() {
  let firstRun = false;
  try {
    firstRun = localStorage.getItem(LS_KEY) === null;
  } catch (_) {
    firstRun = false;
  }
  entries = loadEntries();
  wireEvents();
  if (firstRun) {
    loadSampleData();
    return;
  }
  re_render();
}

document.addEventListener('DOMContentLoaded', init);

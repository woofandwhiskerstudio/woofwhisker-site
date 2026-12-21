// Commission form: shows options per part, keeps a live price estimate,
// and adds a readable summary + estimate to the submission.

const euro = (n) => `€${n.toLocaleString('nl-NL')}`;
const MAX_FILE = 8 * 1024 * 1024;
export const DRAFT_KEY = 'ww-commission-draft';
const SKIP = new Set(['form-name', 'bot-field', 'selection_summary', 'price_estimate']);

const storage = {
  get() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch { return null; } },
  set(v) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(v)); } catch { /* private mode */ } },
  clear() { try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ } },
};

export function initCommissionForm() {
  const form = document.querySelector('[data-commission-form]');
  if (!form) return;

  const parts = [...form.querySelectorAll('[data-part]')];
  const estimateEl = form.querySelector('[data-estimate]');
  const partsError = form.querySelector('[data-parts-error]');
  const tosError = form.querySelector('[data-tos-error]');
  const fileError = form.querySelector('[data-file-error]');
  const fileInput = form.querySelector('input[type="file"]');
  const complexity = [...form.querySelectorAll('input[name="complexity"]')];
  const colours = [...form.querySelectorAll('input[name="colours"]')];

  const bodyOf = (partInput) => partInput.closest('.part').querySelector('.part__body');

  // Show/hide a part's options; clear them when the part is deselected.
  const syncPart = (partInput) => {
    const body = bodyOf(partInput);
    const on = partInput.checked;
    body.hidden = !on;
    partInput.closest('.part').classList.toggle('is-selected', on);

    body.querySelectorAll('[data-required-with-part]').forEach((el) => {
      form.querySelectorAll(`input[name="${el.name}"]`).forEach((r) => (r.required = on));
    });
    if (!on) {
      body.querySelectorAll('input').forEach((el) => {
        el.checked = el.type === 'radio' && el.value === 'None';
      });
    }
  };

  const selectedIn = (scope) => [...scope.querySelectorAll('input:checked')].filter((el) => el.dataset.price !== undefined);

  const compute = () => {
    let total = 0;
    const lines = [];

    parts.forEach((p) => {
      if (!p.checked) return;
      let partTotal = Number(p.dataset.price);
      const extras = selectedIn(bodyOf(p))
        .filter((el) => !(el.type === 'radio' && el.value === 'None'))
        .map((el) => {
          partTotal += Number(el.dataset.price);
          return el.value;
        });
      total += partTotal;
      lines.push(`${p.value}${extras.length ? ` (${extras.join(', ')})` : ''}: ${euro(partTotal)}`);
    });

    const cx = complexity.find((r) => r.checked);
    if (cx) {
      total += Number(cx.dataset.price);
      lines.push(`Complexity ${cx.value}: +${euro(Number(cx.dataset.price))}`);
    }

    const col = colours.find((r) => r.checked);
    const talk = col?.dataset.talk !== undefined;
    if (col) {
      total += Number(col.dataset.price);
      lines.push(talk ? `Colours ${col.value}: price to discuss with maker` : `Colours ${col.value}: +${euro(Number(col.dataset.price))}`);
    }

    estimateEl.textContent = talk ? `${euro(total)}+` : euro(total);
    form.elements.selection_summary.value = lines.join('\n');
    form.elements.price_estimate.value = `${euro(total)}${talk ? '+' : ''} (estimate, before bundle discount${talk ? ', 6+ colours to discuss with maker' : ''})`;
  };

  // Custom checks: at least one part, ToS must be "Yes", file size.
  const validate = () => {
    const anyPart = parts.some((p) => p.checked);
    parts[0].setCustomValidity(anyPart ? '' : 'Pick at least one part.');
    partsError.hidden = anyPart;

    const tos = form.querySelector('input[name="tos_read"]:checked');
    const tosNo = tos?.value === 'No';
    form.querySelector('input[name="tos_read"][value="Yes"]').setCustomValidity(tosNo ? 'Please read the Terms of Service first.' : '');
    tosError.hidden = !tosNo;

    const file = fileInput.files?.[0];
    const tooBig = file && file.size > MAX_FILE;
    fileInput.setCustomValidity(tooBig ? 'File is too big (max 8 MB).' : '');
    fileError.hidden = !tooBig;
  };

  parts.forEach((p) => p.addEventListener('change', () => syncPart(p)));
  form.addEventListener('change', () => {
    compute();
    validate();
    // Only show the parts error once someone has interacted with the parts.
    if (!form.dataset.touchedParts) partsError.hidden = true;
  });
  parts.forEach((p) => p.addEventListener('change', () => (form.dataset.touchedParts = '1')));

  form.addEventListener('submit', (event) => {
    form.dataset.touchedParts = '1';
    compute();
    validate();
    if (!form.checkValidity()) {
      event.preventDefault();
      form.reportValidity();
    }
  });

  /* ---------- Drafts: answers survive closing the tab (file upload excluded) ---------- */
  const fields = () => [...form.elements].filter((el) => el.name && !SKIP.has(el.name) && el.type !== 'file' && el.type !== 'submit');

  const saveDraft = () => {
    const data = {};
    fields().forEach((el) => {
      if (el.type === 'checkbox' || el.type === 'radio') {
        data[el.name] ??= [];
        if (el.checked) data[el.name].push(el.value);
      } else {
        data[el.name] = el.value;
      }
    });
    storage.set(data);
  };

  const restoreDraft = () => {
    const data = storage.get();
    if (!data) return false;
    let restored = false;
    fields().forEach((el) => {
      if (!(el.name in data)) return;
      if (el.type === 'checkbox' || el.type === 'radio') {
        el.checked = data[el.name].includes(el.value);
        if (el.checked && !(el.type === 'radio' && el.value === 'None')) restored = true;
      } else {
        el.value = data[el.name];
        if (el.value) restored = true;
      }
    });
    return restored;
  };

  let saveTimer = null;
  form.addEventListener('input', () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraft, 300);
  });
  form.addEventListener('change', saveDraft);

  if (restoreDraft()) {
    const note = document.createElement('p');
    note.className = 'draft-note';
    note.innerHTML = 'We kept your answers from last time. <button type="button">Start over</button>';
    note.querySelector('button').addEventListener('click', () => {
      storage.clear();
      form.reset();
      parts.forEach(syncPart);
      compute();
      validate();
      partsError.hidden = true;
      note.remove();
    });
    form.prepend(note);
  }

  parts.forEach(syncPart);
  compute();
  validate();
  partsError.hidden = true;
}

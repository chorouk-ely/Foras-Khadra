/**
 * app.js
 * Foras Khadra – Main Application Logic
 * Handles: state management, filtering, search, event delegation, rendering, modal
 *
 * Depends on:
 *   - data.js  → opportunities[] (array of opportunity objects)
 *   - ui.js    → buildCardHTML(), buildEmptyStateHTML(), buildModalHTML()
 */

/* ─── STATE ─────────────────────────────────────── */
const state = {
  searchTerm:    "",
  activeType:    "الكل",
  activeFunding: "الكل",
  saved:         new Set(),
};

/* ─── DOM REFERENCES ─────────────────────────────── */
const gridEl       = document.getElementById("grid");
const countEl      = document.getElementById("countDisplay");
const searchInput  = document.getElementById("searchInput");
const hamburger    = document.getElementById("hamburger");
const navLinks     = document.getElementById("navLinks");
const scrollTopBtn = document.getElementById("scrollTop");
const modalOverlay = document.getElementById("modalOverlay");
const modalPanel   = document.getElementById("modalPanel");

/* ─── MODAL ──────────────────────────────────────── */

function openModal(opportunity) {
  modalPanel.innerHTML = buildModalHTML(opportunity);
  modalOverlay.classList.add("open");
  document.body.classList.add("modal-open");

  // Wire close buttons rendered inside modal
  modalPanel.querySelectorAll(".modal-close, .btn-modal-cancel").forEach((btn) => {
    btn.addEventListener("click", closeModal);
  });

  // Wire apply button inside modal (uses the already-known opportunity)
  const modalApplyBtn = modalPanel.querySelector(".modal-btn-apply");
  if (modalApplyBtn) {
    modalApplyBtn.addEventListener("click", () => {
      alert(`سيتم توجيهك للتقديم في:\n"${opportunity.title}"`);
    });
  }
}

function closeModal() {
  modalOverlay.classList.remove("open");
  document.body.classList.remove("modal-open");
}

// Close on backdrop click
if (modalOverlay) {
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });
}

// Close on Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalOverlay && modalOverlay.classList.contains("open")) closeModal();
});

/* ─── FILTER LOGIC ───────────────────────────────── */

function getFiltered() {
  const term = state.searchTerm.trim().toLowerCase();

  return opportunities.filter((o) => {
    const matchType = state.activeType === "الكل" || o.type === state.activeType;
    const matchFunding = state.activeFunding === "الكل" || o.funding === state.activeFunding;
    const searchableText = `${o.title} ${o.org} ${o.country}`.toLowerCase();
    const matchSearch = !term || searchableText.includes(term);

    return matchType && matchFunding && matchSearch;
  });
}

/* ─── RENDER ─────────────────────────────────────── */

function render() {
  const filtered = getFiltered();
  const count    = filtered.length;
  const countContainer = document.querySelector(".results-count");

  if (countContainer) {
    if (count === 0) {
      countContainer.innerHTML = `لا توجد فرص`;
    } else if (count === 1) {
      countContainer.innerHTML = `عرض <strong>فرصة واحدة</strong>`;
    } else if (count === 2) {
      countContainer.innerHTML = `عرض <strong>فرصتين</strong>`;
    } else if (count >= 3 && count <= 10) {
      countContainer.innerHTML = `عرض <strong>${count}</strong> فرص`;
    } else {
      countContainer.innerHTML = `عرض <strong>${count}</strong> فرصة`;
    }
  } else if (countEl) {
    countEl.textContent = count;
  }

  // Render cards or empty state
  if (filtered.length === 0) {
    gridEl.innerHTML = buildEmptyStateHTML();
    return;
  }

  gridEl.innerHTML = filtered
    .map((o, i) => buildCardHTML(o, i, state.saved))
    .join("");
}

/* ─── CARD EVENT DELEGATION ───────────────────────── */
// Uses a single event listener on the grid container instead of
// rebinding individual handlers on every render — better performance.

gridEl.addEventListener("click", (e) => {
  const detailsBtn = e.target.closest(".btn-details");
  const applyBtn   = e.target.closest(".btn-apply");
  const saveBtn    = e.target.closest(".btn-save");

  if (detailsBtn) {
    const id  = Number(detailsBtn.dataset.id);
    const opp = opportunities.find((o) => o.id === id);
    if (opp) openModal(opp);
    return;
  }

  if (applyBtn) {
    const id  = Number(applyBtn.dataset.id);
    const opp = opportunities.find((o) => o.id === id);
    if (opp) alert(`سيتم توجيهك للتقديم في:\n"${opp.title}"`);
    return;
  }

  if (saveBtn) {
    const id = Number(saveBtn.dataset.id);
    if (state.saved.has(id)) {
      state.saved.delete(id);
    } else {
      state.saved.add(id);
    }
    render();
  }
});

/* ─── FILTER BUTTON HELPER ───────────────────────── */

function activateFilterBtn(selector, clickedBtn) {
  document.querySelectorAll(selector).forEach((b) => b.classList.remove("active"));
  clickedBtn.classList.add("active");
}

/* ─── EVENTS ─────────────────────────────────────── */

searchInput.addEventListener("input", (e) => {
  state.searchTerm = e.target.value.trim();
  render();
});

document.querySelectorAll("[data-filter-type]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activateFilterBtn("[data-filter-type]", btn);
    state.activeType = btn.dataset.filterType;
    render();
  });
});

document.querySelectorAll("[data-filter-funding]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activateFilterBtn("[data-filter-funding]", btn);
    state.activeFunding = btn.dataset.filterFunding;
    render();
  });
});

hamburger.addEventListener("click", () => navLinks.classList.toggle("open"));
hamburger.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") navLinks.classList.toggle("open");
});

window.addEventListener("scroll", () => {
  scrollTopBtn.classList.toggle("visible", window.scrollY > 300);
});

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ─── INIT ───────────────────────────────────────── */
render();
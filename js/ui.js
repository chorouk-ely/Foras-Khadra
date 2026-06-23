/**
 * ui.js
 * Foras Khadra – UI Component Builders
 * Responsible for: card HTML generation, modal HTML, deadline logic,
 *                  badge/icon maps, empty-state display.
 *
 * Consumed by: app.js (calls buildCardHTML, buildEmptyStateHTML, buildModalHTML)
 */

/* ─── DEADLINE HELPERS ───────────────────────────── */

function daysLeft(deadline) {
  const deadlineDate = new Date(deadline);
  if (isNaN(deadlineDate.getTime())) return NaN;
  const diff = deadlineDate - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function deadlineLabel(deadline) {
  const days = daysLeft(deadline);

  if (Number.isNaN(days)) {
    return { text: 'تاريخ غير محدد', warn: false };
  }

  if (days < 0) {
    return { text: 'انتهت الفرصة', warn: true };
  }
  if (days === 0) {
    return { text: 'آخر يوم اليوم!', warn: true };
  }
  if (days <= 7) {
    return { text: `${days} أيام متبقية`, warn: true };
  }

  const d = new Date(deadline);
  return {
    text: d.toLocaleDateString('ar-EG', {
      day: 'numeric', month: 'long', year: 'numeric',
    }),
    warn: false,
  };
}

/* ─── ICON / EMOJI MAPS ──────────────────────────── */

const TYPE_ICONS = {
  منحة:   "🎓",
  تدريب:  "🛠",
  مسابقة: "🏆",
  زمالة:  "🤝",
  تمويل:  "💰",
};

const FUNDING_ICONS = {
  ممول:  "✅",
  جزئي:  "🔶",
  ذاتي:  "💳",
};

/* ─── SVG SNIPPETS ───────────────────────────────── */

const ICON_LOCATION = `
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>`;

const ICON_CALENDAR = `
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8"  y1="2" x2="8"  y2="6"/>
    <line x1="3"  y1="10" x2="21" y2="10"/>
  </svg>`;

const ICON_BOOKMARK_EMPTY = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
  </svg>`;

const ICON_BOOKMARK_FILLED = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
  </svg>`;

const ICON_EYE = `
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>`;

/* ─── CARD BUILDER ───────────────────────────────── */

/**
 * Generates the HTML string for a single opportunity card.
 * @param {Object} opportunity
 * @param {number} index - used for staggered animation delay
 * @param {Set}    savedSet - set of saved opportunity IDs
 * @returns {string} HTML string
 */
function buildCardHTML(opportunity, index, savedSet) {
  const { id, title, org, type, country, flag, funding, deadline } = opportunity;
  const dl      = deadlineLabel(deadline);
  const isSaved = savedSet.has(id);

  return `
    <article class="card" style="animation-delay: ${index * 0.05}s">
      <div class="card-header">
        <div class="card-badges">
          <span class="badge badge-type-${type}">
            ${TYPE_ICONS[type] || ''} ${type}
          </span>
          <span class="badge badge-funding-${funding}">
            ${FUNDING_ICONS[funding] || ''} ${funding}
          </span>
        </div>
        <span class="card-flag" title="${country}">${flag}</span>
      </div>

      <div class="card-body">
        <h2 class="card-title">${title}</h2>
        <p class="card-org">${org}</p>
        <div class="card-meta">
          <div class="meta-row">
            ${ICON_LOCATION}
            <strong>${country}</strong>
          </div>
          <div class="meta-row ${dl.warn ? 'deadline-warn' : ''}">
            ${ICON_CALENDAR}
            ${dl.text}
          </div>
        </div>
      </div>

      <div class="card-footer">
        <button class="btn-details" data-id="${id}" aria-label="عرض تفاصيل ${title}">
          ${ICON_EYE} التفاصيل
        </button>
        <button class="btn-apply" data-id="${id}">التقديم الآن</button>
        <button
          class="btn-save ${isSaved ? 'saved' : ''}"
          data-id="${id}"
          aria-label="${isSaved ? 'إزالة من المحفوظات' : 'حفظ الفرصة'}"
          title="${isSaved ? 'إزالة من المحفوظات' : 'حفظ الفرصة'}"
        >
          ${isSaved ? ICON_BOOKMARK_FILLED : ICON_BOOKMARK_EMPTY}
        </button>
      </div>
    </article>`;
}

/* ─── MODAL BUILDER ──────────────────────────────── */

/**
 * Builds the inner HTML of the detail modal for a given opportunity.
 * @param {Object} opp
 * @returns {string}
 */
function buildModalHTML(opp) {
  const dl = deadlineLabel(opp.deadline);
  const d  = new Date(opp.deadline);
  const fullDate = d.toLocaleDateString("ar-EG", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return `
    <div class="modal-header">
      <div class="modal-header-left">
        <div class="modal-flag">${opp.flag}</div>
        <div class="modal-badges">
          <span class="badge badge-type-${opp.type}">${TYPE_ICONS[opp.type] || ''} ${opp.type}</span>
          <span class="badge badge-funding-${opp.funding}">${FUNDING_ICONS[opp.funding] || ''} ${opp.funding}</span>
        </div>
      </div>
      <button class="modal-close" id="modalClose" aria-label="إغلاق">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>

    <div class="modal-body">
      <h2 class="modal-title">${opp.title}</h2>
      <p class="modal-org">${opp.org}</p>

      <div class="modal-info-grid">
        <div class="modal-info-item">
          <span class="modal-info-label">📍 الدولة</span>
          <span class="modal-info-value">${opp.country}</span>
        </div>
        <div class="modal-info-item">
          <span class="modal-info-label">📅 آخر موعد</span>
          <span class="modal-info-value ${dl.warn ? 'deadline-warn' : ''}">${fullDate}</span>
        </div>
        <div class="modal-info-item">
          <span class="modal-info-label">💰 التمويل</span>
          <span class="modal-info-value">${FUNDING_ICONS[opp.funding] || ''} ${opp.funding}</span>
        </div>
        <div class="modal-info-item">
          <span class="modal-info-label">🏷️ النوع</span>
          <span class="modal-info-value">${TYPE_ICONS[opp.type] || ''} ${opp.type}</span>
        </div>
      </div>

      ${dl.warn ? `<div class="modal-deadline-alert">⚠️ ${dl.text}</div>` : ''}

      <div class="modal-description">
        <h3>عن الفرصة</h3>
        <p>${opp.description || 'هذه فرصة مميزة موجهة للشباب العربي في مجال التنمية المستدامة والابتكار الأخضر. تهدف إلى تمكين المشاركين من اكتساب مهارات جديدة والمساهمة في بناء مستقبل أخضر مشرق.'}</p>
      </div>
    </div>

    <div class="modal-footer">
      <button class="btn-apply modal-btn-apply" data-id="${opp.id}">
        🚀 التقديم الآن
      </button>
      <button class="modal-close btn-modal-cancel" id="modalCancel">إغلاق</button>
    </div>`;
}

/* ─── EMPTY STATE ────────────────────────────────── */

function buildEmptyStateHTML() {
  return `
    <div class="empty-state">
      <div class="empty-icon">🔍</div>
      <h3>لا توجد فرص مطابقة</h3>
      <p>جرّب تغيير كلمة البحث أو معايير الفلترة</p>
    </div>`;
}

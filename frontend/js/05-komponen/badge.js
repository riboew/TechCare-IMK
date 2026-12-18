'use strict';

/* =====================================================================
   components/badges.js — Komponen Badge Status & Label
   ===================================================================== */
function badgeStatus(status) {
  const s = typeof STATUS !== 'undefined' ? STATUS[status] : null;
  if (!s) return '';
  return `<span class="badge badge--s${s.id}" data-testid="badge-status">${esc(s.label)}</span>`;
}

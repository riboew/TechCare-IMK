'use strict';

/* =====================================================================
   dom.js - Pembantu pencarian elemen
   ===================================================================== */

/* =====================================================================
   1. DOM QUERY HELPERS
   ===================================================================== */
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

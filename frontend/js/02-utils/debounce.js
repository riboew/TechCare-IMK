'use strict';

/* =====================================================================
   utils/debounce.js — Debounce Utility untuk Pencarian & Query
   ===================================================================== */
function debounce(fn, jeda = 300) {
  let timer;
  const debounced = function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), jeda);
  };
  debounced.flush = function (...args) {
    clearTimeout(timer);
    fn.apply(this, args);
  };
  debounced.cancel = function () {
    clearTimeout(timer);
  };
  return debounced;
}

// ==UserScript==
// @name         红果短剧 · 自动连播（轻量）
// @namespace    local.hongguo.autonext
// @version      1.1.1
// @description  红果短剧网页版：一集播完自动点击“下一集”，一集接一集看下去。只对 hongguoduanju.com 生效。
// @match        https://hongguoduanju.com/*
// @match        https://*.hongguoduanju.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  var SELECTORS = ['.xgplayer-pc-next', '[title="切换至下一集"]', '[aria-label="切换至下一集"]'];
  var timer = 0;
  var lastClick = 0;

  function stopTimer() {
    if (timer) { clearTimeout(timer); timer = 0; }
  }

  function findNext() {
    for (var i = 0; i < SELECTORS.length; i++) {
      var el = document.querySelector(SELECTORS[i]);
      if (el) return el;
    }
    var all = document.querySelectorAll('xg-icon, [class*="next"], button');
    for (var j = 0; j < all.length; j++) {
      var e = all[j];
      var label = (e.getAttribute('title') || '') + (e.getAttribute('aria-label') || '') + (e.textContent || '');
      if (label.indexOf('切换至下一集') !== -1 || label.indexOf('下一集') !== -1) return e;
    }
    return null;
  }

  document.addEventListener('ended', function (ev) {
    var v = ev.target;
    if (!v || v.tagName !== 'VIDEO') return;
    var hrefAtEnd = location.href;
    var tries = 0;
    stopTimer();
    lastClick = 0;

    function attempt() {
      timer = 0;
      if (location.href !== hrefAtEnd) return;
      tries++;
      if (Date.now() - lastClick >= 600) {
        var btn = findNext();
        if (btn) {
          lastClick = Date.now();
          btn.click();
        }
      }
      if (tries < 80) timer = setTimeout(attempt, 250);
    }

    timer = setTimeout(attempt, 0);
  }, true);

  document.addEventListener('play', function (ev) {
    if (ev.target && ev.target.tagName === 'VIDEO' && timer) stopTimer();
  }, true);
})();

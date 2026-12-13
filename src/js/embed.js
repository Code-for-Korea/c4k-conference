/* 시빅테크 컨퍼런스 · 동작 스크립트
 *
 * 이 스크립트가 없어도 페이지는 읽을 수 있습니다(세션 상세는 주소의 #session-… 로 열림).
 * 스크립트는 그 위에 편의 기능을 얹습니다: 세션 창 여닫기와 뒤로 가기, 키보드 조작,
 * 영상·자료 탭, 영상 바로 재생, 사진 넘기기, 링크 복사, 메뉴의 현재 위치 표시.
 *
 * 믹스온은 Turbo 로 화면을 바꿔 끼우기 때문에 이 스크립트가 여러 번 실행됩니다.
 * 그래서 문서 전체에 거는 이벤트는 한 번만 걸고, init() 은 몇 번 불러도 같은 결과가 나오게 했습니다.
 */
(function () {
  'use strict';

  var KEY = '__c4kc';
  var api = window[KEY];
  var first = !api;
  if (first) api = window[KEY] = { spy: null, lastFocus: null, locked: null, raf: 0, ticking: false };

  function root() {
    return document.querySelector('.c4kc');
  }
  function all(el, sel) {
    return Array.prototype.slice.call(el.querySelectorAll(sel));
  }
  function openModal(r) {
    return r.querySelector('.c4kc-modal.is-open');
  }

  /* ── 믹스온 페이지 틀 ─────────────────────────────── */

  // 사이트 머리글이 화면 위에 붙어 있으면 그 높이만큼 메뉴를 내립니다.
  function measureTop(r) {
    var h = 0;
    var hd = document.querySelector('body > header') || document.querySelector('header');
    if (hd && !r.contains(hd)) {
      var pos = getComputedStyle(hd).position;
      if (pos === 'sticky' || pos === 'fixed') h = Math.round(hd.getBoundingClientRect().height);
    }
    r.style.setProperty('--k-top', h + 'px');
    return h;
  }

  // CSS :has() 를 모르는 브라우저에서 믹스온의 폭 제한·여백·페이지 제목을 직접 풉니다.
  function fixChrome(r) {
    if (window.CSS && CSS.supports && CSS.supports('selector(:has(*))')) return;
    var el = r.parentElement;
    while (el && el !== document.body && el.tagName !== 'MAIN') {
      if (el.classList.contains('mix-container')) {
        el.style.maxWidth = 'none';
        el.style.paddingLeft = el.style.paddingRight = '0';
      }
      if (el.tagName === 'SECTION') {
        el.style.marginTop = el.style.marginBottom = '0';
        el.style.paddingTop = el.style.paddingBottom = '0';
      }
      if (el.parentElement && el.parentElement.tagName === 'SECTION') {
        var sib = el.parentElement.firstElementChild;
        var h2 = sib && sib !== el && sib.querySelector(':scope > h2');
        if (h2) h2.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0,0,0,0)';
      }
      el = el.parentElement;
    }
  }

  /* ── 메뉴의 현재 위치 ─────────────────────────────── */

  // 메뉴 바로 아래에 어느 구역이 와 있는지 보고 그 항목에 밑줄을 긋습니다.
  function setupTabs(r, top) {
    api.spy = null;
    var tabs = all(r, '.c4kc-tab');
    if (!tabs.length) return;
    var secs = [];
    tabs.forEach(function (t) {
      var s = document.getElementById(t.getAttribute('href').slice(1));
      if (s) secs.push({ el: s, tab: t });
    });
    api.spy = { tabs: tabs, secs: secs, bar: r.querySelector('.c4kc-tabs-in'), line: top + 57 + 96, current: null };
    spy();
  }

  function spy() {
    var sp = api.spy;
    if (!sp) return;
    var hit = null;
    sp.secs.forEach(function (s) {
      if (s.el.getBoundingClientRect().top <= sp.line) hit = s.tab;
    });
    // 마지막 구역을 지나 "지난 컨퍼런스"까지 내려가면 표시를 지웁니다.
    var last = sp.secs[sp.secs.length - 1];
    if (last && last.el.getBoundingClientRect().bottom <= sp.line) hit = null;
    if (hit === sp.current) return;
    sp.current = hit;
    sp.tabs.forEach(function (t) {
      var on = t === hit;
      t.classList.toggle('is-on', on);
      if (on) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
    // 모바일에서는 메뉴가 옆으로 넘치므로 현재 항목이 보이게 옮깁니다.
    var bar = sp.bar;
    if (hit && bar && bar.scrollWidth > bar.clientWidth) {
      var left = hit.offsetLeft - (bar.clientWidth - hit.offsetWidth) / 2;
      if (bar.scrollTo) bar.scrollTo({ left: left, behavior: 'smooth' });
      else bar.scrollLeft = left;
    }
  }

  /* ── 겹쳐 뜨는 창 ─────────────────────────────────── */

  function lock() {
    if (api.locked) return;
    var de = document.documentElement;
    var gap = window.innerWidth - de.clientWidth;
    api.locked = { overflow: de.style.overflow, pad: document.body.style.paddingRight };
    de.style.overflow = 'hidden';
    if (gap > 0) document.body.style.paddingRight = gap + 'px';
  }
  function unlock() {
    if (!api.locked) return;
    document.documentElement.style.overflow = api.locked.overflow;
    document.body.style.paddingRight = api.locked.pad;
    api.locked = null;
  }

  function stopVideo(m) {
    all(m, '.c4kc-video iframe').forEach(function (f) {
      var box = f.parentElement;
      box.removeChild(f);
      var link = box.querySelector('.c4kc-video-link');
      if (link) link.hidden = false;
    });
  }

  function setPhoto(m, target) {
    var items = all(m, '.c4kc-lb-item');
    var idx = Math.max(0, items.indexOf(target));
    items.forEach(function (it, i) {
      it.classList.toggle('is-on', i === idx);
    });
    var it = items[idx];
    m.querySelector('[data-c4kc-count]').textContent = idx + 1 + ' / ' + items.length;
    m.querySelector('[data-c4kc-cap]').textContent = it.getAttribute('data-caption') || '';
    var dl = m.querySelector('[data-c4kc-dl]');
    var src = it.getAttribute('data-src');
    dl.hidden = !src;
    if (src) dl.href = src;
    all(m, '.c4kc-lb-th').forEach(function (th, i) {
      if (i === idx) {
        th.setAttribute('aria-current', 'true');
        var box = th.parentElement;
        box.scrollLeft = th.offsetLeft - (box.clientWidth - th.offsetWidth) / 2;
      } else th.removeAttribute('aria-current');
    });
    api.photo = idx;
    api.photos = items.length;
    // 앞뒤 사진을 미리 받아 두어 넘길 때 바로 보이게 합니다.
    [1, -1].forEach(function (d) {
      var near = items[(idx + d + items.length) % items.length];
      var s = near && near.getAttribute('data-src');
      if (s) new Image().src = s;
    });
  }

  function stepPhoto(r, d) {
    var n = (api.photo + d + api.photos) % api.photos;
    go(r, 'photo-' + (n + 1));
  }

  // 휴대전화에서 사진을 옆으로 밀어 넘깁니다.
  function onTouchStart(ev) {
    var r = root();
    var m = r && openModal(r);
    api.touch = m && m.hasAttribute('data-c4kc-lb') && ev.touches.length === 1 ? { x: ev.touches[0].clientX, y: ev.touches[0].clientY } : null;
  }
  function onTouchEnd(ev) {
    var t = api.touch;
    api.touch = null;
    if (!t || !ev.changedTouches.length) return;
    var dx = ev.changedTouches[0].clientX - t.x;
    var dy = ev.changedTouches[0].clientY - t.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    var r = root();
    if (r && openModal(r)) stepPhoto(r, dx < 0 ? 1 : -1);
  }

  // id 에 맞는 창을 엽니다. 맞는 창이 없으면 false.
  function show(r, id) {
    var target = id && document.getElementById(id);
    var m = target && target.closest('.c4kc-modal');
    if (!m || !r.contains(m)) return false;
    var cur = openModal(r);
    if (cur && cur !== m) {
      cur.classList.remove('is-open');
      stopVideo(cur);
    }
    if (!cur) {
      api.lastFocus = document.activeElement;
      lock();
    }
    var fresh = cur !== m;
    m.classList.add('is-open');
    if (m.hasAttribute('data-c4kc-lb')) setPhoto(m, target);
    if (fresh) {
      var body = m.querySelector('.c4kc-dr-body');
      if (body) body.scrollTop = 0;
      var f = m.querySelector('[data-c4kc-focus]') || m;
      try {
        f.focus({ preventScroll: true });
      } catch (err) {
        f.focus();
      }
    }
    return true;
  }

  function hide(r) {
    var cur = openModal(r);
    if (!cur) return;
    cur.classList.remove('is-open');
    stopVideo(cur);
    unlock();
    var back = api.lastFocus;
    api.lastFocus = null;
    if (back && document.contains(back) && back.focus) {
      try {
        back.focus({ preventScroll: true });
      } catch (err) {
        back.focus();
      }
    }
  }

  // 주소의 # 뒤를 보고 창을 열거나 닫습니다. 뒤로 가기·앞으로 가기도 여기로 옵니다.
  function sync() {
    var r = root();
    if (!r) return;
    var id = '';
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch (err) {}
    if (!show(r, id)) hide(r);
  }

  // Turbo 가 history.state 에 자기 정보를 넣어 두므로 그대로 이어받고 표시만 하나 붙입니다.
  function marked() {
    var s = history.state || {};
    var o = {};
    for (var k in s) o[k] = s[k];
    o.c4kc = 1;
    return o;
  }
  function go(r, id) {
    if (openModal(r)) history.replaceState(history.state, '', '#' + id);
    else history.pushState(marked(), '', '#' + id);
    show(r, id);
  }
  function close(r) {
    if (!openModal(r)) return;
    if (history.state && history.state.c4kc) history.back(); // popstate 에서 닫힙니다
    else {
      history.replaceState(history.state, '', location.pathname + location.search);
      hide(r);
    }
  }

  /* ── 그 밖의 버튼 ─────────────────────────────────── */

  function copyLink(btn) {
    var url = location.origin + location.pathname + location.search + '#' + btn.getAttribute('data-c4kc-copy');
    var done = function () {
      btn.classList.add('is-done');
      btn.setAttribute('aria-label', '세션 링크를 복사했어요');
      setTimeout(function () {
        btn.classList.remove('is-done');
        btn.setAttribute('aria-label', '세션 링크 복사');
      }, 2200);
    };
    var legacy = function () {
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      btn.parentElement.appendChild(ta);
      ta.select();
      try {
        if (document.execCommand('copy')) done();
      } catch (err) {}
      btn.parentElement.removeChild(ta);
      btn.focus();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, legacy);
    else legacy();
  }

  function playVideo(link) {
    var box = link.parentElement;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(link.getAttribute('data-c4kc-yt')) + '?autoplay=1&rel=0';
    f.title = link.getAttribute('aria-label') || '발표 영상';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    link.hidden = true;
    box.appendChild(f);
    f.focus();
  }

  function toggleMore(btn) {
    var rest = document.getElementById(btn.getAttribute('aria-controls'));
    if (!rest) return;
    var open = !rest.classList.contains('is-open');
    rest.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    var label = btn.querySelector('[data-c4kc-more-label]');
    if (label) label.textContent = btn.getAttribute(open ? 'data-open' : 'data-closed');
  }

  /* ── 이벤트 (문서에 한 번만 겁니다) ───────────────── */

  function onClick(ev) {
    var r = root();
    if (!r || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var t = ev.target.nodeType === 1 ? ev.target : ev.target.parentElement;
    // 지도는 누른 뒤에만 움직입니다. 그래야 페이지를 내리다가 지도에 걸리지 않습니다. 바깥을 누르면 다시 잠급니다.
    var map = r.querySelector('[data-c4kc-map]');
    if (map) {
      if (t && t.closest('[data-c4kc-map-on]')) map.classList.add('is-live');
      else if (!t || !map.contains(t)) map.classList.remove('is-live');
    }
    var el = t && t.closest('[data-c4kc-close],[data-c4kc-copy],[data-c4kc-step],[data-c4kc-more],[data-c4kc-yt],a[href^="#"]');
    if (!el || !r.contains(el)) return;

    if (el.hasAttribute('data-c4kc-close')) {
      ev.preventDefault();
      close(r);
    } else if (el.hasAttribute('data-c4kc-copy')) {
      copyLink(el);
    } else if (el.hasAttribute('data-c4kc-step')) {
      stepPhoto(r, Number(el.getAttribute('data-c4kc-step')));
    } else if (el.hasAttribute('data-c4kc-more')) {
      toggleMore(el);
    } else if (el.hasAttribute('data-c4kc-yt')) {
      ev.preventDefault();
      playVideo(el);
    } else {
      var id = el.getAttribute('href').slice(1);
      var target = id && document.getElementById(id);
      if (target && r.contains(target) && target.closest('.c4kc-modal')) {
        ev.preventDefault();
        go(r, id);
      }
    }
  }

  function onKey(ev) {
    var r = root();
    var m = r && openModal(r);
    if (!m) {
      return;
    }
    if (ev.key === 'Escape') {
      ev.preventDefault();
      close(r);
      return;
    }
    if (m.hasAttribute('data-c4kc-lb') && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) {
      ev.preventDefault();
      stepPhoto(r, ev.key === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (ev.key === 'Tab') {
      // 창이 열려 있는 동안 초점이 창 밖으로 나가지 않게 합니다.
      var list = all(m, 'a[href],button:not([disabled]),iframe,[tabindex]:not([tabindex="-1"])').filter(function (el) {
        return el.getClientRects().length > 0;
      });
      if (!list.length) return;
      var firstEl = list[0];
      var lastEl = list[list.length - 1];
      var active = document.activeElement;
      if (!m.contains(active) || active === m) {
        ev.preventDefault();
        (ev.shiftKey ? lastEl : firstEl).focus();
      } else if (ev.shiftKey && active === firstEl) {
        ev.preventDefault();
        lastEl.focus();
      } else if (!ev.shiftKey && active === lastEl) {
        ev.preventDefault();
        firstEl.focus();
      }
    }
  }

  // Turbo 가 화면을 보관하기 전에 열린 창과 스크롤 잠금을 풀어 둡니다.
  function tidy() {
    var r = root();
    unlock();
    api.lastFocus = null;
    if (!r) return;
    var cur = openModal(r);
    if (cur) {
      cur.classList.remove('is-open');
      stopVideo(cur);
    }
    var map = r.querySelector('[data-c4kc-map]');
    if (map) map.classList.remove('is-live');
  }

  function init() {
    var r = root();
    if (!r) {
      unlock();
      api.spy = null;
      return;
    }
    r.classList.add('c4kc-js');
    // 지도(iframe)가 빠진 채로 들어왔으면 그 위에 얹은 버튼도 뺍니다. 그림 지도 링크가 눌리게 됩니다.
    var mapBox = r.querySelector('[data-c4kc-map]');
    var mapOn = mapBox && mapBox.querySelector('[data-c4kc-map-on]');
    if (mapOn && !mapBox.querySelector('iframe')) mapOn.parentNode.removeChild(mapOn);
    fixChrome(r);
    setupTabs(r, measureTop(r));
    sync();
  }

  if (first) {
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    window.addEventListener(
      'scroll',
      function () {
        if (api.ticking || !api.spy) return;
        api.ticking = true;
        requestAnimationFrame(function () {
          api.ticking = false;
          spy();
        });
      },
      { passive: true }
    );
    window.addEventListener('resize', function () {
      cancelAnimationFrame(api.raf);
      api.raf = requestAnimationFrame(function () {
        var r = root();
        if (r) setupTabs(r, measureTop(r));
      });
    });
    document.addEventListener('turbo:before-cache', tidy);
    document.addEventListener('turbo:load', function () {
      window[KEY].init();
    });
  }

  // 다시 실행될 때마다 최신 init 으로 바꿔 둡니다.
  api.init = init;
  init();
})();

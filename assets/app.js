/* 「100억 부자」 독립 아카이브 — 데이터 로드·필터·모달 */
(function () {
  'use strict';

  var DATA = null;
  var META = {};
  var EPS = [];
  var state = { cat: 'all', sub: 'all', q: '', active: null };
  var lastFocus = null;
  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
  var DEFAULT_COLOR = '#5A6880';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function findMeta(list, key) {
    list = list || [];
    for (var i = 0; i < list.length; i++) { if (list[i].key === key) return list[i]; }
    return { key: key, label: key, color: DEFAULT_COLOR };
  }
  function catOf(key) { return findMeta(META.categories, key); }
  function subOf(key) { return findMeta(META.subcategories, key); }
  function cornerOf(key) { return findMeta(META.corners, key); }
  function epNo(e) { return 'Ep.' + (e.episode < 10 ? '0' + e.episode : String(e.episode)); }
  function catColor(e) { return catOf(e.category).color || DEFAULT_COLOR; }

  /* ISO(KST) 문자열의 날짜 부분을 그대로 표기한다(timezone 변환 없음). */
  function dateParts(iso) {
    if (!iso) return null;
    var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3], hh = m[4], mm = m[5];
    var wd = WEEKDAYS[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()];
    return { y: m[1], mo: m[2], d: m[3], hh: hh || null, mm: mm || null, wd: wd };
  }
  function shortDate(iso) {
    var p = dateParts(iso);
    return p ? p.mo + '. ' + p.d + '.' : '';
  }
  function fullDate(iso) {
    var p = dateParts(iso);
    if (!p) return '';
    return p.y + '. ' + p.mo + '. ' + p.d + '.';
  }
  function fmtSched(iso) {
    var p = dateParts(iso);
    if (!p) return '';
    var s = p.y + '. ' + p.mo + '. ' + p.d + '.(' + p.wd + ')';
    if (p.hh) s += ' ' + p.hh + ':' + p.mm;
    return s;
  }
  function fmtFull(iso) {
    var p = dateParts(iso);
    if (!p) return '';
    var s = fullDate(iso);
    if (p.hh) s += ' ' + p.hh + ':' + p.mm;
    return s;
  }

  /* ---------- tabs & subtabs ---------- */
  function buildTabs() {
    var cats = META.categories || [{ key: 'all', label: '전체' }];
    $('tabs').innerHTML = cats.map(function (c) {
      return '<button class="tab' + (c.key === 'all' ? ' active' : '') + '" data-cat="' + esc(c.key) + '" type="button" aria-pressed="' + (c.key === 'all' ? 'true' : 'false') + '">' + esc(c.label) + '</button>';
    }).join('');
    $('tabs').querySelectorAll('.tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $('tabs').querySelectorAll('.tab').forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        state.cat = btn.dataset.cat;
        state.sub = 'all';
        renderSubtabs();
        render();
      });
    });
  }

  /* 상위 탭이 '전체'가 아닐 때만 1줄 세부 탭을 표시한다. */
  function subItemsFor(cat) {
    if (cat === 'all') return [];
    if (cat === 'shorts') {
      var present = {};
      EPS.forEach(function (e) { if (e.kind === 'short') present[e.corner] = 1; });
      return (META.corners || []).filter(function (c) { return present[c.key]; }).map(function (c) { return { key: c.key, label: c.label }; });
    }
    var has = {};
    EPS.forEach(function (e) { if (e.category === cat) has[e.subcategory] = 1; });
    return (META.subcategories || []).filter(function (s) { return s.category === cat && has[s.key]; }).map(function (s) { return { key: s.key, label: s.label }; });
  }

  function renderSubtabs() {
    var bar = $('subtabs');
    var items = subItemsFor(state.cat);
    if (state.cat === 'all' || !items.length) {
      bar.hidden = true;
      bar.innerHTML = '';
      return;
    }
    bar.hidden = false;
    var all = [{ key: 'all', label: '전체' }].concat(items);
    bar.innerHTML = all.map(function (it) {
      var on = state.sub === it.key;
      return '<button class="subtab' + (on ? ' active' : '') + '" data-sub="' + esc(it.key) + '" type="button" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(it.label) + '</button>';
    }).join('');
    bar.querySelectorAll('.subtab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.sub = btn.dataset.sub;
        renderSubtabs();
        render();
      });
    });
  }

  /* ---------- filter ---------- */
  function termsOf(q) {
    return String(q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  }
  function haystack(e) {
    var parts = [
      e.id, epNo(e), e.title, e.summary,
      (e.tags || []).join(' '),
      (e.keyNumbers || []).map(function (k) { return [k.label, k.value, k.note].join(' '); }).join(' '),
      (e.points || []).join(' '),
      (e.notes || []).join(' '),
      (e.sources || []).map(function (s) { return [s.org, s.doc, s.detail].join(' '); }).join(' '),
      (e.disclosure || []).join(' '),
      cornerOf(e.corner).label,
      catOf(e.category).label,
      subOf(e.subcategory).label,
      e.dj ? 'DJ ' + e.dj : '',
      e.sponsor ? e.sponsor.label + ' ' + (e.sponsor.name || '') : ''
    ];
    return parts.join(' ').toLowerCase();
  }
  function filtered() {
    var terms = termsOf(state.q);
    return EPS.filter(function (e) {
      if (state.cat === 'shorts') {
        if (e.kind !== 'short') return false;
        if (state.sub !== 'all' && e.corner !== state.sub) return false;
      } else if (state.cat !== 'all') {
        if (e.category !== state.cat) return false;
        if (state.sub !== 'all' && e.subcategory !== state.sub) return false;
      }
      if (!terms.length) return true;
      var hay = haystack(e);
      return terms.every(function (t) { return hay.indexOf(t) >= 0; });
    });
  }
  function schedIso(e) { return e.scheduledAt || e.publishedAt; }
  function sortPublished(a, b) { return String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')); }
  function sortScheduled(a, b) { return String(schedIso(a) || '').localeCompare(String(schedIso(b) || '')); }

  /* ---------- render ---------- */
  function adChip(e) {
    return e.sponsor ? '<span class="ad-chip">광고 · ' + esc(e.sponsor.name || '제작지원') + '</span>' : '';
  }

  function renderHero(e) {
    var wrap = $('heroWrap');
    if (!e) { wrap.innerHTML = ''; return; }
    var c = cornerOf(e.corner);
    var metaBits = ['<span class="ep-no">' + esc(epNo(e)) + '</span>', esc(catOf(e.category).label), esc(fullDate(e.publishedAt))];
    if (e.dj) metaBits.push('DJ ' + esc(e.dj));
    wrap.innerHTML =
      '<div class="hero">' +
        '<div class="hero-thumb">' +
          '<img src="' + esc(e.thumb || '') + '" alt="' + esc(e.title) + ' 썸네일">' +
          '<span class="hero-badge">최신 방송</span>' +
          (e.duration ? '<span class="hero-dur">' + esc(e.duration) + '</span>' : '') +
        '</div>' +
        '<div class="hero-body">' +
          '<div class="hero-meta">' + metaBits.join(' · ') + ' ' + adChip(e) + '</div>' +
          '<h2 class="hero-title">' + esc(e.title) + '</h2>' +
          '<p class="hero-desc">' + esc(e.summary || '') + '</p>' +
          '<div class="hero-cta">' +
            '<a class="btn-primary" href="' + esc(e.youtubeUrl) + '" target="_blank" rel="noopener">바로 보기</a>' +
            '<button class="btn-sub" type="button" data-open="' + esc(e.id) + '">요약 보기</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    var b = wrap.querySelector('[data-open]');
    if (b) b.addEventListener('click', function () { openModal(e); });
  }

  function cardHTML(e) {
    var isSched = e.status === 'scheduled';
    var metaTitle = isSched
      ? epNo(e) + ' · ' + catOf(e.category).label + ' · ' + fmtSched(schedIso(e)) + ' 공개 예정'
      : epNo(e) + ' · ' + catOf(e.category).label + ' · ' + shortDate(e.publishedAt);
    return '<button class="card' + (isSched ? ' is-scheduled' : '') + '" type="button" data-id="' + esc(e.id) + '">' +
      '<div class="thumb">' +
        '<img loading="lazy" src="' + esc(e.thumb || '') + '" alt="">' +
        (isSched ? '<span class="thumb-badge">공개 예정</span>' : '') +
        (e.duration ? '<span class="thumb-dur">' + esc(e.duration) + '</span>' : '') +
      '</div>' +
      '<div class="info">' +
        '<div class="tag-line"><span class="dot" style="background:' + esc(catColor(e)) + '"></span>' + esc(metaTitle) + adChip(e) + '</div>' +
        '<div class="ep-title">' + esc(e.title) + '</div>' +
        '<div class="ep-sub">' + esc((e.dj ? 'DJ ' + e.dj : '') + (e.kind === 'short' ? ' · 쇼츠' : '')) + '</div>' +
      '</div>' +
    '</button>';
  }

  function bindCards(root) {
    root.querySelectorAll('.card').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var found = EPS.filter(function (x) { return x.id === btn.dataset.id; })[0];
        if (found) openModal(found);
      });
    });
  }

  function render() {
    var items = filtered();
    var published = items.filter(function (e) { return e.status !== 'scheduled'; }).sort(sortPublished);
    var scheduled = items.filter(function (e) { return e.status === 'scheduled'; }).sort(sortScheduled);
    var hasQuery = termsOf(state.q).length > 0;
    var showHero = (state.cat === 'all' && !hasQuery);

    var heroEp = showHero ? (published[0] || null) : null;
    var listPublished = showHero ? published.slice(1) : published;

    renderHero(heroEp);

    if (state.cat === 'all' && !hasQuery) {
      $('countLabel').textContent = '전체 ' + items.length + '편 · 공개 ' + published.length + ' · 공개 예정 ' + scheduled.length;
    } else {
      $('countLabel').textContent = '검색 결과 ' + items.length + '편' + (scheduled.length ? ' · 공개 예정 ' + scheduled.length : '');
    }

    var list = $('list');
    if (!listPublished.length) {
      var msg;
      if (scheduled.length) {
        msg = '<strong>공개된 편은 아직 없어요.</strong><br>아래 ‘공개 예정’에서 예약된 영상을 확인하세요.';
      } else if (!items.length) {
        msg = '<strong>조건에 맞는 방송이 없어요.</strong><br>검색어를 바꾸거나 다른 탭을 선택해 보세요.';
      } else {
        msg = '<strong>공개된 다른 편은 아직 없어요.</strong>';
      }
      list.innerHTML = '<div class="empty" style="grid-column:1/-1">' + msg + '</div>';
    } else {
      list.innerHTML = listPublished.map(cardHTML).join('');
      bindCards(list);
    }

    var upWrap = $('upcomingWrap');
    upWrap.hidden = !scheduled.length;
    $('upcomingCount').textContent = scheduled.length ? '(' + scheduled.length + ')' : '';
    if (scheduled.length) {
      $('upcoming').innerHTML = scheduled.map(cardHTML).join('');
      bindCards($('upcoming'));
    } else {
      $('upcoming').innerHTML = '';
    }
  }

  /* ---------- modal (detail sheet) ---------- */
  function openModal(e) {
    state.active = e;
    lastFocus = document.activeElement;
    var cat = catOf(e.category);
    var c = cornerOf(e.corner);
    var isSched = e.status === 'scheduled';

    $('sheetTag').innerHTML =
      '<span class="dot" style="background:' + esc(catColor(e)) + '"></span>' +
      '<span class="ep-no">' + esc(epNo(e)) + '</span> · ' + esc(c.label) + ' · ' + esc(cat.label) +
      (isSched ? ' <span class="ad-chip">공개 예정</span>' : '') +
      (e.sponsor ? ' <span class="ad-chip">광고 · ' + esc(e.sponsor.name || '제작지원') + '</span>' : '');

    $('sheetImg').src = e.thumb || '';
    $('sheetImg').alt = e.title + ' 썸네일';
    $('sheetTitle').textContent = e.title;

    var meta = [e.kind === 'short' ? '쇼츠' : '영상'];
    if (isSched) meta.push('공개 예정 ' + fmtSched(schedIso(e)));
    else if (e.publishedAt) meta.push(fmtFull(e.publishedAt) + ' 공개');
    if (e.duration) meta.push(e.duration);
    if (e.dj) meta.push('DJ ' + e.dj);
    $('sheetMeta').textContent = meta.join(' · ');
    $('sheetSum').textContent = e.summary || '';

    var kn = e.keyNumbers || [];
    $('knWrap').hidden = !kn.length;
    $('knGrid').innerHTML = kn.map(function (k) {
      return '<div class="kn"><div class="kn-label">' + esc(k.label) + '</div><div class="kn-val">' + esc(k.value) + '</div>' +
        (k.note ? '<div class="kn-note">' + esc(k.note) + '</div>' : '') + '</div>';
    }).join('');

    var pts = e.points || [];
    $('ptsWrap').hidden = !pts.length;
    $('ptsList').innerHTML = pts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');

    var notes = e.notes || [];
    $('notesWrap').hidden = !notes.length;
    $('notesList').innerHTML = notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('');

    var src = e.sources || [];
    $('srcWrap').hidden = !src.length;
    $('srcList').innerHTML = src.map(function (s) {
      return '<li>' +
        (s.org ? '<span class="src-org">' + esc(s.org) + '</span>' : '') +
        (s.doc ? '<span class="src-doc">' + esc(s.doc) + '</span>' : '') +
        (s.detail ? '<span class="src-detail">' + esc(s.detail) + '</span>' : '') +
      '</li>';
    }).join('');

    var dc = e.disclosure || [];
    $('disclosureBox').innerHTML = dc.map(function (t) { return '<p>📌 ' + esc(t) + '</p>'; }).join('') +
      (e.production ? '<p class="prod">' + esc(e.production) + '</p>' : '');

    var sp = e.sponsor;
    $('sponsorBox').hidden = !sp;
    if (sp) {
      $('sponsorBox').innerHTML =
        (sp.logo ? '<img src="' + esc(sp.logo) + '" alt="' + esc(sp.name) + ' 로고">' : '') +
        '<span class="sponsor-text">' + esc(sp.label) +
          (sp.url ? ' · <a href="' + esc(sp.url) + '" target="_blank" rel="noopener">' + esc(sp.domain || sp.name) + '</a>' : '') +
        '</span>';
    } else {
      $('sponsorBox').innerHTML = '';
    }

    $('ytBtn').hidden = isSched;
    $('schedBtn').hidden = !isSched;
    if (isSched) {
      $('schedBtn').textContent = schedIso(e) ? fmtSched(schedIso(e)) + ' 공개 예정' : '공개 예정';
      $('schedBtn').setAttribute('aria-disabled', 'true');
    } else {
      $('ytBtn').href = e.youtubeUrl || ('https://www.youtube.com/watch?v=' + encodeURIComponent(e.videoId));
    }

    $('scrim').hidden = false;
    $('sheet').hidden = false;
    document.body.classList.add('locked');
    $('sheetScroll').scrollTop = 0;
    try { $('closeBtn').focus({ preventScroll: true }); } catch (err) { /* noop */ }
    try { if (history.replaceState) history.replaceState(null, '', '#' + e.id); } catch (err2) { /* noop */ }
  }

  function closeModal() {
    if ($('sheet').hidden) return;
    $('scrim').hidden = true;
    $('sheet').hidden = true;
    document.body.classList.remove('locked');
    state.active = null;
    try { if (history.replaceState) history.replaceState(null, '', location.pathname + location.search); } catch (err) { /* noop */ }
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (err2) { /* noop */ } }
    lastFocus = null;
  }

  function trapFocus(ev) {
    if ($('sheet').hidden) return;
    var sheet = $('sheet');
    var nodes = Array.prototype.slice.call(sheet.querySelectorAll('button, a[href]')).filter(function (n) {
      return !n.hidden && !n.disabled && n.offsetParent !== null;
    });
    if (!nodes.length) return;
    var first = nodes[0], last = nodes[nodes.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  }

  /* ---------- boot ---------- */
  function showLoadError(err) {
    $('countLabel').textContent = '데이터를 불러오지 못했습니다';
    $('list').innerHTML = '<div class="empty" style="grid-column:1/-1"><strong>영상 데이터(data/episodes.json)를 불러오지 못했습니다.</strong><br>' +
      '로컬에서 미리 볼 때는 archive-site 폴더에서 <code>python3 -m http.server</code>를 실행한 뒤 http://localhost:8000 으로 열어 주세요.</div>';
    if (window.console && console.error) console.error(err);
  }

  function boot(data) {
    DATA = data || {};
    META = DATA.meta || {};
    EPS = DATA.episodes || [];
    buildTabs();
    renderSubtabs();
    render();

    $('q').addEventListener('input', function () {
      state.q = $('q').value;
      $('clearBtn').classList.toggle('show', !!state.q.trim());
      render();
    });
    $('clearBtn').addEventListener('click', function () {
      $('q').value = '';
      state.q = '';
      $('clearBtn').classList.remove('show');
      render();
      try { $('q').focus(); } catch (err) { /* noop */ }
    });
    $('scrim').addEventListener('click', closeModal);
    $('closeBtn').addEventListener('click', closeModal);
    $('footCloseBtn').addEventListener('click', closeModal);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' || ev.key === 'Esc') { closeModal(); return; }
      if (ev.key === 'Tab') trapFocus(ev);
    });
    window.addEventListener('hashchange', function () {
      var id = String(location.hash || '').replace(/^#/, '');
      if (!id) { closeModal(); return; }
      var found = EPS.filter(function (x) { return x.id === id; })[0];
      if (found) openModal(found);
    });

    var initialId = String(location.hash || '').replace(/^#/, '');
    if (initialId) {
      var hit = EPS.filter(function (x) { return x.id === initialId; })[0];
      if (hit) openModal(hit);
    }
  }

  fetch('data/episodes.json', { cache: 'no-store' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(boot)
    .catch(showLoadError);
})();

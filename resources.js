/* ═══════════════ PMT Hub: Resources tab ═══════════════
   Loads after the main script in index.html and uses its helpers ($, esc, TAB, render).
   The catalog lives in resources-data.js. You should not need to edit this file. */
(function () {
  var TYPE_RANK = { 'Question paper': 0, 'Textbook': 1, 'Material': 2 };
  var PLURAL = { 'Question paper': 'question papers', 'Textbook': 'textbooks', 'Material': 'materials' };

  var fileUrl = function (name) { return RES_FOLDER + encodeURIComponent(name); };
  var sessionText = function (s) { return '20' + s.slice(0, 2) + '/20' + s.slice(2); };
  var plural = function (t) { return PLURAL[t] || t.toLowerCase() + 's'; };

  /* ── build the list of resources from the catalog ── */
  var ITEMS = [];
  var groups = {};
  RES_PAPERS.forEach(function (name) {
    var m = name.match(/^([a-z]+)\s*(\d+)-(\d{2})(\d{2})(?:-(\d+))?\.([a-z0-9]+)$/i);
    if (!m) { console.warn('Resources: cannot read the file name', name); return; }
    var code = m[1].toUpperCase() + ' ' + m[2];
    var sess = m[3] + m[4];
    var key = code + '|' + sess;
    if (!groups[key]) {
      groups[key] = {
        id: m[1].toUpperCase() + m[2] + '-' + sess,
        type: 'Question paper',
        title: code + ' · ' + sessionText(sess),
        sub: RES_COURSES[code] || '',
        course: code,
        session: sessionText(sess),
        sess: sess,
        parts: []
      };
      ITEMS.push(groups[key]);
    }
    groups[key].parts.push({ name: name, part: m[5] ? +m[5] : 0 });
  });
  ITEMS.forEach(function (it) {
    if (!it.parts) return;
    it.parts.sort(function (a, b) { return a.part - b.part; });
    it.files = it.parts.map(function (p) { return p.name; });
    delete it.parts;
  });
  RES_OTHER.forEach(function (o) {
    ITEMS.push({
      id: o.id,
      type: o.type || 'Material',
      title: o.title,
      sub: o.by || '',
      course: o.course || '',
      session: o.session || '',
      sess: '',
      files: o.files || [o.file]
    });
  });
  ITEMS.forEach(function (it) {
    it.hay = [it.id, it.title, it.sub, it.type, it.course, it.session, it.sess].join(' ').toLowerCase();
    it.hayC = it.hay.replace(/\s+/g, '');
  });

  /* ── state ── */
  var RQ = '';
  var RTYPE = '';
  var RSORT = { k: null, dir: 1 };
  var SEL = new Set();
  var CURRENT = [];
  var BUILT = false;
  var BUSY = false;
  var SIZES = {};
  var sizeQueue = [];
  var sizeActive = 0;

  var COLS = [['id', 'ID'], ['title', 'Title'], ['type', 'Type'], ['course', 'Course'], ['session', 'Session'], ['size', 'File']];

  /* ── file sizes (read from the server, shown once they arrive) ── */
  function fmtSize(b) {
    return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  }
  function sizeTotal(it) {
    var t = 0;
    for (var i = 0; i < it.files.length; i++) {
      var s = SIZES[it.files[i]];
      if (typeof s !== 'number' || s < 0) return -1;
      t += s;
    }
    return t;
  }
  function allMissing(it) {
    return it.files.every(function (f) { return SIZES[f] === -1; });
  }
  function loadSizes() {
    ITEMS.forEach(function (it) {
      it.files.forEach(function (f) {
        if (SIZES[f] === undefined) { SIZES[f] = null; sizeQueue.push(f); }
      });
    });
    pump();
  }
  function pump() {
    while (sizeActive < 6 && sizeQueue.length) {
      (function (f) {
        sizeActive++;
        fetch(fileUrl(f), { method: 'HEAD' })
          .then(function (r) { SIZES[f] = r.ok ? (+r.headers.get('content-length') || 0) : -1; })
          .catch(function () { SIZES[f] = undefined; })
          .then(function () {
            sizeActive--;
            pump();
            if (!sizeQueue.length && sizeActive === 0 && TAB === 'resources') renderRows();
          });
      })(sizeQueue.shift());
    }
  }
  function fileLabel(it) {
    var ext = it.files[0].split('.').pop().toUpperCase();
    var txt = ext + (it.files.length > 1 ? ' × ' + it.files.length : '');
    var total = sizeTotal(it);
    if (total >= 0) txt += ' · ' + fmtSize(total);
    var miss = it.files.filter(function (f) { return SIZES[f] === -1; }).length;
    if (miss) txt += '<span class="res-miss">' + (miss === it.files.length ? 'Not uploaded yet' : 'Some pages missing') + '</span>';
    return txt;
  }

  /* ── search, filter, sort ── */
  function matches(it) {
    if (RTYPE && it.type !== RTYPE) return false;
    var tokens = RQ.toLowerCase().split(/\s+/).filter(Boolean);
    return tokens.every(function (t) { return it.hay.indexOf(t) > -1 || it.hayC.indexOf(t) > -1; });
  }
  function cmpDefault(a, b) {
    var ra = TYPE_RANK[a.type] !== undefined ? TYPE_RANK[a.type] : 9;
    var rb = TYPE_RANK[b.type] !== undefined ? TYPE_RANK[b.type] : 9;
    return ra - rb ||
      a.course.localeCompare(b.course, undefined, { numeric: true }) ||
      b.sess.localeCompare(a.sess) ||
      a.id.localeCompare(b.id, undefined, { numeric: true });
  }
  var KEYS = {
    id: function (i) { return i.id; },
    title: function (i) { return i.title; },
    type: function (i) { return i.type; },
    course: function (i) { return i.course; },
    session: function (i) { return i.sess; },
    size: function (i) { return sizeTotal(i); }
  };
  function shown() {
    var list = ITEMS.filter(matches);
    if (RSORT.k) {
      var key = KEYS[RSORT.k];
      list.sort(function (a, b) {
        var x = key(a), y = key(b);
        var c = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
        return (c || cmpDefault(a, b)) * (c ? RSORT.dir : 1);
      });
    } else {
      list.sort(cmpDefault);
    }
    return list;
  }

  /* ── page ── */
  function build() {
    $('#resBody').innerHTML =
      '<div class="res-tools">' +
        '<input class="field" id="resQ" type="search" placeholder="Search by course code, year or title" autocomplete="off" aria-label="Search resources">' +
        '<div class="subtabs" id="resTypes"></div>' +
      '</div>' +
      '<div class="tablewrap res-wrap">' +
        '<table class="res-table"><thead id="resHead"></thead><tbody id="resRows"></tbody></table>' +
      '</div>';
    BUILT = true;
  }

  function renderTypes() {
    var types = [];
    ITEMS.forEach(function (i) { if (types.indexOf(i.type) < 0) types.push(i.type); });
    types.sort(function (a, b) { return (TYPE_RANK[a] !== undefined ? TYPE_RANK[a] : 9) - (TYPE_RANK[b] !== undefined ? TYPE_RANK[b] : 9); });
    $('#resTypes').innerHTML =
      '<button type="button" data-rtype="" class="' + (RTYPE === '' ? 'on' : '') + '">All</button>' +
      types.map(function (t) {
        return '<button type="button" data-rtype="' + esc(t) + '" class="' + (RTYPE === t ? 'on' : '') + '">' + esc(plural(t).replace(/^./, function (c) { return c.toUpperCase(); })) + '</button>';
      }).join('');
  }

  function renderHead() {
    $('#resHead').innerHTML = '<tr>' +
      '<th class="c-chk"><input type="checkbox" class="res-chk" id="resAll" aria-label="Select everything shown"></th>' +
      COLS.map(function (c) {
        return '<th data-sort="' + c[0] + '">' + c[1] + (RSORT.k === c[0] ? (RSORT.dir === 1 ? ' ▲' : ' ▼') : '') + '</th>';
      }).join('') +
      '<th class="c-dl">Download</th></tr>';
  }

  function renderRows() {
    CURRENT = shown();
    $('#resRows').innerHTML = CURRENT.map(function (it) {
      var on = SEL.has(it.id);
      return '<tr data-id="' + esc(it.id) + '" class="' + (on ? 'sel' : '') + '">' +
        '<td class="c-chk"><input type="checkbox" class="res-chk" data-pick="' + esc(it.id) + '" aria-label="Select ' + esc(it.title) + '"' + (on ? ' checked' : '') + '></td>' +
        '<td class="code">' + esc(it.id) + '</td>' +
        '<td class="res-title"><b>' + esc(it.title) + '</b>' + (it.sub ? '<span class="res-sub">' + esc(it.sub) + '</span>' : '') + '</td>' +
        '<td><span class="tag">' + esc(it.type) + '</span></td>' +
        '<td>' + esc(it.course) + '</td>' +
        '<td>' + esc(it.session) + '</td>' +
        '<td class="res-file">' + fileLabel(it) + '</td>' +
        '<td class="c-dl"><button type="button" class="btn res-dl" data-dl="' + esc(it.id) + '" aria-label="Download ' + esc(it.title) + '"' + (allMissing(it) ? ' disabled' : '') + '><svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg><span class="dl-tx">Download</span></button></td>' +
        '</tr>';
    }).join('') || '<tr class="empty"><td colspan="8" class="mute">Nothing matches that search.</td></tr>';
    $('#resCount').textContent = CURRENT.length + ' of ' + ITEMS.length + ' resources';
    syncSel();
  }

  function syncSel() {
    var all = $('#resAll');
    if (all) {
      var n = CURRENT.filter(function (i) { return SEL.has(i.id); }).length;
      all.checked = n > 0 && n === CURRENT.length;
      all.indeterminate = n > 0 && n < CURRENT.length;
    }
    window.updateSelBar();
  }

  window.renderResources = function () {
    if (!BUILT) build();
    renderTypes();
    renderHead();
    renderRows();
    loadSizes();
  };

  window.resourcesHero = function () {
    var counts = {};
    ITEMS.forEach(function (i) { counts[i.type] = (counts[i.type] || 0) + 1; });
    $('#hTitle').textContent = 'Resources';
    $('#hSub').textContent = 'Past question papers and textbooks. Search, sort, tick what you need and download it in one go.';
    $('#hChips').innerHTML = Object.keys(counts).sort(function (a, b) {
      return (TYPE_RANK[a] !== undefined ? TYPE_RANK[a] : 9) - (TYPE_RANK[b] !== undefined ? TYPE_RANK[b] : 9);
    }).map(function (t) {
      return '<span class="hchip"><b>' + counts[t] + '</b>' + esc(plural(t)) + '</span>';
    }).join('');
  };

  /* ── selection bar ── */
  var bar = document.createElement('div');
  bar.className = 'selbar';
  bar.hidden = true;
  bar.innerHTML = '<span id="selTxt"></span><button type="button" class="btn ghost" id="selClear">Clear</button><button type="button" class="btn" id="selGo">Download all</button>';
  document.body.appendChild(bar);

  window.updateSelBar = function () {
    var n = SEL.size;
    bar.hidden = !(TAB === 'resources' && n > 0);
    if (!bar.hidden) document.getElementById('selTxt').textContent = n + ' selected';
  };

  /* ── downloads ── */
  var CRC_T = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(buf) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < buf.length; i++) c = CRC_T[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  /* a plain zip with no compression (jpg and pdf files are already compressed) */
  function buildZip(entries) {
    var enc = new TextEncoder();
    var chunks = [];
    var central = [];
    var offset = 0;
    var d = new Date();
    var dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    entries.forEach(function (e) {
      var nameBytes = enc.encode(e.name);
      var crc = crc32(e.data);
      var size = e.data.length;
      var loc = new DataView(new ArrayBuffer(30));
      loc.setUint32(0, 0x04034b50, true);
      loc.setUint16(4, 20, true);
      loc.setUint16(6, 0x0800, true);
      loc.setUint16(8, 0, true);
      loc.setUint16(10, dosTime, true);
      loc.setUint16(12, dosDate, true);
      loc.setUint32(14, crc, true);
      loc.setUint32(18, size, true);
      loc.setUint32(22, size, true);
      loc.setUint16(26, nameBytes.length, true);
      loc.setUint16(28, 0, true);
      chunks.push(new Uint8Array(loc.buffer), nameBytes, e.data);
      var cen = new DataView(new ArrayBuffer(46));
      cen.setUint32(0, 0x02014b50, true);
      cen.setUint16(4, 20, true);
      cen.setUint16(6, 20, true);
      cen.setUint16(8, 0x0800, true);
      cen.setUint16(10, 0, true);
      cen.setUint16(12, dosTime, true);
      cen.setUint16(14, dosDate, true);
      cen.setUint32(16, crc, true);
      cen.setUint32(20, size, true);
      cen.setUint32(24, size, true);
      cen.setUint16(28, nameBytes.length, true);
      cen.setUint32(42, offset, true);
      central.push(new Uint8Array(cen.buffer), nameBytes);
      offset += 30 + nameBytes.length + size;
    });
    var cdSize = central.reduce(function (n, c) { return n + c.length; }, 0);
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, entries.length, true);
    end.setUint16(10, entries.length, true);
    end.setUint32(12, cdSize, true);
    end.setUint32(16, offset, true);
    return new Blob(chunks.concat(central, [new Uint8Array(end.buffer)]), { type: 'application/zip' });
  }

  function save(href, name, revoke) {
    var a = document.createElement('a');
    a.href = href;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (revoke) setTimeout(function () { URL.revokeObjectURL(href); }, 15000);
  }

  async function downloadItems(list, zipName, btn) {
    if (BUSY) return;
    var files = [];
    list.forEach(function (i) { files = files.concat(i.files); });
    if (!files.length) return;
    if (files.length === 1) { save(fileUrl(files[0]), files[0]); return; }
    BUSY = true;
    var label = btn ? btn.textContent : '';
    var live = btn && btn.id === 'selGo';
    if (btn) { btn.disabled = true; btn.classList.add('busy'); }
    var missing = 0;
    try {
      var entries = [];
      for (var i = 0; i < files.length; i++) {
        if (live) btn.textContent = 'Preparing ' + (i + 1) + ' of ' + files.length;
        var r = await fetch(fileUrl(files[i]));
        if (!r.ok) { missing++; continue; }
        entries.push({ name: files[i], data: new Uint8Array(await r.arrayBuffer()) });
      }
      if (!entries.length) { alert('Those files are not uploaded yet.'); return; }
      save(URL.createObjectURL(buildZip(entries)), zipName, true);
      if (missing) alert(missing + ' file' + (missing === 1 ? ' was' : 's were') + ' not found and left out of the download.');
    } catch (e) {
      alert('The download could not finish. Check your connection and try again.');
    } finally {
      BUSY = false;
      if (btn) { btn.disabled = false; btn.classList.remove('busy'); if (live) btn.textContent = label; }
    }
  }

  /* ── events ── */
  var root = document.getElementById('resBody');

  root.addEventListener('input', function (e) {
    if (e.target.id === 'resQ') { RQ = e.target.value; renderRows(); }
  });

  root.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'resAll') {
      CURRENT.forEach(function (i) { if (t.checked) SEL.add(i.id); else SEL.delete(i.id); });
      renderRows();
    } else if (t.dataset.pick) {
      if (t.checked) SEL.add(t.dataset.pick); else SEL.delete(t.dataset.pick);
      t.closest('tr').classList.toggle('sel', t.checked);
      syncSel();
    }
  });

  root.addEventListener('click', function (e) {
    var chip = e.target.closest('[data-rtype]');
    if (chip) { RTYPE = chip.dataset.rtype; renderTypes(); renderRows(); return; }
    var th = e.target.closest('th[data-sort]');
    if (th) {
      var k = th.dataset.sort;
      if (RSORT.k !== k) RSORT = { k: k, dir: 1 };
      else if (RSORT.dir === 1) RSORT.dir = -1;
      else RSORT = { k: null, dir: 1 };
      renderHead();
      renderRows();
      return;
    }
    var dl = e.target.closest('[data-dl]');
    if (dl) {
      var it = ITEMS.filter(function (i) { return i.id === dl.dataset.dl; })[0];
      if (it) downloadItems([it], it.id + '.zip', dl);
    }
  });

  document.getElementById('selClear').addEventListener('click', function () {
    SEL.clear();
    if (BUILT) renderRows(); else window.updateSelBar();
  });
  document.getElementById('selGo').addEventListener('click', function (e) {
    var list = ITEMS.filter(function (i) { return SEL.has(i.id); });
    downloadItems(list, 'pmt-hub-resources.zip', e.currentTarget);
  });

  /* if the page was opened straight on #resources, draw it now */
  if (TAB === 'resources') render();
})();

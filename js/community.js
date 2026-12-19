// Scholarships shared by the community (saved in Supabase, see supabase/setup.sql).
// - On the Find scholarship page: adds every approved, still-open scholarship
//   to the top of the "All" list, so the search finds it too.
// - On shared.html?id=...: shows one scholarship in full.
// Only approved scholarships can be read; the database refuses everything else.

window.ScholarletgoDB = (function () {
  var cfg = window.SCHOLARLETGO_DB || {};
  var base = (cfg.url || '').replace(/\/+$/, '');

  function ready() { return Boolean(base && cfg.key); }

  function request(path, options) {
    options = options || {};
    var headers = { apikey: cfg.key, 'Content-Type': 'application/json' };
    // The legacy anon key is a JWT and also goes in Authorization; the newer
    // publishable key (sb_publishable_...) must only be sent as apikey.
    if (/^eyJ/.test(cfg.key)) headers.Authorization = 'Bearer ' + cfg.key;
    return fetch(base + '/rest/v1/' + path, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    }).then(function (res) {
      return res.text().then(function (text) {
        var data = text ? JSON.parse(text) : null;
        if (!res.ok) {
          var err = new Error((data && data.message) || ('Request failed (' + res.status + ')'));
          err.status = res.status;
          throw err;
        }
        return data;
      });
    });
  }

  return { ready: ready, request: request };
})();

(function () {
  var db = window.ScholarletgoDB;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var FIELDS = 'id,scholarship_name,university,country,coverage,majors,open_date,close_date,url,created_at';

  function todayISO() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  // "2027-03-05" -> "Mar 5, 2027" (the same style as the other cards)
  function niceDate(iso) {
    var p = String(iso).slice(0, 10).split('-');
    return MONTHS[Number(p[1]) - 1] + ' ' + Number(p[2]) + ', ' + p[0];
  }

  function safeUrl(url) {
    return /^https?:\/\//i.test(url) ? url : '#';
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function tag(text, color, large) {
    var box = el('div', (large ? 'tag-large ' : 'tag ') + color);
    box.appendChild(el('span', large ? 'text-small' : 'text-tiny', text));
    return box;
  }

  // ---------- Find scholarship page ----------
  function keywordsOf(s) {
    return [s.scholarship_name, s.university, s.country, s.coverage, s.majors, 'community']
      .join(' ').toLowerCase().replace(/[,;/()]+/g, ' ');
  }

  function card(s) {
    var li = document.createElement('li');
    li.setAttribute('data-search', keywordsOf(s));

    var link = el('a', 'jobs__link');
    link.href = 'shared.html?id=' + encodeURIComponent(s.id);

    var label = el('div', 'jobs__label');
    var logo = el('img', 'company-logo');
    logo.src = 'images/logo.webp';
    logo.alt = '';
    var position = el('div', 'jobs__position');
    var company = el('div', 'jobs__company');
    company.appendChild(el('span', 'text-regular', s.scholarship_name));
    company.appendChild(el('span', 'bullet'));
    position.appendChild(company);
    position.appendChild(el('h3', 'heading-medium', s.university));
    label.appendChild(logo);
    label.appendChild(position);

    var tags = el('div', 'jobs__tags');
    var dates = el('div', 'tags');
    dates.appendChild(tag('Closes ' + niceDate(s.close_date), 'is-blue'));
    var right = el('div', 'tags align-right');
    right.appendChild(tag('Community', 'is-green'));
    right.appendChild(tag(s.country, 'is-green'));
    tags.appendChild(dates);
    tags.appendChild(right);

    link.appendChild(label);
    link.appendChild(tags);
    li.appendChild(link);
    return li;
  }

  function loadList(list) {
    db.request('scholarships?select=' + FIELDS + '&close_date=gte.' + todayISO() + '&order=created_at.desc')
      .then(function (rows) {
        if (!rows || !rows.length) return;
        var first = list.firstElementChild;
        rows.forEach(function (s) {
          list.insertBefore(card(s), first);
          // also offer it in the search dropdown
          (window.SCHOLARSHIPS || []).push({
            name: s.university,
            detail: s.scholarship_name,
            url: 'shared.html?id=' + encodeURIComponent(s.id),
            logo: 'images/logo.webp',
            keywords: keywordsOf(s)
          });
        });
        // re-run the search if the visitor already typed something
        var input = document.getElementById('search-input');
        if (input && input.value) input.dispatchEvent(new Event('input'));
      })
      .catch(function (err) { console.warn('Community scholarships could not load:', err.message); });
  }

  // ---------- shared.html ----------
  function loadDetail(box) {
    var id = new URLSearchParams(window.location.search).get('id') || '';
    var message = document.getElementById('shared-message');

    function fail(text) {
      message.textContent = text;
      message.hidden = false;
      box.hidden = true;
    }

    if (!db.ready()) { fail('Community scholarships are not connected yet.'); return; }
    if (!/^[0-9a-f-]{36}$/i.test(id)) { fail('This scholarship could not be found.'); return; }

    db.request('scholarships?select=' + FIELDS + '&id=eq.' + id)
      .then(function (rows) {
        var s = rows && rows[0];
        if (!s) { fail('This scholarship could not be found. It may have been removed.'); return; }

        document.title = s.scholarship_name + ' | Scholarletgo';
        document.getElementById('shared-title').textContent = s.scholarship_name;
        document.getElementById('shared-university').textContent = s.university;
        document.getElementById('shared-apply').href = safeUrl(s.url);
        document.getElementById('shared-website').href = safeUrl(s.url);
        document.getElementById('shared-country').appendChild(tag(s.country, 'is-green', true));
        document.getElementById('shared-dates').appendChild(
          tag(niceDate(s.open_date) + ' to ' + niceDate(s.close_date), 'is-blue', true));
        document.getElementById('shared-coverage').textContent = s.coverage;
        document.getElementById('shared-majors').textContent = s.majors;
        document.getElementById('shared-link').textContent = s.url;
        document.getElementById('shared-link').href = safeUrl(s.url);
        document.getElementById('shared-posted').textContent = niceDate(s.created_at);

        if (s.close_date < todayISO()) {
          message.textContent = 'This scholarship has closed. Applications ended on ' + niceDate(s.close_date) + '.';
          message.hidden = false;
        }
        box.hidden = false;
      })
      .catch(function () { fail('This scholarship could not be loaded. Check your internet connection and try again.'); });
  }

  var list = document.querySelector('.jobs__list');
  var detail = document.getElementById('shared-detail');
  if (detail) loadDetail(detail);
  else if (list && document.getElementById('search-input') && db.ready()) loadList(list);
})();

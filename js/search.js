// Scholarletgo search
// 1. Dropdown suggestions under every search box (home page and Find scholarship page).
//    The list of scholarships comes from js/scholarships-data.js.
// 2. On the Find scholarship page, the "All" list also filters as you type.
//    The home page search box sends people there with ?q=... filled in.

(function () {
  var data = window.SCHOLARSHIPS || [];
  var MAX_SUGGESTIONS = 6;

  function wordsOf(text) {
    return text.toLowerCase().trim().split(/\s+/).filter(Boolean);
  }

  function matches(keywords, words) {
    return words.every(function (word) { return keywords.indexOf(word) !== -1; });
  }

  // ---------- dropdown suggestions ----------
  document.querySelectorAll('.search__input').forEach(function (input, index) {
    var field = input.parentElement;
    var list = document.createElement('ul');
    var listId = 'search-suggestions-' + index;
    var active = -1;

    list.className = 'search__suggestions';
    list.id = listId;
    list.setAttribute('role', 'listbox');
    list.hidden = true;
    field.appendChild(list);

    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', listId);
    input.setAttribute('aria-expanded', 'false');

    function close() {
      list.hidden = true;
      active = -1;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
    }

    function highlight(i) {
      var items = list.querySelectorAll('a');
      items.forEach(function (item) { item.classList.remove('is-active'); });
      active = i;
      if (items[i]) {
        items[i].classList.add('is-active');
        input.setAttribute('aria-activedescendant', items[i].id);
      }
    }

    function render() {
      var words = wordsOf(input.value);
      list.innerHTML = '';
      active = -1;
      if (!words.length) { close(); return; }

      var found = data.filter(function (s) { return matches(s.keywords, words); });

      if (!found.length) {
        var none = document.createElement('li');
        none.className = 'search__no-match';
        none.textContent = 'No university found';
        list.appendChild(none);
      }

      found.slice(0, MAX_SUGGESTIONS).forEach(function (s, i) {
        var li = document.createElement('li');
        var link = document.createElement('a');
        var img = document.createElement('img');
        var text = document.createElement('span');
        var name = document.createElement('strong');
        var detail = document.createElement('span');

        link.href = s.url;
        link.id = listId + '-' + i;
        link.setAttribute('role', 'option');
        img.src = s.logo;
        img.alt = '';
        name.textContent = s.name;
        detail.textContent = s.detail;
        detail.className = 'search__suggestion-detail';

        text.appendChild(name);
        text.appendChild(detail);
        link.appendChild(img);
        link.appendChild(text);
        li.appendChild(link);
        list.appendChild(li);
      });

      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }

    input.addEventListener('input', render);
    input.addEventListener('focus', render);

    input.addEventListener('keydown', function (event) {
      var items = list.querySelectorAll('a');
      if (list.hidden || !items.length) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        highlight((active + 1) % items.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        highlight((active - 1 + items.length) % items.length);
      } else if (event.key === 'Enter' && active >= 0) {
        event.preventDefault();
        window.location.href = items[active].href;
      } else if (event.key === 'Escape') {
        close();
      }
    });

    // close the dropdown when clicking anywhere else
    document.addEventListener('click', function (event) {
      if (!field.contains(event.target)) close();
    });
  });

  // ---------- live filter on the Find scholarship page ----------
  var listInput = document.getElementById('search-input');
  if (!listInput) return;

  var empty = document.querySelector('.search__empty');
  var count = document.querySelector('.search__count');

  function filter() {
    // looked up each time: community scholarships (js/community.js) are added after the page loads
    var cards = document.querySelectorAll('.jobs__list li[data-search]');
    var words = wordsOf(listInput.value);
    var shown = 0;

    cards.forEach(function (card) {
      var match = matches(card.getAttribute('data-search'), words);
      card.hidden = !match;
      if (match) shown++;
    });

    empty.hidden = shown !== 0;
    count.textContent = words.length ? shown + ' of ' + cards.length + ' scholarships' : '';
  }

  // stay on the page when Enter is pressed without picking a suggestion
  listInput.form.addEventListener('submit', function (event) { event.preventDefault(); });
  listInput.addEventListener('input', filter);

  var query = new URLSearchParams(window.location.search).get('q');
  if (query) {
    listInput.value = query;
    filter();
    document.querySelector('.jobs').scrollIntoView();
  }
})();

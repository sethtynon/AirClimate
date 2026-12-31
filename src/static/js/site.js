// Air Climate — site script: nav, dropdowns, lead forms, quiz funnels (with UTM capture).
(function () {
  // ── Mobile nav toggle ──
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
  }
  // ── Dropdowns (click / tap; desktop also opens on hover via CSS) ──
  var drops = document.querySelectorAll('.has-drop');
  drops.forEach(function (li) {
    var btn = li.querySelector('.drop-btn');
    btn.addEventListener('click', function () {
      var open = !li.classList.contains('open');
      drops.forEach(function (o) { if (o !== li) { o.classList.remove('open'); o.querySelector('.drop-btn').setAttribute('aria-expanded', 'false'); } });
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', function (e) {
    if (window.innerWidth > 1000 && !e.target.closest('.has-drop')) drops.forEach(function (o) { o.classList.remove('open'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    drops.forEach(function (o) { o.classList.remove('open'); });
    if (nav && nav.classList.contains('open')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
  });

  // ── Campaign tracking: keep UTM / click IDs from the landing URL for the whole visit ──
  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  var params = new URLSearchParams(location.search);
  var found = {};
  keys.forEach(function (k) { if (params.get(k)) found[k] = params.get(k); });
  try {
    if (Object.keys(found).length) sessionStorage.setItem('ac_utm', JSON.stringify(found));
    else found = JSON.parse(sessionStorage.getItem('ac_utm') || '{}');
  } catch (e) { /* storage unavailable */ }
  var utmString = Object.keys(found).map(function (k) { return k + '=' + found[k]; }).join('&');

  function prep(form) {
    form.noValidate = true; // we show our own messages; without this script the browser enforces the required fields
    var page = form.querySelector('[data-page]');
    var utm = form.querySelector('[data-utm]');
    if (page) page.value = location.pathname;
    if (utm) utm.value = utmString;
  }
  function val(form, n) { var el = form.elements[n]; return el && el.value ? String(el.value).trim() : ''; }
  function send(form, btn, label) {
    if (form.company_website && form.company_website.value) return; // spam trap
    btn.disabled = true; btn.textContent = 'Sending…';
    // Email subject Netlify uses for the notification, e.g. "New lead: AC repair – Maria (95207)"
    var subj = form.querySelector('[data-subject]');
    if (subj) subj.value = 'New lead: ' + (val(form, 'interest') || val(form, 'problem') || 'Website request') + ' – ' + val(form, 'name') + (val(form, 'company') ? ', ' + val(form, 'company') : '') + (val(form, 'zip') ? ' (' + val(form, 'zip') + ')' : '');
    var done = function () { try { sessionStorage.setItem('ac_lead', val(form, 'form-name') || '1'); } catch (e) {} location.href = '/thank-you/'; };
    var local = /^(localhost|127.0.0.1)$/.test(location.hostname);
    var custom = form.getAttribute('data-endpoint');
    if (local && !custom) { done(); return; } // local preview: no form backend, just show the thank-you page
    var req = custom
      ? fetch(custom, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      : fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
    req.then(function (r) { if (!r.ok) throw new Error(r.status); done(); })
      .catch(function () {
        btn.disabled = false; btn.textContent = label;
        var err = form.querySelector('.form-error');
        if (err) { btn.after(err); err.textContent = 'That didn’t go through. Please call (209) 642-9021 and we’ll take care of you.'; err.hidden = false; }
      });
  }
  function checkField(f) {
    var ok = f.value.trim() !== '' && f.checkValidity();
    if (f.name === 'phone') ok = f.value.replace(/\D/g, '').length >= 10;
    if (f.name === 'zip') ok = /^\d{5}$/.test(f.value.trim());
    f.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }
  function labelOf(f) { return f.labels && f.labels[0] ? f.labels[0].textContent.toLowerCase().replace(/\s*\(.*\)/, '').trim() : 'details'; }

  // Put the message right under the field, so a phone keyboard doesn't cover it.
  function under(f, err) { f.closest('.field').append(err); }
  // One clear message for whatever is missing. Returns true when the form is ready to send.
  function ready(fields, err) {
    var bad = Array.prototype.filter.call(fields, function (f) { return !checkField(f); });
    if (!bad.length) return true;
    var f = bad[0], text = f.value.trim();
    var names = bad.map(function (b) { return b.name; });
    if (f.tagName === 'SELECT') err.textContent = 'Please choose an option for “' + f.labels[0].textContent.trim() + '.”';
    else if (!text && names.indexOf('name') > -1 && names.indexOf('phone') > -1 && !bad[names.indexOf('phone')].value.trim()) err.textContent = 'Please add your name and phone number so we can call you back.';
    else if (f.name === 'phone') err.textContent = text ? 'That phone number looks incomplete. Please enter all 10 digits.' : 'Please add your phone number so we can call you back.';
    else if (f.name === 'zip') err.textContent = 'Please enter a 5-digit ZIP code.';
    else if (f.type === 'email' && text) err.textContent = 'Please check your email address.';
    else err.textContent = 'Please add your ' + labelOf(f) + '.';
    under(f, err); err.hidden = false; f.focus();
    return false;
  }

  // ── Simple lead forms ──
  document.querySelectorAll('[data-lead-form]').forEach(function (form) {
    prep(form);
    var err = form.querySelector('.form-error');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (err) { err.hidden = true; err.textContent = ''; }
      if (!ready(form.querySelectorAll('input[required], select[required]'), err)) return;
      send(form, form.querySelector('button[type="submit"]'), form.getAttribute('data-label') || 'Request service');
    });
  });

  // ── Price calculator: updates the price as people tap ──
  document.querySelectorAll('[data-price-calc]').forEach(function (calc) {
    var d = JSON.parse(calc.querySelector('[data-pc-data]').textContent);
    var $ = function (s) { return calc.querySelector(s); };
    var range = $('[data-pc="size"]');
    var levels = Array.prototype.slice.call(calc.querySelectorAll('[data-pc-level]'));
    var value = function (g) { return $('[data-pc="' + g + '"]:checked').value; };
    var last = null;
    function update() {
      var key = value('system');
      var s = d.systems.filter(function (o) { return o.key === key; })[0];
      if (last && s !== last && s.sizes.length !== last.sizes.length) { range.max = s.sizes.length - 1; range.value = s.def; }
      if (s !== last) {
        if (+value('level') >= s.levels.length) levels[s.levels.length - 1].querySelector('input').checked = true;
        levels.forEach(function (el, i) {
          var l = s.levels[i];
          el.hidden = !l;
          if (l) { el.querySelector('b').textContent = l.name; el.querySelector('small').textContent = l.hint; }
        });
        $('[data-pc-levels]').hidden = s.levels.length < 2;
        $('[data-pc-note]').textContent = s.note;
        $('[data-pc-disc]').innerHTML = '';
        s.disc.forEach(function (x) { var p = document.createElement('p'); p.textContent = x; $('[data-pc-disc]').appendChild(p); });
        $('[data-pc-disc-field]').value = s.disc.join(' ');
        last = s;
      }
      var i = +range.value, size = s.sizes[i], lvl = s.levels[+value('level')];
      var bumped = !s.prices[i]; // no 1.5 ton price: show the 2 ton price
      if (bumped) i += 1;
      var price = '$' + s.prices[i][+value('level')].toLocaleString('en-US');
      var what = s.name + ', ' + s.sizes[i].label + ', ' + (lvl.name ? lvl.name + (lvl.hint ? ' (' + lvl.hint + ')' : '') : lvl.hint);
      range.style.setProperty('--p', (range.value / range.max * 100) + '%');
      range.setAttribute('aria-valuetext', size.label + ', ' + size.home);
      $('[data-pc-size]').textContent = size.label;
      $('[data-pc-home]').textContent = size.home;
      $('[data-pc-price]').textContent = $('[data-pc-mini]').textContent = price;
      $('[data-pc-what]').textContent = what;
      $('[data-pc-note]').hidden = !bumped;
      $('[data-pc-interest]').value = 'Estimated price ' + price + ': ' + what + (bumped ? ' [picked 1.5 ton, confirm size]' : '');
    }
    calc.addEventListener('input', function (e) { if (e.target.hasAttribute('data-pc')) update(); });
    var open = $('[data-pc-open]'), lead = $('.pc-lead');
    open.addEventListener('click', function () {
      lead.hidden = false; open.hidden = true; open.setAttribute('aria-expanded', 'true');
      lead.querySelector('input[name="name"]').focus();
    });
    update();
  });

  // ── Quiz funnels: one question at a time, auto-advance on tap ──
  var inArea = /^(952|953|945|956|957)/; // rough check for the service area; never blocks a lead
  document.querySelectorAll('[data-quiz]').forEach(function (form) {
    prep(form);
    var steps = Array.prototype.slice.call(form.querySelectorAll('.qz-step'));
    var total = steps.length;
    var i = 0;
    var bar = form.querySelector('.qz-bar');
    var n = form.querySelector('[data-qz-n]');
    var back = form.querySelector('[data-qz-back]');
    var err = form.querySelector('.form-error');

    function show(k, focus) {
      i = Math.max(0, Math.min(total - 1, k));
      steps.forEach(function (s, j) { s.hidden = j !== i; });
      bar.style.setProperty('--p', ((i + 1) / total).toFixed(3));
      n.textContent = i + 1;
      back.hidden = i === 0;
      if (err) err.hidden = true;
      if (focus) {
        var first = steps[i].querySelector('input:checked, input:not([type=hidden])');
        if (first) first.focus({ preventScroll: true });
        if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    steps.forEach(function (s) {
      s.querySelectorAll('input[type=radio]').forEach(function (r) {
        r.addEventListener('change', function () { setTimeout(function () { show(i + 1, true); }, 260); });
      });
    });
    var zip = form.querySelector('input[name=zip]');
    var zipNote = form.querySelector('[data-zip-note]');
    function zipNext() {
      if (!checkField(zip)) { under(zip, err); err.textContent = 'Please enter a 5-digit ZIP code.'; err.hidden = false; zip.focus(); return; }
      if (!inArea.test(zip.value) && zipNote.hidden) {
        zipNote.textContent = 'That ZIP may be outside our usual service area. Tap Continue and we’ll let you know either way.';
        zipNote.hidden = false; return;
      }
      show(i + 1, true);
    }
    form.querySelector('[data-qz-next]').addEventListener('click', zipNext);
    zip.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); zipNext(); } });
    zip.addEventListener('input', function () { zipNote.hidden = true; });
    back.addEventListener('click', function () { show(i - 1, true); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (i !== total - 1) return;
      if (!ready(steps[i].querySelectorAll('[data-qz-required]'), err)) return;
      send(form, form.querySelector('button[type="submit"]'), 'Get my call back');
    });
    show(0, false);
  });

  // ── Coupon links (/contact/?offer=tune-up): show the coupon and put it on the lead ──
  var offer = params.get('offer');
  if (offer) document.querySelectorAll('[data-offer]').forEach(function (n) {
    if (n.getAttribute('data-offer') !== offer) return;
    n.hidden = false;
    var f = n.parentNode.querySelector('form [name="interest"]');
    if (f) f.value = n.getAttribute('data-lead');
  });

  // ── Swipe rows on phones (coupons, reviews): the dots show which card you're on ──
  function followDots(list, dots) {
    list.addEventListener('scroll', function () {
      var end = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
      var at = end ? list.children.length - 1 : Math.round(list.scrollLeft / (list.children[1].offsetLeft - list.children[0].offsetLeft));
      for (var k = 0; k < dots.children.length; k++) dots.children[k].className = k === at ? 'on' : '';
    }, { passive: true });
  }
  document.querySelectorAll('[data-swipe]').forEach(function (list) { followDots(list, list.nextElementSibling); });

  // ── Live Google reviews: one request per page, shared by the rating up top and the review cards ──
  var rvData = null;
  function getReviews() {
    if (!rvData) rvData = fetch('/api/reviews').then(function (r) { if (!r.ok) throw 0; return r.json(); });
    return rvData;
  }
  var rv = document.querySelector('[data-reviews]');
  if (rv && window.fetch && 'IntersectionObserver' in window) {
    var fallback = rv.querySelector('[data-rv-fallback]'); fallback.hidden = true;
    var STAR = '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
    var el = function (tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    var web = function (u) { return /^https:\/\//.test(u || ''); };
    var link = function (n, href) { n.href = href; n.target = '_blank'; n.rel = 'noopener'; return n; };
    var stars = function (r) {
      var s = el('span', 'review-stars'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', r + ' out of 5 stars');
      for (var k = 1; k <= 5; k++) { s.insertAdjacentHTML('beforeend', STAR); if (k > Math.round(r)) s.lastChild.setAttribute('class', 'ico ico-sm off'); }
      return s;
    };
    var card = function (r) {
      var li = el('li', 'review'), by = el('div', 'rv-by'), who = el('div');
      if (web(r.photo)) { var im = el('img'); im.alt = ''; im.width = im.height = 44; im.referrerPolicy = 'no-referrer'; im.src = r.photo; by.appendChild(im); }
      who.appendChild(web(r.profile) ? link(el('a', 'rv-name', r.name), r.profile) : el('span', 'rv-name', r.name));
      who.appendChild(el('span', 'rv-when', r.when));
      by.appendChild(who); li.appendChild(by); li.appendChild(stars(r.rating));
      var p = el('p', 'rv-text', r.text); li.appendChild(p);
      if (r.text.length > 260) {
        p.classList.add('clamp');
        var more = el('button', 'rv-more', 'Read more'); more.type = 'button'; more.setAttribute('aria-expanded', 'false');
        more.addEventListener('click', function () { var cut = p.classList.toggle('clamp'); more.textContent = cut ? 'Read more' : 'Show less'; more.setAttribute('aria-expanded', String(!cut)); });
        li.appendChild(more);
      }
      return li;
    };
    var top = document.querySelector('[data-rating]');
    if (top) getReviews().then(function (d) {
      if (!d.rating) throw 0;
      top.appendChild(el('b', '', Number(d.rating).toFixed(1))); top.appendChild(stars(d.rating));
      top.appendChild(el('span', 'gmp', 'Google Maps')); top.classList.add('on');
    }).catch(function () { top.hidden = true; });
    var seen = new IntersectionObserver(function (en) {
      if (!en.some(function (x) { return x.isIntersecting; })) return;
      seen.disconnect();
      getReviews().then(function (d) {
        if (!d.reviews || !d.reviews.length) throw 0;
        var score = rv.querySelector('[data-rv-score]'), list = rv.querySelector('[data-rv-list]');
        score.appendChild(el('b', '', Number(d.rating).toFixed(1))); score.appendChild(stars(d.rating));
        var on = el('span', 'rv-count', (d.rating >= 4.95 ? '5-star rated' : 'Rated') + ' on ');
        on.appendChild(el('span', 'gmp', 'Google Maps')); score.appendChild(on);
        d.reviews.forEach(function (r) { list.appendChild(card(r)); });
        score.hidden = false; list.hidden = false;
        // Phones: the cards are a swipe row (site.css) and the dots show which one you're on.
        var dots = rv.querySelector('[data-rv-dots]');
        if (d.reviews.length > 1) {
          d.reviews.forEach(function (r, k) { dots.appendChild(el('span', k ? '' : 'on')); });
          dots.hidden = false;
          followDots(list, dots);
        }
      }).catch(function () { fallback.hidden = false; });
    }, { rootMargin: '600px' });
    seen.observe(rv);
  }

  // ── Conversion tracking: fire "Lead" once, on the thank-you page right after a real submission ──
  if (location.pathname === '/thank-you/') {
    var lead = null;
    try { lead = sessionStorage.getItem('ac_lead'); sessionStorage.removeItem('ac_lead'); } catch (e) {}
    if (lead) {
      if (window.fbq) fbq('track', 'Lead', { content_name: lead });
      if (window.gtag) {
        gtag('event', 'generate_lead', { form_name: lead });
        var ads = document.querySelector('meta[name="ads-lead"]');
        if (ads) gtag('event', 'conversion', { send_to: ads.content });
      }
    }
  }
})();

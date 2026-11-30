/* RP Tailoring and Aari Work — storefront script (demo: no backend, no payment).
   Bag and wishlist live in this browser's localStorage. Orders and enquiries are handed to WhatsApp. */
(function () {
  'use strict';

  var P = window.RP_PRODUCTS || [];
  var CATS = window.RP_CATS || {};
  var WA_NO = '919159199806';
  var SHOP = 'RP Tailoring and Aari Work';

  /* ---------- helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
  var icon = function (id, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '"><use href="#i-' + id + '"/></svg>'; };
  var byId = function (id) { for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; };
  var waLink = function (text) { return 'https://wa.me/' + WA_NO + '?text=' + encodeURIComponent(text); };
  var params = new URLSearchParams(location.search);
  var img = function (p) { return 'assets/img/products/' + p.id + '.webp'; };
  var catName = function (p) { return (CATS[p.cat] || {}).name || ''; };
  var off = function (p) { return p.mrp > p.price ? Math.round((p.mrp - p.price) / p.mrp * 100) : 0; };

  /* ---------- storage (falls back to memory when storage is blocked) ---------- */
  var mem = {};
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } },
    set: function (k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  var cart = store.get('rp_cart', []).filter(function (l) { return byId(l.id); });
  var wish = store.get('rp_wish', []).filter(function (id) { return byId(id); });

  /* ---------- options & prices ---------- */
  var optLabel = function (o) { return typeof o === 'string' ? o : o.v; };
  var optAdd = function (o) { return typeof o === 'string' ? 0 : (o.add || 0); };
  function defaultOpt(p) { if (!p.options) return ''; return optLabel(p.options.values[p.options.def || 0]); }
  function unitPrice(p, opt) {
    var add = 0;
    if (p.options) p.options.values.forEach(function (o) { if (optLabel(o) === opt) add = optAdd(o); });
    return p.price + add;
  }
  function totals() {
    var qty = 0, sub = 0;
    cart.forEach(function (l) { var p = byId(l.id); qty += l.qty; sub += unitPrice(p, l.opt) * l.qty; });
    return { qty: qty, sub: sub };
  }

  /* ---------- reveal on scroll ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -60px 0px', threshold: .08 }) : null;
  function reveal(root) {
    $$('[data-reveal]', root).forEach(function (el, k) {
      if (el.classList.contains('in')) return;
      if (!io) { el.classList.add('in'); return; }
      el.style.transitionDelay = (k % 4) * 70 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- toast ---------- */
  var toastT;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.innerHTML = icon('check-c') + '<span>' + msg + '</span>';
    t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- cart ---------- */
  function saveCart() { store.set('rp_cart', cart); refresh(); }
  function addToCart(id, opt, qty) {
    var p = byId(id); if (!p) return;
    opt = opt == null ? defaultOpt(p) : opt; qty = qty || 1;
    var line = cart.filter(function (l) { return l.id === id && l.opt === opt; })[0];
    if (line) line.qty = Math.min(line.qty + qty, 20); else cart.push({ id: id, opt: opt, qty: qty });
    saveCart();
    $$('[data-cart-count]').forEach(function (c) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); });
  }
  function setQty(i, q) { if (!cart[i]) return; if (q < 1) cart.splice(i, 1); else cart[i].qty = Math.min(q, 20); saveCart(); }
  function removeLine(i) { var l = cart[i]; cart.splice(i, 1); saveCart(); if (l) toast('Removed ' + esc(byId(l.id).name)); }

  /* ---------- wishlist ---------- */
  function toggleWish(id) {
    var i = wish.indexOf(id), p = byId(id);
    if (i > -1) { wish.splice(i, 1); toast('Removed from your wishlist'); }
    else { wish.push(id); toast('Saved <b>' + esc(p.name) + '</b> to your wishlist'); }
    store.set('rp_wish', wish); refresh();
  }

  /* ---------- drawer ---------- */
  var lastFocus;
  function openCart() {
    var d = $('#cart-drawer'); if (!d) return;
    lastFocus = document.activeElement;
    d.classList.add('open'); d.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
    var c = $('.drawer-hd button', d); if (c) setTimeout(function () { c.focus(); }, 50);
  }
  function closeCart() {
    var d = $('#cart-drawer'); if (!d || !d.classList.contains('open')) return;
    d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function lineHTML(l, i, mini) {
    var p = byId(l.id), u = unitPrice(p, l.opt);
    var q = '<div class="qty"><button type="button" data-dec="' + i + '" aria-label="Decrease quantity">' + icon('minus') + '</button><span aria-live="polite">' + l.qty + '</span><button type="button" data-inc="' + i + '" aria-label="Increase quantity">' + icon('plus') + '</button></div>';
    var href = 'product.html?id=' + p.id;
    if (mini) {
      return '<div class="mini"><a href="' + href + '"><img src="' + img(p) + '" alt="" style="object-position:' + p.pos + '"></a><div>' +
        '<h4><a href="' + href + '">' + esc(p.name) + '</a></h4>' + (l.opt ? '<p class="opt">' + esc(p.options.label) + ': ' + esc(l.opt) + '</p>' : '<p class="opt"></p>') +
        '<div class="row">' + q + '<b>' + fmt(u * l.qty) + '</b></div><button class="remove" type="button" data-remove="' + i + '">Remove</button></div></div>';
    }
    return '<div class="line"><a href="' + href + '"><img src="' + img(p) + '" alt="' + esc(p.name) + '" style="object-position:' + p.pos + '"></a><div>' +
      '<p class="card-cat">' + catName(p) + '</p><h3><a href="' + href + '">' + esc(p.name) + '</a></h3>' +
      (l.opt ? '<p class="opt">' + esc(p.options.label) + ': ' + esc(l.opt) + ' · <span class="unit">' + fmt(u) + ' each</span></p>' : '<p class="opt"><span class="unit">' + fmt(u) + ' each</span></p>') +
      '<div class="ctrl">' + q + '<button class="remove" type="button" data-remove="' + i + '">Remove</button></div></div>' +
      '<div class="sum">' + fmt(u * l.qty) + '</div></div>';
  }

  function emptyBag(msg) {
    return '<div class="empty-state"><div class="ring">' + icon('bag') + '</div><h3>Your bag is empty</h3><p>' + (msg || 'Explore our aari work blouses, silk sarees and boutique wear.') + '</p><a class="btn btn-primary" href="shop.html">Start shopping</a></div>';
  }

  function refresh() {
    var t = totals();
    $$('[data-cart-count]').forEach(function (c) { c.textContent = t.qty; c.classList.toggle('zero', !t.qty); });
    $$('[data-wish-count]').forEach(function (c) { c.textContent = wish.length; c.classList.toggle('zero', !wish.length); });
    $$('[data-cart-count-text]').forEach(function (c) { c.textContent = t.qty ? '(' + t.qty + (t.qty > 1 ? ' items)' : ' item)') : ''; });
    $$('[data-cart-subtotal]').forEach(function (c) { c.textContent = fmt(t.sub); });
    var mini = $('[data-mini-cart]');
    if (mini) mini.innerHTML = cart.length ? cart.map(function (l, i) { return lineHTML(l, i, true); }).join('') : emptyBag();
    var foot = $('[data-mini-foot]'); if (foot) foot.hidden = !cart.length;
    $$('[data-wish]').forEach(function (b) { var on = wish.indexOf(b.getAttribute('data-wish')) > -1; b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if ($('#cart-page')) renderCartPage();
    if ($('#checkout-summary')) renderCheckoutSummary();
    if ($('#wish-grid')) renderWishlist();
  }

  /* ---------- product card ---------- */
  function cardHTML(p) {
    var d = off(p);
    var badge = p.badge ? '<span class="badge b-' + p.badge.toLowerCase() + '">' + esc(p.badge) + '</span>' : '';
    var priceHTML = '<p class="price">' + (p.cat === 'stitching' ? '<span class="from">from</span>' : '') + '<b>' + fmt(p.price) + '</b>' + (d ? '<s>' + fmt(p.mrp) + '</s><em>' + d + '% off</em>' : '') + '</p>';
    return '<article class="card" data-reveal><div class="card-top">' +
      '<a class="card-media" href="product.html?id=' + p.id + '" tabindex="-1" aria-hidden="true"><img src="' + img(p) + '" alt="" loading="lazy" width="900" height="1125" style="object-position:' + p.pos + '">' + badge + '</a>' +
      '<button class="card-wish" type="button" data-wish="' + p.id + '" aria-pressed="false" aria-label="Save ' + esc(p.name) + ' to wishlist">' + icon('heart') + '</button>' +
      '<button class="card-add" type="button" data-add="' + p.id + '" aria-label="Add ' + esc(p.name) + ' to bag">' + icon('bag') + '<span>' + (p.cat === 'stitching' ? 'Book now' : 'Add to bag') + '</span></button></div>' +
      '<div class="card-body"><p class="card-cat">' + catName(p) + '</p><h3 class="card-title"><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3>' + priceHTML + '</div></article>';
  }
  function renderCards(el, list) { el.innerHTML = list.map(cardHTML).join(''); refresh(); reveal(el); }

  function pick(spec) {
    var parts = (spec || 'all').split(':'), kind = parts[0], val = parts[1] || '';
    if (kind === 'cat') { var cats = val.split(','); return P.filter(function (p) { return cats.indexOf(p.cat) > -1; }); }
    if (kind === 'ids') return val.split(',').map(byId).filter(Boolean);
    if (kind === 'badge') return P.filter(function (p) { return (p.badge || '').toLowerCase() === val; });
    return P.slice();
  }
  $$('[data-products]').forEach(function (el) {
    var list = pick(el.getAttribute('data-products')), lim = +el.getAttribute('data-limit') || 0;
    renderCards(el, lim ? list.slice(0, lim) : list);
  });

  /* tabs on the home page */
  $$('[data-tabs]').forEach(function (wrap) {
    var grid = $(wrap.getAttribute('data-tabs')), btns = $$('button', wrap);
    function show(btn) {
      btns.forEach(function (b) { b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
      var list = pick(btn.getAttribute('data-tab'));
      renderCards(grid, list.slice(0, 8));
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { show(b); }); });
    show(btns[0]);
  });

  /* ---------- shop page ---------- */
  function initShop() {
    var grid = $('#shop-grid'); if (!grid) return;
    var RANGES = { u2: [0, 1999], '2-5': [2000, 5000], '5-10': [5001, 10000], o10: [10001, 1e9] };
    var RLAB = { u2: 'Under ₹2,000', '2-5': '₹2,000 – ₹5,000', '5-10': '₹5,000 – ₹10,000', o10: 'Above ₹10,000' };
    var st = {
      cats: (params.get('cat') || '').split(',').filter(function (c) { return CATS[c]; }),
      q: (params.get('q') || '').trim(),
      price: params.get('price') || '',
      avail: params.get('avail') || '',
      sort: params.get('sort') || 'featured'
    };
    var form = $('#filters');
    // build category options with counts
    $('#f-cats').innerHTML = Object.keys(CATS).map(function (k) {
      var n = P.filter(function (p) { return p.cat === k; }).length;
      return '<label class="f-opt"><input type="checkbox" name="cat" value="' + k + '"><span>' + CATS[k].name + '</span><small>' + n + '</small></label>';
    }).join('');
    $('#f-price').innerHTML = Object.keys(RANGES).map(function (k) {
      return '<label class="f-opt"><input type="radio" name="price" value="' + k + '"><span>' + RLAB[k] + '</span></label>';
    }).join('');
    function sync() {
      $$('input[name=cat]', form).forEach(function (i) { i.checked = st.cats.indexOf(i.value) > -1; });
      $$('input[name=price]', form).forEach(function (i) { i.checked = i.value === st.price; });
      $$('input[name=avail]', form).forEach(function (i) { i.checked = i.value === st.avail; });
      $('[data-sort]').value = st.sort;
      $$('.search input').forEach(function (i) { i.value = st.q; });
    }
    function match(p) {
      if (st.cats.length && st.cats.indexOf(p.cat) < 0) return false;
      if (st.price) { var r = RANGES[st.price]; if (p.price < r[0] || p.price > r[1]) return false; }
      if (st.avail === 'ready' && !p.ready) return false;
      if (st.avail === 'made' && p.ready) return false;
      if (st.q) {
        var hay = (p.name + ' ' + catName(p) + ' ' + p.type + ' ' + p.short).toLowerCase();
        var words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
        for (var i = 0; i < words.length; i++) {
          var w = words[i].replace(/s$/, '');
          if (hay.indexOf(w) < 0) return false;
        }
      }
      return true;
    }
    function render() {
      var list = P.filter(match);
      if (st.sort === 'low') list.sort(function (a, b) { return a.price - b.price; });
      if (st.sort === 'high') list.sort(function (a, b) { return b.price - a.price; });
      if (st.sort === 'off') list.sort(function (a, b) { return off(b) - off(a); });
      if (st.sort === 'new') list.sort(function (a, b) { return (b.badge === 'New') - (a.badge === 'New'); });
      renderCards(grid, list);
      $('#shop-empty').hidden = !!list.length;
      $('[data-shop-count]').innerHTML = '<b>' + list.length + '</b> of ' + P.length + ' products';
      // title
      var h = $('#shop-title'), crumb = $('#shop-crumb');
      var t = st.q ? 'Results for “' + esc(st.q) + '”' : st.cats.length === 1 ? CATS[st.cats[0]].name : 'Shop All';
      h.innerHTML = t; crumb.innerHTML = t;
      var sub = $('#shop-sub');
      if (sub) sub.textContent = st.cats.length === 1 && !st.q ? CATS[st.cats[0]].blurb + '.' : 'Hand-done aari work, silk sarees, boutique wear and custom stitching, made in our studio.';
      document.title = (st.q ? 'Search: ' + st.q : st.cats.length === 1 ? CATS[st.cats[0]].name : 'Shop All') + ' | ' + SHOP;
      // active chips
      var chips = [];
      st.cats.forEach(function (c) { chips.push(['cat', c, CATS[c].name]); });
      if (st.price) chips.push(['price', st.price, RLAB[st.price]]);
      if (st.avail) chips.push(['avail', st.avail, st.avail === 'ready' ? 'Ready to take home' : 'Made to order']);
      if (st.q) chips.push(['q', st.q, '“' + st.q + '”']);
      $('#chips').innerHTML = chips.map(function (c) { return '<button type="button" data-chip="' + c[0] + '" data-val="' + esc(c[1]) + '">' + esc(c[2]) + icon('close') + '</button>'; }).join('');
      // url
      var u = new URLSearchParams();
      if (st.cats.length) u.set('cat', st.cats.join(','));
      if (st.q) u.set('q', st.q);
      if (st.price) u.set('price', st.price);
      if (st.avail) u.set('avail', st.avail);
      if (st.sort !== 'featured') u.set('sort', st.sort);
      var qs = u.toString();
      try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } catch (e) { }
    }
    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'cat') st.cats = $$('input[name=cat]:checked', form).map(function (i) { return i.value; });
      if (t.name === 'price') st.price = t.value;
      if (t.name === 'avail') st.avail = t.value;
      render();
    });
    $('[data-sort]').addEventListener('change', function (e) { st.sort = e.target.value; render(); });
    function clearAll() { st.cats = []; st.price = ''; st.avail = ''; st.q = ''; sync(); render(); }
    $$('[data-filters-reset]').forEach(function (b) { b.addEventListener('click', clearAll); });
    $('#chips').addEventListener('click', function (e) {
      var b = e.target.closest('[data-chip]'); if (!b) return;
      var k = b.getAttribute('data-chip'), v = b.getAttribute('data-val');
      if (k === 'cat') st.cats = st.cats.filter(function (c) { return c !== v; }); else st[k] = '';
      sync(); render();
    });
    // the header search stays on this page
    $$('.search').forEach(function (f) {
      f.addEventListener('submit', function (e) { e.preventDefault(); st.q = $('input', f).value.trim(); render(); grid.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    });
    // mobile filter drawer
    $$('[data-filters-open]').forEach(function (b) { b.addEventListener('click', function () { document.body.classList.add('filters-on', 'lock'); }); });
    $$('[data-filters-close]').forEach(function (b) { b.addEventListener('click', function () { document.body.classList.remove('filters-on', 'lock'); }); });
    sync(); render();
  }

  /* ---------- product page ---------- */
  function initPDP() {
    var box = $('#pdp'); if (!box) return;
    var p = byId(params.get('id') || '');
    if (!p) {
      box.outerHTML = '<div class="pdp-missing"><h1>We couldn’t find that design</h1><p class="muted">It may have sold out or the link is incomplete.</p><a class="btn btn-primary" href="shop.html">Browse all products</a></div>';
      return;
    }
    document.title = p.name + ' | ' + SHOP;
    var md = $('meta[name=description]'); if (md) md.setAttribute('content', p.short);
    var c = CATS[p.cat] || {};
    $('#pdp-crumbs').innerHTML = '<a href="index.html">Home</a><span aria-hidden="true">/</span><a href="shop.html">Shop</a><span aria-hidden="true">/</span><a href="shop.html?cat=' + p.cat + '">' + c.name + '</a><span aria-hidden="true">/</span><span>' + esc(p.name) + '</span>';
    var d = off(p), opt = defaultOpt(p), qty = 1;
    var views = [{ s: 1, o: p.pos, l: 'Full look' }, { s: 1.9, o: p.zoom[0], l: 'Work detail' }, { s: 2.7, o: p.zoom[1], l: 'Close-up' }];
    var thumbs = views.map(function (v, i) {
      return '<button type="button" data-view="' + i + '" aria-pressed="' + (i ? 'false' : 'true') + '" aria-label="' + v.l + '"><img src="' + img(p) + '" alt="" style="object-position:' + p.pos + ';transform:scale(' + v.s + ');transform-origin:' + v.o + '"><span>' + v.l + '</span></button>';
    }).join('');
    var optsHTML = '';
    if (p.options) {
      optsHTML = '<div class="opt-group"><p>' + esc(p.options.label) + ': <span data-opt-label>' + esc(opt) + '</span></p><div class="opt-chips">' +
        p.options.values.map(function (o) {
          var l = optLabel(o), a = optAdd(o);
          return '<label><input type="radio" name="opt" value="' + esc(l) + '"' + (l === opt ? ' checked' : '') + '><span>' + esc(l) + (a ? ' <small>+' + fmt(a) + '</small>' : '') + '</span></label>';
        }).join('') + '</div></div>';
    }
    var isService = p.cat === 'stitching';
    box.innerHTML =
      '<div class="gallery"><div class="thumbs">' + thumbs + '</div><div class="main-img" data-zoom><img src="' + img(p) + '" alt="' + esc(p.name) + '" style="object-position:' + p.pos + '"><span class="hint">Hover to zoom</span></div></div>' +
      '<div class="pdp-info">' +
      '<p class="eyebrow">' + c.name + (p.badge ? ' · ' + esc(p.badge) : '') + '</p>' +
      '<h1>' + esc(p.name) + '</h1>' +
      '<div class="pdp-price">' + (isService ? '<span class="muted">from</span>' : '') + '<b data-price>' + fmt(p.price) + '</b>' + (d ? '<s>' + fmt(p.mrp) + '</s><em>' + d + '% OFF</em>' : '') + '</div>' +
      '<p class="tax">Inclusive of all taxes. Pay at the studio or on delivery.</p>' +
      '<p class="status' + (p.ready ? ' ready' : '') + '">' + icon(p.ready ? 'check-c' : 'clock') + (p.ready ? 'Ready to take home' : 'Made to order, just for you') + '</p>' +
      '<p class="pdp-short">' + esc(p.short) + '</p>' + optsHTML +
      '<div class="buy"><div class="qty qty-lg"><button type="button" data-q="-1" aria-label="Decrease quantity">' + icon('minus') + '</button><span data-qv>1</span><button type="button" data-q="1" aria-label="Increase quantity">' + icon('plus') + '</button></div>' +
      '<button class="btn btn-primary" type="button" data-buy="add">' + icon('bag') + (isService ? 'Book this service' : 'Add to bag') + '</button>' +
      '<button class="wish-lg" type="button" data-wish="' + p.id + '" aria-pressed="false" aria-label="Save to wishlist">' + icon('heart') + '</button></div>' +
      '<button class="btn btn-gold btn-block" type="button" data-buy="now">Buy now</button>' +
      '<p style="margin:16px 0 0"><a class="ask-wa" href="#" data-ask-wa target="_blank" rel="noopener">' + icon('wa') + 'Ask about this design on WhatsApp</a></p>' +
      '<div class="pdp-perks"><div>' + icon('ruler') + 'Stitched to your measurements</div><div>' + icon('sparkle') + 'Hand-finished in our studio</div><div>' + icon('store') + 'Pickup or delivery</div></div>' +
      '<div class="acc">' +
      '<details open><summary>Product details' + icon('chev') + '</summary><div class="acc-bd"><ul>' + p.details.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div></details>' +
      '<details><summary>Fabric &amp; care' + icon('chev') + '</summary><div class="acc-bd"><p>' + esc(p.fabric) + '</p></div></details>' +
      '<details><summary>Stitching time &amp; delivery' + icon('chev') + '</summary><div class="acc-bd"><p>' + esc(p.time) + ' Collect from our studio on Mudiyanur Road, or ask us about courier delivery.</p></div></details>' +
      '</div></div>';

    var mainImg = $('.main-img img', box), cur = 0;
    function applyView(i) {
      cur = i; var v = views[i];
      mainImg.style.transformOrigin = v.o; mainImg.style.transform = 'scale(' + v.s + ')';
      $$('[data-view]', box).forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    }
    $$('[data-view]', box).forEach(function (b) { b.addEventListener('click', function () { applyView(+b.getAttribute('data-view')); }); });
    var zoom = $('[data-zoom]', box);
    if (window.matchMedia('(hover: hover)').matches) {
      zoom.addEventListener('mousemove', function (e) {
        var r = zoom.getBoundingClientRect();
        mainImg.style.transition = 'transform .25s ease';
        mainImg.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
        mainImg.style.transform = 'scale(2.1)';
      });
      zoom.addEventListener('mouseleave', function () { mainImg.style.transition = ''; applyView(cur); });
    } else { var h = $('.hint', zoom); if (h) h.textContent = 'Tap the thumbnails for close-ups'; }

    function updatePrice() {
      $('[data-price]', box).textContent = fmt(unitPrice(p, opt) * qty);
      var lab = $('[data-opt-label]', box); if (lab) lab.textContent = opt;
      var w = $('[data-ask-wa]', box);
      w.href = waLink('Hi ' + SHOP + ', I am interested in "' + p.name + '"' + (opt ? ' (' + p.options.label + ': ' + opt + ')' : '') + '. Is it available? ' + location.href);
    }
    box.addEventListener('change', function (e) { if (e.target.name === 'opt') { opt = e.target.value; updatePrice(); } });
    box.addEventListener('click', function (e) {
      var q = e.target.closest('[data-q]');
      if (q) { qty = Math.max(1, Math.min(20, qty + +q.getAttribute('data-q'))); $('[data-qv]', box).textContent = qty; updatePrice(); }
      var b = e.target.closest('[data-buy]');
      if (b) {
        addToCart(p.id, opt, qty);
        if (b.getAttribute('data-buy') === 'now') { location.href = 'checkout.html'; return; }
        toast('Added <b>' + esc(p.name) + '</b> to your bag'); openCart();
      }
    });
    updatePrice();
    // related
    var rel = $('#related');
    if (rel) {
      var same = P.filter(function (x) { return x.cat === p.cat && x.id !== p.id; });
      var others = P.filter(function (x) { return x.cat !== p.cat; });
      renderCards(rel, same.concat(others).slice(0, 4));
    }
  }

  /* ---------- cart page ---------- */
  function renderCartPage() {
    var el = $('#cart-page');
    if (!cart.length) { el.innerHTML = emptyBag('Looks like you haven’t added anything yet. Our bestsellers are a good place to start.'); return; }
    var t = totals();
    el.innerHTML = '<div class="cart-layout"><div class="cart-list">' + cart.map(function (l, i) { return lineHTML(l, i, false); }).join('') + '</div>' +
      '<aside class="summary"><h2>Order summary</h2>' +
      '<div class="sum-row"><span>Subtotal (' + t.qty + (t.qty > 1 ? ' items' : ' item') + ')</span><b>' + fmt(t.sub) + '</b></div>' +
      '<div class="sum-row"><span>Measurements &amp; trial</span><span class="free">Included</span></div>' +
      '<div class="sum-row"><span>Studio pickup</span><span class="free">Free</span></div>' +
      '<div class="sum-row total"><span>Total</span><b>' + fmt(t.sub) + '</b></div>' +
      '<a class="btn btn-primary" href="checkout.html">Proceed to checkout</a>' +
      '<a class="btn btn-wa" href="' + waLink(orderText()) + '" target="_blank" rel="noopener">' + icon('wa') + 'Order on WhatsApp</a>' +
      '<p class="note">' + icon('info') + '<span>No online payment. We call to confirm measurements and timing, then you pay at the studio or on delivery.</span></p>' +
      '</aside></div>';
  }
  function orderText(extra) {
    var lines = cart.map(function (l, i) { var p = byId(l.id); return (i + 1) + '. ' + p.name + (l.opt ? ' (' + l.opt + ')' : '') + ' x' + l.qty + ' = ' + fmt(unitPrice(p, l.opt) * l.qty); });
    return 'Hi ' + SHOP + ', I would like to order:\n' + lines.join('\n') + '\nTotal: ' + fmt(totals().sub) + (extra ? '\n' + extra : '');
  }

  /* ---------- checkout ---------- */
  var DELIVERY = { pickup: 0, home: 99 };
  function renderCheckoutSummary() {
    var el = $('#checkout-summary'), form = $('#checkout-form');
    if (!cart.length) {
      if (form && !form.hidden) { $('#checkout-wrap').innerHTML = emptyBag('Add a design to your bag to check out.'); }
      return;
    }
    var t = totals(), del = form ? (form.querySelector('input[name=delivery]:checked') || {}).value || 'pickup' : 'pickup';
    var fee = DELIVERY[del] || 0;
    el.innerHTML = '<h2>Your order</h2><div class="sum-items">' + cart.map(function (l) {
      var p = byId(l.id);
      return '<div class="sum-item"><img src="' + img(p) + '" alt="" style="object-position:' + p.pos + '"><div><b>' + esc(p.name) + '</b><small>' + (l.opt ? esc(l.opt) + ' · ' : '') + 'Qty ' + l.qty + '</small></div><span>' + fmt(unitPrice(p, l.opt) * l.qty) + '</span></div>';
    }).join('') + '</div>' +
      '<div class="sum-row"><span>Subtotal</span><b>' + fmt(t.sub) + '</b></div>' +
      '<div class="sum-row"><span>' + (del === 'home' ? 'Home delivery' : 'Studio pickup') + '</span>' + (fee ? '<b>' + fmt(fee) + '</b>' : '<span class="free">Free</span>') + '</div>' +
      '<div class="sum-row total"><span>Total</span><b>' + fmt(t.sub + fee) + '</b></div>' +
      '<p class="note">' + icon('info') + '<span>Pay at the studio or on delivery, by cash or UPI. Nothing is charged online.</span></p>';
  }
  function initCheckout() {
    var form = $('#checkout-form'); if (!form) return;
    form.addEventListener('change', function (e) {
      if (e.target.name === 'delivery') { var home = e.target.value === 'home'; $('#addr-fields').hidden = !home; $$('#addr-fields input').forEach(function (i) { i.required = home; }); renderCheckoutSummary(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var f = new FormData(form), del = f.get('delivery'), fee = DELIVERY[del] || 0;
      var no = 'RP' + String(Date.now()).slice(-6);
      var items = cart.slice(), t = totals();
      var who = f.get('name') + ', ' + f.get('phone') + (del === 'home' ? '\nDeliver to: ' + [f.get('address'), f.get('town'), f.get('pin')].filter(Boolean).join(', ') : '\nStudio pickup');
      var msg = orderText('Order no: ' + no + '\nName: ' + who + (fee ? '\nDelivery: ' + fmt(fee) : '') + '\nPayment: ' + (f.get('pay') === 'upi' ? 'UPI after confirmation' : 'Pay at studio / on delivery') + (f.get('notes') ? '\nNotes: ' + f.get('notes') : ''));
      var html = '<div class="confirm"><div class="tick">' + icon('check') + '</div><p class="script">Thank you, ' + esc(f.get('name').split(' ')[0]) + '!</p><h1>Your order is placed</h1><p class="order-no">Order ' + no + '</p>' +
        '<p class="muted">We’ll call you on <b>' + esc(f.get('phone')) + '</b> to confirm measurements, design details and the ready date. To speed things up, send this order to us on WhatsApp.</p>' +
        '<div class="sum-items">' + items.map(function (l) { var p = byId(l.id); return '<div class="sum-item"><img src="' + img(p) + '" alt="" style="object-position:' + p.pos + '"><div><b>' + esc(p.name) + '</b><small>' + (l.opt ? esc(l.opt) + ' · ' : '') + 'Qty ' + l.qty + '</small></div><span>' + fmt(unitPrice(p, l.opt) * l.qty) + '</span></div>'; }).join('') + '</div>' +
        '<div class="sum-row total"><span>Total to pay' + (fee ? ' (incl. delivery)' : '') + '</span><b>' + fmt(t.sub + fee) + '</b></div>' +
        '<div class="btns"><a class="btn btn-wa" href="' + waLink(msg) + '" target="_blank" rel="noopener">' + icon('wa') + 'Send order on WhatsApp</a><a class="btn btn-ghost" href="shop.html">Continue shopping</a></div></div>';
      cart = []; saveCart();
      $('#checkout-wrap').innerHTML = html;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- wishlist page ---------- */
  function renderWishlist() {
    var g = $('#wish-grid'), empty = $('#wish-empty');
    var list = wish.map(byId).filter(Boolean);
    empty.hidden = !!list.length; g.hidden = !list.length;
    var html = list.map(cardHTML).join('');
    if (g.getAttribute('data-sig') !== wish.join()) { g.innerHTML = html; g.setAttribute('data-sig', wish.join()); reveal(g); }
  }

  /* ---------- form validation & enquiry forms ---------- */
  function validate(form) {
    var ok = true, first = null;
    $$('.field', form).forEach(function (f) {
      var i = $('input,select,textarea', f); if (!i || i.closest('[hidden]')) { f.classList.remove('err'); return; }
      var v = (i.value || '').trim(), bad = false;
      if (i.required && !v) bad = true;
      if (!bad && i.type === 'tel' && v && !/^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/.test(v)) bad = true;
      if (!bad && i.name === 'pin' && v && !/^\d{6}$/.test(v)) bad = true;
      f.classList.toggle('err', bad);
      if (bad) { ok = false; if (!first) first = i; }
    });
    if (first) first.focus();
    return ok;
  }
  $$('.enquiry-form').forEach(function (form) {
    var pre = form.getAttribute('data-service') || params.get('service');
    var sel = $('select[name=service]', form);
    if (pre && sel) $$('option', sel).forEach(function (o) { if (o.value === pre) sel.value = pre; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var f = new FormData(form), name = f.get('name').trim(), svc = sel ? sel.options[sel.selectedIndex].text : 'General';
      var msg = 'Hi ' + SHOP + ', this is ' + name + ' (' + f.get('phone') + ').\nService: ' + svc + (f.get('date') ? '\nPreferred date: ' + f.get('date') : '') + (f.get('message') ? '\n' + f.get('message') : '');
      var card = form.closest('.form-card') || form.parentNode;
      card.innerHTML = '<div class="success"><div class="tick">' + icon('check') + '</div><p class="script">Thank you, ' + esc(name.split(' ')[0]) + '!</p><h3>We’ve got your enquiry</h3>' +
        '<p>Our team will call you on <b>' + esc(f.get('phone')) + '</b> about <b>' + esc(svc) + '</b>. For a faster reply, send the same message on WhatsApp.</p>' +
        '<div class="btns"><a class="btn btn-wa" href="' + waLink(msg) + '" target="_blank" rel="noopener">' + icon('wa') + 'Send on WhatsApp</a><a class="btn btn-ghost" href="shop.html">Browse the shop</a></div></div>';
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    $$('input,select,textarea', form).forEach(function (i) { i.addEventListener('input', function () { var f = i.closest('.field'); if (f) f.classList.remove('err'); }); });
  });

  /* ---------- hero slider ---------- */
  $$('[data-slider]').forEach(function (s) {
    var slides = $$('.hero-slide', s), dots = $('.hero-dots', s), i = 0, timer;
    if (slides.length < 2) return;
    dots.innerHTML = slides.map(function (_, j) { return '<button type="button" aria-label="Show slide ' + (j + 1) + '"></button>'; }).join('');
    var db = $$('button', dots);
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (el, j) { el.classList.toggle('on', j === i); el.setAttribute('aria-hidden', j === i ? 'false' : 'true'); $$('a,button', el).forEach(function (a) { a.tabIndex = j === i ? 0 : -1; }); });
      db.forEach(function (b, j) { b.classList.toggle('on', j === i); });
    }
    function play() { stop(); timer = setInterval(function () { go(i + 1); }, 6500); }
    function stop() { clearInterval(timer); }
    db.forEach(function (b, j) { b.addEventListener('click', function () { go(j); play(); }); });
    var pv = $('.prev', s), nx = $('.next', s);
    if (pv) pv.addEventListener('click', function () { go(i - 1); play(); });
    if (nx) nx.addEventListener('click', function () { go(i + 1); play(); });
    s.addEventListener('mouseenter', stop); s.addEventListener('mouseleave', play);
    s.addEventListener('focusin', stop);
    var x0 = null;
    s.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    s.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) { go(i + (dx < 0 ? 1 : -1)); play(); } x0 = null; });
    go(0);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play();
  });

  /* ---------- top bar ticker ---------- */
  $$('[data-ticker]').forEach(function (t) {
    var items = $$('p', t), k = 0; if (items.length < 2) return;
    setInterval(function () { items[k].classList.remove('on'); k = (k + 1) % items.length; items[k].classList.add('on'); }, 4200);
  });

  /* ---------- mobile nav ---------- */
  function navOpen(on) {
    document.body.classList.toggle('nav-on', on); document.body.classList.toggle('lock', on);
    $$('[data-nav-open]').forEach(function (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
  }
  $$('[data-nav-open]').forEach(function (b) { b.addEventListener('click', function () { navOpen(true); }); });
  $$('[data-nav-close]').forEach(function (b) { b.addEventListener('click', function () { navOpen(false); }); });

  /* ---------- global clicks ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = t.closest('[data-add]');
    if (a) { var p = byId(a.getAttribute('data-add')); addToCart(p.id); toast('Added <b>' + esc(p.name) + '</b> to your bag'); openCart(); return; }
    var w = t.closest('[data-wish]'); if (w) { toggleWish(w.getAttribute('data-wish')); return; }
    if (t.closest('[data-cart-open]')) { openCart(); return; }
    if (t.closest('[data-cart-close]')) { closeCart(); return; }
    var inc = t.closest('[data-inc]'); if (inc) { var n = +inc.getAttribute('data-inc'); setQty(n, cart[n].qty + 1); return; }
    var dec = t.closest('[data-dec]'); if (dec) { var m = +dec.getAttribute('data-dec'); setQty(m, cart[m].qty - 1); return; }
    var rm = t.closest('[data-remove]'); if (rm) { removeLine(+rm.getAttribute('data-remove')); return; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeCart(); navOpen(false); document.body.classList.remove('filters-on'); }
  });

  /* course "Enquire" buttons prefill the enquiry form */
  $$('[data-course]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = $('.enquiry-form'); if (!f) return;
      var s = $('select[name=service]', f), m = $('textarea[name=message]', f);
      if (s) s.value = 'classes';
      if (m) m.value = 'I would like to join the ' + b.getAttribute('data-course') + ' course. Please share the fees and the next batch timings.';
    });
  });

  /* WhatsApp links with a prefilled message */
  $$('[data-wa]').forEach(function (a) { a.href = waLink(a.getAttribute('data-wa')); });

  /* sticky header shadow */
  var hdr = $('#hdr');
  if (hdr) { var onS = function () { hdr.classList.toggle('scrolled', window.scrollY > 40); }; window.addEventListener('scroll', onS, { passive: true }); onS(); }

  $$('[data-year]').forEach(function (y) { y.textContent = new Date().getFullYear(); });

  initShop(); initPDP(); initCheckout();
  refresh(); reveal(document);
})();

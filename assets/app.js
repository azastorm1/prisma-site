/* PRISMA — интерактив сайта. Чистый JavaScript, без библиотек. */
(function () {
  'use strict';

  // ---------- НАСТРОЙКИ МАГАЗИНА ----------
  // Telegram-аккаунт, куда приходят заказы из корзины: юзернейм без @ (например: prisma_uz)
  var TELEGRAM = 'user4013530';

  // ---------- ТОВАРЫ (замените на свои) ----------
  // id    — короткое латинское имя товара, должно быть уникальным
  // k     — вид 3D-модели: watch, glasses, ring, bag
  // price — цена в сумах числом, например 1250000. Пока стоит null, на сайте видно «[ЦЕНА]».
  // Артикулы идут по порядку списка: первый товар — PR-001, второй — PR-002 и т. д.
  var PRODUCTS = [
    { id: 'meridian-40', name: 'Meridian 40', cat: 'Часы', k: 'watch', price: null, text: 'Часы на каждый день. Описание товара замените своим.' },
    { id: 'prism-ring', name: 'Prism Ring', cat: 'Украшения', k: 'ring', price: null, text: 'Кольцо с переливающимся камнем.' },
    { id: 'meridian-steel', name: 'Meridian Steel', cat: 'Часы', k: 'watch', price: null, text: 'Стальной браслет и лаконичный циферблат.' },
    { id: 'halo-round', name: 'Halo Round', cat: 'Очки', k: 'glasses', price: null, text: 'Круглая оправа для города и путешествий.' },
    { id: 'spectra', name: 'Spectra', cat: 'Украшения', k: 'ring', price: null, text: 'Тонкое кольцо на каждый день.' },
    { id: 'nova-square', name: 'Nova Square', cat: 'Очки', k: 'glasses', price: null, text: 'Квадратная оправа с характером.' },
    { id: 'cube-mini', name: 'Cube Mini', cat: 'Сумки', k: 'bag', price: null, text: 'Компактная сумка: телефон, ключи, карта.' },
    { id: 'cube-midi', name: 'Cube Midi', cat: 'Сумки', k: 'bag', price: null, text: 'Чуть больше места, та же геометрия.' },
    { id: 'luna-clutch', name: 'Luna Clutch', cat: 'Сумки', k: 'bag', price: null, text: 'Вечерний клатч с мягкой ручкой.' }
  ];
  // Товары на полках цифровой витрины: 9 штук, по 3 на полку, сверху вниз
  var SHELF = ['meridian-40', 'prism-ring', 'meridian-steel', 'halo-round', 'spectra', 'nova-square', 'cube-mini', 'cube-midi', 'luna-clutch'];
  // Товары в карусели «Капсулы сезона» и в каталоге «Хиты продаж»
  var CATALOG = ['meridian-40', 'halo-round', 'prism-ring', 'cube-mini', 'meridian-steel', 'spectra'];

  var FILTERS = [['all', 'Все'], ['Часы', 'Часы'], ['Очки', 'Очки'], ['Украшения', 'Украшения'], ['Сумки', 'Сумки']];
  var MARQUEE = '  3D-модель каждой вещи  ✳  AR-примерка  ✳  Часы  ✳  Очки  ✳  Украшения  ✳  Сумки  ✳  Доставка по Узбекистану  ✳';

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var money = function (n) { return n == null ? '[ЦЕНА] сум' : Number(n).toLocaleString('ru-RU') + ' сум'; };

  var BY_ID = {};
  PRODUCTS.forEach(function (p, i) { p.code = 'PR-' + String(i + 1).padStart(3, '0'); BY_ID[p.id] = p; });
  var pick = function (ids) { return ids.map(function (id) { return BY_ID[id]; }).filter(Boolean); };

  // ---------- 3D-МОДЕЛИ ТОВАРОВ (CSS 3D) ----------
  function model(k) {
    var p;
    if (k === 'ring') p =
      '<span style="inset:20px;border-radius:50%;border:16px solid #D9B46A;transform:rotateX(62deg)"></span>' +
      '<span class="holo" style="left:64px;top:4px;width:32px;height:32px;transform:rotateZ(45deg)"></span>';
    else if (k === 'watch') p =
      '<span style="left:52px;top:-30px;width:56px;height:220px;border-radius:14px;background:#1A1C24"></span>' +
      '<span style="inset:22px;border-radius:50%;border:9px solid #B8BCC6;background:#0A0B0F;transform:translateZ(14px)"></span>' +
      '<span style="left:79px;top:44px;width:3px;height:38px;background:#2D5BFF;transform:translateZ(16px)"></span>';
    else if (k === 'glasses') p =
      '<span style="left:0;top:50px;width:70px;height:60px;border-radius:50%;border:7px solid #0A0B0F;background:rgba(45,91,255,.25)"></span>' +
      '<span style="right:0;top:50px;width:70px;height:60px;border-radius:50%;border:7px solid #0A0B0F;background:rgba(45,91,255,.25)"></span>' +
      '<span style="left:66px;top:66px;width:28px;height:6px;background:#0A0B0F"></span>';
    else p =
      '<span style="left:30px;top:6px;width:100px;height:70px;border-radius:50px 50px 0 0;border:8px solid #2D5BFF;border-bottom:none"></span>' +
      '<span style="left:10px;top:60px;width:140px;height:100px;border-radius:18px;background:#1A1C24;transform:translateZ(10px)"></span>';
    return '<span class="model spin">' + p + '</span>';
  }

  // ---------- ПЕРВЫЙ ЭКРАН: капсула и подписи ----------
  var capsule = '';
  for (var i = 0; i < 12; i++) {
    capsule += '<div style="position:absolute;left:110px;top:0;width:80px;height:380px;transform:rotateY(' + i * 30 + 'deg) translateZ(150px);background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.12) 40%,rgba(255,255,255,.3));border-left:1px solid rgba(45,91,255,.18)"></div>';
  }
  $('capsule').insertAdjacentHTML('afterbegin', capsule);

  $('callouts').innerHTML = [
    { x: '2%', y: 150, k: 'Модель', v: 'Meridian 40', dir: 'row' },
    { x: '2%', y: 420, k: 'Скан', v: '3D · 360°', dir: 'row' },
    { x: '62%', y: 290, k: 'AR', v: 'примерка на руке', dir: 'row-reverse' }
  ].map(function (c) {
    return '<div class="mono" style="position:absolute;left:' + c.x + ';top:' + c.y + 'px;display:flex;align-items:center;gap:10px;flex-direction:' + c.dir + '">' +
      '<span style="padding:8px 12px;border-radius:8px;background:#FFFFFF;border:1px solid #DCE0E8;font-size:12px;line-height:1.5;box-shadow:0 8px 20px rgba(20,30,70,.08)"><span style="color:#2D5BFF">' + c.k + '</span><br>' + c.v + '</span>' +
      '<span style="width:60px;height:1px;background:#2D5BFF"></span>' +
      '<span style="width:8px;height:8px;border-radius:4px;border:2px solid #2D5BFF;background:#FFFFFF"></span></div>';
  }).join('');

  $('marquee').textContent = MARQUEE + MARQUEE;

  // ---------- ЦИФРОВАЯ ВИТРИНА ----------
  var stand = $('stand');
  var SHELF_Y = [200, 400, 600];
  var shelf = pick(SHELF).slice(0, 9);
  var shelvesHtml = SHELF_Y.slice(0, 2).map(function (y) {
    return '<div style="position:absolute;left:0;top:' + y + 'px;width:900px;height:300px;transform-origin:50% 0;transform:rotateX(-90deg);background:linear-gradient(0deg,rgba(45,91,255,.16),rgba(255,255,255,.7) 60%);border-top:1px solid rgba(45,91,255,.5)"></div>' +
      '<div style="position:absolute;left:0;top:' + y + 'px;width:900px;height:8px;background:#2D5BFF;box-shadow:0 -6px 30px rgba(45,91,255,.6)"></div>';
  }).join('');
  var itemsHtml = shelf.map(function (p, i) {
    var x = 70 + (i % 3) * 300, top = SHELF_Y[Math.floor(i / 3)] - 160;
    return '<button class="shelf-item" data-i="' + i + '" aria-label="' + esc(p.name) + '" aria-pressed="false" style="position:absolute;left:' + x + 'px;top:' + top + 'px;width:160px;height:160px;padding:0;border:none;background:transparent;cursor:pointer;transform:translateZ(-150px);transition:transform .5s cubic-bezier(.3,1.6,.5,1)">' +
      '<span class="beam" aria-hidden="true" style="position:absolute;left:-30px;top:-40px;width:220px;height:200px;clip-path:polygon(44% 0,56% 0,100% 100%,0 100%)"></span>' +
      '<span class="disc" aria-hidden="true" style="position:absolute;left:10px;top:90px;width:140px;height:140px;border-radius:50%;transform:rotateX(90deg)"></span>' +
      '<span style="position:absolute;left:10px;top:4px;width:140px;height:140px;transform:scale(.78)">' + model(p.k) + '</span>' +
      '<span class="tag mono" style="position:absolute;left:0;right:0;top:172px;font-size:12px;text-align:center">' + esc(p.code) + ' · ' + esc(p.name) + '</span>' +
      '</button>';
  }).join('');
  stand.children[3].insertAdjacentHTML('afterend', shelvesHtml + itemsHtml);

  function select(sel) {
    stand.querySelectorAll('.shelf-item').forEach(function (b) {
      var on = +b.dataset.i === sel;
      b.setAttribute('aria-pressed', on);
      b.style.transform = 'translateZ(-150px) translateY(' + (on ? -26 : 0) + 'px)';
      b.querySelector('.beam').style.background = 'linear-gradient(180deg,' + (on ? 'rgba(45,91,255,.35)' : 'rgba(45,91,255,.07)') + ' 0%,rgba(45,91,255,0) 100%)';
      var d = b.querySelector('.disc');
      d.style.border = '1px solid ' + (on ? '#2D5BFF' : 'rgba(45,91,255,.25)');
      d.style.background = 'radial-gradient(circle,' + (on ? 'rgba(45,91,255,.55)' : 'rgba(45,91,255,.12)') + ' 0%,rgba(45,91,255,0) 70%)';
      var t = b.querySelector('.tag');
      t.style.color = on ? '#2D5BFF' : '#6A7080';
      t.style.transform = 'translateZ(150px) translateY(' + (on ? 26 : 0) + 'px)';
    });
    var p = shelf[sel];
    $('selCode').textContent = p.code;
    $('selName').textContent = p.name;
    $('selText').textContent = p.text;
    $('selCat').textContent = p.cat;
    $('selShelf').textContent = Math.floor(sel / 3) + 1;
    $('selPrice').textContent = money(p.price);
    $('selAdd').dataset.id = p.id;
  }
  stand.addEventListener('click', function (e) {
    var b = e.target.closest('.shelf-item');
    if (b) select(+b.dataset.i);
  });
  select(1);

  var stage = $('stage');
  var setTilt = function (rx, ry) { stand.style.transform = 'translateZ(-120px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)'; };
  stage.addEventListener('mousemove', function (e) {
    var r = stage.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    setTilt(-y * 14, x * 30);
  });
  stage.addEventListener('mouseleave', function () { setTilt(-4, -12); });

  // ---------- 3D-КАРУСЕЛЬ ----------
  var catalog = pick(CATALOG);
  var ring = $('carousel'), n = catalog.length, idx = 0;
  ring.innerHTML = catalog.map(function (p, i) {
    return '<div class="pod" style="position:absolute;inset:0;transform:rotateY(' + i * (360 / n) + 'deg) translateZ(440px);border-radius:130px;background:linear-gradient(180deg,rgba(255,255,255,.95),rgba(232,236,244,.9));border:2px solid #FFFFFF;box-shadow:0 30px 60px rgba(20,30,70,.12);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:48px 20px 40px">' +
      '<div style="height:200px;width:100%;perspective:700px;display:grid;place-items:center;transform-style:flat">' + model(p.k) + '</div>' +
      '<div><div class="mono" style="font-size:12px;color:#6A7080">' + esc(p.cat) + '</div><div style="margin-top:6px;font-weight:800;font-size:22px">' + esc(p.name) + '</div></div></div>';
  }).join('');
  function go(d) {
    idx += d;
    var a = ((idx % n) + n) % n;
    ring.style.transform = 'translateZ(-440px) rotateY(' + (-idx * 360 / n) + 'deg)';
    ring.querySelectorAll('.pod').forEach(function (el, i) { el.style.borderColor = i === a ? '#2D5BFF' : '#FFFFFF'; });
    $('counter').textContent = pad(a + 1) + ' / ' + pad(n);
  }
  var timer = setInterval(function () { go(1); }, 3500);
  var restart = function () { clearInterval(timer); timer = setInterval(function () { go(1); }, 3500); };
  $('prev').addEventListener('click', function () { go(-1); restart(); });
  $('next').addEventListener('click', function () { go(1); restart(); });
  go(0);

  // ---------- КАТАЛОГ С ФИЛЬТРОМ ----------
  var filter = 'all';
  $('filters').innerHTML = FILTERS.map(function (f) {
    return '<button class="btn-filter" data-f="' + f[0] + '" aria-pressed="' + (f[0] === filter) + '">' + f[1] + '</button>';
  }).join('');
  function renderGrid() {
    $('grid').innerHTML = catalog.filter(function (p) { return filter === 'all' || p.cat === filter; }).map(function (p) {
      return '<article class="tilt" style="border-radius:28px;background:#FFFFFF;border:1px solid #DCE0E8;overflow:hidden">' +
        '<div style="position:relative;height:260px;perspective:800px;transform-style:flat;display:grid;place-items:center;background-color:#F4F6FA;background-image:radial-gradient(#D3D8E3 1px,transparent 1px);background-size:18px 18px">' +
        '<span class="mono" style="position:absolute;left:16px;top:14px;font-size:11px;color:#6A7080">3D · 360°</span>' +
        '<span class="mono" style="position:absolute;right:16px;top:14px;padding:4px 8px;border-radius:6px;background:#2D5BFF;color:#FFFFFF;font-size:11px">AR</span>' +
        model(p.k) + '</div>' +
        '<div style="padding:20px 24px 24px"><span class="mono" style="font-size:12px;color:#6A7080">' + esc(p.cat) + '</span>' +
        '<h3 style="margin:6px 0 0;font-size:22px;font-weight:800">' + esc(p.name) + '</h3>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px"><span style="font-size:18px;font-weight:800">' + money(p.price) + '</span>' +
        '<button type="button" class="add-to-cart" data-id="' + esc(p.id) + '" aria-label="Добавить в корзину: ' + esc(p.name) + '" style="width:48px;height:48px;border-radius:24px;border:none;background:#0A0B0F;color:#FFFFFF;display:grid;place-items:center;cursor:pointer"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>' +
        '</div></div></article>';
    }).join('');
  }
  $('filters').addEventListener('click', function (e) {
    var b = e.target.closest('.btn-filter');
    if (!b) return;
    filter = b.dataset.f;
    this.querySelectorAll('.btn-filter').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    renderGrid();
  });
  renderGrid();

  // ---------- КОРЗИНА ----------
  // Хранится в браузере покупателя (localStorage): { id товара: количество }
  var CART_KEY = 'prisma-cart';
  var cart = (function () {
    try {
      var c = JSON.parse(localStorage.getItem(CART_KEY));
      if (!c || typeof c !== 'object' || Array.isArray(c)) return {};
      Object.keys(c).forEach(function (id) {
        var q = Math.floor(c[id]);
        if (BY_ID[id] && q > 0) c[id] = Math.min(q, 99); else delete c[id];
      });
      return c;
    } catch (e) { return {}; }
  })();
  var tg = TELEGRAM.trim().replace(/^@/, '');
  var tgReady = /^[A-Za-z0-9_]{5,32}$/.test(tg);

  function cartLines() {
    return Object.keys(cart).map(function (id) { return { p: BY_ID[id], q: cart[id] }; });
  }
  function lineSum(l) { return l.p.price == null ? null : l.p.price * l.q; }
  function cartTotal(ls) {
    var unknown = ls.some(function (l) { return l.p.price == null; });
    return unknown ? null : ls.reduce(function (s, l) { return s + l.p.price * l.q; }, 0);
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* приватный режим — корзина живёт до перезагрузки */ }
    renderCart();
  }
  function setQty(id, q) {
    if (q > 0) cart[id] = Math.min(q, 99); else delete cart[id];
    saveCart();
  }

  function renderCart() {
    var ls = cartLines();
    $('cartCount').textContent = ls.reduce(function (s, l) { return s + l.q; }, 0);
    $('cartEmpty').hidden = ls.length > 0;
    $('cartList').hidden = $('cartFoot').hidden = ls.length === 0;
    $('cartList').innerHTML = ls.map(function (l) {
      var id = esc(l.p.id), name = esc(l.p.name);
      return '<li class="cart-line">' +
        '<span class="cart-thumb" aria-hidden="true"><span>' + model(l.p.k) + '</span></span>' +
        '<div><div class="mono cart-meta">' + esc(l.p.code) + ' · ' + esc(l.p.cat) + '</div><div class="cart-name">' + name + '</div></div>' +
        '<button type="button" class="cart-del" data-act="del" data-id="' + id + '" aria-label="Удалить ' + name + '">×</button>' +
        '<div class="cart-qty" role="group" aria-label="Количество: ' + name + '">' +
          '<button type="button" data-act="dec" data-id="' + id + '" aria-label="Меньше">−</button>' +
          '<span>' + l.q + '</span>' +
          '<button type="button" data-act="inc" data-id="' + id + '" aria-label="Больше">+</button></div>' +
        '<div class="cart-sum">' + money(lineSum(l)) + '</div>' +
        '</li>';
    }).join('');
    $('cartTotal').textContent = money(cartTotal(ls));
    updateOrderLink();
  }

  // открытие / закрытие
  var drawer = $('cart'), overlay = $('cartOverlay'), opener = $('cartOpen');
  function openCart() {
    drawer.classList.add('open'); overlay.classList.add('open');
    opener.setAttribute('aria-expanded', 'true');
    document.documentElement.style.overflow = 'hidden';
    $('cartClose').focus();
  }
  function closeCart() {
    if (!drawer.classList.contains('open')) return;
    drawer.classList.remove('open'); overlay.classList.remove('open');
    opener.setAttribute('aria-expanded', 'false');
    document.documentElement.style.overflow = '';
    opener.focus();
  }
  opener.addEventListener('click', openCart);
  $('cartClose').addEventListener('click', closeCart);
  overlay.addEventListener('click', closeCart);
  $('cartToCatalog').addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCart(); });
  drawer.addEventListener('keydown', function (e) {   // Tab не уходит за пределы открытой корзины
    if (e.key !== 'Tab') return;
    var f = [].filter.call(drawer.querySelectorAll('button, a[href], textarea'), function (el) { return !el.disabled && el.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  // добавление из витрины и каталога
  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.add-to-cart');
    var p = b && BY_ID[b.dataset.id];
    if (!p) return;
    setQty(p.id, (cart[p.id] || 0) + 1);
    toast(p.name + ' — в корзине');
  });

  // +, −, удалить
  $('cartList').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-act]');
    if (!b) return;
    var id = b.dataset.id, act = b.dataset.act, q = cart[id] || 0;
    setQty(id, act === 'inc' ? q + 1 : act === 'dec' ? q - 1 : 0);
    // список перерисован — возвращаем фокус на ту же кнопку (или на «Закрыть», если строки больше нет)
    var again = $('cartList').querySelector('button[data-act="' + act + '"][data-id="' + CSS.escape(id) + '"]');
    (again || $('cartClose')).focus();
  });
  $('cartClear').addEventListener('click', function () {
    cart = {};
    saveCart();
    $('cartClose').focus();
  });

  // заказ в Telegram: открывается чат магазина с готовым текстом заказа
  function orderText() {
    var ls = cartLines();
    var out = ['Здравствуйте! Хочу оформить заказ на сайте PRISMA:', ''];
    ls.forEach(function (l, i) { out.push((i + 1) + '. ' + l.p.name + ' (' + l.p.code + ') × ' + l.q + ' — ' + money(lineSum(l))); });
    out.push('', 'Итого: ' + money(cartTotal(ls)));
    var note = $('cartNote').value.trim();
    if (note) out.push('Комментарий: ' + note);
    return out.join('\n');
  }
  // «Оформить» — обычная ссылка с актуальным текстом заказа: браузер открывает её сам,
  // поэтому её не блокируют ни защита от всплывающих окон, ни встроенные браузеры приложений
  function updateOrderLink() {
    if (tgReady) $('cartOrder').href = 'https://t.me/' + tg + '?text=' + encodeURIComponent(orderText());
  }
  if (!tgReady) {
    $('cartOrder').setAttribute('aria-disabled', 'true');
    $('cartHint').textContent = 'Контакт для заказов ещё не указан';
  }
  $('cartNote').addEventListener('input', updateOrderLink);
  $('cartOrder').addEventListener('click', function () {
    if (!tgReady) return;
    // копия текста в буфер — на случай, если приложение Telegram не подставит его само
    try {
      navigator.clipboard.writeText(orderText()).then(function () {
        $('cartHint').textContent = 'Текст заказа скопирован — если чат открылся пустым, просто вставьте его.';
      }, function () {});
    } catch (e) { /* буфер обмена недоступен — ссылка всё равно откроется */ }
  });
  if (tgReady) {
    var tgLink = $('tgLink');
    tgLink.href = 'https://t.me/' + tg;
    tgLink.target = '_blank';
    tgLink.rel = 'noopener';
  }
  renderCart();

  // ---------- ПОДПИСКА (подключите свой обработчик) ----------
  $('subscribe').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = this.querySelector('button');
    btn.textContent = 'Готово!';
  });
})();

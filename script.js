const burger = document.getElementById('burger');
const nav = document.getElementById('nav');

burger.addEventListener('click', function () {
  nav.classList.toggle('open');
});

nav.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', function () {
    nav.classList.remove('open');
  });
});

// ===== Форма заявки =====
const form = document.getElementById('order-form');
const choice = document.getElementById('messenger-choice');
const preview = document.getElementById('message-preview');
const fallback = document.getElementById('fallback');
const formError = document.getElementById('form-error');
let currentMessage = '';

document.getElementById('f-date').min = new Date().toISOString().split('T')[0];
document.getElementById('fb-phone').href = 'tel:' + SETTINGS.phone;
document.getElementById('fb-insta').href = SETTINGS.instagram;

function formatDate(value) {
  if (!value) return '';
  const p = value.split('-');
  return p[2] + '.' + p[1] + '.' + p[0];
}

function buildMessage() {
  const type = form.elements['type'].value;
  const date = formatDate(form.elements['date'].value);
  const wishes = form.elements['wishes'].value.trim();
  const budget = form.elements['budget'].value.trim();
  const phone = form.elements['phone'].value.trim();

  let text = 'Здравствуйте! Хочу подобрать композицию из шаров.\n';
  text += 'Тип праздника: ' + type + '.\n';
  if (date) text += 'Дата мероприятия: ' + date + '.\n';
  text += 'Пожелания: ' + wishes + '.\n';
  if (budget) text += 'Бюджет: ' + budget + ' BYN.\n';
  text += 'Телефон: ' + phone + '.\n';
  text += 'Помогите, пожалуйста, подобрать композицию!';
  return text;
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

form.addEventListener('submit', function (e) {
  e.preventDefault();
  formError.hidden = true;

  if (!form.elements['type'].value) {
    showError('Выберите тип праздника');
    return;
  }
  if (form.elements['wishes'].value.trim() === '') {
    showError('Напишите, какие шары Вы хотите');
    return;
  }
  const digits = form.elements['phone'].value.replace(/\D/g, '');
  if (digits.length < 9) {
    showError('Введите номер телефона');
    return;
  }

  currentMessage = buildMessage();
  preview.textContent = currentMessage;
  fallback.hidden = true;
  choice.hidden = false;
  choice.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

function copyText(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(function () {});
  }
}

function openMessenger(kind) {
  copyText(currentMessage);
  const text = encodeURIComponent(currentMessage);
  let url = '';

  if (kind === 'viber' && SETTINGS.viberNumber) {
    url = 'viber://chat?number=' + encodeURIComponent(SETTINGS.viberNumber) + '&draft=' + text;
  }
  if (kind === 'telegram' && SETTINGS.telegramUsername) {
    url = 'https://t.me/' + SETTINGS.telegramUsername + '?text=' + text;
  }

  if (url) {
    window.location.href = url;
  } else {
    fallback.hidden = false;
  }
}

document.getElementById('btn-viber').addEventListener('click', function () {
  openMessenger('viber');
});
document.getElementById('btn-telegram').addEventListener('click', function () {
  openMessenger('telegram');
});

// ===== Плавающая кнопка =====
const floatBtn = document.getElementById('float-btn');
const orderSection = document.getElementById('order');

if ('IntersectionObserver' in window) {
  new IntersectionObserver(function (entries) {
    floatBtn.classList.toggle('hidden', entries[0].isIntersecting);
  }).observe(orderSection);
}

// ===== Крупный просмотр фото =====
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
document.querySelectorAll('.gallery-item').forEach(function (img) {
  img.addEventListener('click', function () {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.hidden = false;
  });
});
lightbox.addEventListener('click', function () { lightbox.hidden = true; });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lightbox.hidden = true; });

// ===== Название карточки каталога попадает в заявку =====
document.querySelectorAll('#catalog .btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    const card = btn.closest('.card');
    const title = card ? card.querySelector('h3') : null;
    const wishes = document.getElementById('f-wishes');
    if (title && wishes) {
      wishes.value = 'Интересует: ' + title.textContent.trim() + '. ';
    }
  });
});

// ===== Праздник из карточки попадает в заявку =====
const typeMap = {
  'День рождения': 'День рождения',
  'Юбилей': 'Юбилей',
  'Свадьба': 'Свадьба',
  'Выписка из роддома': 'Выписка из роддома',
  'Детский праздник': 'Детский праздник',
  'Корпоратив': 'Корпоратив',
  'Выпускной': 'Выпускной',
  'Другое мероприятие': 'Другое мероприятие'
};
document.querySelectorAll('#occasions .card').forEach(function (card) {
  card.style.cursor = 'pointer';
  card.addEventListener('click', function () {
    const title = card.querySelector('h3');
    const select = document.getElementById('f-type');
    const order = document.getElementById('order');
    if (title && select) {
      const value = typeMap[title.textContent.trim()];
      if (value) select.value = value;
    }
    if (order) order.scrollIntoView({ behavior: 'smooth' });
  });
});

document.querySelectorAll('#catalog .card img.photo').forEach(function (img) {
  img.style.cursor = 'zoom-in';
  img.addEventListener('click', function () {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.hidden = false;
  });
});

(function () {
  var select = document.getElementById('f-type');
  if (!select || !window.matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)').matches) return;
  var wrap = document.createElement('div');
  wrap.className = 'cs-wrap';
  select.parentNode.insertBefore(wrap, select);
  wrap.appendChild(select);
  select.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;pointer-events:none;';
  select.tabIndex = -1;
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'cs-btn';
  var list = document.createElement('ul');
  list.className = 'cs-list';
  list.hidden = true;
  wrap.appendChild(btn);
  wrap.appendChild(list);
  function sync() {
    var o = select.options[select.selectedIndex];
    btn.textContent = o ? o.textContent : '';
    btn.classList.toggle('cs-placeholder', !!(o && o.disabled));
    Array.prototype.forEach.call(list.children, function (li) {
      li.classList.toggle('active', !!(o && li.textContent === o.textContent));
    });
  }
  var anim = null;
  function slide(open) {
    if (anim) anim.cancel();
    list.style.overflow = 'hidden';
    if (open) {
      list.hidden = false;
      var h = list.offsetHeight;
      anim = list.animate({ height: ['0px', h + 'px'], opacity: [0, 1] }, { duration: 800, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)' });
      anim.onfinish = function () { list.style.overflow = ''; anim = null; };
    } else {
      var h2 = list.offsetHeight;
      anim = list.animate({ height: [h2 + 'px', '0px'], opacity: [1, 0] }, { duration: 600, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)' });
      anim.onfinish = function () { list.hidden = true; list.style.overflow = ''; anim = null; };
    }
  }
  function closeList() { if (!wrap.classList.contains('open')) return; wrap.classList.remove('open'); slide(false); }
  Array.prototype.forEach.call(select.options, function (opt) {
    if (opt.disabled) return;
    var li = document.createElement('li');
    li.textContent = opt.textContent;
    li.addEventListener('click', function () {
      select.value = opt.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
      closeList();
    });
    list.appendChild(li);
  });
  btn.addEventListener('click', function () {
    var willOpen = !wrap.classList.contains('open');
    wrap.classList.toggle('open', willOpen);
    slide(willOpen);
  });
  document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) closeList(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeList(); });
  document.querySelectorAll('#occasions .card').forEach(function (c) {
    c.addEventListener('click', function () { setTimeout(sync, 0); });
  });
  if (select.form) select.form.addEventListener('reset', function () { setTimeout(sync, 0); });
  sync();
})();

document.querySelectorAll('#reviews img').forEach(function (img) {
  img.addEventListener('click', function () {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.hidden = false;
  });
});

/* Плавное раскрытие вопросов */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.faq details').forEach(function (d) {
    var s = d.querySelector('summary');
    var anim = null;
    s.addEventListener('click', function (e) {
      e.preventDefault();
      if (anim) anim.cancel();
      var cs = getComputedStyle(d);
      var closedH = s.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      var opening = !d.open;
      var from = d.offsetHeight;
      d.style.overflow = 'hidden';
      d.style.boxSizing = 'border-box';
      if (opening) { d.open = true; }
      var to = opening ? d.scrollHeight : closedH;
      anim = d.animate({ height: [from + 'px', to + 'px'] }, { duration: opening ? 1000 : 700, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)' });
      anim.onfinish = function () {
        if (!opening) { d.open = false; }
        d.style.overflow = '';
        d.style.boxSizing = '';
        anim = null;
      };
    });
  });
});

/* Телефон: открытое меню доходит до нижнего края главного экрана */
document.addEventListener('DOMContentLoaded', function () {
  var nav = document.getElementById('nav');
  var hero = document.querySelector('.hero');
  var header = document.querySelector('.site-header');
  if (!nav || !hero || !header) return;
  function fit() {
    if (!window.matchMedia('(max-width: 800px)').matches) { nav.style.removeProperty('height'); return; }
    if (nav.classList.contains('open')) {
      var h = hero.offsetTop + hero.offsetHeight - header.offsetHeight;
      nav.style.setProperty('height', Math.max(h, nav.scrollHeight) + 'px', 'important');
    } else {
      nav.style.removeProperty('height');
    }
  }
  new MutationObserver(fit).observe(nav, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', fit);
});

/* Телефон: меню точно до нижнего края главного экрана (уточнённый расчёт) */
document.addEventListener('DOMContentLoaded', function () {
  var nav = document.getElementById('nav');
  var hero = document.querySelector('.hero');
  if (!nav || !hero) return;
  function fit2() {
    if (!window.matchMedia('(max-width: 800px)').matches) { nav.style.removeProperty('height'); return; }
    if (nav.classList.contains('open')) {
      nav.style.removeProperty('height');
      var h = hero.getBoundingClientRect().bottom - nav.getBoundingClientRect().top - 80;
      if (h > 0) { nav.style.setProperty('height', Math.max(h, nav.scrollHeight) + 'px', 'important'); }
    } else {
      nav.style.removeProperty('height');
    }
  }
  new MutationObserver(fit2).observe(nav, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', fit2);
});

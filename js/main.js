/* BookMatch — Лабораторна робота 4: DOM, події, валідація, localStorage */
document.addEventListener('DOMContentLoaded', () => {
  initManipulation();
  initFooterDate();
  initAccordion();
  initTheme();
  initNavHover();
  initFontSizeKeys();
  initForms();
  initQuestions();
  initEventsFilter();
});

/* ---------- 2.1 Маніпуляція елементами ---------- */
function initManipulation() {
  // знайти всі елементи за класом і змінити стиль
  document
    .querySelectorAll('.event-card, .principle-card, .testimonial-card')
    .forEach((el) => {
      el.style.borderLeft = '4px solid var(--color-btn-primary)';
    });

  // додати новий елемент у кінець <main>
  const main = document.querySelector('main');
  if (main) {
    const note = document.createElement('p');
    note.className = 'js-note';
    const time = new Date().toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
    note.textContent = `Сторінку завантажено о ${time}. Приємного читання!`;
    main.append(note);
  }
}

/* ---------- 2.2 Поточна дата у футері ---------- */
function initFooterDate() {
  const copyright = document.querySelector('.site-footer .copyright');
  if (!copyright) return;
  const span = document.createElement('span');
  span.className = 'footer-date';
  const date = new Date().toLocaleDateString('uk-UA', {
    day: 'numeric', month: 'long', year: 'numeric', weekday: 'long',
  });
  span.textContent = ` • Сьогодні: ${date}`;
  copyright.append(span);
}

/* ---------- 2.2 Акордеон «Показати більше» ---------- */
function initAccordion() {
  document.querySelectorAll('[data-accordion-btn]').forEach((btn) => {
    const content = document.getElementById(btn.dataset.accordionBtn);
    if (!content) return;
    btn.addEventListener('click', () => {
      const open = content.hasAttribute('hidden');
      content.toggleAttribute('hidden', !open);
      btn.textContent = open ? 'Сховати' : 'Показати більше';
      btn.setAttribute('aria-expanded', String(open));
    });
  });
}

/* ---------- 3.1 Зміна теми + localStorage (бонус) ---------- */
function initTheme() {
  const actions = document.querySelector('.header-actions');
  if (!actions) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-outline theme-toggle';
  actions.prepend(btn);

  const apply = (dark) => {
    document.body.classList.toggle('dark-theme', dark);
    btn.textContent = dark ? '☀ Тема' : '🌙 Тема';
    btn.title = dark ? 'Перемкнути на світлу тему' : 'Перемкнути на темну тему';
    // у темній темі — чорний логотип із білою іконкою
    document.querySelectorAll('.logo img').forEach((img) => {
      const src = img.getAttribute('src');
      img.setAttribute('src', dark
        ? src.replace(/logo(-dark)?\.png$/, 'logo-dark.png')
        : src.replace(/logo-dark\.png$/, 'logo.png'));
    });
  };

  let saved = null;
  try { saved = localStorage.getItem('bm-theme'); } catch (e) { /* ignore */ }
  apply(saved === 'dark');

  btn.addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark-theme');
    apply(dark);
    try { localStorage.setItem('bm-theme', dark ? 'dark' : 'light'); } catch (e) { /* ignore */ }
  });
}

/* ---------- 3.2 Підсвітка меню через JS-класи ---------- */
function initNavHover() {
  document.querySelectorAll('.nav-list a, .footer-nav a').forEach((link) => {
    link.addEventListener('mouseenter', () => link.classList.add('nav-hover'));
    link.addEventListener('mouseleave', () => link.classList.remove('nav-hover'));
  });
}

/* ---------- 3.2 ArrowUp / ArrowDown — розмір шрифту ---------- */
function initFontSizeKeys() {
  let size = 16;
  const MIN = 12;
  const MAX = 22;
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return; // не ламаємо роботу полів
    e.preventDefault();
    size += e.key === 'ArrowUp' ? 1 : -1;
    size = Math.min(MAX, Math.max(MIN, size));
    document.documentElement.style.fontSize = size + 'px'; // для rem
    document.body.style.fontSize = size + 'px'; // base.css задає body у px
  });
}

/* ---------- 4. Форми: submit + валідація ---------- */
const validators = {
  name: (v) => (v.trim().length >= 3 ? '' : 'Ім’я має містити щонайменше 3 символи'),
  email: (v) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
      ? ''
      : 'Введіть коректний Email (наприклад, name@example.com)',
  message: (v) => (v.trim().length >= 10 ? '' : 'Повідомлення має містити щонайменше 10 символів'),
  password: (v) => (v.length >= 6 ? '' : 'Пароль має містити щонайменше 6 символів'),
  contact: (v) =>
    /^@[\w]{3,}$/.test(v.trim()) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
      ? ''
      : 'Вкажіть Telegram (@username) або Email',
};

function validateField(field) {
  let msg = '';
  if (field.type === 'checkbox') {
    if (field.required && !field.checked) msg = 'Потрібно підтвердити цю умову';
  } else if (validators[field.name]) {
    msg = validators[field.name](field.value);
  }
  showFieldError(field, msg);
  return msg === '';
}

function showFieldError(field, msg) {
  const holder = field.closest('.form-group') || field.parentElement;
  let err = holder.querySelector('.js-error');
  if (msg) {
    field.classList.add('is-invalid');
    if (!err) {
      err = document.createElement('span');
      err.className = 'js-error';
      // для чекбоксу показуємо після label, для решти — після поля
      (field.type === 'checkbox' ? field.closest('label') : field).after(err);
    }
    err.textContent = msg;
  } else {
    field.classList.remove('is-invalid');
    if (err) err.remove();
  }
}

function showFormMessage(form, text) {
  let box = form.parentElement.querySelector('.form-message');
  if (!box) {
    box = document.createElement('div');
    box.className = 'form-message';
    box.setAttribute('role', 'status');
    form.after(box);
  }
  box.textContent = text;
  setTimeout(() => box.remove(), 4000);
}

function initForms() {
  const forms = document.querySelectorAll('form:not(#eventsFilterForm):not(.add-question-form)');
  const savedName = safeGet('bm-username');

  forms.forEach((form) => {
    form.noValidate = true; // вимикаємо браузерну валідацію — працює наша
    form.classList.add('js-validated');

    const fields = form.querySelectorAll('input:not([type=submit]), textarea');

    // підставляємо збережене ім'я (localStorage)
    const nameField = form.querySelector('input[name="name"]');
    if (nameField && savedName && !nameField.value) nameField.value = savedName;

    fields.forEach((f) => {
      f.addEventListener('blur', () => validateField(f));
      f.addEventListener('input', () => f.classList.contains('is-invalid') && validateField(f));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let ok = true;
      fields.forEach((f) => { if (!validateField(f)) ok = false; });
      if (!ok) return;

      const data = Object.fromEntries(new FormData(form).entries());
      if (data.password) data.password = '***'; // пароль не виводимо
      console.log('Дані форми:', data);

      if (data.name) safeSet('bm-username', data.name.trim());

      form.reset();
      showFormMessage(form, 'Форма успішно надіслана!');

      // форми входу/реєстрації — перехід у кабінет після повідомлення
      const action = form.getAttribute('action');
      if (action) setTimeout(() => { window.location.href = action; }, 1200);
    });
  });
}

/* ---------- Питання до обговорення (event-details) + localStorage ---------- */
function initQuestions() {
  const list = document.querySelector('.questions-list');
  const form = document.querySelector('.add-question-form');
  if (!list || !form) return;

  const KEY = 'bm-questions';
  let stored = [];
  try { stored = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { stored = []; }

  const addItem = (text, votes) => {
    const li = document.createElement('li');
    const span = document.createElement('span');
    span.textContent = `${list.children.length + 1}. ${text}`;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-vote';
    btn.textContent = `▲ ${votes}`;
    li.append(span, btn);
    list.append(li);
  };

  stored.forEach((q) => addItem(q, 0));

  // голосування (делегування подій; повторний клік — зняти голос)
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-vote');
    if (!btn) return;
    const n = parseInt(btn.textContent.replace(/\D/g, ''), 10) || 0;
    const voted = btn.classList.toggle('voted');
    btn.textContent = `▲ ${voted ? n + 1 : n - 1}`;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('#new-question');
    const text = input.value.trim();
    if (text.length < 5) {
      showFieldError(input, 'Запитання має містити щонайменше 5 символів');
      return;
    }
    showFieldError(input, '');
    addItem(text, 0);
    stored.push(text);
    try { localStorage.setItem(KEY, JSON.stringify(stored)); } catch (err) { /* ignore */ }
    form.reset();
  });
}

/* ---------- helpers ---------- */
function safeGet(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function safeSet(key, value) {
  try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
}

/* ---------- Фільтр подій (events.html) ---------- */
function initEventsFilter() {
  const form = document.getElementById('eventsFilterForm');
  const container = document.getElementById('eventsContainer');
  if (!form || !container) return;

  const cards = container.querySelectorAll('.event-card');
  const empty = document.createElement('p');
  empty.className = 'js-note';
  empty.textContent = 'За цими фільтрами зустрічей не знайдено.';
  empty.hidden = true;
  container.after(empty);

  const apply = () => {
    const f = form.elements.format.value;
    const g = form.elements.genre.value;
    const c = form.elements.city.value;
    let shown = 0;
    cards.forEach((card) => {
      const ok =
        (f === 'all' || card.dataset.format === f) &&
        (g === 'all' || card.dataset.genre === g) &&
        (c === 'all' || card.dataset.city === c);
      card.hidden = !ok;
      card.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    empty.hidden = shown !== 0;
  };

  form.addEventListener('submit', (e) => { e.preventDefault(); apply(); });
  form.addEventListener('change', apply);
}

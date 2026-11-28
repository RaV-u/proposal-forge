/* ProposalForge accounts - local, offline-first, with Web Crypto password hashing. */
(function () {
  'use strict';

  var ACC_KEY = 'pf.accounts.v1';
  var SESSION_KEY = 'pf.session.v1';
  var PROPOSALS_KEY = 'pf.proposals.v1';
  var PENDING_KEY = 'pf.pending.v1';
  var APP_KEY = 'proposalforge.v1';
  var uiLang = 'ru';
  try {
    var _pfLocale = JSON.parse(localStorage.getItem('pf.locale.v1') || 'null');
    if (_pfLocale && _pfLocale.lang === 'en') uiLang = 'en';
  } catch (e) {}

  var AUTH_TEXT = {
    ru: {
      account: 'Кабинет', login: 'Вход', register: 'Регистрация', close: 'Закрыть',
      name: 'Как вас зовут', namePlaceholder: 'Анна', password: 'Пароль',
      passwordPlaceholder: 'минимум 8 символов', confirm: 'Повторите пароль',
      confirmPlaceholder: 'тот же пароль', code: 'Код из письма', verify: 'Подтвердить код',
      resend: 'Отправить код снова', note: 'Пароль не уходит из браузера. В демо код виден сразу; настоящие письма — через PF_MAIL_ENDPOINT.',
      logout: 'Выйти из аккаунта', accountNote: 'КП из генератора видны здесь.',
      newAccount: 'Новый аккаунт', confirmation: 'Подтверждение', sendCode: 'Отправить код',
      sending: 'Отправляем код...', wait: 'Подождите...', checking: 'Проверяем...',
      badEmail: 'Проверьте email', shortPassword: 'Минимум 8 символов', noName: 'Укажите имя',
      mismatch: 'Пароли не совпадают', error: 'Ошибка',
      demoCode1: 'Демо: код для ', demoCode2: ' — ', demoCode3: '<br>Уже в буфере, вставьте ниже.',
      codeSent1: 'Код отправлен на ', codeSent2: '. Проверьте почту.',
      emptyUser: 'Войдите — тут появятся ваши КП.', emptyList: 'Пока пусто. Соберите первое КП в генераторе.',
      open: 'Открыть', delete: 'Удалить'
    },
    en: {
      account: 'Account', login: 'Sign in', register: 'Register', close: 'Close',
      name: 'Your name', namePlaceholder: 'Anna', password: 'Password',
      passwordPlaceholder: 'at least 8 characters', confirm: 'Repeat password',
      confirmPlaceholder: 'same password', code: 'Code from email', verify: 'Verify code',
      resend: 'Send code again', note: 'Password never leaves the browser. In demo the code is visible; real emails go through PF_MAIL_ENDPOINT.',
      logout: 'Sign out', accountNote: 'Proposals from the generator appear here.',
      newAccount: 'New account', confirmation: 'Confirmation', sendCode: 'Send code',
      sending: 'Sending code...', wait: 'Please wait...', checking: 'Checking...',
      badEmail: 'Check your email', shortPassword: 'At least 8 characters', noName: 'Enter your name',
      mismatch: 'Passwords do not match', error: 'Error',
      demoCode1: 'Demo: code for ', demoCode2: ' — ', demoCode3: '<br>Already copied to clipboard, paste below.',
      codeSent1: 'Code sent to ', codeSent2: '. Check your inbox.',
      emptyUser: 'Sign in to see your proposals here.', emptyList: 'Nothing yet. Build your first proposal in the generator.',
      open: 'Open', delete: 'Delete'
    }
  };
  function T(key) { return (AUTH_TEXT[uiLang] || AUTH_TEXT.ru)[key] || key; }
  function setLang(lang) {
    uiLang = lang === 'en' ? 'en' : 'ru';
    var dialog = document.getElementById('pf-auth-dialog');
    if (dialog) dialog.remove();
    refresh();
  }

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) { return false; }
  }

  function bytesToB64(bytes) {
    var str = '';
    for (var i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
    return btoa(str);
  }

  function b64ToBytes(value) {
    var str = atob(value);
    var out = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) out[i] = str.charCodeAt(i);
    return out;
  }

  function derive(password, saltB64) {
    var encoder = new TextEncoder();
    return crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
      .then(function (key) {
        return crypto.subtle.deriveBits({
          name: 'PBKDF2',
          salt: b64ToBytes(saltB64),
          iterations: 120000,
          hash: 'SHA-256'
        }, key, 256);
      })
      .then(function (bits) { return bytesToB64(new Uint8Array(bits)); });
  }

  function currentUser() {
    var email = read(SESSION_KEY, null);
    if (!email) return null;
    var accounts = read(ACC_KEY, []);
    for (var i = 0; i < accounts.length; i++) {
      if (accounts[i].email === email) return accounts[i];
    }
    return null;
  }

  function register(name, email, password) {
    email = String(email || '').trim().toLowerCase();
    name = String(name || '').trim();
    var accounts = read(ACC_KEY, []);
    for (var i = 0; i < accounts.length; i++) {
      if (accounts[i].email === email) return Promise.reject(new Error('Этот email уже зарегистрирован'));
    }
    var salt = bytesToB64(crypto.getRandomValues(new Uint8Array(16)));
    return derive(password, salt).then(function (hash) {
      accounts.push({ name: name, email: email, salt: salt, hash: hash, createdAt: Date.now() });
      if (!write(ACC_KEY, accounts)) throw new Error('Не удалось сохранить аккаунт');
      write(SESSION_KEY, email);
      return { name: name, email: email };
    });
  }

  function login(email, password) {
    email = String(email || '').trim().toLowerCase();
    var accounts = read(ACC_KEY, []);
    for (var i = 0; i < accounts.length; i++) {
      if (accounts[i].email === email) {
        return derive(password, accounts[i].salt).then(function (hash) {
          if (hash !== accounts[i].hash) throw new Error('Неверный пароль');
          write(SESSION_KEY, email);
          return { name: accounts[i].name, email: email };
        });
      }
    }
    return Promise.reject(new Error('Аккаунт не найден'));
  }

  function makeCode() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  function deliverCode(email, code) {
    if (!window.PF_MAIL_ENDPOINT) {
      return Promise.resolve({ demo: true, email: email, code: code });
    }
    return fetch(window.PF_MAIL_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, code: code })
    }).then(function (response) {
      if (!response.ok) throw new Error('Не удалось отправить код на почту');
      return { demo: false, email: email };
    });
  }

  function sendCode(name, email, password) {
    email = String(email || '').trim().toLowerCase();
    name = String(name || '').trim();
    var accounts = read(ACC_KEY, []);
    for (var i = 0; i < accounts.length; i++) {
      if (accounts[i].email === email) return Promise.reject(new Error('Этот email уже зарегистрирован'));
    }
    var salt = bytesToB64(crypto.getRandomValues(new Uint8Array(16)));
    return derive(password, salt).then(function (hash) {
      var code = makeCode();
      var pending = {
        name: name, email: email, salt: salt, hash: hash,
        code: code, expiresAt: Date.now() + 300000
      };
      if (!write(PENDING_KEY, pending)) throw new Error('Не удалось сохранить код');
      return deliverCode(email, code);
    });
  }

  function resendCode() {
    var pending = read(PENDING_KEY, null);
    if (!pending) return Promise.reject(new Error('Начните регистрацию заново'));
    pending.code = makeCode();
    pending.expiresAt = Date.now() + 300000;
    if (!write(PENDING_KEY, pending)) return Promise.reject(new Error('Не удалось обновить код'));
    return deliverCode(pending.email, pending.code);
  }

  function verifyCode(code) {
    var pending = read(PENDING_KEY, null);
    if (!pending) return Promise.reject(new Error('Код не найден. Начните регистрацию заново'));
    if (Date.now() > pending.expiresAt) return Promise.reject(new Error('Код устарел. Запросите новый'));
    if (String(code || '').replace(/\s/g, '') !== pending.code) {
      return Promise.reject(new Error('Неверный код'));
    }
    var accounts = read(ACC_KEY, []);
    for (var i = 0; i < accounts.length; i++) {
      if (accounts[i].email === pending.email) return Promise.reject(new Error('Этот email уже зарегистрирован'));
    }
    accounts.push({
      name: pending.name, email: pending.email, salt: pending.salt,
      hash: pending.hash, createdAt: Date.now()
    });
    if (!write(ACC_KEY, accounts)) return Promise.reject(new Error('Не удалось сохранить аккаунт'));
    write(SESSION_KEY, pending.email);
    try { localStorage.removeItem(PENDING_KEY); } catch (e) {}
    return Promise.resolve({ name: pending.name, email: pending.email });
  }

  function logout() {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    refresh();
  }

  function listProposals() {
    var user = currentUser();
    if (!user) return [];
    var all = read(PROPOSALS_KEY, {});
    var list = all[user.email] || [];
    return list.slice().sort(function (a, b) { return b.updatedAt - a.updatedAt; });
  }

  function saveProposal(data) {
    var user = currentUser();
    if (!user) return false;
    var all = read(PROPOSALS_KEY, {});
    var list = all[user.email] || [];
    var id = data.id || 'kp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    var item = {
      id: id,
      title: data.title || 'Без названия',
      updatedAt: Date.now(),
      state: data.state || null,
      html: data.html || ''
    };
    var index = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { index = i; break; }
    }
    if (index >= 0) list[index] = item; else list.unshift(item);
    all[user.email] = list.slice(0, 30);
    return write(PROPOSALS_KEY, all);
  }

  function deleteProposal(id) {
    var user = currentUser();
    if (!user) return false;
    var all = read(PROPOSALS_KEY, {});
    all[user.email] = (all[user.email] || []).filter(function (p) { return p.id !== id; });
    return write(PROPOSALS_KEY, all);
  }

  function formatDate(timestamp) {
    try {
      return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(timestamp));
    } catch (e) { return String(new Date(timestamp).toLocaleDateString()); }
  }

  var dialogCss = '' +
    '#pf-auth-dialog{border:1px solid rgba(11,16,32,.45);border-radius:18px;padding:0;max-width:440px;width:calc(100% - 32px);background:rgba(255,253,247,.88);color:#0b1020;backdrop-filter:blur(22px) saturate(170%);-webkit-backdrop-filter:blur(22px) saturate(170%);box-shadow:0 24px 70px rgba(7,11,22,.38),10px 10px 0 rgba(11,16,32,.92),inset 0 1px 0 rgba(255,255,255,.9);font-family:"Segoe UI",system-ui,Arial,sans-serif}' +
    '#pf-auth-dialog::backdrop{background:rgba(7,11,22,.7);backdrop-filter:blur(8px) saturate(130%);-webkit-backdrop-filter:blur(8px) saturate(130%)}' +
    '.pf-inner{padding:26px}' +
    '.pf-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}' +
    '.pf-kicker{font:700 10px/1.4 "Courier New",monospace;letter-spacing:.18em;text-transform:uppercase;color:#2f4bff}' +
    '.pf-title{font:800 27px/1.15 Georgia,serif;letter-spacing:-.03em;margin:6px 0 0}' +
    '.pf-x{border:2px solid #0b1020;background:transparent;width:32px;height:32px;border-radius:50%;cursor:pointer;font-size:18px;line-height:1}' +
    '.pf-tabs{display:flex;gap:6px;margin:20px 0 16px;padding:5px;border-radius:12px;border:1px solid rgba(11,16,32,.14);background:rgba(47,75,255,.07);backdrop-filter:blur(12px) saturate(160%);-webkit-backdrop-filter:blur(12px) saturate(160%);box-shadow:inset 0 1px 0 rgba(255,255,255,.75)}' +
    '.pf-tab{flex:1;border:1px solid transparent;border-radius:9px;background:transparent;padding:9px 12px;font:700 12px "Courier New",monospace;text-transform:uppercase;letter-spacing:.04em;cursor:pointer;color:#64748b;transition:all .2s ease}' +
    '.pf-tab:hover{color:#0b1020;background:rgba(255,255,255,.5)}' +
    '.pf-tab.active{color:#fff;border-color:rgba(255,255,255,.55);background:linear-gradient(135deg,#2f4bff,#6d84ff);box-shadow:0 4px 14px rgba(47,75,255,.32),inset 0 1px 0 rgba(255,255,255,.45)}' +
    '.pf-field{margin-bottom:12px}' +
    '.pf-field label{display:block;font:700 10px "Courier New",monospace;letter-spacing:.1em;text-transform:uppercase;margin-bottom:5px;color:#475569}' +
    '.pf-field input{width:100%;border:2px solid #0b1020;border-radius:9px;padding:10px 11px;font:14px "Segoe UI",Arial,sans-serif;outline:none;background:#fff}' +
    '.pf-field input:focus{box-shadow:3px 3px 0 #2f4bff}' +
    '.pf-meter{height:5px;background:#e2e8f0;border-radius:9px;margin-top:6px;overflow:hidden}' +
    '.pf-meter i{display:block;height:100%;width:0;background:#ef4444;transition:width .2s}' +
    '.pf-error{min-height:18px;color:#dc2626;font:600 12px "Courier New",monospace;margin:4px 0 8px}' +
    '.pf-submit{width:100%;border:2px solid #0b1020;border-radius:10px;padding:12px;background:#2f4bff;color:#fff;font:800 14px "Segoe UI",Arial,sans-serif;cursor:pointer;box-shadow:4px 4px 0 #0b1020}' +
    '.pf-submit:disabled{opacity:.6;cursor:wait}' +
    '.pf-code-step{display:none;margin-top:18px;border-top:2px dashed #0b1020;padding-top:18px}' +
    '.pf-code-step.show{display:block}' +
    '.pf-code-msg{background:rgba(255,246,201,.86);border:2px solid #0b1020;border-radius:8px;padding:10px 12px;font-size:12px;line-height:1.5;margin-bottom:14px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}' +
    '.pf-code-msg b{font:800 16px "Courier New",monospace;letter-spacing:.18em}' +
    '.pf-code-input{width:100%;border:2px solid #0b1020;border-radius:9px;padding:12px;font:800 26px "Courier New",monospace;text-align:center;letter-spacing:.35em;outline:none}' +
    '.pf-code-input:focus{background:#fff6c9}' +
    '.pf-resend{width:100%;margin-top:9px;border:2px solid #0b1020;background:transparent;border-radius:8px;padding:9px;font:700 12px "Courier New",monospace;cursor:pointer}' +
    '.pf-resend:disabled{opacity:.45;cursor:default}' +
    '.pf-note{font-size:11px;color:#64748b;margin-top:14px;line-height:1.5}' +
    '.pf-account{display:none}' +
    '.pf-account.show{display:block}' +
    '.pf-form.hide{display:none}' +
    '.pf-user{background:rgba(241,245,249,.82);border:2px solid #0b1020;border-radius:10px;padding:12px;margin:16px 0;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}' +
    '.pf-user b{display:block;font-size:15px}' +
    '.pf-user span{font-size:12px;color:#64748b}' +
    '.pf-logout{width:100%;border:2px solid #0b1020;background:#fffdf7;border-radius:9px;padding:10px;font-weight:700;cursor:pointer}' +
    '.pf-list{display:grid;gap:10px}' +
    '.pf-item{border:2px solid #0b1020;border-radius:12px;padding:14px;background:#fff}' +
    '.pf-item b{display:block;font-size:14px;margin-bottom:3px}' +
    '.pf-item small{color:#64748b;font-size:11px}' +
    '.pf-item-actions{display:flex;gap:8px;margin-top:10px}' +
    '.pf-mini{border:2px solid #0b1020;background:transparent;border-radius:7px;padding:5px 9px;font:700 11px "Courier New",monospace;cursor:pointer}' +
    '.pf-mini.danger{color:#dc2626}' +
    '.pf-empty{border:2px dashed #94a3b8;border-radius:12px;padding:20px;text-align:center;color:#64748b;font-size:13px}' +
    '[data-auth-state].is-user{background:#2f4bff;color:#fff;border-color:#0b1020}';

  function ensureUi() {
    if (document.getElementById('pf-auth-dialog')) return;
    var style = document.createElement('style');
    style.textContent = dialogCss;
    document.head.appendChild(style);

    var dialog = document.createElement('dialog');
    dialog.id = 'pf-auth-dialog';
    dialog.innerHTML = '' +
      '<div class="pf-inner">' +
        '<div class="pf-top"><div><div class="pf-kicker">' + T('account') + '</div><div class="pf-title" id="pf-heading">' + T('login') + '</div></div>' +
        '<button class="pf-x" id="pf-close" type="button" aria-label="' + T('close') + '">×</button></div>' +
        '<div class="pf-form" id="pf-form-wrap">' +
          '<div id="pf-credentials">' +
            '<div class="pf-tabs">' +
              '<button class="pf-tab active" type="button" data-pf-tab="login">' + T('login') + '</button>' +
              '<button class="pf-tab" type="button" data-pf-tab="register">' + T('register') + '</button>' +
            '</div>' +
            '<div class="pf-field" id="pf-name-field" style="display:none"><label>' + T('name') + '</label><input id="pf-name" type="text" autocomplete="name" placeholder="' + T('namePlaceholder') + '"></div>' +
            '<div class="pf-field"><label>Email</label><input id="pf-email" type="email" autocomplete="email" placeholder="you@example.com"></div>' +
            '<div class="pf-field"><label>' + T('password') + '</label><input id="pf-password" type="password" autocomplete="current-password" placeholder="' + T('passwordPlaceholder') + '">' +
              '<div class="pf-meter"><i id="pf-meter-bar"></i></div></div>' +
            '<div class="pf-field" id="pf-confirm-field" style="display:none"><label>' + T('confirm') + '</label><input id="pf-confirm" type="password" autocomplete="new-password" placeholder="' + T('confirmPlaceholder') + '"></div>' +
            '<div class="pf-error" id="pf-error"></div>' +
            '<button class="pf-submit" id="pf-submit" type="button">' + T('login') + '</button>' +
          '</div>' +
          '<div class="pf-code-step" id="pf-code-step">' +
            '<div class="pf-code-msg" id="pf-code-msg"></div>' +
            '<div class="pf-field"><label>' + T('code') + '</label><input id="pf-code" class="pf-code-input" inputmode="numeric" maxlength="6" placeholder="000000"></div>' +
            '<div class="pf-error" id="pf-code-error"></div>' +
            '<button class="pf-submit" id="pf-verify" type="button">' + T('verify') + '</button>' +
            '<button class="pf-resend" id="pf-resend" type="button">' + T('resend') + '</button>' +
          '</div>' +
          '<div class="pf-note">' + T('note') + '</div>' +
        '</div>' +
        '<div class="pf-account" id="pf-account-wrap">' +
          '<div class="pf-user"><b id="pf-user-name"></b><span id="pf-user-email"></span></div>' +
          '<button class="pf-logout" id="pf-logout" type="button">' + T('logout') + '</button>' +
          '<div class="pf-note">' + T('accountNote') + '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dialog);

    var mode = 'login';
    var errorEl = document.getElementById('pf-error');
    var nameField = document.getElementById('pf-name-field');
    var confirmField = document.getElementById('pf-confirm-field');
    var submitBtn = document.getElementById('pf-submit');
    var meter = document.getElementById('pf-meter-bar');
    var heading = document.getElementById('pf-heading');
    var credentials = document.getElementById('pf-credentials');
    var codeStep = document.getElementById('pf-code-step');
    var codeMsg = document.getElementById('pf-code-msg');
    var codeInput = document.getElementById('pf-code');
    var codeError = document.getElementById('pf-code-error');
    var verifyBtn = document.getElementById('pf-verify');
    var resendBtn = document.getElementById('pf-resend');
    var resendTimer = null;

    function stopTimer() {
      if (resendTimer) { clearInterval(resendTimer); resendTimer = null; }
    }

    function startTimer() {
      stopTimer();
      var left = 60;
      resendBtn.disabled = true;
      resendBtn.textContent = T('resend') + ' (' + left + ')';
      resendTimer = setInterval(function () {
        left--;
        if (left <= 0) {
          stopTimer();
          resendBtn.disabled = false;
          resendBtn.textContent = T('resend');
        } else {
          resendBtn.textContent = T('resend') + ' (' + left + ')';
        }
      }, 1000);
    }

    function resetToForm() {
      stopTimer();
      codeStep.classList.remove('show');
      credentials.style.display = '';
      codeError.textContent = '';
    }

    function showCode(result) {
      credentials.style.display = 'none';
      codeStep.classList.add('show');
      heading.textContent = T('confirmation');
      if (result.demo) {
        codeMsg.innerHTML = T('demoCode1') + '<b>' + escapeHtml(result.email) + '</b>' + T('demoCode2') + '<b>' +
          escapeHtml(result.code) + '</b>' + T('demoCode3');
        try { navigator.clipboard.writeText(result.code); } catch (e) {}
      } else {
        codeMsg.textContent = T('codeSent1') + result.email + T('codeSent2');
      }
      codeInput.value = '';
      codeError.textContent = '';
      verifyBtn.disabled = false;
      verifyBtn.textContent = T('verify');
      startTimer();
    }

    function setMode(next) {
      mode = next;
      var tabs = dialog.querySelectorAll('[data-pf-tab]');
      for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.toggle('active', tabs[i].getAttribute('data-pf-tab') === mode);
      }
      nameField.style.display = mode === 'register' ? '' : 'none';
      confirmField.style.display = mode === 'register' ? '' : 'none';
      submitBtn.textContent = T(mode === 'register' ? 'sendCode' : 'login');
      heading.textContent = T(mode === 'register' ? 'newAccount' : 'login');
      errorEl.textContent = '';
      resetToForm();
    }

    dialog.addEventListener('click', function (event) {
      var tab = event.target.closest && event.target.closest('[data-pf-tab]');
      if (tab) { setMode(tab.getAttribute('data-pf-tab')); return; }
      if (event.target.id === 'pf-close') dialog.close();
      if (event.target.id === 'pf-logout') { logout(); dialog.close(); }
    });

    document.getElementById('pf-password').addEventListener('input', function (event) {
      var value = event.target.value;
      var score = Math.min(100, value.length * 12);
      meter.style.width = score + '%';
      meter.style.background = score < 40 ? '#ef4444' : (score < 70 ? '#f59e0b' : '#22c55e');
    });

    submitBtn.addEventListener('click', function () {
      var email = document.getElementById('pf-email').value;
      var password = document.getElementById('pf-password').value;
      var name = document.getElementById('pf-name').value;
      var confirm = document.getElementById('pf-confirm').value;
      errorEl.textContent = '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { errorEl.textContent = T('badEmail'); return; }
      if (password.length < 8) { errorEl.textContent = T('shortPassword'); return; }
      if (mode === 'register') {
        if (!name.trim()) { errorEl.textContent = T('noName'); return; }
        if (password !== confirm) { errorEl.textContent = T('mismatch'); return; }
        submitBtn.disabled = true;
        submitBtn.textContent = T('sending');
        sendCode(name, email, password).then(function (result) {
          submitBtn.disabled = false;
          submitBtn.textContent = T('sendCode');
          showCode(result);
        }).catch(function (err) {
          submitBtn.disabled = false;
          submitBtn.textContent = T('sendCode');
          errorEl.textContent = err.message || T('error');
        });
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = T('wait');
      login(email, password).then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = T('login');
        refresh();
        dialog.close();
      }).catch(function (err) {
        submitBtn.disabled = false;
        submitBtn.textContent = T('login');
        errorEl.textContent = err.message || T('error');
      });
    });

    verifyBtn.addEventListener('click', function () {
      codeError.textContent = '';
      verifyBtn.disabled = true;
      verifyBtn.textContent = T('checking');
      verifyCode(codeInput.value).then(function () {
        verifyBtn.disabled = false;
        verifyBtn.textContent = T('verify');
        resetToForm();
        setMode('login');
        refresh();
        dialog.close();
      }).catch(function (err) {
        verifyBtn.disabled = false;
        verifyBtn.textContent = T('verify');
        codeError.textContent = err.message || T('error');
      });
    });

    resendBtn.addEventListener('click', function () {
      resendCode().then(showCode).catch(function (err) {
        codeError.textContent = err.message || T('error');
        resendBtn.disabled = false;
      });
    });

    setMode('login');
  }

  function refresh() {
    ensureUi();
    var user = currentUser();
    var buttons = document.querySelectorAll('[data-auth-state]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].textContent = user ? (user.name + ' ▾') : T('login');
      buttons[i].classList.toggle('is-user', !!user);
    }
    var formWrap = document.getElementById('pf-form-wrap');
    var accountWrap = document.getElementById('pf-account-wrap');
    if (formWrap && accountWrap) {
      formWrap.classList.toggle('hide', !!user);
      accountWrap.classList.toggle('show', !!user);
      if (user) {
        document.getElementById('pf-user-name').textContent = user.name;
        document.getElementById('pf-user-email').textContent = user.email;
      }
    }

    var containers = document.querySelectorAll('[data-auth-proposals]');
    for (var j = 0; j < containers.length; j++) renderProposals(containers[j], user);
  }

  function renderProposals(container, user) {
    if (!user) {
      container.innerHTML = '<div class="pf-empty">' + T('emptyUser') + '</div>';
      return;
    }
    var items = listProposals();
    if (!items.length) {
      container.innerHTML = '<div class="pf-empty">' + T('emptyList') + '</div>';
      return;
    }
    var html = '<div class="pf-list">';
    items.forEach(function (item) {
      html += '<div class="pf-item"><b>' + escapeHtml(item.title) + '</b>' +
        '<small>' + escapeHtml(formatDate(item.updatedAt)) + '</small>' +
        '<div class="pf-item-actions">' +
          '<button class="pf-mini" type="button" data-pf-open="' + escapeHtml(item.id) + '">' + T('open') + '</button>' +
          '<button class="pf-mini danger" type="button" data-pf-delete="' + escapeHtml(item.id) + '">' + T('delete') + '</button>' +
        '</div></div>';
    });
    html += '</div>';
    container.innerHTML = html;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  document.addEventListener('click', function (event) {
    var opener = event.target.closest && event.target.closest('[data-auth-open]');
    if (opener) {
      event.preventDefault();
      ensureUi();
      refresh();
      document.getElementById('pf-auth-dialog').showModal();
      return;
    }
    var openBtn = event.target.closest && event.target.closest('[data-pf-open]');
    if (openBtn) {
      var items = listProposals();
      var id = openBtn.getAttribute('data-pf-open');
      for (var i = 0; i < items.length; i++) {
        if (items[i].id === id && items[i].state) {
          try {
            localStorage.setItem(APP_KEY, JSON.stringify(items[i].state));
            localStorage.setItem('pf.currentProposal', id);
          } catch (e) {}
          window.location.href = 'app/index.html';
          return;
        }
      }
    }
    var delBtn = event.target.closest && event.target.closest('[data-pf-delete]');
    if (delBtn) {
      deleteProposal(delBtn.getAttribute('data-pf-delete'));
      refresh();
    }
  });

  document.addEventListener('DOMContentLoaded', refresh);
  if (document.readyState !== 'loading') refresh();

  window.PFAuth = {
    currentUser: currentUser,
    register: register,
    login: login,
    sendCode: sendCode,
    resendCode: resendCode,
    verifyCode: verifyCode,
    logout: logout,
    listProposals: listProposals,
    saveProposal: saveProposal,
    deleteProposal: deleteProposal,
    refresh: refresh,
    setLang: setLang
  };
})();

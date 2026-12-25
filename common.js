// توابع مشترک هر دو صفحه
(function () {
  const cfg = window.APP_CONFIG || {};
  const configured = cfg.SUPABASE_URL && !/YOUR-PROJECT/.test(cfg.SUPABASE_URL)
    && !/XXXX/.test(cfg.SUPABASE_KEY);

  function fail(msg) {
    const d = document.createElement('div');
    d.className = 'fatal';
    d.textContent = msg;
    document.body.prepend(d);
    throw new Error(msg);
  }

  const esc = v => String(v ?? '').replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // تبدیل ارقام فارسی/عربی به انگلیسی تا جستجو درست کار کند
  const latin = s => String(s ?? '')
    .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x06F0)
    .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x0660);

  const fa = n => String(n ?? '').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);

  const dateFmt = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  const shamsi = iso => iso ? dateFmt.format(new Date(iso)) : '';

  // سازگار با Safari قدیمی
  function randomBytes(n) { return crypto.getRandomValues(new Uint8Array(n)); }
  const hex = a => Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
  function uuid() {
    const b = randomBytes(16);
    b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
    const h = hex(b);
    return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
  }

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  };

  function errorText(e) {
    const m = (e && e.message) || String(e);
    if (/LOCKED/.test(m)) return 'این خرابی دیگر قابل تغییر نیست (قبلاً ویرایش شده یا حکم کار دارد).';
    if (/CODE_REQUIRED/.test(m)) return 'کد پرسنلی را وارد کنید.';
    if (/RATE_LIMIT/.test(m)) return 'تعداد ثبت‌ها زیاد است؛ کمی بعد دوباره تلاش کنید.';
    if (/NOT_ALLOWED|permission denied/.test(m)) return 'اجازه این کار را ندارید.';
    if (/Invalid login/.test(m)) return 'ایمیل یا رمز اشتباه است.';
    if (/fetch|network|load failed/i.test(m)) return 'اتصال اینترنت برقرار نیست. دوباره تلاش کنید.';
    return 'خطا: ' + m;
  }

  let toastTimer;
  function toast(msg, bad) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.className = 'show' + (bad ? ' bad' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.className = '', 4500);
  }

  function client() {
    if (!window.supabase) fail('کتابخانه Supabase بارگذاری نشد. اینترنت را بررسی و صفحه را دوباره باز کنید.');
    if (!configured) fail('فایل config.js هنوز تنظیم نشده است (آدرس و کلید Supabase).');
    return window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);
  }

  // دکمه حالت روشن / تاریک
  document.addEventListener('click', e => {
    if (!e.target.closest('.themeBtn')) return;
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    store.set('cmms_theme', root.dataset.theme);
  });

  window.App = { client, esc, latin, fa, shamsi, uuid, randomToken: () => hex(randomBytes(32)), store, errorText, toast };
})();

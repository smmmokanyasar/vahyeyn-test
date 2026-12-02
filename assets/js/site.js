/* Vahyeyn — etkileşimler (kütüphanesiz) */
(function () {
  'use strict';

  /* =====================================================================
     AYAR: Derneğin WhatsApp numarası (ülke koduyla, boşluksuz). Örn: '905XXXXXXXXX'
     Boş bırakılırsa WhatsApp butonları iletişim bölümüne yönlendirir.
     ===================================================================== */
  var WHATSAPP = '';

  var lang = document.documentElement.lang;
  var M = {
    tr: { fields: 'Lütfen işaretli alanları eksiksiz doldurun.', kvkk: 'Lütfen KVKK Aydınlatma Metni onay kutusunu işaretleyin.',
          preview: 'Teşekkürler. (Önizleme: form henüz bir e-posta adresine bağlı değil.)',
          wa: 'Merhaba, Vahyeyn Derneği hakkında bilgi almak istiyorum.',
          err: { 'f-ad': 'Lütfen adınızı ve soyadınızı yazın.', 'f-tel': 'Size ulaşabilmemiz için bir telefon numarası yazın.',
                 'f-eposta': 'E-posta adresi geçerli görünmüyor. Örnek: ad@ornek.com', 'f-kvkk': 'Başvurunuzu gönderebilmek için KVKK onay kutusunu işaretleyin.' } },
    en: { fields: 'Please complete the highlighted fields.', kvkk: 'Please tick the Privacy Notice (KVKK) consent box.',
          preview: 'Thank you. (Preview: the form is not yet connected to an email address.)',
          wa: 'Hello, I would like information about the Vahyeyn Association.',
          err: { 'f-ad': 'Please enter your full name.', 'f-tel': 'Please enter a phone number so we can reach you.',
                 'f-eposta': 'This email address does not look valid. Example: name@example.com', 'f-kvkk': 'Please tick the Privacy Notice consent box to send your application.' } },
    ar: { fields: 'يرجى استكمال الحقول المحددة.', kvkk: 'يرجى تحديد خانة الموافقة على إشعار الخصوصية.',
          preview: 'شكرًا لكم. (معاينة: النموذج غير مرتبط بعد ببريد إلكتروني.)',
          wa: 'السلام عليكم، أرغب في الاستفسار عن جمعية الوحيين.',
          err: { 'f-ad': 'يرجى كتابة الاسم الكامل.', 'f-tel': 'يرجى كتابة رقم هاتف لنتمكن من التواصل معك.',
                 'f-eposta': 'عنوان البريد الإلكتروني غير صالح. مثال: name@example.com', 'f-kvkk': 'يرجى تحديد خانة الموافقة على إشعار الخصوصية لإرسال طلبك.' } }
  }[lang] || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Üst menü: kaydırınca koyulaşır, mobilde açılır ---------- */
  var header = document.querySelector('[data-header]');
  var toggle = document.querySelector('.nav-toggle');
  var bar = document.querySelector('.mobile-bar');
  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (bar) bar.classList.toggle('is-visible', y > 420);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function closeMenu() {
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', 'false');
    header.classList.remove('is-open');
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      header.classList.toggle('is-open', open);
    });
    document.getElementById('ana-menu').addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('is-open')) { closeMenu(); toggle.focus(); }
    });
  }

  /* ---------- WhatsApp bağlantıları ---------- */
  if (WHATSAPP) {
    document.querySelectorAll('[data-whatsapp]').forEach(function (a) {
      a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(M.wa || '');
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- Hizmet binası kat seçici ---------- */
  var panel = document.querySelector('.floor-panel');
  document.querySelectorAll('.floor').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.floor').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      var tpl = document.querySelector('[data-floor-text="' + btn.dataset.floor + '"]');
      if (panel && tpl) panel.innerHTML = tpl.innerHTML;
    });
  });

  /* ---------- Faaliyet sekmeleri (klavye destekli) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (!p) return;
      p.hidden = !on;
      if (on) {
        p.classList.remove('is-entering'); void p.offsetWidth; p.classList.add('is-entering');
        p.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
      }
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var rtl = document.documentElement.dir === 'rtl';
      var next = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      if (next) { e.preventDefault(); selectTab(tabs[(i + next + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); selectTab(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); selectTab(tabs[tabs.length - 1], true); }
    });
  });

  /* ---------- Kart detay penceresi ---------- */
  var dlg = document.getElementById('detay');
  var lastOpener = null;
  document.querySelectorAll('[data-open-detail]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!dlg || typeof dlg.showModal !== 'function') return;
      var card = btn.closest('.work-card');
      var tpl = card.querySelector('[data-detail]');
      dlg.querySelector('.modal-media').innerHTML = card.querySelector('.work-media svg').outerHTML;
      dlg.querySelector('.modal-where span').textContent = card.querySelector('.work-where span').textContent;
      dlg.querySelector('h3').textContent = card.querySelector('h3').textContent;
      dlg.querySelector('.modal-text').innerHTML = tpl ? tpl.innerHTML : '';
      var actions = dlg.querySelector('.modal-actions');
      actions.innerHTML = '';
      var cta = card.querySelector('.work-actions .btn');
      if (cta) {
        var c = cta.cloneNode(true);
        c.classList.remove('btn-sm');
        c.addEventListener('click', function () { applyPreset(c); dlg.close(); });
        actions.appendChild(c);
      }
      lastOpener = btn;
      dlg.showModal();
    });
  });
  if (dlg) {
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
    });
    dlg.addEventListener('close', function () { if (lastOpener) lastOpener.focus(); });
  }

  /* ---------- Formu ön-doldurma (Gönüllü Ol, Başvur, Katıl) ---------- */
  var form = document.querySelector('.apply-form');
  function applyPreset(el) {
    if (!form) return;
    var ilgi = el.getAttribute('data-ilgi');
    var tur = el.getAttribute('data-tur');
    if (ilgi) { var s = form.querySelector('#f-ilgi'); if (s.querySelector('option[value="' + ilgi + '"]')) s.value = ilgi; }
    if (tur) { var r = form.querySelector('input[name="tur"][value="' + tur + '"]'); if (r) r.checked = true; }
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-ilgi], [data-tur]');
    if (el) applyPreset(el);
  });

  /* ---------- IBAN kopyala ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.querySelector(btn.getAttribute('data-copy'));
      if (!target) return;
      var text = target.textContent.replace(/\s+/g, '');
      var label = btn.querySelector('span');
      function done() {
        label.textContent = btn.getAttribute('data-done');
        btn.classList.add('is-done');
        setTimeout(function () { label.textContent = btn.getAttribute('data-label'); btn.classList.remove('is-done'); }, 2000);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (err) {}
        document.body.removeChild(ta);
      }
    });
  });

  /* ---------- Başvuru formu doğrulama (alan altı hata + özet + düzelince temizleme) ---------- */
  if (form) {
    var status = form.querySelector('.form-status');
    var fields = ['f-ad', 'f-tel', 'f-eposta', 'f-kvkk'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    function isValid(el) {
      if (el.type === 'checkbox') return !el.required || el.checked;
      var v = el.value.trim();
      if (el.required && !v) return false;
      if (el.id === 'f-tel' && v && v.replace(/[^\d]/g, '').length < 7) return false;
      return !v || el.checkValidity();
    }
    function setError(el, on) {
      var box = document.getElementById('err-' + el.id);
      el.setAttribute('aria-invalid', String(on));
      if (!box) return;
      box.hidden = !on;
      box.textContent = on ? (M.err && M.err[el.id]) || M.fields : '';
    }
    fields.forEach(function (el) {
      /* bir alan hata gösterdikten sonra, düzeltilir düzeltilmez hata kalkar */
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', function () {
        if (el.getAttribute('aria-invalid') === 'true' && isValid(el)) {
          setError(el, false);
          if (!form.querySelector('[aria-invalid="true"]')) { status.textContent = ''; status.className = 'form-status'; }
        }
      });
    });
    form.addEventListener('submit', function (e) {
      var invalid = fields.filter(function (el) { var bad = !isValid(el); setError(el, bad); return bad; });
      if (invalid.length) {
        e.preventDefault();
        status.className = 'form-status error';
        status.textContent = (invalid.length === 1 && invalid[0].type === 'checkbox') ? M.kvkk : M.fields;
        invalid[0].focus();
        return;
      }
      /* [doldurulacak] Form servisi bağlanınca bu blok kaldırılacak */
      if (form.getAttribute('action') === '#') {
        e.preventDefault();
        status.className = 'form-status ok';
        status.textContent = M.preview;
      }
    });
  }

  /* ---------- Değer şeridi: durdur / oynat, ekran dışındayken dur ---------- */
  document.querySelectorAll('.marquee').forEach(function (mq) {
    var btn = mq.querySelector('.marquee-toggle');
    if (btn) btn.addEventListener('click', function () {
      var paused = !mq.classList.contains('is-paused');
      mq.classList.toggle('is-paused', paused);
      btn.setAttribute('aria-pressed', String(paused));
      btn.setAttribute('aria-label', btn.getAttribute(paused ? 'data-label-play' : 'data-label-pause'));
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { mq.classList.toggle('is-offscreen', !en[0].isIntersecting); }).observe(mq);
    }
  });

  /* ---------- Menüde bulunulan bölümü işaretle ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href*="#"]'));
  var byId = {};
  navLinks.forEach(function (a) { var id = a.getAttribute('href').split('#')[1]; var sec = document.getElementById(id); if (sec) byId[id] = a; });
  if ('IntersectionObserver' in window && Object.keys(byId).length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('is-current'); a.removeAttribute('aria-current'); });
        var a = byId[en.target.id];
        if (a) { a.classList.add('is-current'); a.setAttribute('aria-current', 'location'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  /* ---------- Kaydırma ile belirme ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Hero görselinde hafif parallax ---------- */
  var par = document.querySelector('[data-parallax]');
  if (par && !reduce) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 900);
        par.style.transform = window.innerWidth >= 960 ? 'translate3d(0,' + (y * -0.06).toFixed(1) + 'px,0)' : '';
        ticking = false;
      });
    }, { passive: true });
  }
})();

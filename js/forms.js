/* Sends applications, enquiries and partnership requests to Firebase Realtime Database.
   They appear instantly in the admin dashboard. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CFG = window.CABS_CONFIG || {};
const NODE = { application: 'applications', enquiry: 'enquiries', mou: 'mou', prospectus: 'prospectus' };
const TITLE = { application: 'New Application', enquiry: 'Website Enquiry', mou: 'Partnership (MOU) Enquiry', prospectus: 'Prospectus & Fee Schedule Request' };
const clean = s => String(s || '').replace(/[<>`]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, 1500);
const rid = () => 'CABS-' + new Date().getFullYear() + '-' + Array.from(crypto.getRandomValues(new Uint8Array(4)), b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const timeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
const LABEL = { fullName: 'Full name', email: 'Email', phone: 'Phone / WhatsApp', institution: 'Institution / organisation', diploma: 'Academic diploma', credential: 'Credential', category: 'Applicant category', sponsorship: 'Sponsorship', attendance: 'Attendance option', goal: 'Career goal / enquiry', message: 'Message', country: 'Country' };

$$('form[data-form]').forEach(form => {
  const type = form.dataset.form, host = form.closest('.fcard') || form.parentNode;
  const out = $('.msg-slot', host) || host.insertBefore(Object.assign(document.createElement('div'), { className: 'msg-slot', 'aria-live': 'polite' }), form);
  const opened = Date.now();
  const show = (cls, html) => { out.innerHTML = '<div class="msg ' + cls + '" role="' + (cls === 'er' ? 'alert' : 'status') + '">' + html + '</div>'; out.scrollIntoView({ behavior: 'smooth', block: 'center' }); };

  /* inline validation */
  const flag = el => { const f = el.closest('.fld'); if (!f) return; const bad = !el.checkValidity(); f.classList.toggle('bad', bad); let e = $('.err', f); if (bad) { if (!e) { e = document.createElement('small'); e.className = 'err'; f.appendChild(e); } e.textContent = el.validationMessage; } else if (e) e.remove(); };
  $$('input,select,textarea', form).forEach(el => { el.addEventListener('blur', () => el.value && flag(el)); el.addEventListener('input', () => el.closest('.fld')?.classList.contains('bad') && flag(el)); });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = $$('input,select,textarea', form).filter(el => !el.checkValidity());
    $$('input,select,textarea', form).forEach(flag);
    if (bad.length) { bad[0].focus(); return show('er', 'Please complete the highlighted fields and try again.'); }
    if (form.elements.website.value || Date.now() - opened < 2500) return show('er', 'Submission blocked. Please try again.');
    const key = 'cabs_last_' + type, last = +localStorage.getItem(key) || 0;
    if (Date.now() - last < 45000) return show('er', 'You have just submitted this form. Please wait a minute before sending another.');
    const db = window.CABS_DB && window.CABS_DB();
    if (!db) return show('er', 'We could not connect to our admissions system. Check your internet connection and reload the page, or email <a href="mailto:' + esc(CFG.notifyEmail || '') + '">' + esc(CFG.notifyEmail || '') + '</a>.');

    const data = {};
    $$('input,select,textarea', form).forEach(el => { if (!el.name || el.name === 'website') return; if (el.type === 'checkbox') { if (el.checked) data[el.name] = true; } else if (el.value.trim()) data[el.name] = clean(el.value); });
    const ref = rid();
    const rec = Object.assign({}, data, { ref, status: 'new', seen: false, createdAt: firebase.database.ServerValue.TIMESTAMP });
    const btn = $('button[type=submit]', form), label = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Sending…';
    try {
      await timeout(db.ref(NODE[type]).push(rec), 15000);
      try { localStorage.setItem(key, Date.now()); } catch (_) {}
      /* optional e-mail copy; never blocks or fails the submission */
      if (CFG.notifyEmail) {
        const mail = Object.assign({}, data, { declared: data.declared ? 'Yes' : undefined }, { Reference: ref, _subject: TITLE[type] + ' - ' + (data.fullName || '') + ' (' + ref + ')', _template: 'table', _captcha: 'false' });
        fetch('https://formsubmit.co/ajax/' + CFG.notifyEmail, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(mail), keepalive: true, referrerPolicy: 'no-referrer' }).catch(() => {});
      }
      form.reset(); form.hidden = true;
      const first = esc((data.fullName || '').split(' ')[0]);
      const intro = type === 'application' ? 'Your application has been received by the Admissions Office.' : type === 'prospectus' ? 'Your request for the prospectus and fee schedule has been received.' : type === 'mou' ? 'Your partnership enquiry has been received by our leadership team.' : 'Your message has been received by the Admissions Office.';
      show('ok', '<h3>Thank you, ' + first + '.</h3><p>' + intro + ' Our team has been notified and will reply within two working days.</p><p style="margin-top:1rem">Your reference number<br><span class="ref">' + ref + '</span></p>' +
        (type === 'application' ? '<p style="margin-top:1rem"><button class="btn btn-green" id="dl" type="button">Download my application (PDF)</button></p>' : '') +
        '<p style="margin-top:1rem"><a href="index.html">Back to home</a></p>');
      const dl = $('#dl'); if (dl) { const rows = Object.keys(LABEL).filter(k => data[k]).map(k => [LABEL[k], data[k]]); dl.addEventListener('click', () => window.CABS_PDF(rows, ref, 'Application Form · March 2027 Intake')); }
    } catch (err) {
      btn.disabled = false; btn.innerHTML = label;
      const denied = err && /permission/i.test(err.message || '');
      show('er', denied ? 'Your submission was refused by the server. Please check your details and try again, or contact us directly.' : 'We could not confirm that your form was sent. Please check your connection and try again, or email <a href="mailto:' + esc(CFG.notifyEmail || '') + '">' + esc(CFG.notifyEmail || '') + '</a>.');
    }
  });
});
})();

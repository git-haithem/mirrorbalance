// Mobile menu
(function(){
  var h = document.querySelector('header');
  var b = document.querySelector('.burger');
  if (b) b.addEventListener('click', function(){ h.classList.toggle('open'); });
  document.querySelectorAll('.menu a').forEach(function(a){
    a.addEventListener('click', function(){ h.classList.remove('open'); });
  });
})();

// Reveal on scroll
(function(){
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(function(e){ e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  els.forEach(function(e){ io.observe(e); });
})();

// Hero ledger: mismatched rows reconcile one by one, then loop
(function(){
  var ledger = document.querySelector('.ledger');
  if (!ledger) return;
  var it = document.documentElement.lang === 'it';
  var left = ledger.querySelectorAll('.col-a .row');
  var right = ledger.querySelectorAll('.col-b .row');
  var diffEl = ledger.querySelector('.diff');
  var statusEl = ledger.querySelector('.status');
  var originals = Array.prototype.map.call(right, function(r){ return r.lastElementChild.textContent; });
  var gaps = Array.prototype.map.call(right, function(r){ return parseFloat(r.dataset.gap || '0'); });
  var total = gaps.reduce(function(a,b){ return a+b; }, 0);
  var openStart = gaps.filter(function(g){ return g > 0; }).length;

  function fmt(n){ return n.toLocaleString(it ? 'it-IT' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function label(n){
    if (!n) return it ? 'Riconciliato' : 'Reconciled';
    return it ? (n + (n > 1 ? ' partite aperte' : ' partita aperta')) : (n + (n > 1 ? ' open items' : ' open item'));
  }
  function reset(){
    for (var i = 0; i < right.length; i++) {
      right[i].lastElementChild.textContent = originals[i];
      var cls = 'row' + (gaps[i] > 0 ? ' miss' : '');
      right[i].className = cls; left[i].className = cls;
    }
    diffEl.textContent = fmt(total); diffEl.className = 'diff open';
    statusEl.textContent = label(openStart); statusEl.className = 'status open';
  }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function run(){
    reset();
    var remaining = total, open = openStart, t = 1800;
    gaps.forEach(function(g, i){
      if (!g) return;
      setTimeout(function(){
        var cell = right[i].lastElementChild;
        cell.textContent = left[i].lastElementChild.textContent;
        right[i].className = 'row ok'; left[i].className = 'row ok';
        remaining -= g; open--;
        diffEl.textContent = fmt(Math.max(remaining, 0));
        statusEl.textContent = label(open);
        if (!open) { diffEl.className = 'diff done'; statusEl.className = 'status done'; }
      }, t);
      t += 1300;
    });
    setTimeout(run, t + 3400);
  }
  reduce ? reset() : run();
})();

// Contact form: validates, then sends to Formspree without leaving the page
(function(){
  var form = document.getElementById('contact-form');
  if (!form) return;
  var it = document.documentElement.lang === 'it';
  var msg = form.querySelector('.form-msg');
  var btn = form.querySelector('button[type="submit"]');
  var t = it ? {
    missing: 'Compila i campi obbligatori con un\'email aziendale valida.',
    sending: 'Invio in corso...',
    ok: 'Grazie, richiesta ricevuta. Ti risponderemo a breve.',
    err: 'Invio non riuscito. Scrivici a '
  } : {
    missing: 'Please fill in the required fields with a valid work email.',
    sending: 'Sending...',
    ok: 'Thank you, your request has been received. We will get back to you shortly.',
    err: 'Something went wrong. Please write to us at '
  };
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function valid(el){
    var v = (el.value || '').trim();
    if (el.type === 'email') return emailRe.test(v);
    return v.length > 0;
  }
  form.querySelectorAll('input:not([type=hidden]), textarea, select').forEach(function(el){
    var check = function(){
      var ok = valid(el);
      el.classList.toggle('valid', ok);
      if (ok) el.classList.remove('invalid');
    };
    el.addEventListener('input', check);
    el.addEventListener('change', check);
    el.addEventListener('blur', check);
  });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var bad = false;
    form.querySelectorAll('[required]').forEach(function(el){
      var ok = valid(el);
      el.classList.toggle('invalid', !ok);
      if (!ok) bad = true;
    });
    if (bad) { msg.className = 'form-msg err'; msg.textContent = t.missing; return; }
    btn.disabled = true; msg.className = 'form-msg'; msg.textContent = t.sending;
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function(r){
        if (!r.ok) throw new Error('status ' + r.status);
        form.reset();
        form.querySelectorAll('.valid').forEach(function(el){ el.classList.remove('valid'); });
        msg.className = 'form-msg ok'; msg.textContent = t.ok;
      })
      .catch(function(){
        msg.className = 'form-msg err';
        msg.innerHTML = t.err + '<a href="mailto:hello@mirrorbalance.com">hello@mirrorbalance.com</a>.';
      })
      .finally(function(){ btn.disabled = false; });
  });
})();

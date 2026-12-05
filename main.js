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

// Contact form: validates, then opens the visitor's email app with everything pre-filled
(function(){
  var form = document.getElementById('contact-form');
  if (!form) return;
  var TO = 'hello@mirrorbalance.com';
  var it = document.documentElement.lang === 'it';
  var msg = form.querySelector('.form-msg');
  var t = it ? {
    name: 'Nome', email: 'Email', company: 'Azienda / Gruppo', entities: 'Numero di società', message: 'Messaggio',
    subject: 'Richiesta Health Check', from: 'da',
    missing: 'Compila nome ed email aziendale valida.',
    opened: 'Abbiamo aperto il tuo programma di posta. Se non si è aperto nulla, scrivici a '
  } : {
    name: 'Name', email: 'Email', company: 'Company / Group', entities: 'Number of entities', message: 'Message',
    subject: 'Health Check request', from: 'from',
    missing: 'Please fill in your name and a valid work email.',
    opened: 'Your email app should now be open. If nothing happened, write to us at '
  };
  // Live state: a field turns green once correctly filled
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  form.querySelectorAll('input, textarea').forEach(function(el){
    var check = function(){
      var val = el.value.trim();
      var ok = el.type === 'email' ? emailRe.test(val) : val.length > 0;
      el.classList.toggle('valid', ok);
      if (ok) el.classList.remove('invalid');
    };
    el.addEventListener('input', check);
    el.addEventListener('blur', check);
  });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var v = function(id){ return (form.querySelector('#' + id).value || '').trim(); };
    var name = v('name'), email = v('email'), company = v('company'), entities = v('entities'), message = v('msg');
    var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    form.querySelector('#name').classList.toggle('invalid', !name);
    form.querySelector('#email').classList.toggle('invalid', !okEmail);
    if (!name || !okEmail) { msg.className = 'form-msg err'; msg.textContent = t.missing; return; }
    var subject = t.subject + (company ? ' - ' + company : ' ' + t.from + ' ' + name);
    var body = [
      t.name + ': ' + name,
      t.email + ': ' + email,
      t.company + ': ' + (company || '-'),
      t.entities + ': ' + entities,
      '',
      t.message + ':',
      message || '-'
    ].join('\n');
    window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    msg.className = 'form-msg';
    msg.innerHTML = t.opened + '<a href="mailto:' + TO + '">' + TO + '</a>.';
  });
})();

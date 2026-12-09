/* 1A Recruitment: quiet editorial motion. Vanilla JS, no libraries. */
(function(){
  var d=document, root=d.documentElement;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer=window.matchMedia&&window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if(!reduce) root.classList.add('motion');

  /* Slim nav after scrolling */
  var nav=d.querySelector('nav');
  function onNav(){ if(nav) nav.classList.toggle('slim', window.scrollY>40); }
  window.addEventListener('scroll', onNav, {passive:true}); onNav();

  /* Smooth scroll for in-page links (e.g. Discuss a hire -> #enquire) */
  d.addEventListener('click', function(e){
    var a=e.target.closest&&e.target.closest('a[href*="#"]'); if(!a) return;
    var url=new URL(a.href, location.href);
    if(url.pathname!==location.pathname||!url.hash) return;
    var t=d.getElementById(url.hash.slice(1)); if(!t) return;
    e.preventDefault();
    t.scrollIntoView({behavior: reduce?'auto':'smooth', block:'start'});
    history.replaceState(null,'',url.hash);
  });

  /* Hero crossfade: about 6 seconds per image, gentle zoom handled in CSS */
  var slides=[].slice.call(d.querySelectorAll('.hero-slides .slide'));
  if(slides.length>1 && !reduce){
    var i=0;
    setInterval(function(){
      var next=(i+1)%slides.length;
      slides[next].classList.add('on');
      slides[i].classList.remove('on');
      i=next;
    }, 6000);
  }

  if(reduce) return;

  /* Scroll reveal: fade and rise into place */
  var sel=['main section .wrap > :not(.grid):not(.passrow):not(form):not(.rows):not(.cards):not(.steps)','main .split > *','main .grid > div',
           'main .trio figure','main .passrow','main form','main .rows .row','main .cards .card','main .article > *','main .steps'];
  var els=[].slice.call(d.querySelectorAll(sel.join(','))).filter(function(el){return !el.closest('.hero');});
  els.forEach(function(el){
    el.classList.add('rv');
    var parent=el.parentElement;
    if(parent && (parent.classList.contains('grid')||parent.classList.contains('rows')||parent.classList.contains('cards')||parent.classList.contains('trio'))){
      var idx=[].indexOf.call(parent.children, el); el.style.transitionDelay=(idx*0.15)+'s';
    }
  });
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
  },{rootMargin:'0px 0px -8% 0px', threshold:0.08});
  els.forEach(function(el){ io.observe(el); });

  /* Image drift: images move slightly slower than the page */
  var drift=[].slice.call(d.querySelectorAll('main .split img, main img.drift'));
  drift.forEach(function(img){ img.classList.add('drifting'); });
  var ticking=false;
  function onDrift(){
    var vh=window.innerHeight;
    drift.forEach(function(img){
      var r=img.getBoundingClientRect();
      if(r.bottom<-100||r.top>vh+100) return;
      var off=((r.top+r.height/2)-vh/2)*-0.06;
      img.style.transform='translate3d(0,'+off.toFixed(1)+'px,0)';
    });
    ticking=false;
  }
  window.addEventListener('scroll', function(){ if(!ticking){ ticking=true; requestAnimationFrame(onDrift);} }, {passive:true});
  onDrift();

  /* Roles rows: image follows the cursor with a slight lag (desktop only) */
  var rows=d.querySelector('.rows');
  if(rows && finePointer){
    var follow=d.createElement('img'); follow.className='follow'; follow.alt=''; follow.setAttribute('aria-hidden','true');
    d.body.appendChild(follow);
    var tx=0,ty=0,x=0,y=0,active=false;
    rows.querySelectorAll('.row').forEach(function(row){
      row.addEventListener('mouseenter', function(){ follow.src=row.dataset.img; follow.classList.add('show'); active=true; });
      row.addEventListener('mouseleave', function(){ follow.classList.remove('show'); active=false; });
    });
    rows.addEventListener('mousemove', function(e){ tx=e.clientX; ty=e.clientY; });
    (function loop(){
      x+=(tx-x)*0.12; y+=(ty-y)*0.12;
      follow.style.transform='translate3d('+(x+28)+'px,'+(y-120)+'px,0)';
      requestAnimationFrame(loop);
    })();
  }
})();

/* Roles rows open and close (works with or without motion) */
document.querySelectorAll('.row-head').forEach(function(btn){
  btn.addEventListener('click', function(){
    var open=btn.getAttribute('aria-expanded')==='true';
    btn.setAttribute('aria-expanded', String(!open));
    btn.closest('.row').classList.toggle('open', !open);
  });
});
/* Steps line draws when in view */
(function(){
  var s=document.querySelector('.steps'); if(!s) return;
  if(!('IntersectionObserver' in window)){ s.classList.add('drawn'); return; }
  var o=new IntersectionObserver(function(en){ if(en[0].isIntersecting){ s.classList.add('drawn'); o.disconnect(); } },{threshold:0.3});
  o.observe(s);
})();
/* rev4: role cards crossfade between image and text; hover, focus or tap shows the text */
(function(){
  var cards=[].slice.call(document.querySelectorAll('.card'));
  if(!cards.length) return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  cards.forEach(function(c,i){
    var held=false, btn=c.querySelector('.card-frame');
    c.addEventListener('mouseenter',function(){held=true;c.classList.add('text');});
    c.addEventListener('mouseleave',function(){held=false;});
    btn.addEventListener('click',function(){c.classList.toggle('text');held=c.classList.contains('text');});
    c._held=function(){return held;};
    if(!reduce){
      setTimeout(function(){
        setInterval(function(){ if(!c._held()) c.classList.toggle('text'); },5000);
      },1700*i);
    }
  });
})();
/* rev6: tap a community tile to show its text (touch screens) */
document.querySelectorAll('.tile').forEach(function(t){ t.addEventListener('click',function(){ t.classList.toggle('text'); }); });
/* Forms: each form opens a ready-written email to hello@1arecruitment.com.
   To send forms through a form service later, put its endpoint address between the quotes below. */
var FORM_ENDPOINT = '';
(function(){
  var forms=[].slice.call(document.querySelectorAll('form[data-subject]'));
  forms.forEach(function(f){
    var note=f.querySelector('.form-note');
    var file=f.querySelector('input[type=file]');
    if(FORM_ENDPOINT){ f.action=FORM_ENDPOINT; f.method='POST'; }
    if(note) note.textContent = FORM_ENDPOINT ? 'Your details are sent securely to 1A.' : (file ? 'This opens a ready-written email. Please attach your CV before you send it.' : 'This opens a ready-written email.');
    if(file && !FORM_ENDPOINT){ file.closest('label').style.display='none'; file.required=false; }
    f.addEventListener('submit',function(e){
      e.preventDefault();
      window.dataLayer=window.dataLayer||[]; window.dataLayer.push({event:f.dataset.event});
      var data=new FormData(f);
      if(FORM_ENDPOINT){
        data.append('_subject', f.dataset.subject);
        var btn=f.querySelector('button'); if(btn){btn.disabled=true;}
        fetch(FORM_ENDPOINT,{method:'POST',body:data,headers:{'Accept':'application/json'}}).then(function(r){
          if(!r.ok) throw new Error('send failed');
          f.innerHTML='<p class="full center form-done">Thank you. We&rsquo;ve received your details and will be in touch.</p>';
        }).catch(function(){
          if(btn){btn.disabled=false;}
          if(note) note.textContent='Something went wrong. Please email hello@1arecruitment.com instead.';
        });
        return;
      }
      var lines=[]; data.forEach(function(v,k){ if(typeof v==='string') lines.push(k+': '+(v==='on'?'Yes':v)); });
      location.href='mailto:hello@1arecruitment.com?subject='+encodeURIComponent(f.dataset.subject)+'&body='+encodeURIComponent(lines.join('\n'));
      if(note) note.innerHTML='Your email app should now open with your message ready. Please press Send. If nothing opened, email us at <a href="mailto:hello@1arecruitment.com">hello@1arecruitment.com</a>.';
    });
  });
})();

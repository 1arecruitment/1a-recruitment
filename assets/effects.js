(function(){
  'use strict';
  var d=document, root=d.documentElement;
  if(!window.matchMedia) return;
  var motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  var observer=null;
  var timers=[];

  function all(sel,ctx){ return [].slice.call((ctx||d).querySelectorAll(sel)); }

  /* Carousel controls: instant movement when reduced motion is requested */
  d.addEventListener('click',function(e){
    if(!motion.matches) return;
    var btn=e.target.closest&&e.target.closest('.passnav button');
    if(!btn) return;
    var row=btn.closest('.passrow');
    var track=row&&row.querySelector('.passes');
    if(!track) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    track.scrollBy({left:Number(btn.dataset.dir)*track.clientWidth*0.9,behavior:'auto'});
  },true);

  /* Allow keyboard scrolling of the boarding pass carousel */
  all('.passes').forEach(function(track){
    if(!track.hasAttribute('tabindex')){
      track.setAttribute('tabindex','0');
      track.setAttribute('role','region');
      track.setAttribute('aria-label','Role boarding passes');
    }
  });

  /* Clip standalone photographs. The founder's portrait is deliberately excluded. */
  all('main img').forEach(function(img){
    if(img.closest('.hero, .pass, nav, footer, .tile, .card-img')) return;
    if(img.classList.contains('portrait') || /amy-byrne/.test(img.getAttribute('src')||'')) return;
    if(img.classList.contains('follow') || img.classList.contains('inline')) return;
    if(!img.closest('.split, figure, .trio')) return;

    var cs=window.getComputedStyle(img);
    var frame=d.createElement('span');
    frame.className='fx-frame';
    if(parseFloat(cs.borderTopWidth)>0) frame.classList.add('fx-framed');
    img.parentNode.insertBefore(frame,img);
    frame.appendChild(img);
    img.classList.remove('drifting');
  });

  function clear(el){
    el.classList.remove('fx-reveal','fx-pending','fx-fade-only');
    el.style.removeProperty('--fx-delay');
  }
  function showAll(){
    if(observer) observer.disconnect();
    timers.forEach(clearTimeout);
    timers=[];
    all('.fx-reveal,.fx-pending').forEach(clear);
  }

  try{
    var main=d.querySelector('main');
    if(main && 'IntersectionObserver' in window){
      var cards='.pass,.card,.grid > div,.rows .row,.trio figure,details,form,.steps li,.cta';
      var candidates=all(cards+',h1,h2,h3,h4,p,img,figure,ul,ol,blockquote,.label,.actions,.passnav',main);

      /* Frame wrappers hold standalone photographs; animate the wrapper instead */
      candidates=candidates.map(function(el){
        return el.tagName==='IMG' && el.parentElement.classList.contains('fx-frame') ? el.parentElement : el;
      });

      var selected=[];
      if(!motion.matches){
        candidates.forEach(function(el){
          if(selected.indexOf(el)!==-1) return;
          if(el.closest('.hero,.hero-slides,.follow,noscript')) return;
          if(el.closest('p') && el.tagName!=='P') return;
          var parent=el.parentElement;
          while(parent && parent!==main){
            if(selected.indexOf(parent)!==-1) return;
            parent=parent.parentElement;
          }
          var r=el.getBoundingClientRect();
          if(!r.width || !r.height) return;
          /* Anything already visible, or above the viewport, stays visible */
          if(r.top < window.innerHeight) return;
          selected.push(el);
        });

        var reveal=function(el,delay){
          observer.unobserve(el);
          el.style.setProperty('--fx-delay',delay+'ms');
          el.classList.remove('fx-pending');
          timers.push(setTimeout(function(){clear(el);},1000+delay));
        };

        observer=new IntersectionObserver(function(entries){
          var groups=new Map();
          entries.filter(function(en){return en.isIntersecting;})
            .sort(function(a,b){
              return a.target.compareDocumentPosition(b.target)&Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
            })
            .forEach(function(en){
              var el=en.target;
              var group=el.parentElement;
              var n=groups.get(group)||0;
              groups.set(group,n+1);
              reveal(el,Math.min(n,4)*90);
            });
        },{threshold:0,rootMargin:'0px 0px -24px 0px'});

        root.classList.add('js');
        selected.forEach(function(el){
          /* Keep text flowing around the founder's floating portrait */
          if(el.parentElement.matches('.founderpage,.founder-float') && !el.classList.contains('portrait')){
            el.classList.add('fx-fade-only');
          }
          el.classList.add('fx-reveal','fx-pending');
          observer.observe(el);
        });

        d.addEventListener('focusin',function(e){
          var el=e.target.closest&&e.target.closest('.fx-reveal');
          if(el){
            if(observer) observer.unobserve(el);
            clear(el);
          }
        });
      }
    }
    root.classList.add('js');
  }catch(err){
    showAll();
    root.classList.remove('js');
  }

  function onChange(){ if(motion.matches) showAll(); }
  if(motion.addEventListener) motion.addEventListener('change',onChange);
  else if(motion.addListener) motion.addListener(onChange);
  window.addEventListener('beforeprint',showAll);
})();

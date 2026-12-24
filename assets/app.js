(function(){
  var d=document,root=d.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  root.classList.add('js');
  var hdr=d.querySelector('.hdr');
  function sc(){hdr.classList.toggle('solid',scrollY>30)}sc();addEventListener('scroll',sc,{passive:true});
  // mobile menu
  var b=d.querySelector('.burger'),m=d.getElementById('mnav');
  function setMenu(o){m.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Закрыть меню':'Открыть меню');d.body.style.overflow=o?'hidden':''}
  b.addEventListener('click',function(){setMenu(b.getAttribute('aria-expanded')!=='true')});
  d.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});
  addEventListener('resize',function(){if(innerWidth>1080)setMenu(false)});
  // reveal
  var rv=d.querySelectorAll('.rv');
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    rv.forEach(function(x){io.observe(x)});
  }else rv.forEach(function(x){x.classList.add('in')});
  // page transitions
  d.addEventListener('click',function(e){
    var a=e.target.closest('a[href]');
    if(!a||reduce||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank'||a.hasAttribute('download'))return;
    var u=new URL(a.href,location.href);
    if(u.origin!==location.origin||u.pathname===location.pathname||!/\.html$|\/$/.test(u.pathname))return;
    e.preventDefault();d.body.classList.add('leaving');setTimeout(function(){location.href=a.href},230);
  });
  addEventListener('pageshow',function(e){if(e.persisted)d.body.classList.remove('leaving')});
  // toast
  var t=d.querySelector('.toast');
  function toast(s){t.textContent=s;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},2600)}
  d.querySelectorAll('[data-copy]').forEach(function(x){x.addEventListener('click',function(){
    var v=x.getAttribute('data-copy');
    (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(function(){toast('Адрес скопирован')},function(){toast(v)});
  })});
  // catalog filter
  var pills=d.querySelectorAll('.pill');
  if(pills.length){
    var cards=d.querySelectorAll('.card[data-cats]'),cnt=d.getElementById('count'),emp=d.getElementById('empty');
    function apply(c,push){
      var n=0;cards.forEach(function(k){var ok=c==='all'||k.dataset.cats.split(' ').indexOf(c)>-1;k.hidden=!ok;if(ok)n++});
      pills.forEach(function(p){p.setAttribute('aria-pressed',p.dataset.cat===c)});
      if(cnt)cnt.textContent=n;if(emp)emp.hidden=n>0;
      if(push)history.replaceState(null,'',c==='all'?location.pathname:'#'+c);
    }
    pills.forEach(function(p){p.addEventListener('click',function(){apply(p.dataset.cat,true)})});
    var h=location.hash.slice(1);apply(h&&d.querySelector('.pill[data-cat="'+h+'"]')?h:'all',false);
    addEventListener('hashchange',function(){var h=location.hash.slice(1);if(d.querySelector('.pill[data-cat="'+h+'"]'))apply(h,false)});
  }
  // lightbox
  var lb=d.getElementById('lb'),trig=[].slice.call(d.querySelectorAll('[data-lb]')),cur=0,last;
  if(lb&&trig.length){
    var im=lb.querySelector('img'),cp=lb.querySelector('figcaption');
    function show(i){cur=(i+trig.length)%trig.length;var s=trig[cur];im.src=s.dataset.lb;im.alt=s.dataset.alt||'';cp.textContent=s.dataset.alt||''}
    function open(i){last=d.activeElement;show(i);lb.classList.add('open');d.body.style.overflow='hidden';lb.querySelector('.x').focus()}
    function close(){lb.classList.remove('open');d.body.style.overflow='';if(last)last.focus()}
    trig.forEach(function(x,i){x.addEventListener('click',function(){open(i)})});
    lb.querySelector('.x').onclick=close;lb.querySelector('.p').onclick=function(){show(cur-1)};lb.querySelector('.n').onclick=function(){show(cur+1)};
    if(trig.length<2){lb.querySelector('.p').hidden=lb.querySelector('.n').hidden=true}
    lb.addEventListener('click',function(e){if(e.target===lb)close()});
    d.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;
      if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});
  }
  // contact form -> WhatsApp prefilled
  var f=d.getElementById('form');
  if(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();var ok=true;
      [['name',function(v){return v.trim().length>=2},'Укажите имя'],['msg',function(v){return v.trim().length>=5},'Напишите, какой букет и на какой повод нужен']].forEach(function(r){
        var i=f.elements[r[0]],g=r[1](i.value);i.setAttribute('aria-invalid',!g);i.parentNode.querySelector('.err').textContent=g?'':r[2];if(!g)ok=false});
      if(!ok){f.querySelector('[aria-invalid=true]').focus();return}
      var tx='Здравствуйте! Меня зовут '+f.elements.name.value.trim()+'. '+f.elements.msg.value.trim();
      window.open('https://wa.me/79189349994?text='+encodeURIComponent(tx),'_blank','noopener');
      toast('Открываем WhatsApp с готовым сообщением');
    });
  }
})();

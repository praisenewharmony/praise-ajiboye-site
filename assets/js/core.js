(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

  // count-up
  (function(){
    if(reduce||!('IntersectionObserver' in window))return;
    function setup(el){var t=el.firstChild;if(!t||t.nodeType!==3)return null;var m=t.nodeValue.match(/^([^\d]*)(\d+)(.*)$/);if(!m)return null;return{t:t,pre:m[1],n:+m[2],post:m[3],from:+(el.getAttribute('data-from')||0)}}
    function run(o){var st=null,d=1100;function f(ts){if(!st)st=ts;var k=Math.min(1,(ts-st)/d),e=1-Math.pow(1-k,3);o.t.nodeValue=o.pre+Math.round(o.from+(o.n-o.from)*e)+o.post;if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){if(x.target._cu)run(x.target._cu);io.unobserve(x.target)}})},{threshold:.4});
    $$('.tile b,.now').forEach(function(el){var o=setup(el);if(!o)return;el._cu=o;o.t.nodeValue=o.pre+o.from+o.post;io.observe(el)});
  })();

  // nav: active link + mobile sheet
  var side=$('#side'),menu=$('#menu'),scrim=$('#scrim'),links=$$('.links a, .mnav nav a');
  function drawer(v){side.classList.toggle('show',v);scrim.hidden=!v;menu.setAttribute('aria-expanded',v?'true':'false')}
  menu.addEventListener('click',function(){drawer(!side.classList.contains('show'))});
  scrim.addEventListener('click',function(){drawer(false)});
  links.forEach(function(a){a.addEventListener('click',function(){drawer(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')drawer(false)});
  if('IntersectionObserver' in window){
    var ids={};links.forEach(function(a){ids[a.getAttribute('data-s')]=1});
    var spy=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){var cur=x.target.id;links.forEach(function(a){var on=a.getAttribute('data-s')===cur;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}})},{rootMargin:'-20% 0px -70% 0px'});
    Object.keys(ids).forEach(function(i){var s=document.getElementById(i);if(s)spy.observe(s)});
  }

  // contact form: opens the visitor's email app
  (function(){var f=$('#cform');if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();var n=f.name.value.trim(),c=f.company.value.trim(),m=f.msg.value.trim(),note=$('#cfn');
    if(!n||!m){note.textContent='Please add your name and a message.';(n?f.msg:f.name).focus();return}
    var s='Message from '+n+(c?' ('+c+')':'')+' via praiseajiboye.com';
    location.href='mailto:'+['praisepajiboye','gmail.com'].join('@')+'?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(m+'\n\n'+n+(c?'\n'+c:''));
    note.textContent='Your email app should now be open with the message ready to send.'})})();

  // 2-minute view
  (function(){var b=$('#qv'),bar=$('#qbar');function set(v){document.body.classList.toggle('quick',v);b.setAttribute('aria-pressed',v?'true':'false');bar.hidden=!v;if(v)window.scrollTo({top:0,behavior:reduce?'auto':'smooth'})}
    b.addEventListener('click',function(){set(!document.body.classList.contains('quick'))});$('#qoff').addEventListener('click',function(){set(false)})})();

  // collapsible case studies (first stays open)
  (function(){
    function open(a,b,v){a.classList.toggle('collapsed',!v);b.setAttribute('aria-expanded',v?'true':'false');b.querySelector('.tx').textContent=v?'Close case study':(a.id==='cs-samples'?'Show the work samples':'Read the full case study')}
    $$('article.cs').forEach(function(a,i){
      var body=a.querySelector('.csgrid,.samplegrid');if(!body)return;body.id=body.id||(a.id+'-body');
      var b=document.createElement('button');b.type='button';b.className='cstoggle';b.setAttribute('aria-controls',body.id);b.innerHTML='<span class="tx"></span><span class="pl" aria-hidden="true">+</span>';
      a.querySelector('.cshead').appendChild(b);open(a,b,i===0);
      b.addEventListener('click',function(){open(a,b,a.classList.contains('collapsed'))});a._open=function(){open(a,b,true)};
    });
    function fromHash(){var t=location.hash&&document.getElementById(location.hash.slice(1));if(t&&t._open)t._open()}
    window.addEventListener('hashchange',fromHash);fromHash();
    document.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[href^="#cs-"]');if(l){var t=document.getElementById(l.getAttribute('href').slice(1));if(t&&t._open)t._open()}});
  })();

  // research filter
  (function(){
    var lib=$('#rlib');if(!lib)return;var btns=$$('.rfilter button');
    btns.forEach(function(b){b.addEventListener('click',function(){var f=b.getAttribute('data-f');btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});lib.classList.toggle('filtered',f!=='all');
      $$('.rdoc',lib).forEach(function(d){d.hidden=!(f==='all'||(' '+d.getAttribute('data-cat')+' ').indexOf(' '+f+' ')>-1)})})});
  })();

  // personalized company links: /for/company-name
  (function(){
    var m=location.pathname.match(/^\/for\/([a-z0-9-]+)\/?$/i);if(!m)return;var slug=m[1].toLowerCase();
    var MAP={arsa:'ARSA',hbse:'HBSE',prudential:'Prudential Center',rpm:'RPM Healthcare','rpm-healthcare':'RPM Healthcare',nkf:'the National Kidney Foundation',rutgers:'Rutgers University–Newark',onebrief:'Onebrief'};
    var name=MAP[slug]||slug.split('-').map(function(w){return w.length<=3?w.toUpperCase():w.charAt(0).toUpperCase()+w.slice(1)}).join(' ');
    var bar=$('#forbar');try{if(sessionStorage.getItem('forx'))return}catch(e){}
    $('#forname').textContent=name;bar.hidden=false;document.title='Praise Ajiboye, IT Manager, prepared for '+name.replace(/^the /,'');
    $('#forx').addEventListener('click',function(){bar.hidden=true;try{sessionStorage.setItem('forx','1')}catch(e){}});
  })();

  // intranet gallery
  (function(){
    var IG=[["img/in-queue.jpg","IT desk queue with SLA timers"],["img/in-selfhelp.jpg","Self-help before a ticket"],["img/in-ticket.jpg","One-screen triage"],["img/in-stats.jpg","Service stats"],["img/in-devices.jpg","Device inventory"],["img/in-home.jpg","Personal home dashboard"],["img/in-board.jpg","Rollout board"],["img/in-gantt.jpg","Project timeline"],["img/in-training.jpg","Training and compliance"],["img/in-directory.jpg","Staff directory"],["img/in-org.jpg","Org chart"],["img/in-mobile.jpg","On a phone"],["img/in-arch.jpg","How it fits together"]];
    var th=$('#thumbs'),img=$('#galimg'),cap=$('#galcap');if(!th)return;
    IG.forEach(function(x,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Show: '+x[1]);if(i===0)b.setAttribute('aria-current','true');
      b.innerHTML='<img src="'+x[0]+'" alt="" loading="lazy" width="156" height="98">';
      b.addEventListener('click',function(){$$('button',th).forEach(function(o){o.removeAttribute('aria-current')});b.setAttribute('aria-current','true');img.style.opacity=0;setTimeout(function(){img.src=x[0];img.alt=x[1];cap.textContent=x[1];img.style.opacity=1},150)});
      th.appendChild(b)});
  })();

  // search palette
  (function(){
    var pal=$('#pal'),q=$('#palq'),list=$('#pallist'),items=[],sel=0,shown=[],last=null;
    function add(title,kind,text,go){items.push({t:title,k:kind,x:(title+' '+kind+' '+text).toLowerCase(),go:go})}
    function jump(el){return function(){if(el._open)el._open();el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}}
    $$('main>section').forEach(function(s){var h=$('.shead h2',s);if(h)add(h.textContent,'Section',($('.hint',s)||{}).textContent||'',jump(s))});
    if($('#top'))add('Home','Page','overview praise ajiboye',jump($('#top')));if($('#contact'))add('Contact','Section','email linkedin message',jump($('#contact')));$$('.nb').forEach(function(a){var h=$('h3',a);if(h)add(h.textContent,'Blog post',a.textContent,jump(a))});
    $$('article.cs').forEach(function(a){add($('h3',a).textContent,'Case study',a.textContent,jump(a))});
    $$('.ldoc').forEach(function(a){add($('h3',a).textContent,'Built',a.textContent,jump(a))});
    $$('.rdoc').forEach(function(a){var l=$('a.rlink',a);add($('h3',a).textContent,'Research (PDF)',a.textContent,function(){window.open(l.href,'_blank','noopener')})});
    $$('.xp>li').forEach(function(a){add($('h3',a).textContent,'Experience',a.textContent,jump(a))});
    $$('.rows li').forEach(function(a){add($('h3',a).textContent,'Capability',a.textContent,jump(a))});
    add('Resume','PDF','cv download',function(){window.open('resume.pdf','_blank','noopener')});
    function render(){var v=q.value.trim().toLowerCase(),ws=v.split(/\s+/).filter(Boolean);
      shown=items.filter(function(it){return ws.every(function(w){return it.x.indexOf(w)>-1})});
      if(v)shown.sort(function(a,b){return (b.t.toLowerCase().indexOf(ws[0])>-1)-(a.t.toLowerCase().indexOf(ws[0])>-1)});
      shown=shown.slice(0,v?12:9);sel=0;list.innerHTML='';
      if(!shown.length){list.innerHTML='<li class="none">Nothing matches that. Try another word.</li>';return}
      shown.forEach(function(it,i){var li=document.createElement('li');li.setAttribute('role','option');li.setAttribute('aria-selected',i===sel?'true':'false');var b=document.createElement('b');b.textContent=it.t;var s=document.createElement('span');s.textContent=it.k;li.appendChild(b);li.appendChild(s);
        li.addEventListener('click',function(){choose(i)});li.addEventListener('mousemove',function(){mark(i)});list.appendChild(li)})}
    function mark(i){sel=i;$$('li',list).forEach(function(li,j){li.setAttribute('aria-selected',j===i?'true':'false')})}
    function choose(i){var it=shown[i];if(!it)return;close();it.go()}
    // the other pages are read once, the first time search opens
    var loaded=false;
    function has(t,k){t=t.trim().toLowerCase();return items.some(function(it){return it.t.trim().toLowerCase()===t&&it.k===k})}
    function far(title,kind,text,url){title=(title||'').trim();if(!title||has(title,kind))return;add(title,kind,text||'',function(){location.href=url})}
    function loadAll(){if(loaded||!window.fetch||!window.DOMParser)return;loaded=true;
      var seen={},here=location.pathname.replace(/\/$/,'')||'/',urls=[];
      $$('.links a[href], .foot .fcol a[href]').forEach(function(a){var h=a.getAttribute('href');if(!h||h.charAt(0)!=='/'||h.indexOf('.')>-1||h.indexOf('#')>-1)return;h=h.replace(/\/$/,'')||'/';if(h===here||seen[h])return;seen[h]=1;urls.push(h)});
      ['/work/nexus-ai','/work/governai','/work/pulse','/work/cio-lens','/blog/just-because-you-can-build-it','/blog/why-people-hate-cybersecurity','/blog/on-the-other-end-of-the-phone','/blog/the-dangerous-comfort-of-thinking-were-secure','/blog/why-the-best-it-departments-are-almost-invisible','/blog/when-the-internet-forgot-where-to-go','/blog/are-we-becoming-too-comfortable-with-cyberattacks'].forEach(function(h){if(h!==here&&!seen[h]){seen[h]=1;urls.push(h)}});
      urls.forEach(function(u){fetch(u,{credentials:'same-origin'}).then(function(r){return r.ok?r.text():''}).then(function(t){if(!t)return;var doc=new DOMParser().parseFromString(t,'text/html'),Q=function(s,r){return [].slice.call((r||doc).querySelectorAll(s))},name=(doc.title||'').split('|')[0].trim()||u.slice(1);
        function at(el){var n=el;while(n&&n.nodeType===1&&!n.id)n=n.parentNode;return u+(n&&n.id?'#'+n.id:'')}
        far(name,'Page','',u);
        Q('main>section').forEach(function(s){var h=s.querySelector('.shead h2,.shead h1');if(h)far(h.textContent,'Section',(s.querySelector('.hint')||{}).textContent||'',at(s))});
        Q('.lp-sec').forEach(function(s){var h=s.querySelector('h2');if(h&&s.id)far(name.split(':')[0]+': '+h.textContent,'Section','',u+'#'+s.id)});
        Q('article.cs').forEach(function(a){var h=a.querySelector('h3');if(h)far(h.textContent,'Case study',a.textContent,at(a))});
        Q('.ldoc').forEach(function(a){var h=a.querySelector('h3');if(h)far(h.textContent,'Built',a.textContent,at(a))});
        Q('.rdoc').forEach(function(a){var h=a.querySelector('h3');if(h)far(h.textContent,'Research',a.textContent,at(a))});
        Q('.nb').forEach(function(a){var h=a.querySelector('h3');if(h)far(h.textContent,'Blog post',a.textContent,at(a))});
        Q('.jr').forEach(function(a){var h=a.querySelector('h3');if(h)far(h.textContent,'Experience',a.textContent,at(a))});
        if(!pal.hidden)render()}).catch(function(){})})}
    function open(){last=document.activeElement;pal.hidden=false;q.value='';render();q.focus();loadAll()}
    function close(){pal.hidden=true;if(last&&last.focus)last.focus()}
    $('#searchbtn').addEventListener('click',open);
    pal.addEventListener('click',function(e){if(e.target===pal)close()});
    q.addEventListener('input',render);
    document.addEventListener('keydown',function(e){
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal.hidden?open():close();return}
      if(pal.hidden)return;
      if(e.key==='Escape')close();
      else if(e.key==='ArrowDown'){e.preventDefault();mark(Math.min(shown.length-1,sel+1))}
      else if(e.key==='ArrowUp'){e.preventDefault();mark(Math.max(0,sel-1))}
      else if(e.key==='Enter'){e.preventDefault();choose(sel)}
    });
  })();
})();

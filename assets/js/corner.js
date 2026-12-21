/* Off the clock (About page): books on a shelf, five records in a crate, a lamp.
   Lists come from the admin page (content.books, content.songs); the defaults below are Praise's own.
   A book's or song's line is optional: with no line, a book shows a bookplate and a song shows no note. */
(function(){
  var d=document,corner=d.getElementById('corner');if(!corner)return;
  var CMS=window.__CMS||{};
  var BOOKS=Array.isArray(CMS.books)&&CMS.books.length?CMS.books:[
    {title:'Battlefield of the Mind',author:'Joyce Meyer',note:''},
    {title:'Unlearn',author:'Humble the Poet',note:''},
    {title:'Half of a Yellow Sun',author:'Chimamanda Ngozi Adichie',note:''},
    {title:'Purple Hibiscus',author:'Chimamanda Ngozi Adichie',note:''},
    {title:'How Cybersecurity Really Works',author:'Sam Grubb',note:''},
    {title:'Go H*ck Yourself',author:'Bryson Payne',note:''},
    {title:'Human Compatible',author:'Stuart Russell',note:''},
    {title:'May We Feed the King',author:'Rebecca Perry',note:''},
    {title:'Atomic Habits',author:'James Clear',note:''}];
  // songs are listed from number 1 down
  var SONGS=Array.isArray(CMS.songs)&&CMS.songs.length?CMS.songs:[
    {title:'Colorado',artist:'Johnny Drille',note:'',url:''},
    {title:'Human Nature',artist:'Michael Jackson',note:'',url:''},
    {title:'Shake Your Body (Down to the Ground)',artist:'The Jacksons',note:'',url:''},
    {title:'Blame It on the Boogie',artist:'The Jacksons',note:'',url:''},
    {title:'Ilu Olu',artist:'Umu Obiligbo',note:'',url:''}];
  SONGS=SONGS.slice(0,5);BOOKS=BOOKS.slice(0,12);
  // looks are assigned by position, so the lists stay simple to edit
  var BL=[{c:'#1c2b45',x:'#F3EBD8',w:46,h:246,k:'foil ser cloth'},{c:'#E9E2D0',x:'#1a1712',w:34,h:214,k:'gloss'},{c:'#C4902F',x:'#1a1208',w:52,h:238,k:'ser gloss'},
    {c:'#4A2A57',x:'#F2E6F2',w:40,h:232,k:'ser foil cloth'},{c:'#17191c',x:'#E7E9EC',w:38,h:252,k:'gloss'},{c:'#7B2A1E',x:'#F6E9DA',w:34,h:252,k:'gloss'},
    {c:'#2E4B44',x:'#EFEAD9',w:44,h:240,k:'foil cloth'},{c:'#6E1E2A',x:'#F4E4C9',w:36,h:226,k:'ser foil cloth'},{c:'#C9B58E',x:'#2a2012',w:36,h:214,k:'ser'},
    {c:'#33415C',x:'#F1EEE8',w:40,h:236,k:'cloth'},{c:'#8E6C3A',x:'#FBFAF7',w:32,h:220,k:'ser gloss'},{c:'#22201c',x:'#EBD9A6',w:42,h:244,k:'foil ser cloth'}];
  var SL=[{c:'#14110D',x:'#EBD9A6',lab:'#C9A15A',lt:'#16130F',gold:1},{c:'#2E4B44',x:'#EFEAD9',lab:'#B9CDBF',lt:'#12211d'},{c:'#6A2026',x:'#F4E7D6',lab:'#E0AFA0',lt:'#2a0b0d'},
    {c:'#2C4257',x:'#F1EEE8',lab:'#9FB1C7',lt:'#101820'},{c:'#EFE7D6',x:'#16130F',lab:'#E4D7BA',lt:'#16130F'}];
  function el(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  function $(id){return d.getElementById(id)}

  // ----- books -----
  var shelf=$('oc-shelf'),book=$('oc-book'),boards=$('oc-boards'),right=$('oc-right');
  function openBook(i,animate){var b=BOOKS[i],L=BL[i%BL.length];
    [].forEach.call(shelf.querySelectorAll('.obk'),function(s,k){s.setAttribute('aria-pressed',k===i?'true':'false')});
    $('oc-bk').textContent='Book '+(i+1)+' of '+BOOKS.length;$('oc-bt').textContent=b.title;$('oc-ba').textContent=b.author||'';
    right.innerHTML='';
    if(b.note){right.appendChild(el('p',null,b.note));right.appendChild(el('span','sig','Praise'))}
    else{var pl=el('div','plate');pl.appendChild(el('small',null,'From the library of'));pl.appendChild(el('i'));pl.appendChild(el('b',null,'Praise Ajiboye'));right.appendChild(pl)}
    var cv=$('oc-cover');cv.textContent=b.title;boards.style.setProperty('--bc',L.c);boards.style.setProperty('--bt',L.x);
    if(animate){book.classList.remove('turn');void book.offsetWidth;book.classList.add('turn')}}
  BOOKS.forEach(function(b,i){var L=BL[i%BL.length],last=i===BOOKS.length-1&&BOOKS.length>3;
    var s=el('button','obk '+L.k+(last?' lean':''));s.type='button';
    s.style.setProperty('--w',L.w+'px');s.style.setProperty('--h',L.h+'px');s.style.setProperty('--c',L.c);s.style.setProperty('--t',L.x);
    s.setAttribute('aria-pressed','false');s.setAttribute('aria-label',b.title+(b.author?', by '+b.author:''));
    var sp=el('i','sp');sp.appendChild(el('span','bd t'));sp.appendChild(el('span','bd t2'));sp.appendChild(el('span','tt',b.title));sp.appendChild(el('span','bd b'));sp.appendChild(el('span','mk'));
    var cv=el('i','ocv');cv.appendChild(el('b',null,b.title));var ft=el('span');ft.appendChild(el('hr'));var sm=el('small',null,b.author||'');sm.style.display='block';sm.style.marginTop='10px';ft.appendChild(sm);cv.appendChild(ft);
    s.appendChild(sp);s.appendChild(cv);s.appendChild(el('i','tp'));
    s.addEventListener('click',function(){if(s.getAttribute('aria-pressed')==='true'){s.setAttribute('aria-pressed','false');return}openBook(i,true)});
    shelf.insertBefore(s,shelf.querySelector('.bookend'))});
  if(BOOKS.length){openBook(0,false);shelf.querySelector('.obk').setAttribute('aria-pressed','false')}

  // ----- records -----
  var crate=$('oc-crate'),deck=$('oc-deck'),plq=$('oc-plq');
  function play(i){var s=SONGS[i],L=SL[i%SL.length],n=i+1;
    [].forEach.call(crate.querySelectorAll('.slv'),function(x){x.setAttribute('aria-pressed',x.getAttribute('data-i')===String(i)?'true':'false')});
    deck.classList.remove('playing');deck.style.setProperty('--lab',L.lab);deck.style.setProperty('--labt',L.lt);
    $('oc-recn').textContent=n;$('oc-rect').textContent=s.title;void deck.offsetWidth;deck.classList.add('playing');
    plq.innerHTML='';plq.classList.remove('osw');
    plq.appendChild(el('span','ok','Number '+n+' of 2026'));plq.appendChild(el('h3',null,s.title));if(s.artist)plq.appendChild(el('span','au',s.artist));if(s.note)plq.appendChild(el('p','owhy',s.note));
    var a=el('a',null,'Listen');a.href=s.url||('https://open.spotify.com/search/'+encodeURIComponent(s.title+' '+(s.artist||'')));a.target='_blank';a.rel='noopener';
    a.setAttribute('aria-label','Listen to '+s.title+(s.artist?' by '+s.artist:'')+' (opens in a new tab)');plq.appendChild(a);
    void plq.offsetWidth;plq.classList.add('osw')}
  // number 5 stands at the back left, number 1 at the front right
  for(var j=SONGS.length-1;j>=0;j--)(function(i){var s=SONGS[i],L=SL[i%SL.length],n=i+1,pos=SONGS.length-1-i;
    var b=el('button','slv'+(L.gold?' gold':''));b.type='button';b.setAttribute('data-i',i);b.style.setProperty('--c',L.c);b.style.setProperty('--t',L.x);
    b.style.setProperty('--r',[-3,2,-1.5,2.5,-2][pos%5]+'deg');b.style.setProperty('--z',pos+1);
    b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Number '+n+': '+s.title+(s.artist?', by '+s.artist:''));
    b.appendChild(el('span','disc'));var art=el('span','art');art.appendChild(el('span','n',n));var tt=el('span','tt',s.title);if(s.artist)tt.appendChild(el('span','ar',s.artist));art.appendChild(tt);b.appendChild(art);
    b.addEventListener('click',function(){play(i)});crate.insertBefore(b,crate.querySelector('.slats'))})(j);

  // ----- lamp -----
  var cord=$('oc-cord'),lamp=$('oc-lamp');
  function place(){var a=corner.getBoundingClientRect(),b=lamp.getBoundingClientRect();corner.style.setProperty('--lx',(b.left-a.left+b.width/2)+'px');corner.style.setProperty('--ly',(b.top-a.top+70)+'px')}
  function light(on){place();corner.classList.toggle('eve',on);cord.setAttribute('aria-pressed',on?'true':'false')}
  place();addEventListener('resize',place);addEventListener('load',place);
  cord.addEventListener('click',function(){light(!corner.classList.contains('eve'))});
  // the site's dark theme starts the room in evening light
  if(d.documentElement.getAttribute('data-theme')==='dark')light(true);
})();

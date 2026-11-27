
/* слайдер */
const hero=$('#hero'),slides=$$('.slide'),dots=$$('.dots button');let cur=0;
function go(i){cur=(i+slides.length)%slides.length;slides.forEach((s,j)=>{s.classList.toggle('on',j===cur);s.inert=j!==cur;});dots.forEach((d,j)=>d.setAttribute('aria-current',j===cur));}
/* время слайда — заливка линии: доехала до конца, листаем; под мышью замирает */
dots.forEach((d,i)=>{d.onclick=()=>go(i);d.addEventListener('animationend',()=>{if(i===cur)go(cur+1);});});
const stop=()=>hero.classList.add('hold'),play=()=>hero.classList.remove('hold');
hero.addEventListener('mouseenter',stop);hero.addEventListener('mouseleave',play);hero.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))stop();});hero.addEventListener('focusout',play);
hero.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft')go(cur-1);});
let sx0=null;hero.addEventListener('touchstart',e=>{sx0=e.touches[0].clientX;stop();},{passive:true});
hero.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx0;if(Math.abs(d)>50)go(cur+(d<0?1:-1));play();});
go(0);play();

/* герои: face — центр лица на рисунке (доли) и ширина лица (доля ширины) */
const H=[
 {id:'risulya',name:'Рисуля', dir:'творчество и воображение',  desc:'Превращает любую игру в целую историю. Здесь нет неправильных ответов.',c:'#9B6FD6',on:'#fff',r:[-5,8],body:[87.3, 200.3, 217.7],face:[0.47, 0.47, 0.41]},
 {id:'chisami',name:'Чисами', dir:'эмоции и чувства',          desc:'Помогает понимать свои чувства и чувства других: и радость, и грусть.',c:'#F08AB4',on:'#fff',r:[3,0],body:[123.0, 174.3, 194.0],face:[0.49, 0.59, 0.26]},
 {id:'pasibs', name:'Пасибс', dir:'дружба и забота о других',  desc:'Учит делиться, дружить и говорить «спасибо».',c:'#5FB98E',on:'#fff',r:[-2,6],body:[106.3, 170.3, 204.0],face:[0.48, 0.38, 0.55]},
 {id:'dnyam',  name:'Дням',   dir:'развитие и обучение',       desc:'Растёт по чуть-чуть каждый день: учит замечать новое и не бояться пробовать.',c:'#48A2FB',on:'#fff',r:[4,-4],body:[139.0, 217.0, 148.3],face:[0.48, 0.36, 0.67]},
 {id:'pryzh',  name:'Прыж',   dir:'энергия и движение',        desc:'Заряжает бодростью и зовёт двигаться, когда нужно выплеснуть энергию.',c:'#F4C33F',on:'#33291F',r:[-3,4],body:[145.0, 227.0, 149.3],face:[0.46, 0.44, 0.56]},
 {id:'kron',   name:'Крон',   dir:'логика и самостоятельность',desc:'Учит планировать и доводить дело до конца: «Сначала подумай,<br>потом строй».',c:'#F2994A',on:'#fff',r:[2,-2],body:[141.0, 169.0, 150.3],face:[0.44, 0.38, 0.4]},
 {id:'vosneka',name:'Воснека',dir:'отдых и забота о себе',     desc:'Напоминает, что после игры важно отдохнуть и позаботиться о себе.',c:'#D8C29B',on:'#33291F',r:[-4,6],body:[101.7, 217.3, 184.3],face:[0.69, 0.5, 0.38]},
];
const fan=$('#heroes');
fan.innerHTML=H.map((h,i)=>`<div class="slot" style="--z:${i};--c:${h.c};--on:${h.on};--r:${h.r[0]}deg;--y:${h.r[1]}px;--ox:${h.face[0]*100}%;--oy:${h.face[1]*100}%;--bx:${h.body[0]/2.9}%;--by:${h.body[1]/4.1}%;--bw:${h.body[2]/2.9}%"><a class="card" href="katalog.html?hero=${h.id}">
 <span class="txt"><span class="name">${h.name}</span><span class="dir">${h.dir}</span><span class="desc">${h.desc}</span></span>
 <img class="face" src="img/face-${h.id}.png" alt=""><img class="body" src="img/geroy-${h.id}.png" alt=""><span class="more">игрушки героя →</span></a></div>`).join('');
/* пунктирные кольца статей */
$$('.circles span').forEach(e=>e.insertAdjacentHTML('beforeend','<svg viewBox="0 0 224 224" aria-hidden="true"><circle cx="112" cy="112" r="109"/></svg>'));
const slots=$$('.slot');
function aim(){slots.forEach((s,i)=>{const f=$('.face',s),b=$('.body',s),t=$('.txt',s),[fx,fy,fw]=H[i].face;
  s.style.setProperty('--fdx',b.offsetLeft+fx*b.offsetWidth-f.offsetLeft+'px');s.style.setProperty('--fdy',b.offsetTop+fy*b.offsetHeight-f.offsetTop+'px');s.style.setProperty('--fs',(fw*b.offsetWidth/f.offsetWidth).toFixed(3));
  const pad=parseFloat(getComputedStyle(t).paddingLeft),vis=t.clientWidth-34; // 34 — нахлёст соседней карточки
 
  $$('.name,.dir',s).forEach(e=>e.style.setProperty('--dx',(vis-e.offsetWidth)/2-pad+'px'));});}
/* карточка целиком входит в окно; считаем по неподвижной ячейке */
function open(s){slots.forEach(x=>x.classList.toggle('on',x===s));if(!s)return;
  const r=s.getBoundingClientRect(),g=r.width*.03,p=innerWidth<768?12:40,W=document.documentElement.clientWidth;
  s.style.setProperty('--sx',Math.round(r.left-g<p?p-(r.left-g):r.right+g>W-p?W-p-(r.right+g):0)+'px');}
slots.forEach(s=>{
  s.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')open(s);});
  s.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')open(null);});
  s.addEventListener('focusin',()=>{if($('.card',s).matches(':focus-visible'))open(s);});s.addEventListener('focusout',()=>open(null));
  $('.card',s).addEventListener('click',e=>{if(matchMedia('(hover: none)').matches&&!s.classList.contains('on')){e.preventDefault();open(s);}});
});
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){fan.classList.add('shown');o.disconnect();}},{threshold:.25}).observe(fan);

/* пунктир: строится от реальных блоков, прорисовывается при прокрутке */
const stage=$('#stage'),svg=$('#route');let segs=[];
function route(){
  const S=stage.getBoundingClientRect(),R=e=>{const r=e.getBoundingClientRect();return{l:r.left-S.left,t:r.top-S.top,r:r.right-S.left,b:r.bottom-S.top};};
  const W=S.width,k=W/1440,m=W<768,he=R(hero),fa=R(fan),bl=R($('.blue')),ti=R($('#kidsTitle')),bt=R($('#kidsBtn')),n=v=>v.toFixed(1);
  const y0=he.b-(m?40:61),y1=fa.t+110,h=y1-y0,x0=m?34:209*k,xm=m?10:142*k,x1=m?70:322*k;
  const bx=m?W*.8:1132*k,by=fa.b-95,ex=m?W*.72:Math.min(ti.r-60,1237*k),ey=ti.t-22;
  const ci=R($('.circles')),cx=m?W*.5:Math.min(W-50,1215*k),cy=m?ci.b+12:bt.t-4,dx=W*(m?.42:.694),dy=bl.b-(m?.42:.694)*58-2;
  const D=[
   ['tan',`M${n(x0)} ${n(y0)}C${n(x0-20*k)} ${n(y0+h*.16)} ${n(xm-5)} ${n(y0+h*.39)} ${n(xm)} ${n(y0+h*.55)}C${n(xm+9)} ${n(y0+h*.82)} ${n(xm+(x1-xm)*.42)} ${n(y0+h*.92)} ${n(x1)} ${n(y1)}`],
   ['cream',`M${n(bx)} ${n(by)}C${n(bx+(m?60:134*k))} ${n(by+(ey-by)*.42)} ${n(ex+16)} ${n(by+(ey-by)*.45)} ${n(ex)} ${n(ey)}`,`M${n(ex-11)} ${n(ey-11)}L${n(ex)} ${n(ey)}L${n(ex+12)} ${n(ey-8)}`],
   ['cream',`M${n(cx)} ${n(cy)}C${n(cx-15)} ${n(cy+(dy-cy)*.82)} ${n(dx+(cx-dx)*.6)} ${n(dy-8)} ${n(dx)} ${n(dy)}`],
   ['tan',`M${n(dx)} ${n(dy)}C${n(dx*.43)} ${n(dy+30)} ${n(dx*.2)} ${n(dy+8)} ${n(m?20:60*k)} ${n(dy+(m?60:210))}`]];
  if(!m){const g=R($('#grid')),so=R($('#social')),fo=R($('#foot'));D.push(['tan',`M${n(W-70)} ${n(g.b-60)}C${n(W-10)} ${n(g.b+40)} ${n(W-120)} ${n(so.t-60)} ${n(W*.82)} ${n(so.t+14)}`],['tan',`M${n(W*.44)} ${n(so.b-30)}C${n(W*.42)} ${n(so.b+30)} ${n(W*.34)} ${n(so.b+20)} ${n(W*.26)} ${n(fo.t+56)}`]);}
  svg.setAttribute('viewBox',`0 0 ${W} ${S.height}`);
  svg.innerHTML=D.map(([c,d,a],i)=>`<mask id="mk${i}" maskUnits="userSpaceOnUse" x="-50" y="0" width="${W+100}" height="${S.height}"><path class="m" d="${d}"/></mask><path class="d ${c}" d="${d}" mask="url(#mk${i})"/>${a?`<path class="d ${c} head" style="stroke-dasharray:none" d="${a}"/>`:''}`).join('');
  segs=$$('.m',svg).map((p,i)=>{const L=p.getTotalLength(),a=p.getPointAtLength(0).y,b=p.getPointAtLength(L).y;p.style.strokeDasharray=L+1;return{p,L,a,b,head:i===1?$('.head',svg):null};});
  draw();}
function draw(){const y=scrollY-stage.offsetTop+innerHeight*.78;segs.forEach(s=>{const q=still?1:Math.max(0,Math.min(1,(y-s.a+40)/(s.b-s.a+40)));s.p.style.strokeDashoffset=(s.L+1)*(1-q);if(s.head)s.head.style.opacity=q>=.98?1:0;});}
addEventListener('scroll',draw,{passive:true});
const layout=()=>{aim();route();};
new ResizeObserver(layout).observe(stage);addEventListener('load',layout);
document.fonts.ready.then(()=>{layout();fan.scrollLeft=slots[3].offsetLeft-(fan.clientWidth-slots[3].offsetWidth)/2; // на телефоне лента начинается с Дняма
 setTimeout(()=>fan.classList.add('ready'),60);});

catalog($('#grid'),$('#filter'));

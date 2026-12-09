const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* пример: оценки, подписи и ссылки магазинов заменить настоящими */
const TOYS=[
 {id:'balansir',name:'Кошки-мышки',full:'Балансир «Кошки-мышки»',cat:'развивающие',type:'балансир',age:'от 3 лет',tag:'новинка',c:'#48A2FB',hero:'dnyam',view:'stoit',img:'balansir-chisto',
  text:'Строим башню из мышек на сырной луне и не даём ей упасть. Луна качается, поэтому каждую мышку нужно поставить точно: ребёнок учится видеть равновесие и ждать.',
  learn:['равновесию и точным движениям рук','терпению: башня растёт, только если не спешить','счёту: сколько мышек удержит луна?'],mat:'дерево',set:'луна-качалка, кошка, мышки',photos:['foto-ruka','foto-mysh']},
 {id:'nabor',name:'Дням и Чисами',full:'Набор пазлов «Дням и Чисами»',cat:'развивающие',type:'пазлы на липучках',age:'от 2 лет',tag:'хит',rate:'4,9',n:128,c:'#5FB98E',hero:'pasibs',view:'lezhit',img:'lezhit-zveri',
  text:'Животные на липучках, макси-пазлы и секретики в одной коробке. Можно собирать по образцу, а можно придумать своего зверя.',
  learn:['собирать целое из частей','узнавать животных и придумывать новых','играть вместе и делиться деталями'],mat:'дерево',set:'пазлы на липучках, макси-пазлы, секретики',photos:['girl-sm','kid-sm','dad']},
 {id:'chemodomik',name:'Чемодомик',full:'Чемодомик',cat:'для девочек',type:'кукольный домик',age:'от 3 лет',rate:'4,8',n:64,c:'#F08AB4',hero:'chisami',view:'stoit',img:'chemodomik',
  text:'Домик, который складывается в чемодан. Внутри мебель и жители: историю можно взять с собой и продолжить в гостях.',
  learn:['рассказывать истории по ролям','замечать чувства героев','убирать игрушки на место'],mat:'дерево',set:'чемодан-домик, мебель, фигурки',photos:[]},
 {id:'sorter',name:'Цвета',full:'Сортер «Цвета»',cat:'развивающие',type:'сортер',age:'от 1 года',tag:'новинка',c:'#9B6FD6',hero:'risulya',view:'lezhit',img:'lezhit-cveta',
  text:'Крупные рамки и вкладыши: у каждого цвета свой предмет. Первая игра на внимание для самых маленьких.',
  learn:['различать цвета','находить пару по форме','аккуратным движениям пальцев'],mat:'дерево',set:'рамки и вкладыши по цветам',photos:['foto-polovinki']},
];
const CATS=['все','развивающие','для девочек','для мальчиков','интерьерные'];
/* герои: c — цвет блока, on — цвет текста на нём, help — «помогает ребёнку» */
const HEROES=[
 {id:'risulya',fb:[40.5,156.7,209,186.5],name:'Рисуля',dir:'творчество и воображение',desc:'Превращает любую игру в целую историю. Здесь нет неправильных ответов.',c:'#9B6FD6',on:'#fff',help:['придумывать свои истории','играть без «правильного» ответа','видеть в кубике целый дом']},
 {id:'chisami',fb:[29,84,261,281],name:'Чисами',dir:'эмоции и чувства',desc:'Помогает понимать свои чувства и чувства других: и радость, и грусть.',c:'#F08AB4',on:'#fff',help:['назвать словами, что чувствуешь','заметить, когда другу грустно','переждать злость и не сломать башню']},
 {id:'pasibs',fb:[-15,138,320,224],name:'Пасибс',dir:'дружба и забота о других',desc:'Учит делиться, дружить и говорить «спасибо».',c:'#5FB98E',on:'#fff',help:['делиться игрушками без обиды','говорить «спасибо» и «пожалуйста»','помогать тому, кому трудно']},
 {id:'dnyam',fb:[22,153.9,247,180],name:'Дням',dir:'развитие и обучение',desc:'Растёт по чуть-чуть каждый день: учит замечать новое и не бояться пробовать.',c:'#48A2FB',on:'#fff',help:['пробовать новое и не бояться ошибиться','замечать, чему научился за день','задавать вопросы и искать ответ']},
 {id:'pryzh',fb:[42,164,206,172],name:'Прыж',dir:'энергия и движение',desc:'Заряжает бодростью и зовёт двигаться, когда нужно выплеснуть энергию.',c:'#F4C33F',on:'#33291F',help:['выплеснуть энергию в игре, а не в капризе','чувствовать своё тело','двигаться даже дома в дождь']},
 {id:'kron',fb:[75,131,165,210],name:'Крон',dir:'логика и самостоятельность',desc:'Учит планировать и доводить дело до конца: «Сначала подумай,<br>потом строй».',c:'#F2994A',on:'#fff',help:['сначала подумать, потом строить','доводить дело до конца','делать самому, без подсказки']},
 {id:'vosneka',fb:[40.5,165.3,209,169.4],name:'Воснека',dir:'отдых и забота о себе',desc:'Напоминает, что после игры важно отдохнуть и позаботиться о себе.',c:'#D8C29B',card:'#FCE7C5',block:'#FCE7C5',on:'#33291F',help:['замечать, что устал','отдыхать после игры','спокойно засыпать']},
];
const NAMES=Object.fromEntries(HEROES.map(h=>[h.id,[h.name,h.dir]]));
const fpos=h=>`--fl:${(h.fb[0]+h.fb[2]/2)/2.9}%;--ft:${(h.fb[1]+h.fb[3]/2)/4.1}%;--fw:${h.fb[2]/2.9}%`;
const heroCard=h=>`<a class="hcard" href="geroy.html?id=${h.id}" style="--c:${h.card||h.c};--on:${h.on};${fpos(h)}"><b>${h.name}</b><small>${h.dir}</small><img src="img/face-${h.id}.png" alt=""></a>`;
const ARTS=[
 {id:'logika',t:'Как развивать логику в игре: пять простых заданий',k:'логика',m:'6 минут',img:'foto-mysh',ready:1},
 {id:'balansir-igry',t:'Пять игр с балансиром, кроме башни',k:'логика',m:'4 минуты',img:'foto-ruka'},
 {id:'bashnya',t:'Если башня упала: как не расстроиться вместе',k:'эмоции',m:'5 минут',img:'dad-sm'},
 {id:'dozhd',t:'Игры на движение, когда за окном дождь',k:'самостоятельность',m:'4 минуты',img:'kid-sm'},
 {id:'zver',t:'Придумай зверя: игра для воображения',k:'воображение',m:'3 минуты',img:'girl-sm'},
];
const otz=n=>{const a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'отзыв':a>1&&a<5&&(b<12||b>14)?'отзыва':'отзывов');};
const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 14.6 9l6.9.5-5.3 4.4 1.7 6.7L12 17l-5.9 3.6 1.7-6.7L2.5 9.5l6.9-.5Z"/></svg>';
const rate=t=>t.rate?`${star}<span>${t.rate} · ${otz(t.n)}</span>`:'<span>отзывов пока нет</span>';
const toyCard=t=>`<article class="tcard ${t.view}" data-id="${t.id}" style="--c:${t.c}"><div class="win"><span class="cat">${t.cat}</span>${t.tag?`<span class="tag">${t.tag}</span>`:''}<i class="ground"></i><img src="img/${t.img}.webp" alt=""></div>
 <div class="tx"><h3>${t.name}</h3><p class="sub">${t.type} · ${t.age}</p><p class="rate">${rate(t)}</p><a class="order" href="igrushka.html?id=${t.id}" aria-label="Заказать: ${t.full}"><span>Заказать <i>→</i></span></a></div></article>`;
const artCard=a=>`<a class="acard" href="statya.html?id=${a.id}"><span class="ph"><img src="img/${a.img}.webp" alt="" loading="lazy"></span><small>${a.k} · ${a.m}</small><b>${a.t}</b></a>`;

/* каталог с фильтром */
function catalog(box,filter,{hero}={}){
 const show=f=>{const r=TOYS.filter(t=>(f==='все'||t.cat===f)&&(!hero||t.hero===hero));
  box.innerHTML=r.length?r.map(toyCard).join(''):`<div class="empty"><img src="img/chisami-shar.gif" alt="Чисами с красным шариком"><h3>Эти игрушки ещё мастерим</h3><p>А пока загляните в остальные.</p><a class="btn" href="katalog.html">весь каталог <i>→</i></a></div>`;
  $$('button',filter).forEach(b=>b.setAttribute('aria-pressed',b.textContent===f));};
 filter.innerHTML=CATS.map(c=>`<button type="button"><span>${c}</span></button>`).join('');
 const name=on=>$$('.tcard',box).forEach(e=>e.style.viewTransitionName=on?'c-'+e.dataset.id:'');
 const move=f=>{if(still||!document.startViewTransition)return show(f);name(true);document.startViewTransition(()=>{show(f);$$('.tcard',box).forEach(e=>e.classList.add('rv','in','placed'));name(true);}).finished.finally(()=>name(false));};
 $$('button',filter).forEach(b=>{b.onclick=()=>move(b.textContent);const s=e=>{const r=b.getBoundingClientRect();b.style.setProperty('--from',e.clientX<r.left+r.width/2?'-102%':'102%');};b.addEventListener('pointerenter',s);b.addEventListener('pointerleave',s);});
 show('все');}

/* шапка внутренних страниц, соцсети и подвал */
const NAV=[['Каталог','katalog.html'],['Герои','index.html#heroes'],['Развитие','razvitie.html'],['О бренде','index.html#brand']];
const nav=()=>NAV.map(([n,h])=>`<a href="${h}"${location.pathname.endsWith('/'+h)?' aria-current="page"':''}>${n}</a>`).join('');
$$('[data-nav]').forEach(e=>e.innerHTML=nav());
const top_=$('#top');if(top_)top_.innerHTML=`<a class="logo" href="index.html"><img src="img/logo.png" alt="Дням и Чисами, на главную"></a><nav aria-label="Главное меню">${nav()}</nav>`;
const soc=$('#social');if(soc)soc.innerHTML=`<div class="violet" aria-hidden="true"></div><div class="stext"><h2>Мы в социальных <span class="u y">сетях</span></h2><div class="links"><a class="btn white" href="#vk">вконтакте</a><a class="btn white" href="#max">макс</a></div></div><div class="sface" aria-hidden="true"><img src="img/face-social.webp" alt=""><i class="eye l"></i><i class="eye r"></i></div><img class="dd crown" src="img/d-crown.svg" alt="">`;
const foot=$('#foot');if(foot)foot.innerHTML=`<div class="frow"><a class="logo" href="index.html"><img src="img/logo.png" alt="Дням и Чисами"></a>${[['Каталог',CATS.slice(1).map(c=>[c,'katalog.html?cat='+encodeURIComponent(c)])],['Развитие',['логика','эмоции','воображение','самостоятельность'].map(c=>[c,'razvitie.html?k='+encodeURIComponent(c)])],['Бренд',[['герои','index.html#heroes'],['о бренде','index.html#brand'],['статьи','razvitie.html']]],['Где купить',[['Wildberries','#wb'],['OZON','#ozon']]]].map(([h,l])=>`<div><b>${h}</b>${l.map(([n,u])=>`<a href="${u}">${n}</a>`).join('')}</div>`).join('')}</div><img class="dd h2" src="img/d-heart2.svg" alt=""><img class="foot-hero" src="img/dnyam-binokl.webp" alt="Дням смотрит в бинокль">`;
/* глаза следят за мышью: запас хода по белку влево большой, вправо почти нет — зрачки нарисованы у правого края */
const eyes=$$('.eye');if(eyes.length&&!still)addEventListener('pointermove',e=>eyes.forEach(x=>{const r=x.parentNode.getBoundingClientRect(),l=x.classList.contains('l'),q=v=>Math.max(-1,Math.min(1,v/260)),kx=q(e.clientX-r.left-r.width*(l?.3:.784)),ky=q(e.clientY-r.top-r.height*(l?.47:.404));
 x.style.transform=`translate(-50%,-50%) translate(${kx*(kx<0?(l?.088:.07):(l?.006:.022))*r.width}px,${ky*(ky<0?.05:.014)*r.width}px)`;}),{passive:true});
/* подчёркивание рисуется, когда доехали */
const uo=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('drawn');uo.unobserve(e.target);}}),{threshold:.6});$$('.u').forEach(u=>uo.observe(u));
/* появление: элементы выходят, когда доехали до них */
if(!still){
 const K=[['h1,h2:not(.copy h2),.sec-h','head'],['.mission p,.kids .text p,.lead,.meta,.about-toy p,.about-toy li,.article p,.tip,dl,.crumbs,.foot>p,.frow>*,.hero-line,.empty>*,.stext p','rise'],['.mission .btn,.kids .btn,.more-all .btn,.links .btn,.buy2 .btn,.ozon','unfold'],['.tcard,.acard,.from,.thumbs button','cardin'],['.circles a','pop'],['.filter button','drop'],['.dd,.doodle','sketch'],['.show,.cover','open'],['.sface','pop']];
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.15,rootMargin:'0px'});
 const scan=()=>K.forEach(([q,k])=>$$(q).forEach(e=>{if(e.classList.contains('rv')||e.closest('.hero'))return;const i=[...e.parentNode.children].filter(x=>x.matches(q)).indexOf(e);e.style.setProperty('--d',Math.max(0,i)*90+'ms');e.classList.add('rv',k);io.observe(e);}));
 scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});}

/* рисунки идут с разной глубиной; --q — сколько первый экран уехал вверх */
if(!still){
 const P=$$('.dd,.doodle').map((e,i)=>[e,[.10,-.06,.14,-.09][i%4]]),H=$('.hero');let t;
 const tick=()=>{t=0;const h=innerHeight;
  P.forEach(([e,k])=>{const r=e.parentNode.getBoundingClientRect();if(r.bottom>-200&&r.top<h+200)e.style.setProperty('--par',((r.top+r.height/2-h/2)*k).toFixed(1)+'px');});
  if(H)H.style.setProperty('--q',Math.max(0,Math.min(1,scrollY/H.offsetHeight)).toFixed(3));};
 const ask=()=>{if(!t)t=requestAnimationFrame(tick);};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);tick();
 /* переход на страницу игрушки: картинка карточки вырастает в большую */
 document.addEventListener('click',e=>{const a=e.target.closest('.order'),k=a&&a.closest('.tcard');if(k)$('.win',k).style.viewTransitionName='toy';});
 addEventListener('pageshow',()=>$$('.tcard .win').forEach(w=>w.style.viewTransitionName=''));}

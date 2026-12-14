/* админка: оболочка и экраны. Данные — только через ADM (admin-api.js). Всё, что ввели люди, вставляем через esc() */
const PAGE=document.body.dataset.page,Q=new URLSearchParams(location.search),M=$('#app');
const D=s=>new Date(s).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
const DT=s=>new Date(s).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const plate=s=>`<span class="st ${s}">${STATUS[s]}</span>`;
const phoneTxt=p=>showPhone(String(p||'').replace(/^\+7/,''));
const ords=n=>{const a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'заказ':a>1&&a<5&&(b<12||b>14)?'заказа':'заказов');};
const toast=t=>{let e=$('.toast');if(!e){e=document.body.appendChild(document.createElement('p'));e.className='toast';e.setAttribute('role','status');}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200);};
const head=(h,acts='',sub='')=>`<header class="ahead"><div>${sub}<h1>${h}</h1></div>${acts?`<div class="acts">${acts}</div>`:''}</header>`;
const none=(h,p,btn='')=>`<div class="aempty"><img src="img/geroy-vosneka.png" alt=""><h3>${h}</h3><p>${p}</p>${btn}</div>`;
const sw=(id,on,label)=>`<label class="sw"><input type="checkbox" role="switch" id="${id}"${on?' checked':''}><i></i><span>${label}</span></label>`;
const area=(id,label,val,attrs='',hint='')=>`<div class="field"><label for="${id}">${label}</label><textarea id="${id}" ${attrs}>${esc(val)}</textarea><p class="err" id="${id}-e" hidden></p>${hint?`<p class="hint">${hint}</p>`:''}</div>`;
const sel=(id,label,opts,val)=>`<div class="field"><label for="${id}">${label}</label><select id="${id}">${opts.map(([v,t])=>`<option value="${esc(v)}"${v===val?' selected':''}>${esc(t)}</option>`).join('')}</select></div>`;
const inp=(id,label,val,attrs='',hint='')=>field(id,label,`value="${esc(val??'')}" ${attrs}`,hint);
const tabsH=(list,cur)=>`<nav class="tabs" aria-label="Фильтр">${list.map(([k,t,n])=>`<a href="#${k}"${k===cur?' aria-current="page"':''}>${t}${n!=null?` <small>${n}</small>`:''}</a>`).join('')}</nav>`;
/* загрузка → экран; ошибка → «повторить», 404 → понятное пустое состояние */
const run=async(fn,back=['admin.html','к заказам'])=>{M.innerHTML=skel(5);try{await fn();}catch(e){if(e.status===404)M.innerHTML=none(e.message,'Возможно, его удалили или ссылка устарела.',`<a class="btn" href="${back[0]}">${back[1]} <i>→</i></a>`);else fail(M,e,()=>run(fn,back));}};

/* ---------- оболочка ---------- */
const NAVA=[['orders','Заказы','admin.html'],['toys','Товары','admin-tovary.html'],['customers','Покупатели','admin-pokupateli.html'],['arts','Статьи','admin-statyi.html'],['settings','Настройки','admin-nastroyki.html']];
const SEC={order:'orders',toy:'toys',customer:'customers',art:'arts'}[PAGE]||PAGE;
if(PAGE!=='login'){
 if(!ADM.meNow())location.replace('admin-vhod.html?next='+encodeURIComponent(location.pathname.split('/').pop()+location.search));
 const u=ADM.meNow()||{};
 document.body.insertAdjacentHTML('afterbegin',`<aside class="side"><a class="alogo" href="admin.html"><img src="img/logo.png" alt="Дням и Чисами"><small>управление магазином</small></a>
 <nav class="anav" aria-label="Разделы">${NAVA.map(([k,t,h])=>`<a href="${h}"${k===SEC?' aria-current="page"':''}>${t}${k==='orders'?'<b data-new></b>':''}</a>`).join('')}</nav>
 <div class="who"><span>${esc(u.name||'Менеджер')}<small>${esc(phoneTxt(u.phone))}</small></span><a href="index.html" target="_blank" rel="noopener">открыть сайт →</a><button class="link" type="button" data-out>выйти</button></div></aside>`);
 $('[data-out]').onclick=()=>{ADM.logout();location.href='admin-vhod.html';};
 ADM.orders().then(l=>{const n=l.filter(o=>o.status==='paid').length,b=$('[data-new]');if(n){b.textContent=n;b.setAttribute('aria-label',`новых: ${n}`);}}).catch(()=>{});
}

/* ---------- заказы ---------- */
const OTABS=[['new','новые',['paid']],['packing','собираем',['packing']],['way','в доставке',['shipped','ready']],['pending','ждут оплаты',['pending']],['done','получены',['done']],['cancelled','отменены',['cancelled']],['all','все',null]];
const NEXT=o=>({paid:['packing','начать сборку'],packing:['shipped','передать в доставку'],shipped:o.delivery.id==='courier'?['done','отметить: вручили']:['ready','прибыл в пункт выдачи'],ready:['done','отметить: получен']})[o.status];
const thumbs=items=>`<span class="othumbs">${items.slice(0,3).map(i=>`<img src="${pic(i.img)}" alt="">`).join('')}${items.length>3?`<small>+${items.length-3}</small>`:''}</span>`;
const orow=o=>`<tr><td><a class="rowlink" href="admin-zakaz.html?id=${o.id}"><b>${o.number}</b></a><small>${DT(o.date)}</small></td><td>${esc(o.name)}<small>${esc(phoneTxt(o.phone))}</small></td>
 <td>${thumbs(o.items)}</td><td>${esc(o.delivery.name)}<small>${esc(o.delivery.city)}</small></td><td class="num osumc">${rub(o.sum)}</td><td>${plate(o.status)}</td></tr>`;
const otable=l=>`<table class="tbl"><thead><tr><th>Заказ</th><th>Покупатель</th><th>Что заказали</th><th>Доставка</th><th class="num">Сумма</th><th>Статус</th></tr></thead><tbody>${l.map(orow).join('')}</tbody></table>`;

const pages={
async orders(){let all=await ADM.orders();
 const draw=()=>{const k=location.hash.slice(1)||'new',tab=OTABS.find(t=>t[0]===k)||OTABS[0],q=($('#q')?.value||'').trim().toLowerCase();
  const l=all.filter(o=>!tab[2]||tab[2].includes(o.status)).filter(o=>!q||[o.number,o.name,o.phone,phoneTxt(o.phone)].some(v=>String(v).toLowerCase().includes(q)));
  $('#list').innerHTML=l.length?otable(l):q?none('Ничего не нашли',`По запросу «${esc(q)}» заказов нет. Проверьте номер или имя.`):none(tab[0]==='new'?'Новых заказов нет':'Здесь пусто',tab[0]==='new'?'Как только кто-то оплатит заказ, он появится здесь.':'Заказов с таким статусом пока нет.');
  $$('.tabs a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+tab[0]));};
 M.innerHTML=head('Заказы')+`<div class="bar">${tabsH(OTABS.map(([k,t,s])=>[k,t,s?all.filter(o=>s.includes(o.status)).length:all.length]),location.hash.slice(1)||'new')}
  <div class="search"><label class="sr" for="q">Поиск заказа</label><input id="q" type="search" placeholder="номер, имя или телефон"></div></div><div id="list"></div>`;
 if(!all.length){$('#list').innerHTML=none('Заказов пока нет','Первый заказ появится здесь сразу после оплаты.','<a class="btn" href="index.html" target="_blank">открыть магазин <i>→</i></a>');return;}
 $('#q').oninput=draw;addEventListener('hashchange',draw);draw();},

async order(){const o=await ADM.order(Q.get('id')),nx=NEXT(o),closed=['done','cancelled'].includes(o.status);
 const STEPS=['paid','packing','shipped','ready','done'].filter(s=>!(s==='ready'&&o.delivery.id==='courier')),at=STEPS.indexOf(o.status);
 const goods=o.items.reduce((s,i)=>s+i.qty*i.price,0);
 M.innerHTML=head(`Заказ ${o.number}`,'',`<a class="back" href="admin.html">← все заказы</a>`)+`<div class="two"><div>
  <p class="meta">${plate(o.status)} <span>от ${DT(o.date)} · ${o.pay==='sbp'?'СБП':'картой онлайн'}</span></p>
  ${at>=0?`<ol class="path">${STEPS.map((s,i)=>`<li class="${i<at?'was':i===at?'now':''}"${i===at?' aria-current="step"':''}>${STATUS[s]}</li>`).join('')}</ol>`:''}
  ${o.status==='cancelled'&&o.reason?`<p class="note">Причина отмены: ${esc(o.reason)}</p>`:''}
  <section class="box"><h2>Что заказали</h2>${o.items.map(i=>`<div class="aline"><img src="${pic(i.img)}" alt=""><span><a href="admin-tovar.html?id=${i.id}">${esc(i.name)}</a><small>${i.qty} шт. × ${rub(i.price)}</small></span><b>${rub(i.qty*i.price)}</b></div>`).join('')}
   <dl class="osum"><dt>Товары</dt><dd>${rub(goods)}</dd><dt>Доставка</dt><dd>${rub(o.delivery.price)}</dd><dt class="tot">Итого</dt><dd class="tot">${rub(o.sum)}</dd></dl></section>
  <section class="box"><h2>Доставка</h2><p><b>${esc(o.delivery.name)}</b><br>${esc(o.delivery.city)}, ${esc(o.delivery.place)}</p>
   <form class="inline" id="trk" novalidate>${inp('track','Трек-номер',o.track,'autocomplete="off" placeholder="номер из службы доставки"',o.status==='packing'?'Нужен, чтобы передать заказ в доставку. Покупатель увидит его в кабинете.':'')}<button class="link" type="submit">сохранить трек</button></form></section>
  ${o.comment?`<section class="box"><h2>Комментарий покупателя</h2><p class="quote">${esc(o.comment)}</p></section>`:''}
 </div><aside class="aside">
  <section class="box"><h2>Покупатель</h2><p><b>${esc(o.name)}</b><br><a href="tel:${esc(o.phone)}">${esc(phoneTxt(o.phone))}</a></p><a class="more" href="admin-pokupatel.html?phone=${encodeURIComponent(o.phone)}">все заказы покупателя →</a></section>
  ${nx?`<button class="btn wide" type="button" id="go">${nx[1]} <i>→</i></button>`:o.status==='pending'?'<p class="note">Покупатель ещё не оплатил. Если оплата не придёт за сутки, заказ можно отменить.</p>':''}
  ${closed?'':`<div class="cancel" id="cn"><button class="link danger" type="button" data-cancel>отменить заказ</button></div>`}
  ${area('note','Заметка для себя',o.note,'rows="3" placeholder="видит только менеджер"')}
  <section class="box log"><h2>История</h2><ol>${[...(o.log||[{s:'paid',at:o.date}])].reverse().map(x=>`<li><b>${STATUS[x.s]}</b><small>${DT(x.at)}${x.by?' · '+esc(x.by):''}</small></li>`).join('')}</ol></section>
 </aside></div>`;
 const step=async()=>{const b=$('#go');if(nx[0]==='shipped'&&!$('#track').value.trim()){bad('track','Впишите трек-номер, без него покупатель не сможет следить за посылкой');return;}
  b.disabled=true;try{await ADM.setStatus(o.id,nx[0],nx[0]==='shipped'?{track:$('#track').value.trim()}:{});toast('Статус: '+STATUS[nx[0]]);run(pages.order);}catch(e){b.disabled=false;toast(e.message);}};
 if(nx){$('#go').onclick=step;mbar(`<span>${plate(o.status)}<b>${rub(o.sum)}</b></span><button class="btn" type="button">${nx[1]} <i>→</i></button>`);$('.mbar .btn').onclick=step;}
 $('#trk').onsubmit=async e=>{e.preventDefault();await ADM.setTrack(o.id,$('#track').value.trim());toast('Трек-номер сохранили');};
 $('#note').onchange=async e=>{await ADM.saveOrderNote(o.id,e.target.value);toast('Заметку сохранили');};
 $('[data-cancel]')?.addEventListener('click',()=>{$('#cn').innerHTML=`<div class="confirm">${inp('why','Почему отменяем?','','placeholder="например, покупатель передумал"','Покупатель увидит статус «отменён». Деньги возвращает платёжный сервис.')}
  <div class="row"><button class="btn ink" type="button" data-yes>да, отменить</button><button class="link" type="button" data-no>не отменять</button></div></div>`;$('#why').focus();
  $('[data-no]').onclick=()=>run(pages.order);
  $('[data-yes]').onclick=async()=>{if(!$('#why').value.trim())return bad('why','Коротко напишите причину');await ADM.setStatus(o.id,'cancelled',{reason:$('#why').value.trim()});toast('Заказ отменён');run(pages.order);};});},

/* ---------- товары ---------- */
async toys(){let all=await ADM.toys();
 const T=[['all','все'],['sale','в продаже'],['low','заканчиваются'],['out','закончились'],['hidden','скрытые']],
  f={all:()=>1,sale:t=>!t.hidden&&t.stock>0,low:t=>t.stock>0&&t.stock<=3,out:t=>!t.stock,hidden:t=>t.hidden};
 const left=t=>!t.stock?'<span class="st cancelled">закончился</span>':t.stock<=3?'<span class="st pending">мало</span>':'';
 const row=t=>`<tr data-id="${esc(t.id)}"><td class="ph" style="--c:${esc(t.c)}"><img src="${pic(t.img)}" alt=""></td><td><a class="rowlink" href="admin-tovar.html?id=${esc(t.id)}"><b>${esc(t.full)}</b></a><small>${esc(t.type)} · ${esc(t.age)}${t.tag?' · '+esc(t.tag):''}</small></td>
  <td><label class="sr" for="p-${esc(t.id)}">Цена</label><span class="money"><input id="p-${esc(t.id)}" type="number" min="1" step="10" inputmode="numeric" value="${t.price}" data-price><i>₽</i></span></td>
  <td><div class="qty sm" role="group" aria-label="Остаток"><button type="button" data-st="-1" aria-label="Меньше"${t.stock?'':' disabled'}>−</button><span>${t.stock} шт.</span><button type="button" data-st="1" aria-label="Больше">+</button></div>${left(t)}</td>
  <td class="vis">${sw('v-'+esc(t.id),!t.hidden,'на сайте')}</td></tr>`;
 const draw=()=>{const k=location.hash.slice(1)||'all',q=($('#q')?.value||'').trim().toLowerCase(),l=all.filter(f[k]||f.all).filter(t=>!q||(t.full+t.type).toLowerCase().includes(q));
  $('#list').innerHTML=l.length?`<table class="tbl toys"><thead><tr><th><span class="sr">Фото</span></th><th>Товар</th><th>Цена</th><th>Остаток</th><th>Видимость</th></tr></thead><tbody>${l.map(row).join('')}</tbody></table>`:none(q?'Ничего не нашли':'Здесь пусто',q?`Товаров по запросу «${esc(q)}» нет.`:'Товаров в этом списке нет.');
  $$('.tabs a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+k));};
 M.innerHTML=head('Товары','<a class="btn" href="admin-tovar.html">добавить товар <i>+</i></a>')+`<div class="bar">${tabsH(T.map(([k,t])=>[k,t,all.filter(f[k]).length]),location.hash.slice(1)||'all')}
  <div class="search"><label class="sr" for="q">Поиск товара</label><input id="q" type="search" placeholder="название или тип"></div></div><div id="list"></div>`;
 mbar('<a class="btn" href="admin-tovar.html">добавить товар <i>+</i></a>');
 if(!all.length){$('#list').innerHTML=none('Товаров пока нет','Добавьте первую игрушку: она сразу появится в каталоге.','<a class="btn" href="admin-tovar.html">добавить товар <i>+</i></a>');return;}
 $('#q').oninput=draw;addEventListener('hashchange',draw);draw();
 const upd=async(id,p,msg)=>{const t=await ADM.patchToy(id,p);all=all.map(x=>x.id===id?t:x);toast(msg);return t;};
 $('#list').addEventListener('change',async e=>{const tr=e.target.closest('tr');if(!tr)return;const id=tr.dataset.id;
  if(e.target.matches('[data-price]')){const v=Math.round(+e.target.value);if(!(v>0)){e.target.value=all.find(t=>t.id===id).price;return toast('Цена должна быть больше нуля');}await upd(id,{price:v},'Цена: '+rub(v));}
  if(e.target.matches('[role=switch]'))await upd(id,{hidden:!e.target.checked},e.target.checked?'Товар снова на сайте':'Товар скрыт с сайта');});
 $('#list').addEventListener('click',async e=>{const b=e.target.closest('[data-st]');if(!b)return;const id=b.closest('tr').dataset.id,t=all.find(x=>x.id===id),v=Math.max(0,t.stock+ +b.dataset.st);
  await upd(id,{stock:v},'Остаток: '+v);draw();$(`tr[data-id="${CSS.escape(id)}"] [data-st="${b.dataset.st}"]`)?.focus();});},

async toy(){const id=Q.get('id'),isNew=!id,t=isNew?{name:'',full:'',type:'',cat:'развивающие',age:'от 3 лет',tag:'',c:HEROES[3].c,hero:'dnyam',view:'stoit',img:'',price:'',stock:0,text:'',learn:['','',''],mat:'дерево',set:'',photos:[]}:structuredClone(await ADM.toy(id));
 const AGES=['от 1 года','от 2 лет','от 3 лет','от 4 лет','от 5 лет','от 6 лет'];
 M.innerHTML=head(isNew?'Новый товар':esc(t.full),'',`<a class="back" href="admin-tovary.html">← все товары</a>`)+`<div class="two"><form id="f" novalidate>
  <section class="box"><h2>Название</h2><div class="cols">${inp('name','На карточке','',`maxlength="22" required`,'Коротко, до 22 букв: «Кошки-мышки»')}${inp('type','Что это','','placeholder="балансир, сортер, пазлы"')}</div>
   ${inp('full','Полное название','','placeholder="Балансир «Кошки-мышки»"','На странице товара и в заказе. Пусто — соберём из «что это» и названия')}</section>
  <section class="box"><h2>Цена и остаток</h2><div class="cols">${inp('price','Цена, ₽','','type="number" min="1" step="10" inputmode="numeric" required')}${inp('stock','Сколько на складе','','type="number" min="0" step="1" inputmode="numeric"','0 — покупатели увидят «нет в наличии»')}</div></section>
  <section class="box"><h2>Где показывать</h2><div class="cols">${sel('cat','Раздел каталога',CATS.slice(1).map(c=>[c,c]),t.cat)}${sel('age','Возраст',AGES.map(a=>[a,a]),t.age)}</div>
   <div class="cols">${sel('hero','Герой',HEROES.map(h=>[h.id,`${h.name} — ${h.dir}`]),t.hero)}<fieldset class="field"><legend>Метка на фото</legend><div class="chips">${[['','без метки'],['новинка','новинка'],['хит','хит']].map(([v,l])=>`<label><input type="radio" name="tag" value="${v}"${v===(t.tag||'')?' checked':''}><span>${l}</span></label>`).join('')}</div></fieldset></div>
   ${sw('vis',!t.hidden,'Показывать на сайте')}</section>
  <section class="box"><h2>Фото и фон</h2><div class="cols"><div class="field"><span class="lbl">Главное фото</span><div class="drop" id="main"></div><p class="err" id="img-e" hidden></p><p class="hint">Игрушка целиком, без фона: PNG или WebP</p></div>
   <div><fieldset class="field"><legend>Цвет фона карточки</legend><div class="sws">${[...new Set(HEROES.map(h=>h.c))].map(c=>`<label style="--s:${c}"><input type="radio" name="c" value="${c}"${c===t.c?' checked':''}><span class="sr">${c}</span></label>`).join('')}<label class="own" title="свой цвет"><input type="color" id="cown" value="${/^#[0-9a-f]{6}$/i.test(t.c)?t.c:'#48A2FB'}" aria-label="Свой цвет"></label></div></fieldset>
   <fieldset class="field"><legend>Как лежит на фото</legend><div class="chips">${[['stoit','стоит — с тенью'],['lezhit','лежит — вид сверху']].map(([v,l])=>`<label><input type="radio" name="view" value="${v}"${v===t.view?' checked':''}><span>${l}</span></label>`).join('')}</div></fieldset></div></div>
   <div class="field"><span class="lbl">Фото для галереи на странице товара</span><div class="gal" id="gal"></div></div></section>
  <section class="box"><h2>Описание</h2>${area('text','Рассказ об игрушке',t.text,'rows="4"','Два-три предложения: как играть и почему интересно')}
   <fieldset class="field"><legend>Чему учит</legend>${[0,1,2].map(i=>`<input class="li" id="l${i}" value="${esc(t.learn?.[i]||'')}" aria-label="Пункт ${i+1}" placeholder="${['равновесию и точным движениям рук','терпению','счёту'][i]}">`).join('')}</fieldset>
   <div class="cols">${inp('mat','Материал',t.mat)}${inp('set','Что в наборе',t.set)}</div></section>
  ${isNew?'':`<p class="danger-zone"><button class="link danger" type="button" data-del>удалить товар</button> Заказы с ним останутся.</p>`}
 </form><aside class="aside sticky"><p class="lbl">Так увидят в каталоге</p><div class="prev" id="prev" inert></div><button class="btn wide" type="submit" form="f">${isNew?'добавить в каталог':'сохранить'} <i>→</i></button>
  ${isNew?'':`<a class="more" href="igrushka.html?id=${esc(t.id)}" target="_blank">открыть на сайте →</a>`}</aside></div>`;
 ['name','type','full','price','stock','mat','set'].forEach(k=>$('#'+k).value=t[k]??'');
 const main=()=>{$('#main').innerHTML=t.img?`<img src="${pic(t.img)}" alt="Главное фото"><label class="link">заменить<input type="file" accept="image/*" data-up="main" class="sr"></label>`:`<label class="add-ph"><input type="file" accept="image/*" data-up="main" class="sr"><b>+</b>загрузить фото</label>`;};
 const gal=()=>{$('#gal').innerHTML=t.photos.map((p,i)=>`<span><img src="${pic(p)}" alt="Фото ${i+1}"><button type="button" data-rm="${i}" aria-label="Убрать фото ${i+1}">×</button></span>`).join('')+`<label class="add-ph sm"><input type="file" accept="image/*" multiple data-up="gal" class="sr"><b>+</b>фото</label>`;};
 const read=()=>{t.name=$('#name').value.trim();t.type=$('#type').value.trim();t.full=$('#full').value.trim()||(t.type&&t.name?`${t.type[0].toUpperCase()+t.type.slice(1)} «${t.name}»`:t.name);
  t.price=Math.round(+$('#price').value)||0;t.stock=Math.max(0,Math.round(+$('#stock').value)||0);t.cat=$('#cat').value;t.age=$('#age').value;t.hero=$('#hero').value;
  t.tag=$('[name=tag]:checked').value;t.c=$('[name=c]:checked')?.value||$('#cown').value;t.view=$('[name=view]:checked').value;t.hidden=!$('#vis').checked;
  t.text=$('#text').value.trim();t.learn=$$('.li').map(i=>i.value.trim()).filter(Boolean);t.mat=$('#mat').value.trim();t.set=$('#set').value.trim();return t;};
 const preview=()=>{const x=read();$('#prev').innerHTML=x.img?toyCard({...x,id:x.id||'new',name:x.name||'Название',price:x.price||0}):'<p class="hint">Загрузите фото, и здесь появится карточка</p>';};
 main();gal();preview();
 $('#f').addEventListener('input',e=>{if(e.target.id==='cown')$$('[name=c]').forEach(r=>r.checked=false);preview();});
 $('#f').addEventListener('change',async e=>{const u=e.target.dataset.up;if(!u)return;try{const fs=[...e.target.files];if(u==='main'){t.img=await ADM.photo(fs[0]);main();$('#img-e').hidden=true;}else{for(const f of fs)t.photos.push(await ADM.photo(f));gal();}preview();}catch(x){toast(x.message);}});
 $('#gal').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(!b)return;t.photos.splice(+b.dataset.rm,1);gal();});
 $('[data-del]')?.addEventListener('click',async e=>{const p=e.target.parentNode;p.innerHTML=`Удалить «${esc(t.full)}» из каталога? Вернуть не получится. <button class="btn ink" type="button" data-yes>да, удалить</button> <button class="link" type="button" data-no>оставить</button>`;
  $('[data-no]',p).onclick=()=>run(pages.toy,['admin-tovary.html','к товарам']);$('[data-yes]',p).onclick=async()=>{await ADM.removeToy(t.id);location.href='admin-tovary.html';};});
 const save=async e=>{e?.preventDefault();read();let ok=1;
  if(!t.name){bad('name','Без названия карточку не показать');ok=0;}else bad('name');
  if(!(t.price>0)){bad('price','Укажите цену');ok=ok&&0;}else bad('price');
  if(!t.img){const er=$('#img-e');er.hidden=false;er.textContent='Загрузите главное фото';if(ok)$('#main input').focus();ok=0;}
  if(!ok)return toast('Проверьте отмеченные поля');
  const b=$('.aside .btn');b.disabled=true;try{const r=await ADM.saveToy(t);toast(isNew?'Товар добавлен в каталог':'Сохранили');if(isNew)location.replace('admin-tovar.html?id='+encodeURIComponent(r.id));else b.disabled=false;}catch(x){b.disabled=false;toast(x.message);}};
 $('#f').onsubmit=save;mbar(`<button class="btn" type="button">${isNew?'добавить в каталог':'сохранить'} <i>→</i></button>`);$('.mbar .btn').onclick=save;},

/* ---------- покупатели ---------- */
async customers(){const all=await ADM.customers();
 const draw=()=>{const q=$('#q').value.trim().toLowerCase(),s=$('#sort').value,l=all.filter(c=>!q||[c.name,c.phone,phoneTxt(c.phone)].some(v=>String(v).toLowerCase().includes(q)))
   .sort((a,b)=>s==='sum'?b.sum-a.sum:s==='n'?b.orders.length-a.orders.length:b.last.localeCompare(a.last));
  $('#list').innerHTML=l.length?`<table class="tbl"><thead><tr><th>Покупатель</th><th class="num">Заказов</th><th class="num">Купил на</th><th>Последний заказ</th><th>Заметка</th></tr></thead><tbody>${l.map(c=>`<tr><td><a class="rowlink" href="admin-pokupatel.html?phone=${encodeURIComponent(c.phone)}"><b>${esc(c.name||'без имени')}</b></a><small>${esc(phoneTxt(c.phone))}</small></td>
   <td class="num">${c.orders.length}</td><td class="num">${rub(c.sum)}</td><td>${D(c.last)}<small>${c.orders[0].number}</small></td><td class="cut">${esc(c.note)}</td></tr>`).join('')}</tbody></table>`:none('Никого не нашли',`По запросу «${esc(q)}» покупателей нет.`);};
 M.innerHTML=head('Покупатели')+`<div class="bar"><div class="search"><label class="sr" for="q">Поиск покупателя</label><input id="q" type="search" placeholder="имя или телефон"></div>
  ${sel('sort','Сначала',[['last','недавние'],['sum','купили больше'],['n','больше заказов']],'last')}</div><div id="list"></div>`;
 if(!all.length){$('#list').innerHTML=none('Покупателей пока нет','Покупатель появится здесь после первого заказа.');return;}
 $('#q').oninput=draw;$('#sort').onchange=draw;draw();},

async customer(){const c=await ADM.customer(Q.get('phone')),adr=[...new Set(c.orders.map(o=>`${o.delivery.city}, ${o.delivery.place}`))];
 M.innerHTML=head(esc(c.name||'Без имени'),'',`<a class="back" href="admin-pokupateli.html">← все покупатели</a>`)+`<div class="two"><div>
  <p class="lead"><a href="tel:${esc(c.phone)}">${esc(phoneTxt(c.phone))}</a> · покупает с ${D(c.first)} · ${ords(c.orders.length)} на ${rub(c.sum)}</p>
  <section class="box cust"><h2>Заказы</h2>${otable(c.orders)}</section></div>
  <aside class="aside"><section class="box"><h2>Адреса доставки</h2><ul class="plain">${adr.map(a=>`<li>${esc(a)}</li>`).join('')}</ul></section>
  ${area('note','Заметка о покупателе',c.note,'rows="4" placeholder="например: любит подарочную упаковку"','Видит только менеджер')}</aside></div>`;
 $('#note').onchange=async e=>{await ADM.saveCustomerNote(c.phone,e.target.value);toast('Заметку сохранили');};},

/* ---------- статьи ---------- */
async arts(){const all=await ADM.arts(),T=[['all','все'],['live','на сайте'],['draft','черновики']],f={all:()=>1,live:a=>!a.draft&&(a.ready||a.body),draft:a=>a.draft||!(a.ready||a.body)};
 const st=a=>a.draft?'<span class="st done">черновик</span>':a.ready||a.body?'<span class="st ready">на сайте</span>':'<span class="st pending">без текста</span>';
 const draw=()=>{const k=location.hash.slice(1)||'all',l=all.filter(f[k]||f.all);
  $('#list').innerHTML=l.length?`<table class="tbl"><thead><tr><th><span class="sr">Обложка</span></th><th>Статья</th><th>Рубрика</th><th>Статус</th></tr></thead><tbody>${l.map(a=>`<tr><td class="ph wide"><img src="${pic(a.img)}" alt=""></td><td><a class="rowlink" href="admin-statya.html?id=${esc(a.id)}"><b>${esc(a.t)}</b></a><small>${esc(a.m)}</small></td><td>${esc(a.k)}</td><td>${st(a)}</td></tr>`).join('')}</tbody></table>`:none('Здесь пусто','Статей в этом списке нет.');
  $$('.tabs a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+k));};
 M.innerHTML=head('Статьи','<a class="btn" href="admin-statya.html">написать статью <i>+</i></a>')+`<div class="bar">${tabsH(T.map(([k,t])=>[k,t,all.filter(f[k]).length]),location.hash.slice(1)||'all')}</div><div id="list"></div>`;
 mbar('<a class="btn" href="admin-statya.html">написать статью <i>+</i></a>');
 if(!all.length){$('#list').innerHTML=none('Статей пока нет','Статьи помогают родителям выбрать игрушку и приводят людей из поиска.','<a class="btn" href="admin-statya.html">написать первую <i>+</i></a>');return;}
 addEventListener('hashchange',draw);draw();},

async art(){const id=Q.get('id'),isNew=!id,a=isNew?{t:'',k:'логика',m:'5 минут',img:'',body:'',draft:true}:structuredClone(await ADM.art(id));
 M.innerHTML=head(isNew?'Новая статья':esc(a.t),'',`<a class="back" href="admin-statyi.html">← все статьи</a>`)+`<div class="two"><form id="f" novalidate>
  ${!isNew&&a.ready&&!a.body?'<p class="note">Текст этой статьи пока встроен в сайт. Если напишете его здесь, на сайте покажется новый.</p>':''}
  <section class="box">${inp('t','Заголовок',a.t,'required maxlength="90"','Обещание пользы: «Пять игр с балансиром, кроме башни»')}
   <div class="cols">${sel('k','Рубрика',['логика','эмоции','воображение','самостоятельность'].map(x=>[x,x]),a.k)}${inp('m','Время чтения',a.m,'placeholder="5 минут"')}</div>
   <div class="field"><span class="lbl">Обложка</span><div class="drop wide" id="cov"></div></div></section>
  <section class="box">${area('body','Текст',a.body,'rows="18"','Пустая строка — новый абзац. «## » в начале строки — подзаголовок.')}</section>
  ${sw('pub',!a.draft,'Опубликовать на сайте')}
  ${isNew?'':`<p class="danger-zone"><button class="link danger" type="button" data-del>удалить статью</button></p>`}
 </form><aside class="aside sticky"><p class="lbl">Начало статьи на сайте</p><div class="aprev" id="prev"></div><button class="btn wide" type="submit" form="f">сохранить <i>→</i></button>${isNew?'':`<a class="more" href="statya.html?id=${esc(a.id)}" target="_blank">открыть на сайте →</a>`}</aside></div>`;
 const cov=()=>{$('#cov').innerHTML=a.img?`<img src="${pic(a.img)}" alt="Обложка"><label class="link">заменить<input type="file" accept="image/*" class="sr" data-up></label>`:`<label class="add-ph"><input type="file" accept="image/*" class="sr" data-up><b>+</b>загрузить обложку</label>`;};
 const prev=()=>{$('#prev').innerHTML=`<small>${esc($('#k').value)} · ${esc($('#m').value)}</small><h3>${esc($('#t').value||'Заголовок')}</h3>${prose($('#body').value.split(/\n\s*\n/).slice(0,3).join('\n\n'))||'<p class="hint">Здесь появится начало текста</p>'}`;};
 cov();prev();$('#f').addEventListener('input',prev);
 $('#f').addEventListener('change',async e=>{if(!e.target.dataset.hasOwnProperty('up'))return;try{a.img=await ADM.photo(e.target.files[0]);cov();}catch(x){toast(x.message);}});
 $('[data-del]')?.addEventListener('click',e=>{const p=e.target.parentNode;p.innerHTML=`Удалить статью? Вернуть не получится. <button class="btn ink" type="button" data-yes>да, удалить</button> <button class="link" type="button" data-no>оставить</button>`;
  $('[data-no]',p).onclick=()=>run(pages.art,['admin-statyi.html','к статьям']);$('[data-yes]',p).onclick=async()=>{await ADM.removeArt(a.id);location.href='admin-statyi.html';};});
 const save=async e=>{e?.preventDefault();a.t=$('#t').value.trim();a.k=$('#k').value;a.m=$('#m').value.trim();a.body=$('#body').value.trim();a.draft=!$('#pub').checked;
  if(!a.t)return bad('t','Без заголовка статью не опубликовать');bad('t');if(!a.draft&&!a.body&&!a.ready){bad('body','Чтобы опубликовать, нужен текст');return;}
  const r=await ADM.saveArt(a);toast(a.draft?'Черновик сохранён':'Статья на сайте');if(isNew)location.replace('admin-statya.html?id='+encodeURIComponent(r.id));};
 $('#f').onsubmit=save;mbar('<button class="btn" type="button">сохранить <i>→</i></button>');$('.mbar .btn').onclick=save;},

/* ---------- настройки ---------- */
async settings(){const s=await ADM.settings(),c=s.contacts||{},P=[['dostavka','Доставка и оплата'],['vozvrat','Возврат и обмен'],['oferta','Оферта'],['politika','Персональные данные']];
 const mgr=(m,i)=>`<div class="mrow" data-i="${i}"><input aria-label="Имя" value="${esc(m.name)}" data-k="name" placeholder="имя"><input aria-label="Телефон" type="tel" value="${esc(m.phone?phoneTxt(m.phone):'')}" data-k="phone" placeholder="+7 900 000-00-00">
  <select aria-label="Роль" data-k="role"><option value="manager"${m.role==='manager'?' selected':''}>менеджер: заказы и товары</option><option value="owner"${m.role==='owner'?' selected':''}>владелец: всё, включая настройки</option></select><button class="link danger" type="button" data-rmm aria-label="Убрать ${esc(m.name)}">убрать</button></div>`;
 M.innerHTML=head('Настройки')+`<nav class="jump" aria-label="Разделы настроек"><a href="#s-dl">доставка</a><a href="#s-ct">контакты</a><a href="#s-sl">продавец</a><a href="#s-pg">страницы</a><a href="#s-mg">менеджеры</a></nav><form id="f" novalidate>
  <section class="box" id="s-dl"><h2>Доставка</h2><p class="hint">Цены и сроки — те, что видит покупатель при оформлении заказа.</p>
   ${s.delivery.map((d,i)=>`<div class="drow" data-i="${i}">${sw('don'+i,!d.off,'')}<input aria-label="Название" value="${esc(d.name)}" data-k="name"><input aria-label="Срок" value="${esc(d.note)}" data-k="note"><span class="money"><input aria-label="Цена, ₽" type="number" min="0" step="10" value="${d.price}" data-k="price"><i>₽</i></span></div>`).join('')}</section>
  <section class="box" id="s-ct"><h2>Контакты</h2><p class="hint">Появятся в подвале каждой страницы и в блоке «Мы в соцсетях».</p><div class="cols">${inp('c-phone','Телефон для покупателей',c.phone,'type="tel"')}${inp('c-email','Почта',c.email,'type="email"')}</div>
   <div class="cols">${inp('c-vk','ВКонтакте',c.vk,'type="url" placeholder="https://vk.com/..."')}${inp('c-max','Макс',c.max,'type="url" placeholder="https://max.ru/..."')}</div></section>
  <section class="box" id="s-sl"><h2>Продавец</h2>${area('seller','Реквизиты для подвала',s.seller,'rows="2" placeholder="ИП Иванова А. А., ИНН 000000000000, ОГРНИП 000000000000000, г. Москва"','По закону должны быть видны на каждой странице магазина')}</section>
  <section class="box" id="s-pg"><h2>Страницы для покупателей</h2><p class="hint">Пусто — на сайте остаётся заготовка с пометками «заполнить». Пустая строка — новый абзац, «## » — подзаголовок.</p>
   ${P.map(([k,t])=>area('pg-'+k,t,s.pages?.[k]||'','rows="5"',`<a href="info.html?p=${k}" target="_blank">посмотреть на сайте →</a>`)).join('')}</section>
  <section class="box" id="s-mg"><h2>Менеджеры</h2><p class="hint">Входят в админку по своему номеру, как покупатели в кабинет. Права проверяет сервер.</p><div id="mg">${s.managers.map(mgr).join('')}</div><button class="link" type="button" data-addm>+ добавить менеджера</button></section>
 </form><div class="savebar"><button class="btn" type="submit" form="f">сохранить настройки <i>→</i></button></div>`;
 $('#mg').addEventListener('input',e=>{if(e.target.type==='tel')e.target.value=showPhone(e.target.value);});
 $('[data-addm]').onclick=()=>{$('#mg').insertAdjacentHTML('beforeend',mgr({name:'',phone:'',role:'manager'},$$('.mrow').length));$('.mrow:last-child input').focus();};
 $('#mg').addEventListener('click',e=>{if(e.target.matches('[data-rmm]')){if($$('.mrow').length===1)return toast('Должен остаться хотя бы один владелец');e.target.closest('.mrow').remove();}});
 const save=async e=>{e?.preventDefault();
  const ms=$$('.mrow').map(r=>({name:$('[data-k=name]',r).value.trim(),phone:digits($('[data-k=phone]',r).value)?'+7'+digits($('[data-k=phone]',r).value):'',role:$('[data-k=role]',r).value})).filter(m=>m.name||m.phone);
  if(!ms.some(m=>m.role==='owner'))return toast('Нужен хотя бы один владелец');
  const em=$('#c-email').value.trim();if(em&&!/^\S+@\S+\.\S+$/.test(em))return bad('c-email','Проверьте адрес почты');bad('c-email');
  const n={...s,delivery:$$('.drow').map((r,i)=>({...s.delivery[i],name:$('[data-k=name]',r).value.trim(),note:$('[data-k=note]',r).value.trim(),price:Math.max(0,Math.round(+$('[data-k=price]',r).value)||0),off:!$('#don'+i).checked})),
   contacts:{phone:$('#c-phone').value.trim(),email:em,vk:$('#c-vk').value.trim(),max:$('#c-max').value.trim()},seller:$('#seller').value.trim(),
   pages:Object.fromEntries(P.map(([k])=>[k,$('#pg-'+k).value.trim()]).filter(x=>x[1])),managers:ms};
  if(n.delivery.every(d=>d.off))return toast('Оставьте включённым хотя бы один способ доставки');
  await ADM.saveSettings(n);toast('Настройки сохранили');};
 $('#f').onsubmit=save;mbar('<button class="btn" type="button">сохранить <i>→</i></button>');$('.mbar .btn').onclick=save;},

/* ---------- вход ---------- */
async login(){const next=/^admin[\w-]*\.html(\?[\w=&%.+-]*)?$/.test(Q.get('next')||'')?Q.get('next'):'admin.html'; // только свои страницы — защита от чужих адресов
 if(ADM.meNow())return location.replace(next);
 M.innerHTML=`<div class="login"><img class="logo" src="img/logo.png" alt="Дням и Чисами"><h1>Вход для менеджеров</h1><p>Номер должен быть в списке менеджеров магазина.</p><div id="lg"></div><a class="more" href="index.html">← в магазин</a></div>`;
 phoneLogin($('#lg'),async u=>{await ADM.login(u.phone);location.href=next;});},
};
if(PAGE==='login'||ADM.meNow())run(pages[PAGE],PAGE==='toy'?['admin-tovary.html','к товарам']:PAGE==='art'?['admin-statyi.html','к статьям']:PAGE==='customer'?['admin-pokupateli.html','к покупателям']:['admin.html','к заказам']);

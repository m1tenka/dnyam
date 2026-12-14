/* магазин: шапка с корзиной, кнопки «в корзину», вход по номеру, состояния экранов. Данные берёт только из API (api.js) */
const IC={
 bag:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2L5 8Zm3.5 0V6.5a3.5 3.5 0 0 1 7 0V8"/></svg>',
 me:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/></svg>'};
const say=$('body').appendChild(Object.assign(document.createElement('p'),{className:'sr',role:'status'}));
const cartQty=()=>API.cart().reduce((s,i)=>s+i.qty,0);
const goods=n=>{const a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'товар':a>1&&a<5&&(b<12||b>14)?'товара':'товаров');};

function tools(){const n=cartQty(),u=API.meNow();
 $$('[data-tools]').forEach(e=>e.innerHTML=`<a class="tool" href="korzina.html" aria-label="Корзина: ${n?goods(n):'пусто'}">${IC.bag}${n?`<b>${n}</b>`:''}</a><a class="tool" href="${u?'kabinet.html':'vhod.html'}" aria-label="${u?'Личный кабинет':'Войти по номеру телефона'}">${IC.me}</a>`);}
tools();addEventListener('cart',tools);addEventListener('storage',tools);

document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const t=TOYS.find(x=>x.id===b.dataset.add);
 API.cartSet(t.id,(API.cart().find(i=>i.id===t.id)?.qty||0)+1);say.textContent='Добавили в корзину: '+t.full;
 $$(`.btn[data-add="${t.id}"]`).forEach(x=>x.outerHTML=bigBtn(t));});
document.addEventListener('click',e=>{const b=e.target.closest('[data-cq]');if(!b)return;const id=b.dataset.cq;API.cartSet(id,(API.cart().find(i=>i.id===id)?.qty||0)+ +b.dataset.d);});
const buys=()=>$$('[data-buy]').forEach(x=>{const t=TOYS.find(y=>y.id===x.dataset.buy),a=document.activeElement,f=x.contains(a)?(a.dataset.d||'1'):0;x.innerHTML=addBtn(t);if(f)(x.querySelector(`[data-d="${f}"]`)||x.querySelector('button'))?.focus();});
addEventListener('cart',buys);addEventListener('storage',buys);
/* большая кнопка на странице игрушки */
const bigBtn=t=>API.cart().some(i=>i.id===t.id)?'<a class="btn" href="korzina.html">в корзине, оформить <i>→</i></a>':`<button class="btn" type="button" data-add="${t.id}">в корзину <i>+</i></button>`;

/* состояния экрана */
const skel=n=>`<div class="skel" aria-label="Загружаем">${'<i></i>'.repeat(n)}</div>`;
const fail=(box,e,retry)=>{box.innerHTML=`<div class="empty"><img src="img/geroy-kron.png" alt=""><h3>Что-то пошло не так</h3><p>${esc(e.message)}. Попробуйте ещё раз через минуту.</p><button class="btn" type="button">повторить <i>→</i></button></div>`;$('button',box).onclick=retry;};
const emptyBox=(img,h,p,btn,href)=>`<div class="empty"><img src="img/${img}" alt=""><h3>${h}</h3><p>${p}</p><a class="btn" href="${href}">${btn} <i>→</i></a></div>`;
/* нижняя панель на телефоне: сумма и одно главное действие под большим пальцем */
const mbar=html=>{let b=$('.mbar');if(!b){b=document.body.appendChild(document.createElement('div'));b.className='mbar';document.body.classList.add('has-mbar');}b.innerHTML=html;return b;};

/* телефон: храним как +79001234567, показываем +7 900 123-45-67 */
const digits=v=>{let d=v.replace(/\D/g,'');if(d[0]==='8'||d[0]==='7')d=d.slice(1);return d.slice(0,10);};
const showPhone=d=>{d=digits(d);return '+7'+(d?' '+d.slice(0,3):'')+(d.length>3?' '+d.slice(3,6):'')+(d.length>6?'-'+d.slice(6,8):'')+(d.length>8?'-'+d.slice(8):'');};
const field=(id,label,attrs='',hint='')=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" ${attrs}><p class="err" id="${id}-e" hidden></p>${hint?`<p class="hint">${hint}</p>`:''}</div>`;
const bad=(id,msg)=>{const i=$('#'+id),e=$('#'+id+'-e');i.setAttribute('aria-invalid',!!msg);i.setAttribute('aria-describedby',id+'-e');e.hidden=!msg;e.textContent=msg||'';if(msg)i.focus();};
document.addEventListener('input',e=>{const i=e.target;if(i.getAttribute?.('aria-invalid')==='true'&&$('#'+i.id+'-e'))bad(i.id);}); // ошибка уходит, как только начали исправлять
const maskPhone=i=>i.addEventListener('input',()=>{i.value=showPhone(i.value);});

/* вход по номеру: номер → код из смс. done(user) вызывается после верного кода */
function phoneLogin(box,done,{phone='',quiet=false}={}){ // quiet: на оформлении главная кнопка — «оплатить», шаг с кодом тише
 const cls=quiet?'order sms':'btn';
 const step1=()=>{box.innerHTML=`<form class="form" novalidate>${field('ph','Номер телефона','type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 900 000-00-00"','Пришлём смс с кодом. Пароль не нужен.')}<button class="${cls}" type="submit"><span>получить код <i>→</i></span></button></form>`;
  const i=$('#ph');i.value=phone?showPhone(phone):'';maskPhone(i);
  $('form',box).onsubmit=async e=>{e.preventDefault();const d=digits(i.value);if(d.length!==10)return bad('ph','Проверьте номер: после +7 нужно 10 цифр');bad('ph');
   const b=$('button',box);b.disabled=true;b.firstChild.firstChild.textContent='отправляем… ';
   try{const r=await API.sendCode('+7'+d);phone=d;step2(r.retryIn);}catch(x){b.disabled=false;b.firstChild.firstChild.textContent='получить код ';bad('ph',x.message);}};};
 const step2=wait=>{box.innerHTML=`<form class="form" novalidate><p class="sent">Код отправили на <b class="nw">${showPhone(phone)}</b>. <button class="link" type="button" data-back>Изменить номер</button></p>
  ${field('code','Код из смс','class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="4" pattern="[0-9]*"')}<p class="again" aria-live="polite"></p><button class="${cls}" type="submit"><span>${quiet?'подтвердить':'войти'} <i>→</i></span></button></form>`;
  const i=$('#code'),ag=$('.again',box);i.focus();$('[data-back]',box).onclick=step1;
  let t=wait,timer;const tick=()=>{if(t>0){ag.textContent=`Новый код можно запросить через ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;t--;}else{clearInterval(timer);ag.innerHTML='<button class="link" type="button">Отправить код ещё раз</button>';$('button',ag).onclick=async()=>{const r=await API.sendCode('+7'+phone);t=r.retryIn;timer=setInterval(tick,1000);tick();};}};
  timer=setInterval(tick,1000);tick();
  const go=async()=>{if(!/^\d{4}$/.test(i.value))return bad('code','В коде 4 цифры');bad('code');const b=$('[type=submit]',box);b.disabled=true;
   try{const u=await API.verify('+7'+phone,i.value);clearInterval(timer);tools();done(u);}catch(x){b.disabled=false;i.value='';bad('code',x.message);}};
  i.addEventListener('input',()=>{i.value=i.value.replace(/\D/g,'');if(i.value.length===4)go();});
  $('form',box).onsubmit=e=>{e.preventDefault();go();};};
 step1();}

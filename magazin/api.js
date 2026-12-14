/* ЗАГЛУШКА: весь обмен с сервером — только здесь. Данные лежат в localStorage этого браузера.
   Программист заменяет тело каждой функции на запрос к Laravel; имена и форма ответов остаются (см. RAZRABOTCHIKU.md). */
const API=(()=>{
 const FORCE=new URLSearchParams(location.search).get('state'); // loading | empty | error — показать состояние экрана
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const net=async v=>{if(FORCE==='loading')await new Promise(()=>{});await new Promise(r=>setTimeout(r,350));if(FORCE==='error')throw new Error('Нет связи с сервером');return v;};
 const toy=id=>TOYS.find(t=>t.id===id);
 const me=()=>get('dn-user',null),must=()=>{const u=me();if(!u)throw Object.assign(new Error('Нужно войти'),{status:401});return u;};

 return {
  /* корзина живёт в браузере; на сервер уходит только при оформлении. Сервер пересчитывает цену и остаток сам */
  cart:()=>FORCE==='empty'?[]:get('dn-cart',[]).filter(i=>toy(i.id)),
  cartSet(id,qty){const t=toy(id),c=get('dn-cart',[]),i=c.findIndex(x=>x.id===id),q=t?Math.min(qty,t.stock):0; // строка остаётся на своём месте
   if(i<0){if(q>0)c.push({id,qty:q});}else if(q>0)c[i].qty=q;else c.splice(i,1);put('dn-cart',c);dispatchEvent(new Event('cart'));},
  cartClear(){put('dn-cart',[]);dispatchEvent(new Event('cart'));},

  /* вход по номеру: POST /auth/code, POST /auth/verify */
  async sendCode(phone){await net();return {retryIn:60};},
  async verify(phone,code){await net();if(code==='0000')throw new Error('Код не подошёл. Проверьте смс или запросите новый');
   const u=get('dn-user',null)||{phone,name:'',email:''};u.phone=phone;put('dn-user',u);return u;}, // ЗАГЛУШКА: любой код, кроме 0000, верный
  me:async()=>{await net();return me();},
  meNow:me, // для шапки без ожидания: сервер может отдать пользователя прямо в разметке
  async logout(){put('dn-user',null);},
  async saveProfile(p){await net();const u={...must(),...p};put('dn-user',u);return u;},

  async addresses(){await net();must();return FORCE==='empty'?[]:get('dn-addr',[]);},
  async addAddress(a){await net();must();const l=get('dn-addr',[]),x={id:Date.now(),...a};put('dn-addr',[...l,x]);return x;},
  async removeAddress(id){await net();put('dn-addr',get('dn-addr',[]).filter(a=>a.id!==id));},

  /* ЗАГЛУШКА: цены и сроки доставки — примеры. На сервере — расчёт службы доставки по городу и весу */
  async delivery(city){await net();return DELIVERY().filter(d=>!d.off);},

  /* POST /orders → номер заказа и адрес оплаты. ЗАГЛУШКА: оплата сразу считается прошедшей */
  async createOrder(o){await net();const l=get('dn-orders',[]),n=1000+l.length+1,
   order={id:String(n),number:'ДЧ-'+n,date:new Date().toISOString(),status:'paid',track:'',...o};
   put('dn-orders',[order,...l]);put('dn-user',{email:'',...me(),phone:o.phone,name:me()?.name||o.name});this.cartClear();
   return {id:order.id,payUrl:null};}, // payUrl от платёжного сервиса: туда уводим покупателя, он возвращается на spasibo.html?id=
  async orders(){await net();must();return FORCE==='empty'?[]:get('dn-orders',[]);},
  async order(id){await net();const o=get('dn-orders',[]).find(x=>x.id===id);if(!o)throw Object.assign(new Error('Заказ не найден'),{status:404});return o;},
 };
})();
/* способы доставки: из настроек админки (ЗАГЛУШКА), иначе примеры */
const DELIVERY=()=>kept('dn-shop',{}).delivery||[
 {id:'pvz',name:'Пункт выдачи СДЭК',note:'2–4 дня',price:290,needs:'point'},
 {id:'courier',name:'Курьер до двери',note:'1–3 дня',price:490,needs:'address'},
 {id:'post',name:'Почта России',note:'5–9 дней',price:350,needs:'address'}];
/* статусы заказа: ключ → слово для покупателя. Ключи — те, что хранит сервер */
const STATUS={pending:'ждёт оплаты',paid:'принят',packing:'собираем',shipped:'в пути',ready:'можно забрать',done:'получен',cancelled:'отменён'};

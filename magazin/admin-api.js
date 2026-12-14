/* ЗАГЛУШКА админки: весь обмен менеджера с сервером — только здесь. Данные в localStorage этого браузера.
   Покупатель этот файл не грузит. Программист заменяет тело функций на запросы к Laravel /admin/api/... (см. RAZRABOTCHIKU.md, раздел «Админка»).
   Важно: вход в заглушке ничего не защищает — роль менеджера проверяет сервер на каждом запросе. */
const ADM=(()=>{
 const FORCE=new URLSearchParams(location.search).get('state');
 const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
 const net=async v=>{if(FORCE==='loading')await new Promise(()=>{});await new Promise(r=>setTimeout(r,250));if(FORCE==='error')throw new Error('Нет связи с сервером');return v;};
 const empty=l=>FORCE==='empty'?[]:l;
 const nf=w=>Object.assign(new Error(w+(w.endsWith('а')?' не найдена':' не найден')),{status:404});
 const one=(x,w)=>{if(!x||FORCE==='empty')throw nf(w);return x;}; // ?state=empty у страницы одного объекта = «не найден»
 const now=()=>new Date().toISOString();

 /* демо-заказы чужих покупателей: только в админке, в кабинет покупателя не попадают. Телефоны заведомо ненастоящие */
 const demo=()=>{let d=get('dn-adm-demo',null);if(d)return d;const T=id=>TOYS0.find(t=>t.id===id),day=n=>new Date(Date.now()-n*864e5-n*37e5).toISOString(),
  it=(id,q)=>{const t=T(id);return {id,qty:q,price:t.price,name:t.full,img:t.img};},
  D={pvz:{id:'pvz',name:'Пункт выдачи СДЭК',price:290,needs:'point'},courier:{id:'courier',name:'Курьер до двери',price:490,needs:'address'},post:{id:'post',name:'Почта России',price:350,needs:'address'}},
  mk=(n,st,dd,who,ph,items,dl,city,place,extra={})=>{const s=items.reduce((a,i)=>a+i.qty*i.price,0)+D[dl].price;
   return {id:String(n),number:'ДЧ-'+n,date:day(dd),status:st,track:'',name:who,phone:ph,items,sum:s,delivery:{...D[dl],city,place},pay:'card',comment:'',demo:1,log:[{s:'paid',at:day(dd)}],...extra};};
  d=[mk(901,'paid',0.1,'Анна Смирнова','+79000000001',[it('nabor',1),it('balansir',1)],'pvz','Москва','ул. Лесная, 5, пункт СДЭК',{comment:'Подарок на день рождения, можно без чека в коробке?'}),
   mk(902,'paid',0.4,'Ольга Иванова','+79000000002',[it('chemodomik',1)],'courier','Казань','ул. Баумана, 12, кв. 4'),
   mk(903,'packing',1,'Мария Кузнецова','+79000000003',[it('balansir',2)],'post','Тверь','пр. Чайковского, 30, кв. 81'),
   mk(904,'shipped',3,'Анна Смирнова','+79000000001',[it('sorter',1)],'pvz','Москва','ул. Лесная, 5, пункт СДЭК',{track:'1234567890'}),
   mk(905,'ready',4,'Елена Попова','+79000000004',[it('nabor',2)],'pvz','Пермь','ул. Ленина, 50, пункт СДЭК',{track:'1234567891'}),
   mk(906,'done',9,'Ирина Соколова','+79000000005',[it('chemodomik',1),it('nabor',1)],'courier','Санкт-Петербург','Невский пр., 100, кв. 7',{track:'1234567892'}),
   mk(907,'cancelled',12,'Ольга Иванова','+79000000002',[it('balansir',1)],'post','Казань','ул. Баумана, 12, кв. 4',{reason:'Покупатель передумал'}),
   mk(908,'pending',0.05,'Татьяна Морозова','+79000000006',[it('sorter',2)],'pvz','Самара','ул. Мира, 2, пункт СДЭК')];
  put('dn-adm-demo',d);return d;};
 const all=()=>[...get('dn-orders',[]),...demo()].sort((a,b)=>b.date.localeCompare(a.date));
 const saveOrder=o=>{const k=o.demo?'dn-adm-demo':'dn-orders',l=k==='dn-adm-demo'?demo():get(k,[]);put(k,l.map(x=>x.id===o.id?o:x));};

 const toys=()=>get('dn-toys',TOYS0),arts=()=>get('dn-arts',ARTS0);
 const slug=s=>{const m='абвгдеёжзийклмнопрстуфхцчшщъыьэюя',r=['a','b','v','g','d','e','e','zh','z','i','y','k','l','m','n','o','p','r','s','t','u','f','h','ts','ch','sh','sch','','y','','e','yu','ya'];
  return s.toLowerCase().split('').map(c=>{const i=m.indexOf(c);return i<0?c:r[i];}).join('').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'item';};
 const uniq=(base,l)=>{let id=base,n=2;while(l.some(x=>x.id===id))id=base+'-'+n++;return id;};
 const SHOP0={delivery:null,contacts:{},seller:'',pages:{},managers:[{name:'Владелец',phone:'',role:'owner'}]};

 return {
  /* вход менеджера: POST /admin/auth/verify → сервер проверяет, что номер есть в списке менеджеров */
  meNow:()=>get('dn-admin',null),
  async login(phone){await net();const u={phone,name:'Менеджер',role:'manager'};put('dn-admin',u);return u;},
  logout(){put('dn-admin',null);},

  /* заказы: GET /admin/orders?status=&q=, GET /admin/orders/{id}, PATCH /admin/orders/{id} */
  async orders(){await net();return empty(all());},
  async order(id){await net();return one(all().find(x=>x.id===id),'Заказ');},
  async setStatus(id,status,extra={}){await net();const o=all().find(x=>x.id===id);if(!o)throw nf('Заказ');
   if(status==='shipped'&&!(extra.track||o.track))throw new Error('Без трек-номера нельзя отправить');
   const by=get('dn-admin',{}).name||'менеджер';Object.assign(o,extra,{status});o.log=[...(o.log||[{s:'paid',at:o.date}]),{s:status,at:now(),by}];saveOrder(o);return o;},
  async saveOrderNote(id,note){await net();const o=all().find(x=>x.id===id);o.note=note;saveOrder(o);return o;},
  async setTrack(id,track){await net();const o=all().find(x=>x.id===id);o.track=track;saveOrder(o);return o;},

  /* товары: GET /admin/products, POST/PUT /admin/products/{id}, DELETE; фото — POST /admin/uploads (multipart) */
  async toys(){await net();return empty(toys());},
  async toy(id){await net();return one(toys().find(x=>x.id===id),'Товар');},
  async saveToy(t){await net();const l=toys();if(!t.id)t.id=uniq(slug(t.name),l);const i=l.findIndex(x=>x.id===t.id);i<0?l.unshift(t):l[i]=t;put('dn-toys',l);return t;},
  async patchToy(id,p){await net();const l=toys(),t=l.find(x=>x.id===id);Object.assign(t,p);put('dn-toys',l);return t;},
  async removeToy(id){await net();put('dn-toys',toys().filter(x=>x.id!==id));},

  /* покупатели: GET /admin/customers, GET /admin/customers/{phone}; здесь собираются из заказов */
  async customers(){await net();const m={},notes=get('dn-adm-notes',{});
   all().forEach(o=>{const c=m[o.phone]||(m[o.phone]={phone:o.phone,name:o.name,orders:[],sum:0});c.orders.push(o);if(!['cancelled','pending'].includes(o.status))c.sum+=o.sum;});
   return empty(Object.values(m).map(c=>({...c,last:c.orders[0].date,first:c.orders.at(-1).date,note:notes[c.phone]||''})));},
  async customer(phone){return one((await this.customers()).find(x=>x.phone===phone),'Покупатель');},
  async saveCustomerNote(phone,note){await net();const n=get('dn-adm-notes',{});n[phone]=note;put('dn-adm-notes',n);},

  /* статьи: GET/POST/PUT/DELETE /admin/articles */
  async arts(){await net();return empty(arts());},
  async art(id){await net();return one(arts().find(x=>x.id===id),'Статья');},
  async saveArt(a){await net();const l=arts();if(!a.id)a.id=uniq(slug(a.t),l);const i=l.findIndex(x=>x.id===a.id);i<0?l.unshift(a):l[i]=a;put('dn-arts',l);return a;},
  async removeArt(id){await net();put('dn-arts',arts().filter(x=>x.id!==id));},

  /* настройки магазина: GET/PUT /admin/settings */
  async settings(){await net();const s={...SHOP0,...get('dn-shop',{})};s.delivery=s.delivery||DELIVERY();return s;},
  async saveSettings(s){await net();put('dn-shop',s);return s;},

  /* фото: ЗАГЛУШКА — уменьшаем в браузере и храним строкой в данных; на сервере — загрузка файла и адрес */
  photo:file=>new Promise((ok,no)=>{if(!/^image\//.test(file.type))return no(new Error('Это не картинка'));const r=new FileReader();r.onerror=()=>no(new Error('Не удалось прочитать файл'));
   r.onload=()=>{const im=new Image();im.onerror=()=>no(new Error('Не удалось открыть картинку'));im.onload=()=>{const k=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement('canvas');
    c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/webp',.82));};im.src=r.result;};r.readAsDataURL(file);}),
 };
})();

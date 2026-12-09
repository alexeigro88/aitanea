/* Десктопный движок прототипов A, B, C (1440 px).
   Логика, данные и события аналитики — как в мобильных прототипах /a/, /b/, /c/
   (тот же поиск с подсказками и исправлением опечаток, те же фильтры и те же имена событий).
   Отличия гипотез подключаются хуками, как в мобильной версии: HOMEMAIN, FEEDX, CARDMID, TAGX, VACX, HYP, TASKX, INITX, VIEWSX. */
(function(){
'use strict';
var X=window.HYPX||{};

// ---------- иконки (контурные 1.5 px, как в макете) ----------
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+
 '<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>'+
 '<symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>'+
 '<symbol id="i-heart" viewBox="0 0 24 24"><path d="M20.4 5.6a5 5 0 0 0-7.4 0L12 6.7l-1-1.1a5 5 0 1 0-7.4 7.4l1 1.1 7.4 7.3 7.4-7.4 1-1a5 5 0 0 0 0-7.4"/></symbol>'+
 '<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11"/><circle cx="12" cy="10" r="2"/></symbol>'+
 '<symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3"/></symbol>'+
 '<symbol id="i-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>'+
 '<symbol id="i-chev" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>'+
 '<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></symbol>'+
 '<symbol id="i-verified" viewBox="0 0 14 14"><path d="m4.96 7 1.46 1.46 2.62-2.92M7 1.17 8.4 2.33l1.8-.17.6 1.75 1.57.93-.58 1.75.58 1.75-1.57.93-.6 1.75-1.8-.17L7 12.83l-1.4-1.16-1.8.17-.6-1.75-1.57-.93.58-1.75-.58-1.75 1.57-.93.6-1.75 1.8.17z"/></symbol>'+
 '<symbol id="i-grid4" viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></symbol>'+
 '<symbol id="i-list" viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></symbol>'+
 '<symbol id="i-share" viewBox="0 0 24 24"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/></symbol>'+
 '<symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0"/></symbol>'+
 '<symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></symbol>'+
 '<symbol id="i-wallet" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="14" rx="2"/><path d="M3 9.5h18M15.5 14.5h2"/></symbol>'+
 '<symbol id="logo999" viewBox="0 0 48 31"><path fill="#F0432B" stroke="none" d="M22.958 0c3.356 0 6.007 1.113 7.962 3.34 1.949 2.227 2.928 5.199 2.928 8.908 0 3.673-1.377 7.238-4.128 10.718l-.084.106q-4.318 5.464-11.71 7.794-1.038.367-1.644-.269-1.125-1.176-2.26-2.388c-.553-.617-.348-1.232.61-1.837 4.01-2.507 6.401-5.644 7.178-9.42-4.186-.537-7.422-4.112-7.422-8.441C13.488 3.775 17.228.04 21.867.006z"/><path fill="#F7AD1E" stroke="none" d="M6.12 4.771c2.222 0 3.979.738 5.27 2.213 1.29 1.474 1.94 3.441 1.94 5.898 0 2.432-.912 4.792-2.733 7.097l-.056.07q-2.858 3.616-7.752 5.159-.687.243-1.088-.178l-1.496-1.58c-.366-.409-.23-.817.404-1.217 2.655-1.66 4.238-3.737 4.752-6.237C2.59 15.441.448 13.074.448 10.208c0-3.082 2.477-5.587 5.548-5.636z"/><path fill="#95C93D" stroke="none" d="M40.857 6.21c1.986 0 3.557.66 4.711 1.978 1.154 1.319 1.734 3.077 1.734 5.274 0 2.174-.815 4.284-2.444 6.345l-.05.063q-2.555 3.233-6.93 4.613-.614.217-.973-.16l-1.338-1.413c-.327-.365-.206-.73.361-1.088 2.374-1.484 3.79-3.341 4.249-5.576-2.478-.318-4.394-2.434-4.394-4.997 0-2.755 2.214-4.995 4.96-5.039z"/></symbol>'+
 '</svg>');

// ---------- утилиты ----------
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
function ico(n,c){return '<svg class="ic'+(c?' '+c:'')+'"><use href="#i-'+n+'"/></svg>';}
function plural(n,a,b,c){var m=n%10,h=n%100;return (m==1&&h!=11)?a:(m>=2&&m<=4&&(h<12||h>14))?b:c;}
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
function vacW(n){return fmt(n)+' '+plural(n,'вакансия','вакансии','вакансий');}
function lev(a,b){var m=[],i,j;for(i=0;i<=b.length;i++)m[i]=[i];for(j=0;j<=a.length;j++)m[0][j]=j;
  for(i=1;i<=b.length;i++)for(j=1;j<=a.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(b[i-1]==a[j-1]?0:1));return m[b.length][a.length];}
function $(id){return document.getElementById(id);}

// ---------- данные ----------
// Профессии — как в десктопном макете (D · A-1 «Популярные профессии»)
var PROFS=[
  {k:'водитель',n:'Водитель',fork:'12–25 тыс. MDL',c:412},
  {k:'продавец',n:'Продавец',fork:'9–16 тыс. MDL',c:388},
  {k:'повар',n:'Повар',fork:'12–20 тыс. MDL',c:174},
  {k:'курьер',n:'Курьер',fork:'10–18 тыс. MDL',c:151},
  {k:'оператор',n:'Оператор',fork:'11–17 тыс. MDL',c:126},
  {k:'строитель',n:'Строитель',fork:'15–30 тыс. MDL',c:118},
  {k:'бухгалтер',n:'Бухгалтер',fork:'12–25 тыс. MDL',c:97},
  {k:'кладовщик',n:'Кладовщик',fork:'9–14 тыс. MDL',c:84},
  {k:'охранник',n:'Охранник',fork:'',c:76,hide:1}
];
// Подсказки — те же, что в мобильном прототипе (числа совпадают с макетом D · A-2)
var SUGG=[
  {q:'водитель',p:'водитель',c:412},{q:'водитель категории C',p:'водитель',c:96},{q:'водитель-экспедитор',p:'водитель',c:58},
  {q:'водитель погрузчика',p:'водитель',c:41},{q:'водитель такси',p:'водитель',c:37},
  {q:'продавец',p:'продавец',c:388},{q:'продавец-кассир',p:'продавец',c:142},{q:'продавец-консультант',p:'продавец',c:97},
  {q:'повар',p:'повар',c:174},{q:'повар горячего цеха',p:'повар',c:44},{q:'курьер',p:'курьер',c:151},{q:'курьер пеший',p:'курьер',c:39},
  {q:'оператор call-центра',p:'оператор',c:84},{q:'оператор',p:'оператор',c:126},{q:'кладовщик',p:'кладовщик',c:98},
  {q:'бухгалтер',p:'бухгалтер',c:87},{q:'охранник',p:'охранник',c:76}
];
var STD='Официальное трудоустройство, стабильная зарплата два раза в месяц. Обучение на месте, график обсуждается на собеседовании.';
// Вакансии — названия, компании, тексты как в макете; поля p/zp/ne/rm/q — для той же логики фильтров, что в мобильном
var V=[
  {id:1,p:'водитель',t:'Водитель категории B, C',co:'Вектор Транс',v:1,pay:'18 000 – 24 000 MDL',per:'в месяц',tags:['Полная занятость','Сменный график'],city:'Кишинёв, Ботаника',fresh:'Сегодня',desc:'Доставка товаров по магазинам сети в Кишинёве на автомобиле компании. Погрузку выполняют грузчики. Официальное трудоустройство, график 5/2, развозка до дома, зарплата два раза в месяц.',cm:'Ещё 3 вакансии компании',zp:1,ne:0,rm:0,sh:1,q:['водитель категории c']},
  {id:2,p:'продавец',t:'Продавец-кассир',co:'Маркет Плюс',v:1,pay:'от 11 000 MDL',per:'в месяц',tags:['Полная занятость','Без опыта'],city:'Кишинёв, Рышкановка',fresh:'Сегодня',desc:STD,cm:'Ещё 2 вакансии компании',zp:1,ne:1,rm:0,q:['продавец-кассир']},
  {id:22,p:'рабочий',t:'Рабочий на производство',co:'Метпром',v:1,pay:'16 000 – 30 000 MDL',per:'в месяц',tags:['Полная занятость','Полный день'],city:'Кишинёв, Чокана',fresh:'Сегодня',desc:STD,cm:'Ещё 5 вакансий компании',zp:1,ne:0,rm:0,q:[]},
  {id:23,p:'упаковщик',t:'Упаковщик готовой продукции, Польша',co:'Евро Старт',v:1,pay:'1 500 €',per:'в месяц',tags:['Сменный график','Жильё предоставляется'],city:'За рубежом · Польша',fresh:'Сегодня',desc:STD,cm:'Ещё 6 вакансий компании',zp:1,ne:0,rm:0,sh:1,ab:1,q:[]},
  {id:3,p:'оператор',t:'Оператор call-центра (RO/RU)',co:'Связь Сервис',v:1,pay:'12 000 – 15 000 MDL',per:'в месяц',tags:['Полная занятость','Можно удалённо'],city:'Кишинёв, Центр',fresh:'Сегодня',desc:STD,cm:'Ещё 3 вакансии компании',zp:1,ne:1,rm:1,q:['оператор call-центра']},
  {id:5,p:'повар',t:'Повар горячего цеха',co:'Пицца Дом',v:1,pay:'',per:'',tags:['Сменный график','Питание'],city:'Кишинёв, Центр',fresh:'Сегодня',desc:STD,cm:'Ещё 4 вакансии компании',zp:0,ne:0,rm:0,sh:1,q:['повар горячего цеха']},
  {id:24,p:'инженер',t:'Инженер-проектировщик (AutoCAD)',co:'Норд Групп',v:1,pay:'18 000 MDL',per:'в месяц',tags:['Полная занятость','Полный день'],city:'Кишинёв, Скулянка',fresh:'Сегодня',desc:STD,cm:'Ещё 3 вакансии компании',zp:1,ne:0,rm:0,q:[]},
  {id:25,p:'бухгалтер',t:'Бухгалтер на первичную документацию',co:'Сити Сервис',v:1,pay:'14 000 – 17 000 MDL',per:'в месяц',tags:['Полная занятость','Офис'],city:'Кишинёв, Центр',fresh:'Сегодня',desc:STD,cm:'Ещё 3 вакансии компании',zp:1,ne:0,rm:0,q:[]},
  {id:6,p:'курьер',t:'Курьер на личном авто',co:'Склад Плюс',v:1,pay:'',per:'',tags:['Гибкий график','Оплата ежедневно'],city:'Кишинёв',fresh:'Вчера',desc:STD,cm:'Ещё 2 вакансии компании',zp:0,ne:1,rm:0,side:1,q:['курьер']},
  {id:26,p:'автомеханик',t:'Автомеханик, автослесарь',co:'Авто Логист',v:1,pay:'20 000 – 28 000 MDL',per:'в месяц',tags:['Полная занятость','Полный день'],city:'Кишинёв',fresh:'Вчера',desc:STD,cm:'Ещё 4 вакансии компании',zp:1,ne:0,rm:0,q:[]}
];
if(X.VEXTRA)X.VEXTRA(V,STD);
var HOMEIDS=[1,2,22,23,3,5,24,25,6,26];
var RUBRICS=[['Работа за рубежом',1620,'ab'],['Транспорт',1304,'водитель'],['Продажи',427,'продавец'],['Производство',401,'рабочий']];
var POPQ=['водитель','продавец','повар','бухгалтер','охранник','курьер','оператор'];
var TOTAL=4896;
var FACT={zp:0.62,ne:0.34,rm:0.07};
var FSCHED=[['full','Полный день',.58],['shift','Сменный',.27],['flex','Гибкий',.1],['rm','Удалённо',FACT.rm]];
var FEMP=[['full','Полная',.7],['part','Частичная',.18],['side','Подработка',.12]];
var FCITY=[['Вся Молдова',1],['Кишинёв',.71],['Бельцы',.08],['Другие города',.16],['За рубежом',.05]];
var FPAY=[['Любая',1],['от 8 000',.82],['от 12 000',.55],['от 15 000',.3],['от 20 000',.14]];
var FEXP=[['Любой',1],['Без опыта',FACT.ne],['1–3 года',.41],['Больше 3 лет',.25]];
var FDATE=[['За всё время',1],['Сегодня',.06],['За 3 дня',.17],['За неделю',.35]];
var FRUB=[['Все рубрики',4896],['Транспорт',1304],['Продажи',427],['Производство',401],['HoReCa, кухня',268],['Офис, колл-центр',214],['Бухгалтерия, финансы',132],['Охрана',96]];
function fdef(){return {city:0,pay:0,exp:0,sched:{},emp:{},date:0};}

// ---------- состояние ----------
var S={view:'home',q:'',typed:'',p:null,corr:null,cnt:null,sub:null,chips:{zp:0,ne:0,rm:0,sh:0,side:0,ab:0},rubric:[],f:fdef(),vac:null,back:'home',fav:{},msgs:[],sort:'new',tile:0,phone:{},applied:{},sugOpen:0,sugI:-1};
var view=$('view'),toastEl=$('toast'),dim=$('dim'),modal=$('modal');

// ---------- журнал событий (как в мобильном: время мм:сс, событие, деталь) ----------
var logEl=$('log'),logN=0,stripN=$('stN');
function ev(name,detail,zero){
  if(!logN)logEl.innerHTML='';logN++;
  var d=new Date(),t=('0'+d.getMinutes()).slice(-2)+':'+('0'+d.getSeconds()).slice(-2);
  logEl.insertAdjacentHTML('afterbegin','<div><i>'+t+'</i><span><em'+(zero?' class="z"':'')+'>'+esc(name)+'</em>'+(detail?' · '+esc(detail):'')+'</span></div>');
  if(stripN){stripN.textContent=logN;stripN.classList.remove('flash');void stripN.offsetWidth;stripN.classList.add('flash');}
  (window.__events=window.__events||[]).push([name,detail||'']);
}
var tasksDone={};
function done(t){if(tasksDone[t])return;tasksDone[t]=1;var li=document.querySelector('[data-t="'+t+'"]');if(li)li.classList.add('done');}

// ---------- тост и модальное окно ----------
var tt;function toast(t,act){
  toastEl.innerHTML='<span>'+esc(t)+'</span>'+(act?'<button>'+esc(act[0])+'</button>':'');
  if(act)toastEl.querySelector('button').onclick=function(e){e.stopPropagation();toastEl.classList.remove('on');act[1]();};
  toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('on');},act?3500:2600);}
function openModal(html,cls){modal.className='modal on'+(cls?' '+cls:'');modal.innerHTML=html;dim.className='dim on'+(cls?' '+cls:'');}
function closeModal(){modal.className='modal';dim.className='dim';}

// ---------- шапка 14:1089 ----------
function header(){
  return '<header class="hdr"><div class="hdr-u">'+
   '<button class="sel" data-stub="регион">'+ico('pin','s16')+'Все регионы'+ico('down','s14')+'</button>'+
   '<button class="sel" data-stub="язык">'+ico('globe','s16')+'Русский'+ico('down','s14')+'</button><span class="sp"></span>'+
   (X.HDRX?X.HDRX():'')+
   '<div class="hdr-acts"><button class="ibtn" data-stub="разделы" aria-label="Разделы 999">'+ico('grid4')+'</button>'+
   '<button class="ibtn" data-hfav aria-label="Избранное">'+ico('heart')+'<i class="nb" id="nbFav" hidden></i></button>'+
   '<button class="ibtn" data-stub="уведомления" aria-label="Уведомления">'+ico('bell')+'</button>'+
   '<button class="ibtn" data-hmsg aria-label="Сообщения">'+ico('chat')+'<i class="nb" id="nbMsg" hidden></i></button>'+
   '<span class="wallet">'+ico('wallet')+'0 MDL</span><button class="ava" data-ava aria-label="Аккаунт">ИП</button></div></div>'+
   '<div class="hdr-m"><button class="brand" data-go="home"><svg viewBox="0 0 48 31"><use href="#logo999"/></svg>Работа</button>'+
   '<nav class="nav"><a class="on" data-go="home">Вакансии</a><a data-stub="резюме">Резюме</a><a data-stub="компании">Компании</a><a data-chipnav="ab">За рубежом</a><a data-map="nav">На карте</a></nav>'+
   '<span class="sp"></span><div class="entry"><button class="btn sec" data-cv>Создать CV</button><button class="btn pri" data-post>Разместить вакансию</button></div></div></header>';
}

// ---------- карточка «Card/Vacancy · ABC · Desktop» ----------
function favBtn(id){return '<button class="fav'+(S.fav[id]?' on':'')+'" data-fav="'+id+'" aria-label="В избранное">'+ico('heart')+'</button>';}
function phoneNum(id){return '+373 69 '+(''+(100+id*37)).slice(-3)+' '+(''+(200+id*53)).slice(-3);}
function tagHtml(x){return '<span class="tag'+(x==='Без опыта'?' ok':'')+'">'+esc(x)+'</span>';}
function actBtns(v,big){
  var ap=S.applied[v.id];
  var a=ap?'<button class="btn done'+(big?' wide':' w200')+'" data-apply="'+v.id+'">Отклик отправлен</button>':'<button class="btn pri'+(big?' wide':' w200')+'" data-apply="'+v.id+'">Отклик</button>';
  var p=S.phone[v.id]?'<button class="btn phone-on'+(big?' wide':'')+'" data-dial="'+v.id+'" title="Позвонить">'+phoneNum(v.id)+'</button>':'<button class="btn sec'+(big?' wide':'')+'" data-phone="'+v.id+'">Телефон</button>';
  return a+p;
}
function payHtml(v){return v.pay?'<div class="pay">'+esc(v.pay)+' <small>'+esc(v.per)+'</small></div>':'<div class="pay none">Зарплата не указана</div>';}
function card(v){
  return '<article class="vc" data-vac="'+v.id+'" tabindex="0">'+
   '<div class="vc-top"><h3>'+esc(v.t)+'</h3>'+favBtn(v.id)+'</div>'+
   '<div class="meta"><div class="co">'+esc(v.co)+(v.v?'<span class="ver">'+ico('verified')+'Проверено</span>':'')+'</div><div class="city">'+esc(v.city)+'</div></div>'+
   (X.CARDMID?X.CARDMID(v):'')+payHtml(v)+
   '<div class="tags">'+(X.TAGX?X.TAGX(v):'')+v.tags.map(tagHtml).join('')+'</div>'+
   (v.desc?'<p class="desc">'+esc(v.desc)+'</p>':'')+
   (v.cm?'<a class="more" data-co="'+esc(v.co)+'">'+esc(v.cm)+'</a>':'')+
   '<div class="vc-bot"><div class="vc-acts">'+actBtns(v)+'</div><span class="vc-time">'+esc(v.fresh)+'</span></div></article>';
}
// плитка «Card/Vacancy · ABC · Desktop · Tile» 176:10638
function tile(v){
  return '<article class="vt-card" data-vac="'+v.id+'" tabindex="0">'+
   '<div class="vc-top"><h3>'+esc(v.t)+'</h3>'+favBtn(v.id)+'</div>'+
   '<div class="meta"><div class="co">'+esc(v.co)+(v.v?'<span class="ver">'+ico('verified')+'Проверено</span>':'')+'</div><div class="city">'+esc(v.city)+' · '+esc(v.fresh)+'</div></div>'+
   (X.CARDMID?X.CARDMID(v):'')+payHtml(v)+
   '<div class="tags">'+(X.TAGX?X.TAGX(v):'')+v.tags.map(tagHtml).join('')+'</div>'+
   (v.cm?'<a class="more" data-co="'+esc(v.co)+'">'+esc(v.cm)+'</a>':'')+
   '<div class="vt-acts">'+actBtns(v)+'</div></article>';
}

// ---------- правая колонка ----------
function wmap(){return '<button class="wmap" data-map="rail"><span class="pin" style="left:42px;top:40px">8</span><span class="pin" style="left:150px;top:122px">48</span><span class="pin" style="left:240px;top:36px">67</span><span class="pin" style="left:90px;top:130px">21</span><span class="cta">Вакансии на карте</span></button>';}
function bemp(){return '<div class="bemp"><small>Работодателям</small><b>Ищете сотрудников?</b><p>Разместите вакансию за 2 минуты — кандидаты позвонят сами.</p><button class="btn pri" data-post>Разместить вакансию</button><a data-stub="база резюме">Найти в базе резюме</a></div>';}
function ad600(){return '<div class="ad600"><div class="ah"><b>Реклама</b><span>300×600</span></div><div class="am"><p>Здесь может быть ваша реклама</p><button class="btn pri" data-buyad>Купить рекламу</button></div><i></i></div>';}
var TOPS=[['ЕС','Евро Старт',79,'#dc2626'],['БТ','Биржа Труда',68,'#0369a1'],['АР','Агентство Работы',59,'#1f2937'],['ТС','Труд Сервис',54,'#111827'],['ВТ','Вектор Транс',31,'#e11d48']];
function rail(top,lean){
  return '<aside class="rail">'+(top||'')+(lean?'':wmap()+bemp())+ad600()+
   '<div class="tops"><div class="ttl"><h3>Работа в компаниях</h3><a data-stub="компании">Все</a></div>'+TOPS.map(function(c){return '<button class="cmp" data-co="'+c[1]+'"><span class="lg" style="background:'+c[3]+'">'+c[0]+'</span><div><b>'+c[1]+'</b><span>'+vacW(c[2])+'</span></div></button>';}).join('')+'</div>'+
   '<div class="arts"><div class="ttl"><h3>Советы</h3></div><a class="art" data-stub="статья"><i></i><b>8 профессий вне IT в Молдове: где предлагают от 15 000 леев на руки?</b></a><a class="art" data-stub="статья"><i></i><b>Работа водителем в Молдове: какие права нужны и как сравнить вакансии</b></a></div></aside>';
}

window.__D={esc:esc,ico:ico,plural:plural,fmt:fmt,vacW:vacW,ev:ev,done:done,toast:toast,openModal:openModal,closeModal:closeModal,card:card,tile:tile,S:S,V:V,PROFS:PROFS,phoneNum:phoneNum,actBtns:actBtns,payHtml:payHtml,tagHtml:tagHtml};

// выдача: те же поля, что в мобильном (p, q) — водители из макетов D · A-3 / A-4 / C-2
V.push(
  {id:4,p:'водитель',t:'Водитель-экспедитор',co:'Авто Логист',v:1,pay:'20 000 – 28 000 MDL',per:'в месяц',tags:['Полная занятость','Полный день'],city:'Кишинёв',fresh:'Вчера',desc:'Развозка заказов по Кишинёву и пригородам, приём и сдача накладных. Автомобиль и топливо — за счёт компании. Официальное оформление, оплачиваемый отпуск.',cm:'Ещё 4 вакансии компании',zp:1,ne:0,rm:0,q:['водитель-экспедитор']},
  {id:7,p:'водитель',t:'Водитель-курьер на авто компании',co:'Склад Плюс',v:1,pay:'от 600 MDL',per:'в день',tags:['Гибкий график','Оплата ежедневно'],city:'Кишинёв',fresh:'Вчера',desc:'Доставка заказов клиентам на автомобиле компании. Оплата каждый день, гибкий график, можно совмещать с учёбой или другой работой.',cm:'Ещё 2 вакансии компании',zp:1,ne:1,rm:0,side:1,q:['водитель-курьер']},
  {id:14,p:'водитель',t:'Водитель кат. CE, Польша',co:'Евро Старт',v:1,pay:'1 500 €',per:'в месяц',tags:['Сменный график','Жильё предоставляется'],city:'За рубежом · Польша',fresh:'Сегодня',desc:'Международные перевозки по Европе на новых тягачах. Жильё предоставляется, помощь с документами. Договор подписывают до поездки.',cm:'Ещё 6 вакансий компании',zp:1,ne:0,rm:0,sh:1,ab:1,q:['водитель категории c']}
);
// страница вакансии D · B-2 — данные из макета для «Водитель категории B, C»
V[0].ptags=['Опыт от 1 года','Полная занятость','Сменный график','Категории B, C'];
V[0].cond=['Официальное трудоустройство, соцпакет','График 5/2, развозка до дома','Зарплата два раза в месяц'];
V[0].job='Доставка товаров по магазинам сети в Кишинёве на автомобиле компании. Погрузку выполняют грузчики.';
function vOf(id){return V.filter(function(x){return x.id===id;})[0];}

// ---------- фильтры (та же модель, что в мобильном) ----------
var CHIPS=[['zp','Зарплата указана','1 240'],['ne','Без опыта'],['rm','Удалённо'],['sh','Сменный график'],['side','Подработка'],['ab','За рубежом','1 620']];
function filterV(list){var c=S.chips;return list.filter(function(v){return (!c.zp||v.zp)&&(!c.ne||v.ne)&&(!c.rm||v.rm)&&(!c.sh||v.sh)&&(!c.side||v.side)&&(!c.ab||v.ab);});}
// быстрые фильтры и окно «Все фильтры» — одно состояние: «Сменный график» = график «Сменный», «Подработка» = занятость, «За рубежом» = город, «Без опыта» = опыт
function fCity(){return S.chips.ab?4:(S.f.city===4?0:S.f.city);}
function fExp(){return S.chips.ne?1:(S.f.exp===1?0:S.f.exp);}
function schedOn(k){return k==='shift'?S.chips.sh:k==='rm'?S.chips.rm:S.f.sched[k];}
function empOn(k){return k==='side'?S.chips.side:S.f.emp[k];}
function fsum(list,on){var sel=list.filter(function(x){return on(x[0]);});return sel.length?Math.min(1,sel.reduce(function(a,x){return a+x[2];},0)):1;}
function scaled(n){var c=S.chips,f=S.f;if(c.zp)n*=FACT.zp;n*=FEXP[fExp()][1];n*=fsum(FSCHED,schedOn);n*=fsum(FEMP,empOn);
  n*=FCITY[fCity()][1]*FPAY[f.pay][1]*FDATE[f.date][1];return Math.max(0,Math.round(n));}
function activeFilters(){var c=S.chips,f=S.f;return (c.zp?1:0)+(fExp()?1:0)+FSCHED.filter(function(x){return schedOn(x[0]);}).length+FEMP.filter(function(x){return empOn(x[0]);}).length+(fCity()?1:0)+(f.pay?1:0)+(f.date?1:0)+(S.rubric.length?1:0);}
function resetF(){S.chips={zp:0,ne:0,rm:0,sh:0,side:0,ab:0};S.f=fdef();S.rubric=[];}
function matchList(){var p=S.p,q=S.q.toLowerCase();
  var list=V.filter(function(v){return p?v.p===p:(!q||v.t.toLowerCase().indexOf(q)>=0||v.co.toLowerCase().indexOf(q)>=0);});
  if(!p&&!q)list=HOMEIDS.map(vOf).concat(V.filter(function(v){return HOMEIDS.indexOf(v.id)<0&&!v.hide;}));
  if(S.sub){var sub=S.sub.toLowerCase();var l2=list.filter(function(v){return v.q.indexOf(sub)>=0;});if(l2.length)list=l2.concat(list.filter(function(v){return l2.indexOf(v)<0;}));}
  list=filterV(list);
  if(S.sort==='pay')list=list.slice().sort(function(a,b){return payNum(b)-payNum(a);});
  return list;}
function rubN(){return S.rubric.length?S.rubric.reduce(function(a,i){return a+FRUB[i][1];},0):TOTAL;}
function rubChips(){return '<div class="fchips">'+FRUB.map(function(x,i){var o=i?S.rubric.indexOf(i)>=0:!S.rubric.length;return '<button class="chip'+(o?' on':'')+'" data-fk="rub" data-fv="'+i+'" aria-pressed="'+o+'">'+x[0]+(i?'<small>'+fmt(x[1])+'</small>':'')+'</button>';}).join('')+'</div>';}
function baseN(){if(S.cnt!=null)return S.cnt;if(S.p){var pr=PROFS.filter(function(x){return x.k===S.p;})[0];return pr?pr.c:0;}if(!S.q)return rubN();return null;}
function rcount(){var l=matchList();if(!l.length)return 0;var b=baseN();return b==null?l.length:scaled(b);}
function payNum(v){var m=(v.pay||'').replace(/\s/g,'').match(/\d+/);var n=m?+m[0]:0;return /€/.test(v.pay)?n*19:/день/.test(v.per)?n*22:n;}

// ---------- герой с поиском 128:12248 ----------
function hero(mode){
  var res=mode==='results',n=res?rcount():TOTAL,h='<section class="hero"><div class="hero-h"><div>';
  if(res&&S.q)h+='<h1>Вакансии по запросу «'+esc(S.q)+'»</h1><div class="hero-sub">'+vacW(n)+'</div>';
  else if(res)h+='<h1>Работа в Молдове</h1><div class="hero-sub">'+vacW(n)+'</div>';
  else h+='<h1>Работа в Молдове</h1><div class="hero-sub"><span>5 423 вакансии и резюме</span><b>312 новых сегодня</b></div>';
  h+='</div><div class="tabs"><span class="tab on"><span>Вакансии<small>4 896</small></span><i></i></span><button class="tab" data-stub="резюме"><span>Резюме<small>527</small></span><i></i></button></div></div>';
  h+='<div class="sbar"><div class="fields"><label class="fld q'+(S.sugOpen?' focus':'')+'" id="qbox">'+ico('search')+'<input id="q" autocomplete="off" placeholder="Профессия, должность или компания" value="'+esc(S.typed)+'">'+(S.typed?'<button class="fx" data-clear aria-label="Очистить поиск">'+ico('x','s16')+'</button>':'')+'</label>'+
     ddCity()+ddPay()+
     '<button class="btn pri h48" data-submit>Показать '+vacW(res?n:(S.typed.trim()?rcountTyped():scaled(TOTAL)))+'</button>'+
     '<div class="sugg" id="sugg" hidden></div></div>';
  h+='<div class="qf">'+CHIPS.map(function(c){return '<button class="chip'+(S.chips[c[0]]?' on':'')+'" data-chip="'+c[0]+'">'+c[1]+(c[2]?'<small>'+c[2]+'</small>':'')+'</button>';}).join('')+'<span class="sp"></span>'+(activeFilters()?'<button class="btn ghost-l h40" data-fclear>Сбросить</button>':'')+'<button class="btn sec h40" data-allf>Все фильтры'+(activeFilters()?'<i class="fcnt">'+activeFilters()+'</i>':'')+'</button></div></div>';
  if(!res&&X.RUBRICS!==false&&!X.POPHOME)h+='<div class="rubrics"><span>Рубрики:</span>'+RUBRICS.map(function(r,i){return '<a data-rub="'+i+'">'+r[0]+' <small>'+fmt(r[1])+'</small></a>';}).join('')+'<a data-allf>Все 12 рубрик</a></div>';
  else h+='<div class="rubrics"><span>Часто ищут:</span>'+POPQ.map(function(x){return '<a data-sq="'+x+'">'+x+'</a>';}).join('')+'</div>';
  return h+'</section>';
}
// выпадающие «Регион» и «Зарплата от»: те же значения и коэффициенты, что в окне «Все фильтры»
function ddCity(){var c=fCity(),open=S.dd==='city';
  return '<div class="ddw"><button class="fld region'+(open?' focus':'')+'" data-dd="city" aria-haspopup="listbox" aria-expanded="'+open+'"><span>'+FCITY[c][0]+'</span>'+ico('down','s16')+'</button>'+
   (open?'<div class="ddm" role="listbox">'+FCITY.map(function(x,i){return '<button role="option" aria-selected="'+(c===i)+'" class="'+(c===i?'on':'')+'" data-ddk="city" data-fv="'+i+'"><span>'+x[0]+'</span>'+'</button>';}).join('')+'</div>':'')+'</div>';}
function ddPay(){var v=S.f.pay,open=S.dd==='pay';
  return '<div class="ddw"><button class="fld salary'+(v||S.chips.zp?' set':'')+(open?' focus':'')+'" data-dd="pay" aria-haspopup="listbox" aria-expanded="'+open+'"><span>'+(v?FPAY[v][0]+' MDL':'Зарплата от')+'</span>'+ico('down','s16')+'</button>'+
   (open?'<div class="ddm" role="listbox">'+FPAY.map(function(x,i){return '<button role="option" aria-selected="'+(v===i)+'" class="'+(v===i?'on':'')+'" data-ddk="pay" data-fv="'+i+'"><span>'+(i?x[0]+' MDL':x[0])+'</span>'+'</button>';}).join('')+
    '<div class="ddsep"></div><button class="ddchk'+(S.chips.zp?' on':'')+'" data-ddzp role="checkbox" aria-checked="'+!!S.chips.zp+'"><span>Только с указанной зарплатой</span><small>1 240</small></button></div>':'')+'</div>';}
function rcountTyped(){var q=S.typed.trim().toLowerCase(),s=SUGG.filter(function(x){return x.q.toLowerCase()===q;})[0];return s?scaled(s.c):scaled(TOTAL);}
function suggList(){var q=S.typed.trim().toLowerCase();if(q.length<2)return [];return SUGG.filter(function(s){var t=s.q.toLowerCase();return t.indexOf(q)===0||t.indexOf(' '+q)>0;}).slice(0,5);}
function renderSugg(){
  var box=$('sugg'),qb=$('qbox'),dimS=$('sdim');if(!box)return;
  var l=suggList(),q=S.typed.trim();
  if(!S.sugOpen||q.length<2){box.hidden=true;if(dimS)dimS.classList.remove('on');qb&&qb.classList.toggle('focus',!!S.sugOpen);return;}
  if(S.sugI>=l.length)S.sugI=l.length-1;
  box.innerHTML=(l.length?l.map(function(s,i){return '<button class="sg'+(i===S.sugI?' on':'')+'" data-sugg="'+i+'" data-sq="'+esc(s.q)+'" data-sp="'+s.p+'" data-sc="'+s.c+'"><span>'+esc(s.q)+'</span><small>'+vacW(s.c)+'</small></button>';}).join('')+'<div class="sg-h">Нажатие на подсказку сразу открывает вакансии в «Работе»</div>'
    :'<div class="sg-h">Нажмите Enter, чтобы искать «'+esc(q)+'»</div>');
  box.hidden=false;box.style.width=qb.offsetWidth+'px';qb.classList.add('focus');
  if(dimS){var r=qb.getBoundingClientRect(),pg=$('page').getBoundingClientRect();dimS.style.top=(r.bottom-pg.top+5)+'px';dimS.classList.add('on');}
  if(!S.sugShown&&l.length){S.sugShown=1;ev('подсказки показаны',q);}
}

// ---------- лента и выдача ----------
function feedHead(title,sub){
  return '<div class="fhead"><h2>'+title+'</h2>'+(sub?'<span class="fsub">'+sub+'</span>':'')+'<span class="sp"></span>'+
   '<div class="sortw"><button class="sortc" data-sort aria-expanded="'+!!S.sortOpen+'">'+(S.sort==='pay'?'Сначала с большей зарплатой':'Сначала новые')+ico('down','s14')+'</button>'+
   (S.sortOpen?'<div class="sortm" role="menu">'+[['new','Сначала новые'],['pay','Сначала с большей зарплатой']].map(function(o){return '<button role="menuitemradio" aria-checked="'+(S.sort===o[0])+'" class="'+(S.sort===o[0]?'on':'')+'" data-sortby="'+o[0]+'">'+o[1]+'</button>';}).join('')+'</div>':'')+'</div>'+
   '<div class="vt" role="group" aria-label="Вид"><button class="'+(S.tile?'':'on')+'" data-viewmode="list" aria-label="Списком">'+ico('list','s16')+'</button><button class="'+(S.tile?'on':'')+'" data-viewmode="tile" aria-label="Плиткой">'+ico('grid4','s16')+'</button></div></div>';
}
var SAVEB='<div class="savesearch"><span class="bx">'+'<svg class="ic s22"><use href="#i-bell"/></svg>'+'</span><div class="tx"><b>Получайте новые вакансии по этому поиску</b><span>Пришлём в приложение или на e-mail — без регистрации резюме</span></div><button class="btn ghost" data-savesearch>Сохранить поиск</button></div>';
var ADF='<div class="adfeed"><div><small>Реклама</small><b>Курсы профессий с трудоустройством — от 0 до первой работы за 3 месяца</b></div><button class="btn sec h40" data-buyad>Подробнее</button></div>';
function feedItems(list){
  var h='';
  if(!S.tile){list.forEach(function(v,i){h+=card(v);if(i===3)h+=SAVEB;if(i===6)h+=ADF;});if(list.length<=3)h+=SAVEB;}
  else{for(var i=0;i<list.length;i+=3){h+='<div class="trow">'+list.slice(i,i+3).map(tile).join('')+'</div>';if(i===3)h+=ADF;if(i===6)h+=SAVEB;}if(list.length<=6)h+=SAVEB;}
  return h;
}
function loadMore(shown,total){return '<div class="loadmore"><button class="btn neutral" data-more="'+shown+'/'+total+'">Показать ещё</button></div>';}
function home(){
  var list=(X.FEEDX?X.FEEDX(HOMEIDS.map(vOf)):HOMEIDS.map(vOf));list=filterV(list);
  var h=hero('home')+'<div class="body"><main class="main">';
  h+=X.HOMEMAIN?X.HOMEMAIN():profsBlock();
  var ft=X.FEEDTITLE?X.FEEDTITLE():['Свежие вакансии',''];
  h+='<section class="feed'+(S.tile?' tiles':'')+'">'+feedHead(ft[0],ft[1])+(list.length?feedItems(list)+loadMore(list.length,TOTAL):emptyBox())+'</section>';
  return h+'</main>'+rail()+'</div>';
}
function profsBlock(){return '<section class="sect"><div class="ttl"><h2>Популярные профессии</h2><a data-allprof>Все профессии</a></div><div class="profs">'+PROFS.filter(function(p){return !p.hide;}).map(function(p){return '<button class="prof" data-prof="'+p.k+'"><b>'+p.n+'</b><strong>'+p.fork+'</strong><span>'+vacW(scaled(p.c))+'</span></button>';}).join('')+'</div></section>';}
function emptyBox(){ev('ноль результатов',S.q||'фильтры',true);
  return '<div class="empty"><b>Ничего не нашли</b><span>Попробуйте убрать фильтры или посмотрите похожие профессии</span><button class="btn neutral" data-qreset="all">Сбросить поиск и фильтры</button><div class="rubrics">'+POPQ.slice(0,4).map(function(x){return '<a data-sq="'+x+'">'+x+'</a>';}).join('')+'</div></div>';}
function results(){
  var list=matchList(),n=list.length?rcount():0;
  var h=hero('results')+'<div class="body"><main class="main"><section class="feed'+(S.tile?' tiles':'')+'">';
  var rh=X.RESHEAD?X.RESHEAD(n):null;
  h+=feedHead(rh?rh[0]:'Найдено '+vacW(n),rh?rh[1]:'');
  if(S.corr)h+='<div class="corr"><b>Показаны вакансии по запросу «'+esc(S.q)+'»</b><a data-literal>Искать «'+esc(S.corr)+'»</a></div>';
  if(!list.length)h+=emptyBox();
  else{h+=feedItems(list);if(n>list.length)h+='<p class="pnote">В прототипе показана часть выдачи: '+list.length+' из '+fmt(n)+'</p>'+loadMore(list.length,n);}
  return h+'</section></main>'+rail()+'</div>';
}

// ---------- страница вакансии D · B-2 ----------
var REL={'водитель':['курьер'],'курьер':['водитель'],'кладовщик':['водитель'],'продавец':['оператор'],'оператор':['продавец'],'бухгалтер':['оператор'],'охранник':['кладовщик'],'повар':['продавец']};
function vacancy(){
  var v=vOf(S.vac);
  var cond=v.cond||(v.desc===STD?STD.replace(/\.$/,'').split('. '):null),trace=X.VACX?X.VACX(v):'';
  var CAT={'водитель':['Транспорт','Водители'],'курьер':['Транспорт','Курьеры'],'продавец':['Продажи','Продавцы'],'оператор':['Офис, колл-центр','Операторы'],'повар':['HoReCa, кухня','Повара'],'бухгалтер':['Бухгалтерия, финансы','Бухгалтеры'],'кладовщик':['Производство','Кладовщики'],'рабочий':['Производство','Рабочие'],'упаковщик':['Производство','Упаковщики'],'инженер':['Производство','Инженеры'],'автомеханик':['Транспорт','Автомеханики']}[v.p]||['Работа',''];
  var h='<div class="body vbody"><main class="main vmain"><nav class="crumbs"><a data-go="home">Работа</a>'+ico('chev','s14')+'<span>'+esc(CAT[0])+'</span>'+(CAT[1]?ico('chev','s14')+'<a data-crumb="'+esc(v.p)+'">'+esc(CAT[1])+'</a>':'')+'</nav><section class="vtitle"><span class="vlogo">'+esc(v.co.charAt(0))+'</span><div class="vt-m"><h1>'+esc(v.t)+'</h1><div class="vco"><span class="co big">'+esc(v.co)+(v.v?'<span class="ver">'+ico('verified','s16')+'Проверено</span>':'')+'</span><span class="city2">'+esc(v.city)+' · '+esc(v.fresh)+'</span></div><div class="tags">'+(X.TAGX?X.TAGX(v):'')+(v.ptags||v.tags).map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join('')+'</div></div><div class="vt-a"><button class="ibtn rnd" data-share aria-label="Поделиться" title="Поделиться">'+ico('share')+'</button>'+favBtn(v.id)+'</div></section>'+(trace||'');
  if(cond)h+='<section class="vsec"><h3>Условия</h3><ul class="cond">'+cond.map(function(x){return '<li>'+ico('check','s14')+'<span>'+esc(x)+'</span></li>';}).join('')+'</ul></section>';
  if(v.job)h+='<section class="vsec"><h3>Что нужно делать</h3><p class="desc">'+esc(v.job)+'</p></section>';
  else if(v.desc&&v.desc!==STD)h+='<section class="vsec"><h3>Что нужно делать</h3><p class="desc">'+esc(v.desc)+'</p></section>';
  h+='<section class="vsec"><h3>Где работать</h3><button class="wmap w358" data-map="vac"><span class="pin" style="left:50px;top:31px">8</span><span class="pin" style="left:179px;top:95px">48</span><span class="pin" style="left:286px;top:28px">67</span><span class="pin" style="left:107px;top:101px">21</span><span class="cta">Вакансии на карте</span></button><span class="city2">'+esc(v.city)+'</span></section>';
  var exp=(v.ptags||v.tags).filter(function(x){return /Опыт/.test(x);})[0];
  h+='<section class="vsec"><h3>Требования к кандидату</h3><dl class="vdl"><dt>Образование</dt><dd>Не требуется или не указано</dd><dt>Опыт работы</dt><dd>'+(exp?esc(exp.replace('Опыт ','')):(v.ne?'Нет опыта':'Не указан'))+'</dd><dt>Знание языков</dt><dd>Румынский, русский</dd><dt>Дополнительно</dt><dd>Вакансия напрямую от работодателя</dd></dl></section>';
  h+='<div class="adnative"><b>Здесь может быть ваша реклама</b><button class="btn pri" data-buyad>Купить рекламу</button></div>';
  var key=(S.back==='results'&&S.p)?S.p:v.p;
  var same=V.filter(function(x){return x.id!==v.id&&x.p===key&&!x.hide;}),rel=V.filter(function(x){return x.id!==v.id&&x.p!==key&&!x.hide&&(REL[key]||[]).indexOf(x.p)>=0;});
  var sim=same.concat(rel);if(sim.length<3)sim=sim.concat(HOMEIDS.map(vOf).filter(function(x){return x.id!==v.id&&sim.indexOf(x)<0;}));
  if(X.FEEDX)sim=X.FEEDX(sim);
  h+='<section class="feed"><div class="fhead"><h2>Похожие вакансии</h2></div>'+sim.slice(0,3).map(card).join('')+'</section>';
  var pay=v.pay?'<div class="vpay"><button class="pay2" data-paymore aria-label="Подробнее о зарплате">'+esc(v.pay)+ico('down','s16')+'</button><div class="vh-per">'+esc(v.per.charAt(0).toUpperCase()+v.per.slice(1))+'<span hidden>, до вычета налогов</span></div></div>':'<div class="vpay"><div class="pay2 none">Зарплата не указана</div></div>';
  var top='<div class="vbox">'+pay+'<div class="vacts">'+actBtns(v,1)+'</div>'+(X.VACRAIL?X.VACRAIL(v):'')+'</div>'+
   '<div class="vcomp"><div class="vc-h"><span class="lg">'+esc(v.co.charAt(0))+'</span><div><b>'+esc(v.co)+'</b>'+(v.v?'<span class="ver">'+ico('verified','s16')+'Проверено</span>':'')+'</div></div>'+(v.cm?'<a class="more" data-co="'+esc(v.co)+'">'+esc(v.cm)+'</a>':'')+
   '<div class="vc-ask"><h3>Спросить работодателя</h3><div class="fchips">'+['Какой график работы?','Какая зарплата?','Можно без опыта?','Где находится место работы?'].map(function(q){return '<button class="chip" data-ask="'+q+'">'+q+'</button>';}).join('')+'</div></div><a class="report" data-report>Пожаловаться на вакансию</a></div>';
  return h+'</main>'+rail(top,1)+'</div>';
}

// ---------- навигация и история ----------
function pageWrap(title,sub,inner){return '<div class="body"><main class="main"><div class="pghead"><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+inner+'</main>'+rail()+'</div>';}
function favs(){var l=V.filter(function(v){return S.fav[v.id];});
  return pageWrap('Избранное',l.length?vacW(l.length):'',l.length?'<section class="feed">'+l.map(card).join('')+'</section>':'<div class="empty">'+ico('heart')+'<b>Здесь пока пусто</b><span>Нажмите на сердечко в карточке вакансии, чтобы сохранить её</span><button class="btn neutral" data-go="home">К вакансиям</button></div>');}
function msgs(){S.msgs.forEach(function(m){m.unread=0;});setTimeout(function(){badge('nbMsg',0);},0);
  return pageWrap('Сообщения','',S.msgs.length?'<section class="threads">'+S.msgs.map(function(m){return '<button class="thread" data-vac="'+m.id+'"><span class="lg">'+esc(m.co.charAt(0))+'</span><div><b>'+esc(m.co)+(m.st?'<em>'+esc(m.st)+'</em>':'')+'</b><span>'+esc(m.t)+' · '+esc(m.text)+'</span></div><small>'+m.tm+'</small></button>';}).join('')+'</section>'
   :'<div class="empty">'+ico('chat')+'<b>Сообщений пока нет</b><span>Здесь появятся отклики, звонки и вопросы работодателям</span><button class="btn neutral" data-go="home">К вакансиям</button></div>');}
var VIEWS={home:home,results:results,vacancy:vacancy,favs:favs,msgs:msgs};
if(X.VIEWSX)for(var vk in X.VIEWSX)VIEWS[vk]=X.VIEWSX[vk];
var KEYS=['view','q','typed','p','corr','cnt','sub','vac','back','tile'];
function snap(){var o={};KEYS.forEach(function(k){o[k]=S[k];});return o;}
function render(keep){
  var hd=$('hdr');if(hd)hd.innerHTML=header();
  view.innerHTML=VIEWS[S.view]();if(!keep)window.scrollTo(0,0);
  document.querySelectorAll('.nav a').forEach(function(a){a.classList.toggle('on',a.dataset.go==='home'&&['home','results','vacancy'].indexOf(S.view)>=0);});
  var hf=document.querySelector('[data-hfav]'),hm=document.querySelector('[data-hmsg]');if(hf)hf.classList.toggle('on',S.view==='favs');if(hm)hm.classList.toggle('on',S.view==='msgs');
  badge('nbFav',Object.keys(S.fav).length);badge('nbMsg',unread());
  renderSugg();
}
function go(v,keep,noPush){
  if(v==='vacancy'&&S.view!=='vacancy')S.back=S.view;
  S.view=v;S.sugOpen=0;S.sugI=-1;S.sugShown=0;render(keep);
  if(!noPush)history.pushState(snap(),'');
}
window.addEventListener('popstate',function(e){if(!e.state)return;closeModal();KEYS.forEach(function(k){S[k]=e.state[k];});S.sugOpen=0;render();});
function badge(id,n){var b=$(id);if(!b)return;b.textContent=n;b.hidden=!n;}

function runQuery(raw){
  var q=raw.trim().toLowerCase();
  S.corr=null;S.p=null;S.cnt=null;S.sub=null;S.rubric=[];
  if(!q){ev('поиск отправлен','пустой запрос');S.q='';S.typed='';S.cnt=TOTAL;done('empty');go('results');return;}
  ev('поиск отправлен',q);
  var exact=PROFS.filter(function(p){return p.k===q;})[0];
  var sug=SUGG.filter(function(s){return s.q.toLowerCase()===q;})[0];
  var hit=V.some(function(v){return v.t.toLowerCase().indexOf(q)>=0||v.co.toLowerCase().indexOf(q)>=0;});
  if(exact||sug){S.p=(exact||sug).p||exact.k;S.q=sug?sug.q:q;S.cnt=sug?sug.c:null;S.sub=sug&&!exact?sug.q:null;go('results');return;}
  if(!hit){
    var best=null,bd=9;PROFS.forEach(function(p){var d=lev(q,p.k);if(d<bd){bd=d;best=p;}});
    if(best&&bd<=2){S.corr=raw.trim();S.q=best.k;S.p=best.k;ev('опечатка исправлена',raw.trim()+' → '+best.k);done('typo');go('results');return;}
  }
  S.q=raw.trim();go('results');
}

window.__D.go=go;window.__D.addMsg=addMsg;window.__D.apply=apply;window.__D.pageWrap=pageWrap;window.__D.render=render;window.__D.runQuery=runQuery;window.__D.vOf=vOf;window.__D.scaled=scaled;window.__D.feedHead=feedHead;window.__D.feedItems=feedItems;window.__D.rail=rail;window.__D.hero=hero;window.__D.matchList=matchList;window.__D.badge=badge;window.__D.loadMore=loadMore;
// ---------- окно «Все фильтры» (на десктопе нет макета: разделы и цифры — из мобильного прототипа, вид — из компонентов десктопа) ----------
function fCount(){return S.view==='results'?rcount():scaled(rubN());}
function filtersModal(){
  var c=S.chips,f=S.f;
  function one(k,list,cur){return '<div class="fchips">'+list.map(function(x,i){return '<button class="chip'+(cur===i?' on':'')+'" data-fk="'+k+'" data-fv="'+i+'" aria-pressed="'+(cur===i)+'">'+x[0]+(x.length>2||k!=='rub'||!i?'':'<small>'+fmt(x[1])+'</small>')+'</button>';}).join('')+'</div>';}
  function many(k,list,on){return '<div class="fchips">'+list.map(function(x){var o=!!on(x[0]);return '<button class="chip'+(o?' on':'')+'" data-fm="'+k+'" data-fv="'+x[0]+'" aria-pressed="'+o+'">'+x[1]+'</button>';}).join('')+'</div>';}
  var n=fCount(),a=activeFilters();
  openModal('<div class="mh"><h3>Все фильтры</h3><button class="x" data-close aria-label="Закрыть">'+ico('x')+'</button></div>'+
   '<div class="fbody">'+
   '<section class="fsec"><span>Город</span>'+one('city',FCITY,fCity())+'</section>'+
   '<section class="fsec"><span>Рубрика</span>'+rubChips()+'</section>'+
   '<section class="fsec"><span>Зарплата, MDL в месяц</span>'+one('pay',FPAY,f.pay)+'<div class="fchips"><button class="chip'+(c.zp?' on':'')+'" data-fzp aria-pressed="'+!!c.zp+'">'+'Только с указанной зарплатой<small>1 240</small></button></div></section>'+
   '<section class="fsec"><span>Опыт работы</span>'+one('exp',FEXP,fExp())+'</section>'+
   '<section class="fsec"><span>График</span>'+many('sched',FSCHED,schedOn)+'</section>'+
   '<section class="fsec"><span>Занятость</span>'+many('emp',FEMP,empOn)+'</section>'+
   '<section class="fsec"><span>Опубликовано</span>'+one('date',FDATE,f.date)+'</section></div>'+
   '<div class="fbar"><button class="btn neutral" data-freset'+(a?'':' disabled')+'>Сбросить</button><button class="btn pri" data-fshow>Показать '+vacW(n)+'</button></div>','fmodal');
}
function refreshF(){var b=modal.querySelector('.fbody'),st=b?b.scrollTop:0;filtersModal();var b2=modal.querySelector('.fbody');if(b2)b2.scrollTop=st;render(true);}
// ---------- действия ----------
function toggleFav(id){
  var on=!S.fav[id];if(on)S.fav[id]=1;else delete S.fav[id];
  document.querySelectorAll('[data-fav="'+id+'"]').forEach(function(b){b.classList.toggle('on',on);b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');});
  badge('nbFav',Object.keys(S.fav).length);
  ev(on?'добавлено в избранное':'убрано из избранного','вакансия '+id);
  toast(on?'Добавлено в избранное':'Убрано из избранного',on?null:['Вернуть',function(){toggleFav(id);}]);
}
function showPhone(id){
  if(S.phone[id])return;S.phone[id]=1;
  ev('тап «Телефон»','вакансия '+id+' · номер показан на кнопке');done('call');
  document.querySelectorAll('[data-phone="'+id+'"]').forEach(function(b){b.classList.remove('sec');b.classList.add('phone-on');b.textContent=phoneNum(id);b.removeAttribute('data-phone');b.dataset.dial=id;b.title='Позвонить';});
  if(X.ONPHONE)X.ONPHONE(id);
}
function addMsg(id,text,st){var v=vOf(id),d=new Date();S.msgs.unshift({id:id,co:v.co,t:v.t,text:text,st:st||'',tm:('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2),unread:1});badge('nbMsg',unread());}
function unread(){return S.msgs.filter(function(m){return m.unread;}).length;}
function apply(id){
  if(S.applied[id]){toast('Вы уже откликнулись — ответ придёт в «Сообщения»',['Открыть',function(){go('msgs');}]);return;}
  S.applyId=id;ev('тап «Откликнуться»','вакансия '+id);
  var v=vOf(id);
  openModal('<div class="mh"><div><h3>Откликнуться</h3><p>'+esc(v.t)+' · '+esc(v.co)+'</p></div><button class="x" data-close aria-label="Закрыть">'+ico('x')+'</button></div>'+
   '<div class="numbox"><small>Отправим работодателю</small><b>Имя и телефон из вашего аккаунта</b></div>'+
   '<label class="letter"><span class="letter-h"><span>Сопроводительное письмо</span><small>необязательно</small></span><textarea id="letter" rows="5" maxlength="500" placeholder="Коротко о себе: опыт, когда готовы выйти, удобное время для звонка"></textarea><span class="letter-c" id="letterC">0 / 500</span></label>'+
   '<div class="macts row"><button class="btn neutral" data-close>Отмена</button><button class="btn pri" data-sendapply>Отправить отклик</button></div>','apply');
  var ta=$('letter'),lc=$('letterC');ta.addEventListener('input',function(){lc.textContent=ta.value.length+' / 500';});setTimeout(function(){ta.focus();},30);
}
function sendApply(){
  var id=S.applyId,lt=$('letter'),txt=lt?lt.value.trim():'',ln=txt.length;
  S.applied[id]=1;addMsg(id,ln?txt:'Отклик без письма','Отклик отправлен');closeModal();
  ev('отклик отправлен',ln?'с письмом, '+ln+' симв.':'без письма');done('apply');if(ln)done('letter');
  if(X.ONAPPLY)X.ONAPPLY(id);
  toast('Отклик отправлен — ответ придёт в «Сообщения»',['Открыть',function(){go('msgs');}]);render(true);
}
function dial(id){ev('звонок начат','вакансия '+id);addMsg(id,'Вы звонили','Звонок');done('call');
  if(X.ONDIAL&&X.ONDIAL(id))return;toast('Прототип: звонок не совершается');}
function setChip(k,on){S.chips[k]=on?1:0;}

document.addEventListener('click',function(e){
  var t=e.target.closest('button,a,[data-vac],[data-ctv],[data-was]');
  if(!e.target.closest('#qbox,#sugg')&&S.sugOpen){S.sugOpen=0;S.sugI=-1;renderSugg();}
  if(S.sortOpen&&!e.target.closest('.sortw')){S.sortOpen=0;var sm=document.querySelector('.sortm');if(sm)sm.remove();}
  if(S.dd&&!e.target.closest('.ddw')){S.dd=null;render(true);}
  if(!t||t.closest('#tasks')||t.closest('.strip')||t.closest('.hpanel'))return;
  var d=t.dataset;
  if(X.HYP&&X.HYP(t,d,e))return;
  if(d.close!==undefined){closeModal();return;}
  if(d.fav){e.stopPropagation();toggleFav(+d.fav);return;}
  if(d.phone){e.stopPropagation();showPhone(+d.phone);return;}
  if(d.apply){e.stopPropagation();apply(+d.apply);return;}
  if(d.sendapply!==undefined){sendApply();return;}
  if(d.dial){e.stopPropagation();dial(+d.dial);return;}
  if(d.ask){ev('вопрос работодателю',d.ask);addMsg(S.vac,d.ask,'Вопрос отправлен');done('ask');toast('Вопрос «'+d.ask+'» отправлен в «Сообщения»',['Открыть',function(){go('msgs');}]);return;}
  if(d.share!==undefined){ev('поделиться вакансией');toast('Ссылка на вакансию скопирована');return;}
  if(d.report!==undefined){toast('Прототип: жалоба не отправляется');return;}
  if(d.paymore!==undefined){t.classList.toggle('open');var pr=t.parentNode.querySelector('.vh-per span');if(pr)pr.hidden=!pr.hidden;return;}
  if(d.crumb){S.p=d.crumb;S.q=d.crumb;S.typed=d.crumb;S.corr=null;S.cnt=null;S.sub=null;go('results');return;}
  if(d.sortby){S.sort=d.sortby;S.sortOpen=0;ev('сортировка',d.sortby==='pay'?'по зарплате':'сначала новые');render(true);return;}
  if(d.fclear!==undefined){resetF();ev('фильтры сброшены','из ленты');toast('Фильтры сброшены');render(true);return;}
  if(d.co){e.preventDefault();S.q=d.co;S.typed=d.co;S.p=null;S.cnt=null;S.sub=null;S.corr=null;ev('вакансии компании',d.co);go('results');return;}
  if(d.sugg!==undefined){ev('подсказка выбрана',d.sq);S.q=d.sq;S.typed=d.sq;S.p=d.sp;S.cnt=+d.sc;S.corr=null;S.sub=d.sq;S.rubric=[];done('sugg');go('results');return;}
  if(d.sq){S.typed=d.sq;runQuery(d.sq);return;}
  if(d.submit!==undefined){runQuery(S.typed);return;}
  if(d.clear!==undefined){e.preventDefault();e.stopPropagation();ev('поиск очищен',S.typed);S.typed='';S.sugOpen=1;var q=$('q');q.value='';t.remove();renderSugg();q.focus();return;}
  if(d.literal!==undefined){var c=S.corr;S.corr=null;S.p=null;S.cnt=null;S.q=c;S.typed=c;ev('поиск без исправления',c);go('results');return;}
  if(d.qreset!==undefined){var was=S.q;S.q='';S.typed='';S.p=null;S.sub=null;S.corr=null;S.cnt=TOTAL;resetF();ev('поиск и фильтры сброшены',was||'—');toast('Показаны все вакансии');go('results');return;}
  if(d.chip){var k=d.chip;setChip(k,!S.chips[k]);ev('фильтр',(S.chips[k]?'вкл ':'выкл ')+t.firstChild.textContent.trim());if(k==='ne'&&S.chips.ne)done('chip');done('chips');render(true);history.replaceState(snap(),'');return;}
  if(d.chipnav){setChip('ab',1);ev('фильтр','вкл За рубежом');S.q='';S.typed='';S.p=null;S.cnt=TOTAL;S.corr=null;S.sub=null;go('results');return;}
  if(d.rub!==undefined){var r=RUBRICS[+d.rub];S.corr=null;S.sub=null;S.typed='';ev('фильтры применены',r[0]);done('rubric');
    if(r[2]==='ab'){S.chips.ab=1;S.q='';S.p=null;S.cnt=TOTAL;}else{S.p=r[2];S.q=r[0];S.cnt=r[1];}S.rubric=[];go('results');return;}
  if(d.dd){S.dd=S.dd===d.dd?null:d.dd;S.sugOpen=0;render(true);return;}
  if(d.ddk){var dv=+d.fv;if(d.ddk==='city'){S.f.city=dv;S.chips.ab=dv===4?1:0;}else S.f.pay=dv;S.dd=null;
    ev('фильтр',(d.ddk==='city'?'регион: ':'зарплата: ')+t.firstChild.textContent.trim());done('chips');render(true);history.replaceState(snap(),'');return;}
  if(d.ddzp!==undefined){S.chips.zp=S.chips.zp?0:1;ev('фильтр',(S.chips.zp?'вкл ':'выкл ')+'только с зарплатой');done('chips');render(true);return;}
  if(d.allf!==undefined){ev('тап «Все фильтры»');filtersModal();return;}
  if(d.fk){var fk=d.fk,fv=+d.fv;
    if(fk==='rub'){if(!fv)S.rubric=[];else{var ix=S.rubric.indexOf(fv);if(ix<0)S.rubric.push(fv);else S.rubric.splice(ix,1);}}
    else if(fk==='city'){S.f.city=fv;S.chips.ab=fv===4?1:0;}
    else if(fk==='exp'){S.f.exp=fv;S.chips.ne=fv===1?1:0;if(fv===1)done('chip');}
    else S.f[fk]=fv;
    ev('фильтр',t.firstChild.textContent.trim());refreshF();return;}
  if(d.fm){var k2=d.fv;
    if(d.fm==='sched'){if(k2==='shift')S.chips.sh=S.chips.sh?0:1;else if(k2==='rm')S.chips.rm=S.chips.rm?0:1;else S.f.sched[k2]=S.f.sched[k2]?0:1;}
    else{if(k2==='side')S.chips.side=S.chips.side?0:1;else S.f.emp[k2]=S.f.emp[k2]?0:1;}
    ev('фильтр',t.firstChild.textContent.trim());refreshF();return;}
  if(d.fzp!==undefined){S.chips.zp=S.chips.zp?0:1;ev('фильтр',(S.chips.zp?'вкл ':'выкл ')+'только с зарплатой');refreshF();return;}
  if(d.freset!==undefined){resetF();ev('фильтры сброшены','в фильтрах');refreshF();return;}
  if(d.fshow!==undefined){closeModal();done('chips');if(S.rubric.length)done('rubric');ev('фильтры применены',S.rubric.length?S.rubric.map(function(i){return FRUB[i][0];}).join(', '):'все рубрики');
    if(S.view!=='results'){S.q='';S.typed='';S.p=null;S.cnt=null;S.sub=null;S.corr=null;}go('results');return;}
  if(d.allprof!==undefined){toast('Прототип: каталог профессий вне сценария');return;}
  if(d.prof){var pr=PROFS.filter(function(x){return x.k===d.prof;})[0];S.p=pr.k;S.q=pr.k;S.typed=pr.k;S.corr=null;S.cnt=null;S.sub=null;ev('профессия с главной',pr.n);if(pr.k==='продавец')done('prof');go('results');return;}
  if(d.sort!==undefined){S.sortOpen=S.sortOpen?0:1;render(true);return;}
  if(d.viewmode){var tl=d.viewmode==='tile'?1:0;if(tl!==S.tile){S.tile=tl;ev('вид выдачи',tl?'плитка':'список');done('view');render(true);history.replaceState(snap(),'');}return;}
  if(d.more){var pr2=d.more.split('/');toast('Прототип: показаны все '+pr2[0]+' вакансий из примера');return;}
  if(d.savesearch!==undefined){ev('тап «Сохранить поиск»');toast('Прототип: сохранение поиска вне этой гипотезы');return;}
  if(d.map!==undefined){ev('карта открыта',d.map==='vac'?'со страницы вакансии':d.map==='nav'?'из меню':'с главной');toast('Прототип: карта вакансий вне сценария');return;}
  if(d.buyad!==undefined){toast('Прототип: покупка рекламы не открывается');return;}
  if(d.post!==undefined){ev('тап «Разместить»');toast('Прототип: размещение вакансии вне сценария');return;}
  if(d.cv!==undefined){ev('тап «Создать CV»');toast('Прототип: создание CV вне сценария');return;}
  if(d.hfav!==undefined){go('favs');return;}
  if(d.hmsg!==undefined){go('msgs');return;}
  if(d.ava!==undefined){toast('Прототип: профиль вне сценария');return;}
  if(d.stub){toast('Прототип: «'+d.stub+'» вне сценария');return;}
  if(d.go){e.preventDefault();if(d.go==='home'){S.typed='';}go(d.go);return;}
  if(d.vac&&!e.target.closest('button,a')){S.vac=+d.vac;ev('просмотр вакансии','вакансия '+d.vac);go('vacancy');return;}
});
dim.addEventListener('click',function(){if(X.ONDIM)X.ONDIM();closeModal();});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){if(S.dd){S.dd=null;render(true);}if(modal.classList.contains('on')){if(X.ONDIM)X.ONDIM();closeModal();}if(S.sugOpen){S.sugOpen=0;renderSugg();}$('hp').classList.remove('on');}
  var c=e.target.closest&&e.target.closest('[data-vac]');if(c&&e.key==='Enter'&&e.target===c){c.click();}
});
document.addEventListener('focusin',function(e){if(e.target.id==='q'){S.sugOpen=1;renderSugg();}});
document.addEventListener('input',function(e){if(e.target.id!=='q')return;S.typed=e.target.value;S.sugOpen=1;S.sugI=0;
  var qb=$('qbox'),fx=qb.querySelector('.fx');if(S.typed&&!fx)qb.insertAdjacentHTML('beforeend','<button class="fx" data-clear aria-label="Очистить поиск">'+ico('x','s16')+'</button>');if(!S.typed&&fx)fx.remove();renderSugg();});
document.addEventListener('keydown',function(e){
  if(e.target.id!=='q')return;var l=suggList();
  if(e.key==='ArrowDown'&&l.length){e.preventDefault();S.sugI=Math.min(l.length-1,S.sugI+1);renderSugg();}
  else if(e.key==='ArrowUp'&&l.length){e.preventDefault();S.sugI=Math.max(0,S.sugI-1);renderSugg();}
  else if(e.key==='Enter'){e.preventDefault();var b=S.sugOpen&&S.sugI>=0&&document.querySelector('#sugg .sg.on');if(b)b.click();else runQuery(S.typed);}
});

// ---------- полоса и панель гипотезы ----------
var hp=$('hp');
document.querySelector('.strip').addEventListener('click',function(e){var b=e.target.closest('[data-hp]');if(!b)return;
  var open=!hp.classList.contains('on')||hp.dataset.sec!==b.dataset.hp;hp.classList.toggle('on',open);hp.dataset.sec=b.dataset.hp;
  document.querySelectorAll('.strip [data-hp]').forEach(function(x){x.classList.toggle('on',open&&x===b);});
  if(open){var tg=$('hp-'+b.dataset.hp);if(tg)tg.scrollIntoView({block:'nearest'});}});
$('hpClose').onclick=function(){hp.classList.remove('on');document.querySelectorAll('.strip [data-hp]').forEach(function(x){x.classList.remove('on');});};
$('tasks').addEventListener('click',function(e){
  var li=e.target.closest('li');if(!li)return;var t=li.dataset.t;
  closeModal();resetF();S.tile=0;S.q='';S.typed='';S.p=null;S.corr=null;S.cnt=null;S.sub=null;
  if(X.TASKX&&X.TASKX(t))return;
  go('home');
  var tip={sugg:'Начните вводить в поиске «водит»',typo:'Введите в поиске «вадитель» и нажмите Enter',empty:'Оставьте поиск пустым и нажмите «Показать 4 896 вакансий»',prof:'Нажмите «Продавец» в «Популярных профессиях»',chip:'Нажмите быстрый фильтр «Без опыта»',chips:'Нажмите любой быстрый фильтр под поиском',view:'Переключите «список / плитка» над лентой',apply:'Нажмите «Отклик» в любой карточке и напишите письмо',call:'Нажмите «Телефон», затем на номер',ask:'Откройте вакансию и задайте вопрос в «Спросить работодателя»',rubric:'Нажмите рубрику в строке «Рубрики»'}[t];
  if(tip)toast(tip);
  if(t==='sugg'||t==='typo'||t==='empty'){var q=$('q');if(q)q.focus();}
});

// ---------- запуск ----------
history.replaceState(snap(),'');
if(X.INITX)X.INITX();
render();

})();

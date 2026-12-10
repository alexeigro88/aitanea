// Раздел «Резюме» для прототипов A, B, C (мобильные и десктоп).
// Резюме обезличены: без имён, фото, возраста и телефонов. Это примеры для прототипа, не данные 999.
window.RESUME=function(A){
  // A: {mode:'m'|'d', esc, ico, ev, toast, go, S, rail?}
  var esc=A.esc,ico=A.ico,M=A.mode==='m';
  var TOTAL=527;
  var R=[
    {id:1,t:'Водитель категории C, CE',city:'Кишинёв',exp:8,pay:'от 18 000 MDL',tags:['Полный день','Права C, CE'],about:'Междугородние перевозки по Молдове и Румынии, грузовики до 20 т. Без аварий.',jobs:[['Водитель кат. CE','международные перевозки','5 лет'],['Водитель кат. C','доставка по Кишинёву','3 года']],skills:['Права B, C, CE','Тахограф','Оформление накладных'],langs:'Румынский, русский',edu:'Среднее специальное',ready:'Полный день, командировки'},
    {id:2,t:'Продавец-консультант',city:'Кишинёв',exp:2,pay:'от 10 000 MDL',tags:['Сменный график','Продажи'],about:'Работала в магазине бытовой техники: консультации, касса, выкладка товара.',jobs:[['Продавец-консультант','магазин бытовой техники','2 года']],skills:['Работа с кассой','Консультации','Выкладка товара'],langs:'Румынский, русский',edu:'Среднее',ready:'Сменный график'},
    {id:3,t:'Оператор call-центра',city:'Кишинёв',exp:0,pay:'от 9 000 MDL',tags:['Без опыта','Можно удалённо'],about:'Студентка, ищу первую работу. Грамотная речь на трёх языках, быстро печатаю.',jobs:[],skills:['Уверенный ПК','Грамотная речь'],langs:'Румынский, русский, английский',edu:'Неоконченное высшее',ready:'Удалённо, частичная занятость'},
    {id:4,t:'Бухгалтер',city:'Бельцы',exp:6,pay:'от 14 000 MDL',tags:['Полный день','1С'],about:'Первичная документация, зарплата, отчёты в налоговую. Работала с двумя производственными компаниями.',jobs:[['Бухгалтер','производственная компания','4 года'],['Помощник бухгалтера','торговая компания','2 года']],skills:['1С','Первичная документация','Расчёт зарплаты'],langs:'Румынский, русский',edu:'Высшее экономическое',ready:'Полный день'},
    {id:5,t:'Повар горячего цеха',city:'Кишинёв',exp:4,pay:'',tags:['Сменный график','Кухня'],about:'Европейская и молдавская кухня, работа на раздаче, заготовки.',jobs:[['Повар','ресторан','3 года'],['Помощник повара','кафе','1 год']],skills:['Горячий цех','Заготовки','Санитарные нормы'],langs:'Русский, румынский',edu:'Кулинарный колледж',ready:'Сменный график'},
    {id:6,t:'Кладовщик',city:'Кишинёв',exp:3,pay:'от 12 000 MDL',tags:['Полный день','Склад'],about:'Приёмка и отгрузка, инвентаризация, учёт в 1С. Есть удостоверение водителя погрузчика.',jobs:[['Кладовщик','оптовый склад','3 года']],skills:['1С: склад','Инвентаризация','Погрузчик'],langs:'Русский, румынский',edu:'Среднее специальное',ready:'Полный день'},
    {id:7,t:'Курьер',city:'Кишинёв',exp:0,pay:'',tags:['Без опыта','Подработка'],about:'Ищу подработку после учёбы, есть свой велосипед. Хорошо знаю центр и Ботанику.',jobs:[],skills:['Знание города'],langs:'Румынский, русский',edu:'Среднее',ready:'Подработка, гибкий график'},
    {id:8,t:'Сварщик',city:'Бельцы',exp:10,pay:'от 20 000 MDL',tags:['Полный день','Готов к переезду'],about:'Сварка металлоконструкций, полуавтомат и аргон. Готов к работе за рубежом.',jobs:[['Сварщик','строительная компания','6 лет'],['Сварщик','металлообработка','4 года']],skills:['Полуавтомат','Аргонная сварка','Чтение чертежей'],langs:'Русский, румынский',edu:'Профессиональное училище',ready:'Полный день, работа за рубежом'},
    {id:9,t:'Менеджер по продажам',city:'Кишинёв',exp:5,pay:'от 16 000 MDL',tags:['Полный день','B2B'],about:'Продажи строительных материалов компаниям, ведение клиентской базы, переговоры.',jobs:[['Менеджер по продажам','строительные материалы','3 года'],['Торговый представитель','дистрибуция продуктов','2 года']],skills:['Переговоры','CRM','Холодные звонки'],langs:'Румынский, русский, английский',edu:'Высшее',ready:'Полный день'},
    {id:10,t:'Охранник',city:'Кишинёв',exp:3,pay:'от 9 000 MDL',tags:['Сменный график','Охрана'],about:'Охрана торгового центра, видеонаблюдение, пропускной режим.',jobs:[['Охранник','торговый центр','3 года']],skills:['Видеонаблюдение','Пропускной режим'],langs:'Русский, румынский',edu:'Среднее',ready:'Сменный график, сутки через двое'}
  ];
  var FC=[['all','Все города'],['Кишинёв','Кишинёв'],['Бельцы','Бельцы']];
  var FE=[['all','Любой опыт'],['ne','Без опыта'],['1-3','1–3 года'],['3+','Больше 3 лет']];
  var F={q:'',city:'all',exp:'all',zp:0},invited={},shown={};
  function yrs(n){var m=n%10,h=n%100;return n+' '+((m==1&&h!=11)?'год':(m>=2&&m<=4&&(h<12||h>14))?'года':'лет');}
  function expT(r){return r.exp?'Опыт '+yrs(r.exp):'Без опыта';}
  function resW(n){var m=n%10,h=n%100;return n+' '+((m==1&&h!=11)?'резюме':'резюме');}
  function ok(r){var q=F.q.trim().toLowerCase();
    if(q&&(r.t+' '+r.skills.join(' ')+' '+r.tags.join(' ')).toLowerCase().indexOf(q)<0)return false;
    if(F.city!=='all'&&r.city!==F.city)return false;
    if(F.exp==='ne'&&r.exp)return false;if(F.exp==='1-3'&&(r.exp<1||r.exp>3))return false;if(F.exp==='3+'&&r.exp<=3)return false;
    if(F.zp&&!r.pay)return false;return true;}
  function list(){return R.filter(ok);}
  function count(){var l=list().length;if(!F.q&&F.city==='all'&&F.exp==='all'&&!F.zp)return TOTAL;return l?Math.max(l,Math.round(TOTAL*l/R.length)):0;}
  function rOf(id){return R.filter(function(r){return r.id===id;})[0];}
  function payH(r){return r.pay?'<div class="pay">'+esc(r.pay)+(M?'<small>в месяц</small>':' <small>в месяц</small>')+'</div>':'<div class="pay none">Зарплата по договорённости</div>';}
  function btns(r,big){var inv=invited[r.id];
    return '<button class="btn '+(inv?'sec rs-done':'pri')+(M?' grow':'')+'" data-rinv="'+r.id+'">'+(inv?'Приглашение отправлено':'Пригласить')+'</button>'+
      '<button class="btn sec'+(M?' fix89':'')+'" data-rphone="'+r.id+'">'+(shown[r.id]?'Номер скрыт':'Телефон')+'</button>';}
  function card(r){
    if(M)return '<article class="vm rs-card" data-res="'+r.id+'" tabindex="0"><div class="vm-top"><h3>'+esc(r.t)+'</h3></div>'+
      '<div class="line">'+esc(r.city)+', '+expT(r).toLowerCase()+'</div>'+payH(r)+
      '<div class="tags">'+r.tags.map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</div>'+
      '<p class="rs-about">'+esc(r.about)+'</p><div class="act">'+btns(r)+'</div></article>';
    return '<article class="vc rs-card" data-res="'+r.id+'" tabindex="0"><div class="vc-top"><h3>'+esc(r.t)+'</h3></div>'+
      '<div class="meta"><div class="city">'+esc(r.city)+', '+expT(r).toLowerCase()+'</div></div>'+payH(r)+
      '<div class="tags">'+r.tags.map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join('')+'</div>'+
      '<p class="desc">'+esc(r.about)+'</p><div class="vc-bot"><div class="vc-acts">'+btns(r)+'</div></div></article>';
  }
  function chips(){
    var h='';
    h+=FC.map(function(c){return '<button class="chip'+(F.city===c[0]?' on':'')+'" data-rf="city" data-rv="'+c[0]+'">'+c[1]+'</button>';}).join('');
    h+=FE.slice(1).map(function(c){return '<button class="chip'+(F.exp===c[0]?' on':'')+'" data-rf="exp" data-rv="'+c[0]+'">'+c[1]+'</button>';}).join('');
    h+='<button class="chip'+(F.zp?' on':'')+'" data-rf="zp" data-rv="1">Зарплата указана</button>';
    var any=F.city!=='all'||F.exp!=='all'||F.zp;
    if(any)h+=M?'<button class="chip clr" data-rf="clr">Сбросить</button>':'<span class="sp"></span><button class="btn ghost-l h40" data-rf="clr">Сбросить</button>';
    return h;
  }
  function feed(){var l=list(),n=count();
    var head=M?'<div class="sec"><h4>'+(F.q||F.city!=='all'||F.exp!=='all'||F.zp?'Найдено '+resW(n):'Новые резюме')+'</h4></div>':
      '<div class="fhead"><h2>'+(F.q||F.city!=='all'||F.exp!=='all'||F.zp?'Найдено '+resW(n):'Новые резюме')+'</h2></div>';
    var body=l.length?l.map(card).join(''):(M?'<div class="empty"><b>Нет резюме с такими условиями</b>Измените запрос или снимите фильтр</div>':'<div class="empty"><b>Нет резюме с такими условиями</b><span>Измените запрос или снимите фильтр</span></div>');
    var note='<p class="rs-note">Резюме в прототипе — обезличенные примеры: без имён, фото и контактов.</p>';
    return M?head+'<div class="list">'+body+'</div>'+note:'<section class="feed">'+head+body+(l.length?'<div class="loadmore"><button class="btn neutral" data-rmore>Показать ещё</button></div>':'')+note+'</section>';
  }
  function listView(){
    if(M){
      var h='<div class="bar"><span class="logo"><svg class="logo999"><use href="#logo999"/></svg>Работа</span></div>';
      h+='<div class="tabs"><span data-go="home" style="cursor:pointer">Вакансии<small>4 896</small></span><span class="on">Резюме<small>527</small></span></div>';
      h+='<div class="srow"><div class="sbox"><label class="field rs-field">'+ico('search')+'<input id="rq" autocomplete="off" placeholder="Должность или навык" value="'+esc(F.q)+'"></label></div></div>';
      h+='<div class="chips">'+chips()+'</div>';
      return h+'<div id="rfeed">'+feed()+'</div><div class="emp"><b>Ищете сотрудников?</b><span>Разместите вакансию — кандидаты увидят её в ленте и в поиске</span><button class="btn pri" data-post>Разместить вакансию</button></div>';
    }
    var h='<section class="hero"><div class="hero-h"><div><h1>Резюме в Молдове</h1><div class="hero-sub"><span>'+resW(TOTAL)+'</span></div></div>';
    h+='<div class="tabs"><button class="tab" data-go="home"><span>Вакансии<small>4 896</small></span><i></i></button><span class="tab on"><span>Резюме<small>527</small></span><i></i></span></div></div>';
    h+='<div class="sbar"><div class="fields"><label class="fld q">'+ico('search')+'<input id="rq" autocomplete="off" placeholder="Должность или навык" value="'+esc(F.q)+'"></label><button class="btn pri h48" data-rsubmit id="rcnt">Показать '+resW(count())+'</button></div>';
    h+='<div class="qf">'+chips()+'</div></div></section>';
    return h+'<div class="body"><main class="main" id="rfeed">'+feed()+'</main>'+A.rail()+'</div>';
  }
  function pageView(){
    var r=rOf(A.S.res);if(!r)return listView();
    var exp=r.jobs.length?r.jobs.map(function(j){return '<li><b>'+esc(j[0])+'</b><span>'+esc(j[1])+', '+esc(j[2])+'</span></li>';}).join(''):'<li><span>Опыта работы пока нет</span></li>';
    var secs='<section class="rs-sec"><h3>О себе</h3><p>'+esc(r.about)+'</p></section>'+
      '<section class="rs-sec"><h3>Опыт работы</h3><ul class="rs-jobs">'+exp+'</ul></section>'+
      '<section class="rs-sec"><h3>Навыки</h3><div class="tags">'+r.skills.map(function(x){return M?'<span>'+esc(x)+'</span>':'<span class="tag">'+esc(x)+'</span>';}).join('')+'</div></section>'+
      '<section class="rs-sec"><h3>Подробнее</h3><dl class="rs-dl"><dt>Готов к</dt><dd>'+esc(r.ready)+'</dd><dt>Языки</dt><dd>'+esc(r.langs)+'</dd><dt>Образование</dt><dd>'+esc(r.edu)+'</dd></dl></section>';
    if(M){
      var h='<div class="bar topbar"><button class="vback" data-rback aria-label="Назад">'+ico('back')+'</button><span class="logo"><svg class="logo999"><use href="#logo999"/></svg>Работа</span></div>';
      h+='<div class="rs-head"><h2>'+esc(r.t)+'</h2><div class="line">'+esc(r.city)+', '+expT(r).toLowerCase()+'</div>'+payH(r)+'<div class="tags">'+r.tags.map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</div></div>';
      return h+'<div class="rs-body">'+secs+'<p class="rs-note">Пример для прототипа: резюме обезличено.</p></div><div class="rs-stick"><div class="act">'+btns(r)+'</div></div>';
    }
    var h='<div class="body vbody"><main class="main vmain"><nav class="crumbs"><a data-go="home">Работа</a>'+ico('chev','s14')+'<a data-rback>Резюме</a>'+ico('chev','s14')+'<span>'+esc(r.t)+'</span></nav>';
    h+='<section class="vtitle"><div class="vt-m"><h1>'+esc(r.t)+'</h1><div class="vco"><span class="city">'+esc(r.city)+', '+expT(r).toLowerCase()+'</span></div><div class="tags">'+r.tags.map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join('')+'</div></div></section>';
    h+=secs+'<p class="rs-note">Пример для прототипа: резюме обезличено.</p>';
    var top='<div class="vbox"><div class="vpay">'+(r.pay?'<div class="pay2">'+esc(r.pay)+'</div><div class="vh-per">В месяц</div>':'<div class="pay2 none">Зарплата по договорённости</div>')+'</div><div class="vacts">'+btns(r,1)+'</div></div>';
    return h+'</main>'+A.rail(top,1)+'</div>';
  }
  function refresh(){var f=document.getElementById('rfeed');if(f)f.innerHTML=feed();var c=document.getElementById('rcnt');if(c)c.textContent='Показать '+resW(count());}
  document.addEventListener('input',function(e){if(e.target.id!=='rq')return;F.q=e.target.value;refresh();});
  document.addEventListener('keydown',function(e){if(e.target.id==='rq'&&e.key==='Enter'){A.ev('поиск резюме',F.q||'пустой запрос');e.target.blur();}});
  function click(d){
    if(d.rtab!==undefined){A.ev('раздел резюме','открыт');A.go('resumes');return 1;}
    if(d.rinv){var id=+d.rinv;if(invited[id]){A.toast('Приглашение уже отправлено');return 1;}invited[id]=1;A.ev('приглашение кандидату','резюме '+id);A.toast('Прототип: приглашение не отправляется');A.go(A.S.view,true,true);return 1;}
    if(d.rphone){var id2=+d.rphone;shown[id2]=1;A.ev('телефон кандидата','резюме '+id2);A.toast('Прототип: номер скрыт, резюме обезличено');A.go(A.S.view,true,true);return 1;}
    if(d.res){A.S.res=+d.res;A.ev('просмотр резюме','резюме '+d.res);A.go('resume');return 1;}
    if(d.rback!==undefined){A.go('resumes');return 1;}
    if(d.rsubmit!==undefined){A.ev('поиск резюме',F.q||'пустой запрос');refresh();return 1;}
    if(d.rmore!==undefined){A.toast('Прототип: показаны все примеры резюме');return 1;}
    if(d.rf){if(d.rf==='clr'){F.city='all';F.exp='all';F.zp=0;}else if(d.rf==='zp')F.zp=F.zp?0:1;else F[d.rf]=F[d.rf]===d.rv?'all':d.rv;
      A.ev('фильтр резюме',d.rf==='clr'?'сброс':d.rf+': '+(d.rf==='zp'?(F.zp?'вкл':'выкл'):F[d.rf]));A.go('resumes',true,true);return 1;}
    return 0;
  }
  var css=M?
    '.rs-field input{border:0;background:none;outline:0;font:inherit;color:var(--text);flex:1;min-width:0}.rs-field{cursor:text}.chip.clr{background:none;color:var(--blue);font-weight:500;padding:0 8px}'+
    '.rs-about{margin:0;font-size:15px;line-height:22px;color:var(--meta)}.rs-note{padding:16px 17px 0;margin:0;font-size:13px;line-height:18px;color:var(--hint)}'+
    '.rs-head{padding:8px 17px 0;display:grid;gap:10px}.rs-head h2{margin:0;font-size:24px;line-height:30px}.rs-body{padding:8px 17px 120px}'+
    '.rs-sec{padding:18px 0 0;display:grid;gap:10px}.rs-sec h3{margin:0;font-size:18px;line-height:24px}.rs-sec p{margin:0;font-size:16px;line-height:24px}'+
    '.rs-jobs{list-style:none;margin:0;padding:0;display:grid;gap:10px}.rs-jobs li{display:grid;gap:2px;font-size:16px;line-height:22px}.rs-jobs span{color:var(--meta);font-size:14px}'+
    '.rs-dl{margin:0;display:grid;grid-template-columns:120px 1fr;gap:8px 12px;font-size:15px;line-height:22px}.rs-dl dt{color:var(--meta)}.rs-dl dd{margin:0}'+
    '.rs-stick{position:sticky;bottom:0;background:#fff;padding:12px 17px;border-top:1px solid var(--line)}.rs-stick .act{margin:0}.btn.rs-done{font-size:14px}'
   :'.rs-card .city{font-size:14px;line-height:20px;color:var(--text-secondary)}.rs-note{font-size:14px;line-height:20px;color:var(--text-muted)}'+
    '.rs-sec{display:flex;flex-direction:column;gap:12px}.rs-sec h3{font-size:20px;line-height:24px;font-weight:700}.rs-sec p{font-size:16px;line-height:24px}'+
    '.rs-jobs{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}.rs-jobs li{display:flex;flex-direction:column;gap:2px;font-size:16px;line-height:22px}.rs-jobs b{font-weight:600}.rs-jobs span{color:var(--text-secondary);font-size:14px;line-height:20px}'+
    '.rs-dl{display:grid;grid-template-columns:200px 1fr;gap:8px 16px;margin:0;font-size:16px;line-height:22px}.rs-dl dt{color:var(--text-secondary)}.rs-dl dd{margin:0}'+
    '.vbody .vtitle .city{font-size:16px;line-height:22px;color:var(--text-secondary)}.btn.rs-done{font-size:14px}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  return {list:listView,page:pageView,click:click};
};

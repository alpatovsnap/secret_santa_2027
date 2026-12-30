const $=id=>document.getElementById(id);
const titles=['Создание персонажа','Экстренная эвакуация','Сделка с джинном','Рейс №2027','Красная кнопка'];
const attr={intelligence:'Интеллект',looks:'Физическая привлекательность',luck:'Удача',charisma:'Харизма',money:'Финансовое благополучие',calm:'Психическая стабильность',sleep:'Способность высыпаться'};
const items=['🌯 Шаурма','🐏 Барашек','🪚 Бензопила','🛏️ Подушка','🔴 Красная кнопка','🥃 Бутылка коньяка','📖 Сборник анекдотов 2007 года','🧻 Рулон туалетной бумаги','📜 Диплом о высшем образовании','🔋 Пауэрбанк','🛍️ Пакет с пакетами','🔮 Неизвестный артефакт'];
const powers=['Ты бессмертен, но каждую ночь за тобой охотится одна и та же утка.','Ты невероятно богат, но все знают историю твоего браузера.','Ты умеешь летать, но исключительно лёжа на спине.','Ты читаешь мысли, но не умеешь это отключать.','Ты можешь телепортироваться, но каждый раз оказываешься голым.','Ты можешь возвращаться в прошлое, но только в 2007 год.'];
const people=[
['Бабушка с варёными яйцами','Уже почистила тебе два. Отказа не принимает.'],
['Человек, знающий дату твоей смерти','Посмотрел на часы и попросил поменяться местами.'],
['Молчащий клоун с блокнотом','За 40 минут сделал 17 записей. После каждой смотрел на тебя.'],
['Общительный пьяный десантник','Вы уже на «ты». Ты ещё не сел.'],
['Ты в 14 лет','Уже спросил, кем мы стали.'],
['Знаток истории твоего браузера','Помнит даже то, что ты искал в режиме инкогнито.'],
['Ребёнок с планшетом без наушников','Одного мультика ему хватает на весь полёт. Мультик длится 43 секунды.'],
['Гусь с посадочным талоном','Летит бизнес-классом впервые. Эмоций не скрывает.'],
['Одноклассник, разбогатевший на крипте','Предлагает выйти на пассивный доход до посадки.'],
['Твоя точная копия','Утверждает, что оригинал — она. И это её место.'],
['«В прошлый раз всё так же начиналось»','Повторяет это при каждом объявлении экипажа.'],
['Пилот этого самолёта','Уверяет, что всё под контролем. Сверяется с видеоинструкцией на YouTube.'],
['Начинающий стендап-комик','Проверяет материал. Если не смеёшься, объясняет шутку.'],
['Человек, читающий твои мысли','«Нет, пересесть не получится».'],
['Дед Мороз, который всё знает','Знает, как ты вёл себя весь год. Выглядит разочарованным.'],
['Мужчина с копчёной скумбрией','Пакет порвался ещё на регистрации.']];
const invite=location.hash.slice(1), demo=!invite;
const personal=/^p(0[1-9]|1[01])-[0-9a-f]{32}$/.exec(invite);
const api='https://script.google.com/macros/s/AKfycbyWhT3nfES4LuERJXQRESl5S7Q4S5KI23m_0UUSHTR2C3LCQz7QKH6ASeNHp3wQcIFc/exec';
// The invitation is validated by Apps Script. Only its recipient is returned.
// No attempt is started by opening the link or looking up the greeting.
let recipient='',greetingPending=false;
async function greet(){
 const heading=$('greeting');
 if(!personal||!heading)return;
 if(recipient){heading.textContent='Привет, '+recipient+'!';return}
 if(greetingPending)return;
 greetingPending=true;
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),12000);
 try{
  const res=await fetch(api,{method:'POST',credentials:'omit',signal:ctrl.signal,
   body:JSON.stringify({action:'greeting',invite})});
  if(!res.ok)return;
  const data=await res.json();
  if(data.slot==='№'+personal[1]&&typeof data.participant==='string')recipient=data.participant.trim();
 }catch{
  // The form and offline answer queue work even if Google cannot be reached.
 }finally{
  clearTimeout(timeout);greetingPending=false;
  const current=$('greeting');
  if(current)current.textContent=recipient?'Привет, '+recipient+'!':'Привет!';
 }
}
addEventListener('online',()=>{if(!recipient)greet()});
// Separate drafts, pending requests and completed answers for each invitation.
const storage='santa27-flash-v2-'+(demo?'demo':/^[a-f0-9]{24}$/.test(invite)?'play':'play-'+invite);
function browserTag(){
 if(demo)return '';
 try{
  const key='santa27-flash-browser';
  let id=localStorage.getItem(key);
  if(!/^[a-f0-9]{32}$/.test(id||'')){
   id=crypto.randomUUID().replaceAll('-','');
   localStorage.setItem(key,id);
  }
  return id
 }catch{return ''}
}
const browserId=browserTag();
addEventListener('hashchange',()=>{if(location.hash.slice(1)!==invite)location.reload()});
let busy=false;
function fresh(){return {id:crypto.randomUUID().replaceAll('-',''),name:'',step:0,version:0,count:0,answers:[Object.fromEntries(Object.keys(attr).map(k=>[k,0])),[],[],null,0]}}
let s;
try{s=JSON.parse(localStorage.getItem(storage))}catch{}
if(!s)s=fresh();
// The collection belongs to an invitation, not a single attempt or character.
const collection=(()=>{
 const key='santa27-eggs-'+(personal?invite:'demo');
 const bar=$('eggs'),found=new Set();
 let flash,retry,active=false,started=false,dirty=false,delay=3000;
 function stored(){
  try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))return a}catch{}
  return [];
 }
 function merge(ids){
  const before=found.size;
  for(const id of ids)if(typeof id==='string')found.add(id);
  return found.size>before;
 }
 function persistEggs(){
  merge(stored());
  try{localStorage.setItem(key,JSON.stringify([...found]))}catch{}
 }
 function draw(animate=false){
  bar.hidden=!s.step||!found.size;
  $('eggCount').textContent=found.size+' из 48';
  if(animate&&!bar.hidden){
   clearTimeout(flash);
   $('eggText').textContent='Пасхалка найдена!';
   bar.classList.remove('new');
   void bar.offsetWidth;
   bar.classList.add('new');
   flash=setTimeout(()=>{bar.classList.remove('new');$('eggText').textContent='Пасхалки'},2800);
  }
 }
 async function syncEggs(){
  if(!personal||active)return;
  clearTimeout(retry);
  active=true;dirty=false;
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),20000);
  try{
   // The server alone can award the secret page. Never send it as a claim.
   const eggs=[...found].filter(id=>id!=='admin');
   const res=await fetch(api,{method:'POST',credentials:'omit',keepalive:true,signal:ctrl.signal,
    body:JSON.stringify({action:'eggs',invite,eggs})});
   const data=await res.json();
   if(data.error===400||data.error===403)return;
   if(!res.ok||data.slot!=='№'+personal[1]||!Array.isArray(data.eggs))throw Error();
   merge(data.eggs);persistEggs();draw();delay=3000;
  }catch{
   retry=setTimeout(syncEggs,delay);
   delay=Math.min(60000,delay*2);
  }finally{
   active=false;clearTimeout(timeout);
   if(dirty)syncEggs();
  }
 }
 function unlock(id){
  if(!merge([id]))return;
  persistEggs();draw(true);
  if(active)dirty=true;else syncEggs();
 }
 merge(stored());
 addEventListener('storage',e=>{if(e.key===key&&merge(stored()))draw(true)});
 addEventListener('online',()=>{if(started)syncEggs()});
 addEventListener('pageshow',e=>{if(e.persisted){merge(stored());draw();if(started)syncEggs()}});
 return {unlock,render(){
  draw();
  if(s.step&&!started){started=true;syncEggs()}
 }};
})();
let warning='',localOK=true,timerID,attempts=0;
function queue(){return s.queue||(s.queue=[])}
function lastSaved(){return queue().at(-1)?.answers||s.committed||s.answers.slice(0,s.count)}
function showStatus(){
 const waiting=queue().length>0,done=s.step===6;
 $('status').textContent=(!localOK?'Черновик доступен только в этой вкладке. ':'')+
 (waiting?(busy?(done?'Записываем ответы…':''):(warning||'Ждём сеть.')):'');
 $('actions').hidden=!waiting||(!done&&busy);
 $('retry').disabled=busy;
 $('share').hidden=!done||typeof navigator.share!=='function';
 $('backup').textContent='Скопировать ответы';
 if(done&&$('receipt')){
 const success=!demo&&!waiting&&s.count===5;
 $('receipt').classList.toggle('pending',!success);
 $('receipt').textContent=demo?'Демо · ответы не отправлены':success?'✓ Сохранено 5 из 5':'Записано '+s.count+' из 5';
 $('endTitle').hidden=!success;
 $('unsent').hidden=success;
 $('unsent').textContent=demo?'Репетиция окончена!':'Тест пройден!';
 }
}
async function sync(){
 if(busy||!queue().length)return;
 clearTimeout(timerID);
 const item=queue()[0],session=s;
 busy=true;showStatus();
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),30000);
 let ok=false;
 try{
 if(!invite)throw Error('403');
 const res=await fetch(api,{method:'POST',signal:ctrl.signal,credentials:'omit',body:JSON.stringify({...item,edition:2,character:true,invite,browserId,id:session.id,version:session.version})});
 if(!res.ok)throw Error(String(res.status));
 const data=await res.json();if(data.error)throw Error(String(data.error));
 if(session!==s)return;
 if(data.version!==s.version+1||!data.key)throw Error('response');
 s.version=data.version;s.key=data.key;s.committed=item.answers;s.count=item.answers.length;queue().shift();warning='';attempts=0;ok=true;persist();
 }catch(e){
 if(session!==s)return;
 const code=e.message;
 warning=code==='403'?'Открой исходную ссылку с кодом приглашения.':code==='409'?'Конфликт версий (409). Скопируй ответы.':/^\d+$/.test(code)?'Сервер вернул HTTP '+code+'.':e.name==='AbortError'?'За 30 секунд сервер не ответил.':!navigator.onLine?'Нет сети.':'Нет ответа от сервера записи.';
 if(!['400','403','409'].includes(code)&&attempts<3)timerID=setTimeout(sync,[5000,15000,45000][attempts++]);
 }finally{
 clearTimeout(timeout);busy=false;showStatus();if(ok||session!==s)sync()
 }
}
$('retry').onclick=()=>{attempts=0;sync()};
addEventListener('online',()=>{attempts=0;sync()});
addEventListener('pageshow',()=>sync());
function ticket(data){
 if(data.step!==5)return JSON.stringify({name:data.name,answers:data.answers,finished:false});
 const [points,bag,gifts,seat,clicks]=data.answers;
 const code=[Object.keys(attr).map(k=>points[k]).join('.'),bag.join('.'),gifts.join('.'),seat,clicks].join('/');
 return 'Полный джингл беллс 2027 · '+data.name+' · '+code;
}
function readyToShare(){
 const latest=queue().at(-1);
 return latest?ticket(latest):'';
}
$('share').onclick=async()=>{
 const text=readyToShare();if(!text)return;
 try{await navigator.share({text})}
 catch(e){if(e.name!=='AbortError')$('backup').click()}
};
$('backup').onclick=async()=>{
 const text=readyToShare();if(!text)return;
 const copy=$('copy');copy.value=text;copy.hidden=false;copy.focus();copy.select();
 try{await navigator.clipboard.writeText(text);$('note').textContent='Скопировано. Отправь организатору в личном сообщении.'}
 catch{$('note').textContent='Выдели текст в поле, скопируй и отправь организатору.'}
};
function persist(){try{localStorage.setItem(storage,JSON.stringify(s));localOK=true}catch{localOK=false;$('status').textContent='Локальное сохранение недоступно. Не закрывай вкладку.'}}
function button(parent,label,fn,cls=''){let b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;parent.append(b);return b}
function selected(b,on){b.setAttribute('aria-pressed',String(on))}
function hint(t){$('hint').textContent=t}
function update(){ $('err').textContent='';persist() }
// Original coordinates stay proportional when an entire sheet is downscaled.
const frame={'lamb-icons':[280,280],inventory39:[1086,1448],papers:[560,280],banners38:[1254,260],flight39:[909,1731],seats39:[1024,1536]};
// Draw an illustration from the original artwork atlas. All controls are native HTML.
function art(file,x,y,w,h,alt='',cls=''){
 const [W,H]=frame[file]||[w,h];
 return '<i class="art '+cls+'" '+(alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"')+' style="aspect-ratio:'+w+'/'+h+';background-image:url('+file+'.webp);background-size:'+W/w*100+'% '+H/h*100+'%;background-position:'+(W===w?0:x/(W-w)*100)+'% '+(H===h?0:y/(H-h)*100)+'%"></i>'
}
const names=['Интеллект','Внешность','Удача','Харизма','Деньги','Спокойствие','Сон'];
const things=['Шаурма','Барашек','Бензопила','Подушка','Красная кнопка','Коньяк','Анекдоты 2007 года','Туалетная бумага','Диплом','Пауэрбанк','Пакет с пакетами','Неизвестный артефакт'];
const wishIcons=['immortal','wealth','flying','telepathy','teleport','past'].map(name=>'icons/'+name+'-sm.webp');
// Warm the next screen without blocking interaction. Promote a pending request
// when the player advances early, and allow retries after a network failure.
const imageCache=new Map();
function warm(src,priority='low'){
 const saved=imageCache.get(src);
 if(saved){
  if(priority==='high')saved.fetchPriority='high';
  return
 }
 const image=new Image();
 imageCache.set(src,image);
 image.fetchPriority=priority;
 image.onerror=()=>imageCache.delete(src);
 image.src=src;
 if(image.decode)image.decode().catch(()=>{});
}
function prepareArt(step,story){
 const current=(...urls)=>urls.forEach(src=>warm(src,'high'));
 const next=(...urls)=>urls.forEach(src=>warm(src));
 const stats=['traits39.webp',...traitKeys.map(k=>'icons/'+k+'.webp')];
 const bag=['banners38.webp','inventory39.webp','lamb-icons.webp','papers.webp'];
 const wishes=['banners38.webp',...wishIcons];
 const flight=['flight39.webp','seats39.webp'];
 const consoleArt=['console39.webp','tv39.webp','button39.webp','mascot39.webp'];
 const finish=['finish39.webp','receipt39.webp'];
 if(story)current('story'+step+'-39.webp');
 switch(step){
  case 0:
   current('cover39.webp');next(...stats);break;
  case 1:
   current(...stats);next('story2-39.webp',...bag);break;
  case 2:
   if(story)next(...bag);
   else{current(...bag);next('story3-39.webp',...wishes)}
   break;
  case 3:
   if(story)next(...wishes);
   else{current(...wishes);next('story4-39.webp',...flight)}
   break;
  case 4:
   if(story)next(...flight);
   else{current(...flight);next('story5-39.webp',...consoleArt)}
   break;
  case 5:
   if(story)next(...consoleArt);
   else{
    current(...consoleArt);
    if(s.answers[4]>=100)current('cosmos39.webp');
    else if(s.answers[4])next('cosmos39.webp');
    next(...finish)
   }
   break;
  case 6:current(...finish);break;
 }
}
function wishIcon(i){
 return '<img class="wish-icon" alt="" fetchpriority="high" src="'+wishIcons[i]+'">';
}
const labels=['Бессмертие','Богатство','Полёт','Чтение мыслей','Телепортация','Прыжок в прошлое'];
const catches=['Каждую ночь за тобой охотится одна и та же утка','Все видят историю твоего браузера','Только лёжа на спине','Отключить нельзя','Каждый раз без одежды','Только в 2007 год'];
const passengers=['Бабушка','Провидец','Клоун','Десантник','Ты в 14 лет','Знаток истории','Ребёнок','Гусь','Криптомиллионер','Твоя копия','Паникёр','Пилот','Стендапер','Телепат','Дед Мороз','Мужик с рыбой'];
let audio,sound=false;
function chirp(hz=560,duration=.09,end=830){
 if(!audio||!sound)return;
 try{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g);g.connect(audio.destination);o.start();o.stop(t+duration)}catch{}
}
function soundIcon(){
 $('sound').setAttribute('aria-label',sound?'Выключить звук':'Включить звук');
 $('sound').setAttribute('aria-pressed',String(sound));
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 8H6L12 3V21L6 16H2Z"/><path stroke="white" fill="none" stroke-width="2.5" d="'+(sound?'M15 8Q18 12 15 16M19 5Q24 12 19 19':'M16 9l6 6M22 9l-6 6')+'"/></svg>'
}
$('sound').onclick=()=>{try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();sound=!sound;soundIcon();chirp()}catch{$('err').textContent='Браузер не поддерживает звук.'}};
soundIcon();
document.addEventListener('click',e=>{if(e.target.closest('button:not(#red):not(#sound)'))chirp()},true);
function move(step,story=false){s.step=step;s.story=story;persist();render();scrollTo(0,0)}
const arrow='<svg viewBox="0 0 30 30"><path d="M14 3 2 15l12 12v-8h13v-8H14z"/></svg>';
function controls(label,go,back){
 const nav=$('nav');
 if(back){const b=button(nav,'',back,'back pill');b.innerHTML=arrow;b.setAttribute('aria-label','Назад')}
 button(nav,label,go,label==='Завершить'?'pill':'pill next')
}
// The same saved playthrough always breaks ties the same way.
const traitKeys=['intelligence','looks','luck','charisma','money','calm','sleep'];
const extremes=[
 ['Живой компьютер','Ты единственный, кто понял, как работает этот тест. Разработчик тоже хотел бы узнать.','Барашек открыл блокнот.'],
 ['Лицо обложки','Сканер распечатал твой портрет. Потом ещё один. Себе.','Барашек попросил третий.'],
 ['Любимчик судьбы','Ты потратил все 100 очков. Осталось 137.','Барашек пересчитал. Теперь 142.'],
 ['Великий гуру','Ты успел сказать только «Всем привет». У тебя уже своя секта.','Барашек назначил себя казначеем.'],
 ['Новый хозяин','Поздравляем, теперь ты владелец этого теста. Санта готов остаться на полставки.','Барашек принёс смету на сено.'],
 ['Абсолютный дзен','Сканер показал дату твоей смерти. Ты уточнил, по Москве ли.','Барашек уточнил, выходной ли это.'],
 ['Спящая легенда','Ты прилёг на пять минуточек. С Новым 2029 годом!','Барашек уже дважды постригся.']
];
// Unordered pairs in traitKeys order.
const strongPairs={
 '01':['Умопомрачение','На защите диплома тебя попросили повернуться в профиль. Для полноты исследования.','Барашек поставил пять за оба профиля.'],
 '02':['Счастливый билет','Ты подготовился ко всем билетам, а экзамен отменили.','Барашек на всякий случай сдал шпаргалки в аренду.'],
 '03':['Мастер убеждения','Ты только что убедил барашка, что ему нужна платная подписка на собственную шерсть.','Он взял семейный тариф.'],
 '04':['Гений кэшбэка','Ты мог бы решить проблему мирового голода, но пока считаешь, какой кэшбэк выгоднее.','Барашек выбрал «Супермаркеты».'],
 '05':['Шахматист','Ты просчитал партию на двадцать ходов вперёд. На третьем ходу соперник съел коня. Тебя и это не удивило.','Барашек дожёвывает.'],
 '06':['Гений на завтра','Ты знаешь, как изменить мир. Но завтра.','Барашек перевёл будильник ещё на девять минут.'],
 '12':['Фотогеничная удача','На фото в паспорте ты получился лучше, чем в жизни. С первого раза.','Барашек проверил водяные знаки.'],
 '13':['Сердцеед','Тебе простили измену. Ты даже ни с кем не встречаешься.','Барашек всё ещё обижен.'],
 '14':['Успешный успех','Сканер обнаружил все необходимые условия для открытия собственного курса по саморазвитию.','Барашек уже греет аудиторию.'],
 '15':['Лицо покоя','Ты пришёл на йогу. Через минуту вся группа уже лежала в точности как ты.','Барашек просит показать, куда девать рога.'],
 '16':['Спящая красавица','Ты случайно включил фронталку во сне. Теперь это твоя лучшая фотография.','Барашек поставил её на аватарку.'],
 '23':['Почётный гость','Ты перепутал свадьбы. Через час тебя попросили стать крёстным.','Барашек поймал букет.'],
 '24':['Ипотечный оракул','Ты купил квартиру до 2020 года. Этого уже достаточно.','Барашек молча снял шляпу.'],
 '25':['Везёт и ладно','Ты уронил телефон в лифт. Он приехал на первый этаж в новом чехле.','Барашек отправил следом свой.'],
 '26':['Счастье во сне','Ты проспал самолёт. Самолёт тоже проспал.','Барашек пока не нашёл ключи.'],
 '34':['Человек с трибуны','У тебя есть всё для начала политической карьеры. Даже люди, которые объяснят, откуда у тебя деньги.','Барашек возглавил партию «За сено».'],
 '35':['Переговорщик','Ты успокоил семейный чат одной голосовухой. Её даже дослушали до конца.','Барашек впервые включил скорость 1×.'],
 '36':['Звезда подкастов','Ты заснул в прямом эфире. Три тысячи человек остались ждать, чем всё закончится.','Барашек задонатил на второй сезон.'],
 '45':['Дорогой дзен','Ты случайно оплатил весь стол и спокойно сказал «Потом скинете». Уже март.','Барашек помнит.'],
 '46':['Пассивный доход','Деньги работают, пока ты спишь. У денег уже началось профессиональное выгорание.','Барашек подписал им отпуск.'],
 '56':['Домашний кот','В прошлой жизни ты был котом. Судя по всему, тебя всё устраивало.','Барашек освободил коробку.']
};
// Directed pairs. First digit = strength, second digit = weakness.
const contrasts={
 '01':['Тайный интеллект','На сайте знакомств ты выложил скриншот своих результатов IQ.','Барашек попросил фото в полный рост.'],
 '02':['Теоретик','Ты вычислил вероятность дождя с точностью до сотой. Обрызгал тебя автобус.','Барашек прикрыл расчёты зонтиком.'],
 '03':['Душнила года','Ты абсолютно прав. Именно поэтому тебя больше никуда не зовут.','Барашек уже пожалел, что спросил.'],
 '04':['Молодой учёный','Поздравляем! Тебе доступна карьера в науке.','Барашек выдал грант на одну пачку доширака.'],
 '05':['Тревожный гений','Ты придумал 48 причин, почему тебе ответили «ок». В одной из них всё хорошо.','Барашек молча отодвинул от тебя кофе.'],
 '06':['Ночной исследователь','Ты знаешь, что нужно спать восемь часов. Сейчас 4:37, и ты читаешь исследование об этом.','Барашек дошёл до сносок и уснул.'],
 '10':['Первое впечатление','Первые 15 минут свидания проходят просто великолепно.','Барашек подсказывает глазами, что пора уходить.'],
 '12':['Звезда фотобанка','Твоё лицо появилось на всех билбордах города. В рекламе средства от запора.','Барашек взял автограф.'],
 '13':['Модель без звука','Твой самый успешный подкат случился, когда в баре было слишком громко, чтобы тебя услышать.','Барашек прибавил громкость.'],
 '14':['Дорогой вид','По тебе видно, что ты дорого одеваешься. Особенно по биркам, которые надо вернуть до пятницы.','Барашек сохранил чек.'],
 '15':['Драма крупным планом','Ты очень красиво плачешь.','Барашек переставил свет.'],
 '16':['Тёмные круги','Все спрашивают, как ты делаешь такой дымчатый макияж. Ты просто ложишься под утро.','Барашек записал название оттенка.'],
 '20':['Чудо природы','Естественный отбор пытался. Честно пытался.','Барашек видел протокол.'],
 '21':['Счастливый мэтч','Вы оба случайно смахнули вправо.','Барашек уже выбирает ресторан на свадьбу.'],
 '23':['Победитель розыгрыша','Тебе достались два билета на концерт. Теперь осталось найти второго человека.','Барашек на всякий случай свободен.'],
 '24':['Везучий бедняк','Ты нашёл на улице кошелёк. Свой. С теми же семью рублями.','Барашек поздравляет с находкой.'],
 '25':['Подозрительное везение','Ты выиграл миллион и три дня не берёшь трубку с незнакомого номера.','Барашек звонит в четвёртый раз.'],
 '26':['Бессонный счастливчик','Всю ночь ты считал овец. На сороковой попалась золотая.','Барашек требует свою долю.'],
 '30':['Прирождённый лидер','Никто не понимает, куда вы идёте. Но за тобой уже идут 40 человек.','Барашек несёт флаг.'],
 '31':['Голос поколения','После первого голосового тебя позвали на свидание. Теперь главное, чтобы оно прошло по телефону.','Барашек отключил камеру.'],
 '32':['Ведущий катастроф','Ты за пять минут собрал всех друзей в одном месте. Именно туда упала ёлка.','Барашек продолжает вести конкурс.'],
 '34':['Любимый гость','Ты уже третий год отдыхаешь за границей. Каждый раз с разными людьми.','Барашек хочет с тобой в Турцию.'],
 '35':['Душа компании','Душа компании. Иногда причина её распада.','Барашек создал новый чат.'],
 '36':['Последний на кухне','Ты уже три часа прощаешься с гостями. Двое успели вернуться на завтрак.','Барашек жарит яичницу.'],
 '40':['Мечта мошенника','Тебе пришло 14 сообщений от финансовых консультантов. Один из них — барашек.','Он гарантирует 300% годовых в шерсти.'],
 '41':['Богатый внутренний мир','На всех твоих фотографиях лучше всего получается машина.','Барашек попросил её номер.'],
 '42':['Частный инвестор','Ты купил золотой слиток. Через полчаса алхимики научились делать золото из кабачков.','Барашек привёз мешок с дачи.'],
 '43':['Щедрый незнакомец','В чате никто не ответил на твоё «Всем привет». Зато на «Я угощаю» пришло 17 человек.','Барашек едет с плюсом один.'],
 '45':['Тревога люкс','Теперь ты можешь позволить себе тревожиться на Мальдивах.','Барашек проверил, выключен ли утюг.'],
 '46':['Бессонный миллионер','Ты купил матрас за полмиллиона. Теперь лежишь и думаешь, зачем.','Барашек положил рядом чек.'],
 '50':['Святая простота','Ты не понимаешь, что происходит, и это тебя совершенно не беспокоит.','Барашек завидует.'],
 '51':['Внутренняя красота','Фронтальная камера включилась снизу. Ты даже не сменил ракурс.','Барашек впечатлён.'],
 '52':['Невозмутимый','Твой чемодан улетел в Омск. Ты пожелал ему хорошо отдохнуть.','Барашек попросил привезти магнитик.'],
 '53':['Тихая гавань','На вечеринке ты два часа просидел с котом. Наконец-то нормальный собеседник.','Барашек сел рядом. Все трое молчат.'],
 '54':['Финансовый дзен','На карте 37 рублей. До зарплаты 12 дней. В целом всё заебись.','Барашек тоже взял кофе на кокосовом.'],
 '56':['Мастер медитации','Ты не спишь третью ночь. Просто наблюдаешь, как меняются цены на авиабилеты.','Барашек наблюдает за тобой.'],
 '60':['Сонный мыслитель','Утро вечера мудренее. Ты решил накопить побольше утр.','Барашек выключил будильник.'],
 '61':['Подушка года','Отпечаток наволочки на щеке держится дольше, чем твои отношения.','Барашек подобрал узор под глаза.'],
 '62':['Вечные пять минут','Ты выспался впервые за год. Потом проснулся по-настоящему.','Барашек уже час стучит в дверь.'],
 '63':['Мастер исчезновений','Ты придумал идеальный способ уйти с вечеринки по-английски. Заснул ещё дома.','Барашек передал от тебя привет.'],
 '64':['Свободный график','Будильник тебе действительно ни к чему.','Барашек удалил понедельник.'],
 '65':['Мастер перезагрузки','Стоит понервничать, и ты сразу ложишься спать. Сегодня уже четвёртый раз доброе утро.','Барашек снова варит кофе.']
};
const ordinary=[
 ['Умная голова','Умнее меня. Неприятно.','Барашек спрятал калькулятор.'],
 ['Лицо года','Сканер попросил твой номер.','Барашек ревнует.'],
 ['Везунчик','Лотерейный билет купишь на обратном пути.','Барашек уже делит выигрыш.'],
 ['Заводила','Тебя уже выбрали старостой.','Барашек собирает деньги на шторы.'],
 ['Капиталист','Даже у меня столько нет.','Барашек занял до пятницы.'],
 ['Крепкие нервы','Почему так спокойно?!','Барашек проверяет пульс.'],
 ['Соня','Я тоже хочу высыпаться.','Барашек просит его не считать.']
];
function reactionFor(stats,sessionId){
 const scores=traitKeys.map(key=>stats[key]);
 // The session UUID supplies a stable random ordering, including ties on second place.
 const rank=scores.map((value,i)=>({value,i,tie:sessionId.slice(i*4,i*4+4)}))
   .sort((a,b)=>b.value-a.value||a.tie.localeCompare(b.tie));
 const [first,second]=rank;
 const result=(type,indices,lines)=>({type,indices,title:lines[0],joke:lines[1],aside:lines[2]});
 if(scores.includes(67))return result('67',[scores.indexOf(67)],['SIX SEVEEEEEN','Барашек по очереди вскидывает копыта и орёт «СИКС СЕВЕЕЕЕЕН!»','Санта не понимает, что происходит. Барашек тоже.']);
 if(scores.includes(69))return result('69',[scores.indexOf(69)],['Найс','Сканер всё понял. Очень смешно.','Барашек фыркнул и сделал вид, что кашляет.']);
 if(stats.intelligence===42)return result('42',[0],['Ответ на всё','Ответ на главный вопрос жизни, Вселенной и всего такого получен.','Барашек забыл сам вопрос.']);
 if(first.value===100)return result('max',[first.i],extremes[first.i]);
 if(first.value===50&&second.value===50)return result('half',[first.i,second.i],['Пятьдесят на пятьдесят','Ты человек крайностей. Причём ровно двух.','Барашек предлагает помощь зала.']);
 if(first.value-rank[6].value<=2)return result('balance',[],['Подозрительно нормальный','Сканер обнаружил психологически здорового человека. Запускаем повторную проверку.','Барашек постучал по корпусу.']);
 if(second.value>25){
   const pair=[first.i,second.i];
   return result('pair',pair,strongPairs[pair.slice().sort().join('')]);
 }
 const weak=rank[6];
 if(first.value>=30&&weak.value<=5){
   return result('contrast',[first.i,weak.i],contrasts[''+first.i+weak.i]);
 }
 return result('single',[first.i],ordinary[first.i]);
}
function characterScene(v,stats){
 $('pos').textContent='1 из 5';
 const r=reactionFor(stats,s.id);
 if(['67','69','42','half','balance'].includes(r.type))collection.unlock('s'+r.type);
 const badges=r.indices.map(i=>{
   const k=traitKeys[i];
   return '<span><i style="background-image:url(icons/'+k+'.webp)"></i>'+names[i]+' <b>'+stats[k]+'</b></span>'
 }).join('');
 const sixSeven=r.type==='67';
 const bonus=sixSeven?'<div class="six-seven" aria-hidden="true"><b>6</b><b>7</b></div>':'';
 const icon=key=>'<i style="background-image:url(icons/'+key+'.webp)"></i>';
 const medals=r.indices.length
   ?r.indices.map(i=>'<div class="medal">'+icon(traitKeys[i])+'</div>').join('')
   :'<div class="medal balanced">'+traitKeys.map(icon).join('')+'</div>';
 v.innerHTML='<div class="story reveal">'+
   '<div class="award"><div class="earned">Достижение получено!</div>'+
   '<div class="medals" aria-hidden="true">'+medals+bonus+'</div></div>'+
   '<h1 class="heading">'+r.title+'</h1>'+
   '<div class="bubble">'+(badges?'<div class="scores-used">'+badges+'</div>':'')+
   '<p>'+r.joke+'</p><p class="aside">'+r.aside+'</p></div></div>';
 if(sixSeven&&sound){
   chirp(230,.18,780);
   setTimeout(()=>{if($('view').querySelector('.six-seven'))chirp(820,.24,180)},210);
 }
 controls('Дальше',()=>move(2,'scanner'),()=>move(1))
}
// Each evacuation Easter egg requires both a stat and a packed item (1-based).
const evacuationEggs=[
 ['intelligence',0,9,'Коррупция','У нас появились вопросы к твоему университету.'],
 ['intelligence',100,8,'Гений','Наконец-то человек, который понимает реальные потребности человечества.'],
 ['sleep',0,4,'Светлая память','Ты взял её исключительно из ностальгии?'],
 ['sleep',100,4,'Профессионал','Ты берёшь работу с собой?'],
 ['money',100,11,'Старые деньги','Вот теперь понятно, как ты разбогател.'],
 ['money',0,6,'Финансовая грамотность','Зато теперь понятно, куда они делись.'],
 ['charisma',0,7,'Последняя надежда','Уважаем твоё стремление исправить ситуацию.'],
 ['calm',0,3,'Красный уровень угрозы','Барашек незаметно пересел в другой самолёт.'],
 ['calm',100,6,'А вот и секрет','А мы-то думали, ты просто такой человек.'],
 ['luck',0,5,'Нет','Просто положи её обратно. Пожалуйста.'],
 ['intelligence',67,7,'SIX SEVEEEEEN','Судя по всему, сборник пришлось переиздать.']
];
function evacuationEgg(stats,bag,sessionId){
 const matches=evacuationEggs.filter(([key,value,item])=>stats[key]===value&&bag.includes(item));
 if(!matches.length)return null;
 // The same playthrough keeps the same joke after going back or reloading.
 const match=matches[parseInt(sessionId.slice(-8),16)%matches.length];
 const [key,value,item,title,joke]=match;
 return {key,value,item,title,joke,id:evacuationEggs.indexOf(match)+1};
}
// Keys use the two original wish IDs, sorted without changing the saved answer.
const wishAwards={
 '12':['Вечный спонсор','Суд обязал тебя выплачивать утке пожизненное содержание.','Утка медленно перечитала твоё первое желание.'],
 '13':['План был хорош','Ты поднялся на высоту 10 000 метров. Слева послышалось тяжёлое дыхание.','— Я вообще-то тоже птица.'],
 '14':['Профессиональное выгорание','Ты впервые прочитал мысли утки.','«Господи, хоть бы он сегодня пораньше лёг. Мне завтра в семь».'],
 '15':['От тебя не убежишь','Ты голышом телепортировался на необитаемый остров.','Утка молча протянула тебе плавки.'],
 '16':['Эффект бабочки','В 2007 году ты вспомнил, как отнял кусок хлеба у маленького утёнка.','А-а-а-а. Вот оно что.'],
 '23':['Бизнес-класс','Первые три запроса новоиспечённого миллиардера', ['Купить остров','Где мой остров','Как посмотреть вниз']],
 '24':['Семейная тайна','«Да мы все такое иногда гуглим», — подумала мама.','Лучше бы ты не умел читать мысли.'],
 '25':['Голый король','Состояние — 14 миллиардов долларов.','Последний поисковый запрос — «можно ли зайти в Пятёрочку в одном пакете».'],
 '26':['Криптоинвестор','Ты вернулся в 2007 год. История браузера', ['Купить биткоин','Когда появится биткоин','Чем заняться два года']],
 '34':['Неопознанный летающий объект','Ты летишь над Пензой и слышишь, как весь город по очереди думает…','«Пакет… Шарик… Да нет, вон ноги».'],
 '35':['Воздушный эксгибиционист','Ты телепортировался в небо и полетел на спине. С земли всё выглядело вполне прилично.','А вот пассажиры рейса Пенза — Москва запомнят тебя надолго.'],
 '36':['Сенсация на REN TV','В 2007 году тебя сняли на Nokia в разрешении 176×144.','Теперь ты главный аргумент в пользу существования внеземных цивилизаций.'],
 '45':['Неожиданный участник','Ты голым появился посреди рабочего совещания.','Восемь человек одновременно подумали «Слава богу, хоть что-то интересное».'],
 '46':['Незакрытый гештальт','Ты вернулся в 2007 год и наконец прочитал мысли человека, который написал тебе в аське «ясно».','Там было ещё на три страницы.'],
 '56':['Верните мой 2007-й','Ты появился абсолютно голым на сходке эмо.','Тебе выдали чёлку. Теперь хотя бы лицо прикрыто.']
};
function wishAchievement(v,wishes){
 const ids=wishes.slice().sort((a,b)=>a-b);
 const [title,setup,punchline]=wishAwards[ids.join('')];
 const cards=ids.map(id=>'<div class="wish-card">'+wishIcon(id-1)+'<span>'+labels[id-1]+'</span></div>');
 const ending=Array.isArray(punchline)
   ?'<ol class="search-log">'+punchline.map(q=>'<li>'+q+'</li>').join('')+'</ol>'
   :'<p class="punchline">'+punchline+'</p>';
 $('pos').textContent='3 из 5';
 v.innerHTML='<div class="story reveal">'+
   '<div class="award magic-award"><div class="earned">Достижение получено!</div>'+
   '<div class="wish-pair">'+cards.join('<b aria-hidden="true">+</b>')+'</div></div>'+
   '<h1 class="heading">'+title+'</h1>'+
   '<div class="bubble"><p>'+setup+'</p>'+ending+'</div></div>';
 controls('Дальше',()=>move(4,'flight'),()=>move(3))
}
// Each row has a regular conversation and a callback to one earlier answer.
const flightAwards=[
 {
  base:['Прогноз на завтрак','«Сколько мне осталось?» — спрашиваешь ты провидца. «Два».','«Три, — поправляет бабушка, заглянув в пакет. — Ещё одно яйцо под хлебом».'],
  when:([,,wishes])=>wishes.includes(1),hint:labels[0],
  bonus:['Вечный внук','Провидец объясняет бабушке, что ты бессмертен.','«Вот и хорошо, — радуется она. — Значит, успеешь всё доесть».']
 },
 {
  base:['Без права голоса','Ты спрашиваешь десантника, почему клоун всё время молчит.','Пока десантник отвечает, клоун пишет тебе в блокноте «Я с Пензы пытаюсь вставить слово».'],
  when:([,bag])=>bag.includes(6),hint:things[5],
  bonus:['Будем знакомы','Ты достаёшь коньяк. «За знакомство!» — предлагает десантник.','Клоун ставит седьмую палочку в графе «Десантник знакомится с тобой».']
 },
 {
  base:['Всё ещё впереди','«Ну и кем мы стали?» — спрашивает твоя версия в 14 лет.','Знаток истории браузера зачитывает твой вчерашний запрос «Как понять, кем хочешь стать, когда вырастешь».'],
  when:([,,wishes])=>wishes.includes(2),hint:labels[1],
  bonus:['Карманные расходы','«У нас хватит денег на пиццу?» — спрашивает твоя версия в 14 лет.','Знаток истории браузера зачитывает твой последний запрос «Купить Италию».']
 },
 {
  base:['Гусиный дубляж','Ты наконец уговариваешь ребёнка выключить мультик.','Гусь без запинки продолжает с того же места. За всех персонажей.'],
  when:([,bag])=>bag.includes(10),hint:things[9],
  bonus:['Ещё 12 часов','У ребёнка разрядился планшет. Вы с гусем тихонько чокаетесь стаканчиками сока.','И тут ребёнок замечает твой пауэрбанк.']
 },
 {
  base:['Удвоение капитала','Одноклассник обещает удвоить всё, что ты вложишь в крипту.','Твоя копия шепчет тебе на ухо «Только не говори опять, что вложишь всего себя».'],
  when:([stats])=>stats.money===0,hint:'Деньги 0',
  bonus:['Нулевой риск','«Удвою любую сумму!» — обещает одноклассник. Вы с копией скидываетесь.','Он впервые видит, как ноль удваивается без его помощи.']
 },
 {
  base:['Первый раз','«В прошлый раз всё так же начиналось», — шепчет паникёр. Ты просишь пилота его успокоить.','«А мне пока нравится, — улыбается пилот. — Я первый раз лечу!»'],
  when:([,,wishes])=>wishes.includes(3),hint:labels[2],
  bonus:['Запасной пилот','Ты говоришь паникёру, что умеешь летать. Пилот тут же вручает тебе фуражку.','«Слышал? А ты говорил, запасного нет!»']
 },
 {
  base:['Смех в зале','Стендапер спрашивает, как тебе шутка. «Очень смешно», — вежливо отвечаешь ты.','Телепат читает твои мысли и впервые за весь полёт начинает хохотать.'],
  when:([,,wishes])=>wishes.includes(4),hint:labels[3],
  bonus:['Закрытый чат','Вы с телепатом мысленно обсуждаете, как сбежать от стендапера. В голове раздаётся третий голос.','«Можно с вами? У меня кончился материал».']
 },
 {
  base:['По заслугам','«Дедушка, а можно мне другое место?» Дед Мороз кивает на мужика с копчёной скумбрией.','«А ты думал, я забыл, как ты себя вёл?»'],
  when:([,bag])=>bag.includes(11),hint:things[10],
  bonus:['Массовое исполнение желаний','Ты даёшь мужику пакет, чтобы он наконец завернул скумбрию.','Дед Мороз вычёркивает из списка сразу 186 желаний.']
 }
];
function passengerArt(i,j){
 return i<4?art('flight39',j*539,[406,733,1019,1306][i],370,[270,227,227,223][i]):art('seats39',j*574,(i-4)*384+2,450,373)
}
function flightAchievement(v,answers){
 const seat=answers[3],row=seat-1,award=flightAwards[row];
 const special=award.when(answers);
 if(special)collection.unlock('f'+seat);
 const [title,setup,ending]=special?award.bonus:award.base;
 const cards=[0,1].map(side=>'<div class="wish-card">'+passengerArt(row,side)+'<span>'+passengers[2*row+side]+'</span></div>');
 const hint=special?'<div class="scores-used"><span>Пасхалка · '+award.hint+'</span></div>':'';
 $('pos').textContent='4 из 5';
 v.innerHTML='<div class="story reveal">'+
   '<div class="award flight-award"><div class="earned">Достижение получено!</div>'+
   '<div class="wish-pair">'+cards.join('<b aria-label="Место '+seat+'">'+seat+'</b>')+'</div></div>'+
   '<h1 class="heading">'+title+'</h1>'+
   '<div class="bubble">'+hint+'<p>'+setup+'</p><p class="punchline">'+ending+'</p></div></div>';
 controls('Дальше',()=>move(5,'landing'),()=>move(4))
}
function story(n){
 const [,bag,wishes]=s.answers;
 const packed=bag.includes(2)?'Барашек прошёл как ручная кладь. Рога — за доплату.':'Барашка с собой не взяли. Он надел галстук и прошёл как член экипажа.';
 const magic=wishes.includes(3)?'Летать ты теперь умеешь. Но тащить на животе Санту и барашка двенадцать часов?':wishes.includes(5)?'Телепортация сработала. Одежда улетела в Пензу.':'Санта спросил, как теперь попасть домой.';
 return [
 ['Барашек, стой!', 'Барашек зацепил провод рогом и выдернул вилку. На экране замигало «Конец света».','До взрыва Земли — 60 секунд!','Собрать вещи'],
 ['Лишний багаж',packed+' В чемодане Санты он нашёл лампу и протёр её носком.', '«У вас два желания, — зевнул джинн. — Мелкий шрифт я бы на вашем месте прочитал».','Загадать'],
 ['Рейс домой',magic,'«Ну ладно, самолёт за мой счёт», — сказал джинн. Барашек поправил очки и предъявил права на трактор. Его взяли пилотом.','Выбрать место'],
 ['Говорит капитан!','«Ме-е-ягкой посадки!» — объявил барашек.', 'В кабине загорелась кнопка. '+(bag.includes(5)?'Погоди. Это же твоя кнопка из багажа!':'На ней мелко написано «Премия за риск».') ,'К кнопке']
 ][n-2]
}
function scene(v,n){
 if(n===2&&s.story!=='scanner')return characterScene(v,s.answers[0]);
 if(n===4&&s.story!=='flight')return wishAchievement(v,s.answers[2]);
 if(n===5&&s.story!=='landing')return flightAchievement(v,s.answers);
 const [title,p1,p2,go]=story(n);
 const egg=n===3&&evacuationEgg(s.answers[0],s.answers[1],s.id);
 if(egg&&s.story!=='genie'){
   collection.unlock('b'+egg.id);
   const stat=names[traitKeys.indexOf(egg.key)];
   const [left,right]=s.answers[1].filter(id=>id!==egg.item);
   v.innerHTML='<div class="story reveal">'+
    '<div class="loot" aria-hidden="true">'+[left,egg.item,right].map(id=>'<div>'+itemArt(id)+'</div>').join('')+'</div>'+
    '<h1 class="heading">'+egg.title+'</h1>'+
    '<div class="bubble"><div class="scores-used">'+
    '<span><i style="background-image:url(icons/'+egg.key+'.webp)"></i>'+stat+' <b>'+egg.value+'</b></span>'+
    '<span>'+things[egg.item-1]+'</span></div>'+
    '<p>'+egg.joke+'</p></div></div>';
   return controls('Дальше',()=>move(3,'genie'),()=>move(2))
 }
 v.innerHTML='<div class="story"><div style="position:relative">'+art('story'+n+'-39',0,0,560,560)+'<h1 class="heading">'+title+'</h1></div><div class="bubble"><p>'+p1+'</p><p>'+p2+'</p></div></div>';
 controls(go,()=>move(n),()=>n===3&&!egg?move(2):move(n,true))
}
function start(v){
 v.className='welcome';
 v.innerHTML=art('cover39',0,0,720,1080,'Полный джингл беллс 2027. Санта и барашек в очках с рыжей бородой у сканера личности')+
  '<div class="paper"><h1 id="greeting" aria-live="polite">'+(personal?'Санта сверяет список…':'Кто ты на самом деле?')+'</h1>'+
  'Санта собрал сканер личности.<br>Барашек советует идти под прикрытием.'+
  '<label for="name">Как зовут твоего персонажа?</label>'+
  '<input id="name" placeholder="Имя персонажа" autocomplete="off" maxlength="60"></div>';
 greet();
 const name=$('name');name.value=s.name;
 const go=()=>{s.name=name.value.trim();if(!s.name){$('err').textContent='Придумай имя персонажа.';name.focus();return}move(1)};
 controls('Начать тест',go);
 name.oninput=()=>{$('err').textContent=''};name.onkeydown=e=>{if(e.key==='Enter')go()};
}
function stats(v,a){
 v.className='stats';
 v.innerHTML=art('traits39',0,0,620,326,titles[0])+'<div class="strip">Распредели 100 очков</div><div id="hint" class="count" aria-live="polite"></div><div id="body"></div>';
 const total=()=>Object.values(a).reduce((x,y)=>x+y,0);
 const left=()=>hint('Осталось '+(100-total()));
 Object.entries(attr).forEach(([k,label],i)=>{
 const row=document.createElement('div');row.className='row';
 row.innerHTML='<img class="stat-icon" alt="" src="icons/'+k+'.webp"><label for="'+k+'" title="'+label+'">'+names[i]+'</label><input type="range" min="0" max="100" id="'+k+'" aria-label="'+label+'"><input type="number" inputmode="numeric" min="0" max="100" aria-label="'+label+', очки">';
 const [range,number]=row.querySelectorAll('input');number.value=range.value=a[k];
 for(const input of [range,number])input.oninput=()=>{const x=Math.min(100-total()+a[k],Math.max(0,Math.floor(+input.value||0)));a[k]=x;range.value=x;if(input!==number||number.value!=='')number.value=x;left();update()};
 row.querySelector('label').onclick=e=>{e.preventDefault();$('who').textContent=label;$('desc').textContent='Выделено очков — '+a[k];$('portrait').innerHTML='';$('dialog').showModal()};number.onblur=()=>number.value=a[k];number.onfocus=()=>number.select();$('body').append(row)
 });left()
}
function itemArt(id){
 if(id===2)return art('lamb-icons',0,0,280,280,'','white-bg');
 if(id===8||id===9)return art('papers',(id-8)*280,0,280,280);
 const i=id-1;
 return art('inventory39',362*(i%3),362*Math.floor(i/3),362,362,'','white-bg')
}
function choose(v,n,a){
 const bag=n===2,limit=bag?3:2;
 v.innerHTML=art('banners38',bag?4:631,4,619,252,titles[n-1])+'<div class="strip">'+(bag?'Возьми с собой три предмета':'Выбери два желания')+'</div><div id="hint" class="count" aria-live="polite"></div><div id="body" class="'+(bag?'grid':'stack')+'"></div>';
 const count=()=>hint(a.length+' из '+limit);
 (bag?things:labels).forEach((label,i)=>{
 const id=i+1,b=button($('body'),'',()=>{
 if(a.includes(id))a.splice(a.indexOf(id),1);else if(a.length<limit)a.push(id);else{$('err').textContent='Сначала сними один из выбранных вариантов.';return}
 selected(b,a.includes(id));count();update()
 },bag?'tile':'wish');
 b.innerHTML=bag?itemArt(id)+'<b>'+label+'</b>':wishIcon(i)+'<div>'+label+'<small>'+catches[i]+'</small></div>';
 b.title=bag?items[i].slice(items[i].indexOf(' ')+1):powers[i];b.setAttribute('aria-label',b.title);selected(b,a.includes(id))
 });count()
}
// One shared aircraft seat drawing. Each row supplies its own number and selection state.
const seatArt=`<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
 <defs>
  <linearGradient id="seat-blue" x2="0" y2="1">
   <stop stop-color="#7edfff"/><stop offset=".18" stop-color="#2e94ff"/><stop offset=".63" stop-color="#1265eb"/><stop offset="1" stop-color="#153997"/>
  </linearGradient>
  <linearGradient id="seat-green" x2="0" y2="1">
   <stop stop-color="#ddff4a"/><stop offset=".22" stop-color="#a8f624"/><stop offset=".62" stop-color="#55cc12"/><stop offset="1" stop-color="#11803b"/>
  </linearGradient>
  <linearGradient id="seat-silver" x2=".2" y2="1">
   <stop stop-color="#fff"/><stop offset=".45" stop-color="#becce2"/><stop offset=".6" stop-color="#8998ba"/><stop offset="1" stop-color="#586383"/>
  </linearGradient>
  <g id="seat-arm" stroke="#0a112c" stroke-width="2.1" stroke-linejoin="round">
   <path d="M7 79h11l2 28H7z" fill="#404d75"/>
   <path d="M3 88l4-16q1-4 5-4h5q5 0 4 5l-3 17q0 4-5 4H8q-6 0-5-6Z" fill="url(#seat-silver)"/>
   <path d="M7 85l3-12q.5-2 4-2h3" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none"/>
  </g>
  <g id="seat-frame" stroke="#08091d" stroke-width="2.4" stroke-linejoin="round">
   <rect x="14" y="98" width="72" height="14" rx="4" fill="#30375c"/>
   <path d="M12 80L9 22Q8 5 23 4Q50 1 77 4Q92 5 91 22L88 80Z" fill="var(--upholstery)"/>
   <path d="M13 44 12 22Q11 9 23 8Q50 5 77 8Q88 9 88 22L87 44" fill="none" stroke="#fff" stroke-opacity=".68" stroke-linecap="round" stroke-width="2.5"/>
   <path d="M21 13Q18 20 21 45L24 74M79 13Q82 20 79 45L76 74" stroke="#081345" stroke-opacity=".65" stroke-width="1.6" fill="none"/>
   <path d="M27 5Q50 2 73 5L74 21Q73 25 69 25H31Q26 25 26 21Z" fill="#fffdf5" stroke-width="1.8"/>
   <path d="M29 19Q50 23 71 19V22H29Z" fill="#d2dcf0" stroke="none"/>
   <path d="M38 13h8l6-6h3l-3 6h7l3-2h2l-2 4 2 3h-2l-3-2h-7l3 5h-3l-6-5h-8q-4-1.5 0-3Z" fill="#294ea2" stroke="none"/>
   <path d="M20 74Q50 71 80 74L90 91V101Q89 107 83 107H17Q11 107 10 101V91Z" fill="var(--upholstery)"/>
   <path d="M14 93Q50 88 86 93" fill="none" stroke="#0b164d" stroke-width="1.8"/>
   <path d="M19 96Q50 92 81 96" fill="none" stroke="#fff" stroke-opacity=".65" stroke-linecap="round"/>
   <path d="M17 76 48 82 47 89 17 83ZM83 76 55 82 56 89 83 83Z" fill="#3f4761" stroke-width="1.5"/>
   <rect x="43" y="80" width="14" height="10" rx="2" fill="url(#seat-silver)" stroke-width="1.6"/>
   <path d="M47 85h6" stroke-width="2"/>
   <use href="#seat-arm"/><use href="#seat-arm" transform="translate(100 0) scale(-1 1)"/>
  </g>
 </defs>
</svg>`;
const seatFace='<svg class="chair" aria-hidden="true" focusable="false" viewBox="0 0 100 115" preserveAspectRatio="none"><use href="#seat-frame"/></svg>';
function plane(v){
 v.innerHTML=art('flight39',4,75,901,210,titles[3])+'<div class="strip">Лететь 12 часов. Где сядешь?<small>Выбери свободное кресло между соседями.<br>Нажми на пассажира, чтобы узнать о нём больше.</small></div>'+seatArt+'<div id="body" class="plane"></div>';
 function seat(){v.querySelectorAll('.seat').forEach(b=>selected(b,+b.value===s.answers[3]));$('nav').lastChild.textContent=s.answers[3]?'Место '+s.answers[3]+' · Далее':'Дальше'}
 for(let i=0;i<8;i++){
 const row=document.createElement('div');row.className='pair';$('body').append(row);
 function person(j){
 const pic=passengerArt(i,j);
 const k=i*2+j;
 const b=button(row,'',()=>{$('portrait').innerHTML=pic;$('who').textContent=people[k][0];$('desc').textContent=people[k][1];$('dialog').showModal()},'person');
 b.innerHTML=pic+'<b>'+passengers[k]+'</b>';b.setAttribute('aria-label',people[k][0])
 }
 person(0);
 const b=button(row,'',()=>{s.answers[3]=i+1;seat();update()},'seat');
 b.value=String(i+1);
 b.innerHTML=seatFace+'<span>'+b.value+'</span>';
 b.setAttribute('aria-label','Место '+b.value);
 b.setAttribute('aria-description',passengers[2*i]+' и '+passengers[2*i+1]);
 person(1)
 }seat()
}
let stopRedGame;
function end(v){
 const c=s.answers[4];
 v.innerHTML=art('receipt39',0,0,619,173,'Ответы получены','titleArt').replace('<i ','<i id="endTitle" hidden ')+'<div id="unsent" class="strip"></div>'+art('finish39',0,0,680,850,'Санта и барашек с конвертом')+'<div class="strip"><span id="finalName"></span>сканер снова работает!<small>'+(c?'На первые сто тысяч барашек купил удлинитель.':'Барашек сдал кнопку в ломбард и купил удлинитель.')+' Всё это время Санта мог просто включить сканер в соседнюю розетку.</small><p style="margin-top:2cqw">Результат узнаешь 1 января</p></div><div id="receipt" role="status"></div>';
 $('finalName').textContent=s.name.slice(0,24)+', ';$('finalName').style.overflowWrap='anywhere'
}
function render(){
 if(stopRedGame){stopRedGame();stopRedGame=null}
 const n=s.step,v=$('view'),nav=$('nav'),a=s.answers[n-1];
 prepareArt(n,s.story);
 $('pos').textContent=n===0?'':n===6?'Финал':n+' из 5';
 nav.replaceChildren();v.className='';$('err').textContent='';$('copy').hidden=true;$('note').textContent='';
 $('meta').hidden=n===0;
 $('mode').textContent=demo?'Демоверсия · без отправки':'Полный джингл беллс · 2027';
 if(!n)start(v);else if(n===6)end(v);else if(s.story)scene(v,n);
 else{
 controls(n===5?'Завершить':'Дальше',save,()=>{
   if(n===2)return move(2,'scanner');
   if(n===3)return move(3,'genie');
   if(n===4)return move(4,'flight');
   if(n===5)return move(5,'landing');
   move(n-1)
 });
 if(n===1)stats(v,a);else if(n===2||n===3)choose(v,n,a);else if(n===4)plane(v);else stopRedGame=redGame.mount(v,s,update,chirp,collection.unlock)
 }
 collection.render();
 showStatus();
}
function save(){
 const n=s.step,[stats,stuff,magic,seat]=s.answers;
 const error=['',Object.values(stats).reduce((x,y)=>x+y,0)!==100&&'Распредели все 100 очков.',stuff.length!==3&&'Выбери три предмета.',magic.length!==2&&'Выбери две способности.',!seat&&'Выбери место в самолёте.'][n];
 if(error){$('err').textContent=error;return}
 const answers=JSON.parse(JSON.stringify(s.answers.slice(0,n).concat(lastSaved().slice(n))));
 if(!demo)queue().push({step:n,name:s.name,answers});
 attempts=0;move(n+1,n<5);sync();
}
$('reset').onclick=()=>{if(confirm(demo?"Начать с нуля?":queue().length?'Есть неотправленные ответы. Удалить их и начать заново?':'Начать новое прохождение? Уже отправленные ответы останутся у организатора.')){s=fresh();warning='';attempts=0;clearTimeout(timerID);persist();render();scrollTo(0,0)}};
// Optional desktop snowfall. Nothing is drawn or scheduled until the button is pressed.
function setupSnow(){
 const desktop=matchMedia('(any-pointer:fine)'),button=$('snow');
 let canvas,ctx,frame,flakes,last=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function crystal(kind){
  const tile=document.createElement('canvas');
  tile.width=tile.height=72;
  const c=tile.getContext('2d');
  c.translate(36,36);
  c.shadowColor='#36bbff';c.shadowBlur=6;
  c.strokeStyle='#e6feff';c.fillStyle='#fff';c.lineWidth=3.6;c.lineCap='round';
  c.beginPath();
  if(kind===0){
   for(let j=0;j<6;j++){
    c.moveTo(0,0);c.lineTo(0,-29);
    c.moveTo(-8,-23);c.lineTo(0,-15);c.lineTo(8,-23);
    c.rotate(Math.PI/3)
   }
   c.stroke()
  }else if(kind===1){
   for(let j=0;j<4;j++){
    c.lineTo(0,-30);c.quadraticCurveTo(3,-3,30,0);c.rotate(Math.PI/2)
   }
   c.fill()
  }else{c.arc(0,0,20,0,Math.PI*2);c.fill()}
  return tile
 }
 function resize(){
  const dpr=Math.min(devicePixelRatio,1.5);
  canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0)
 }
 function draw(t){
  frame=requestAnimationFrame(draw);
  if(t-last<32)return;
  const dt=Math.min(.08,(t-last)/1000)*(reduced.matches?.45:1);
  last=t;
  const w=innerWidth,h=innerHeight;
  ctx.clearRect(0,0,w,h);
  for(const f of flakes){
   f.y+=f.speed*dt;f.phase+=dt*f.sway;
   if(f.y>h+20){f.y=-20;f.x=Math.random()}
   const x=f.x*w+Math.sin(f.phase)*f.drift;
   const alpha=f.alpha*(.87+.13*Math.cos(f.phase*2.7));
   ctx.save();
   ctx.globalAlpha=Math.abs(x-w/2)<Math.min(260,w/2)?alpha*.48:alpha;
   ctx.translate(x,f.y);ctx.rotate(f.phase*.67);
   ctx.drawImage(f.pic,-f.size/2,-f.size/2,f.size,f.size);
   ctx.restore()
  }
 }
 function resume(){
  cancelAnimationFrame(frame);
  if(!document.hidden){last=0;frame=requestAnimationFrame(draw)}
 }
 function toggle(on){
  if(on===Boolean(canvas))return;
  if(on){
   canvas=document.createElement('canvas');
   canvas.id='snowfall';canvas.setAttribute('aria-hidden','true');
   ctx=canvas.getContext('2d');
   if(!ctx){canvas=null;return}
   const sprites=[0,1,2].map(crystal);
   const count=Math.min(145,Math.max(46,Math.round(innerWidth*innerHeight/10900)));
   flakes=Array.from({length:reduced.matches?Math.ceil(count/2):count},(_,i)=>{
    const kind=i%5===0?0:i%5===1?1:2,d=Math.random();
    return {pic:sprites[kind],size:[16,7,3][kind]+d*[16,11,6][kind],
     x:Math.random(),y:Math.random()*innerHeight,phase:Math.random()*Math.PI*2,
     speed:30+54*d,drift:12+Math.random()*36,sway:.53+Math.random()*.7,alpha:.55+.45*d}
   });
   document.body.append(canvas);resize();resume();
   window.addEventListener('resize',resize);
   document.addEventListener('visibilitychange',resume)
  }else{
   cancelAnimationFrame(frame);
   window.removeEventListener('resize',resize);
   document.removeEventListener('visibilitychange',resume);
   canvas.remove();canvas=ctx=flakes=null
  }
  button.setAttribute('aria-pressed',String(on));
  button.title=on?'Выключить снег':'Включить снег';
  button.setAttribute('aria-label',button.title)
 }
 button.onclick=()=>toggle(!canvas);
 desktop.addEventListener('change',()=>{if(!desktop.matches)toggle(false)})
}
render();sync();setupSnow()





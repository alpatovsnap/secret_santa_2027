const $=id=>document.getElementById(id);
const titles=['Создание персонажа','Экстренная эвакуация','Сделка с джинном','Рейс №2027','Красная кнопка'];
const attr={intelligence:'Интеллект',looks:'Физическая привлекательность',luck:'Удача',charisma:'Харизма',money:'Финансовое благополучие',calm:'Психическая стабильность',sleep:'Способность высыпаться'};
const items=['🌯 Шаурма','🐏 Барашек','🪚 Бензопила','🛏️ Подушка','🔴 Красная кнопка','🥃 Бутылка коньяка','📖 Сборник анекдотов 2007 года','🎈 Надувная женщина','🖼️ Икона','🔋 Пауэрбанк','🛍️ Пакет с пакетами','🔮 Неизвестный артефакт'];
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
const storage='santa27-flash-v2-'+(demo?'demo':'play');
let busy=false;
function fresh(){return {id:crypto.randomUUID().replaceAll('-',''),name:'',step:0,version:0,count:0,answers:[Object.fromEntries(Object.keys(attr).map(k=>[k,0])),[],[],null,0]}}
let s;
try{s=JSON.parse(localStorage.getItem(storage))}catch{}
if(!s)s=fresh();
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
 const res=await fetch('https://script.google.com/macros/s/AKfycbyWhT3nfES4LuERJXQRESl5S7Q4S5KI23m_0UUSHTR2C3LCQz7QKH6ASeNHp3wQcIFc/exec',{method:'POST',signal:ctrl.signal,credentials:'omit',body:JSON.stringify({...item,invite,id:session.id,version:session.version})});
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
const frame={'jingle-cover':[840,1260],'lamb-finish':[840,1050],'lamb-icons':[280,280],inventory:[1086,1448],start:[1260,1248],bag:[1254,1254],flight:[909,1731],seats:[1024,1536],end:[1254,1254],'lamb-comic':[1254,1254]};
// Draw an illustration from the original artwork atlas. All controls are native HTML.
function art(file,x,y,w,h,alt='',cls=''){
 const [W,H]=frame[file];
 return '<i class="art '+cls+'" '+(alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"')+' style="aspect-ratio:'+w+'/'+h+';background-image:url('+file+'.webp);background-size:'+W/w*100+'% '+H/h*100+'%;background-position:'+(W===w?0:x/(W-w)*100)+'% '+(H===h?0:y/(H-h)*100)+'%"></i>'
}
const names=['Интеллект','Внешность','Удача','Харизма','Деньги','Спокойствие','Сон'];
const things=['Шаурма','Барашек','Бензопила','Подушка','Красная кнопка','Коньяк','Анекдоты 2007 года','Надувная женщина','Икона','Пауэрбанк','Пакет с пакетами','Неизвестный артефакт'];
const wishIcons=['immortal','wealth','flying','telepathy','teleport','past'];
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
function story(n){
 const [stats,bag,wishes,seat]=s.answers;
 const best=Object.values(stats).indexOf(Math.max(...Object.values(stats)));
 const comments=['Умнее меня. Неприятно.','Сканер попросил твой номер.','Лотерейный билет купишь на обратном пути.','Тебя уже выбрали старостой.','Даже у меня столько нет.','Почему так спокойно?!','Я тоже хочу высыпаться.'];
 const packed=bag.includes(2)?'Барашек прошёл как ручная кладь. Рога — за доплату.':'Барашка с собой не взяли. Он надел галстук и прошёл как член экипажа.';
 const magic=wishes.includes(3)?'Летать ты теперь умеешь. Но тащить на животе Санту и барашка двенадцать часов?':wishes.includes(5)?'Телепортация сработала. Одежда улетела в Пензу.':'Санта спросил, как теперь попасть домой.';
 const flight=['Бабушка выдала два яйца и назначила тебя вторым пилотом.','Клоун написал в блокноте «Пора» и указал на кабину.','Тебе в 14 лет очень хочется узнать, сколько ты зарабатываешь.','Гусь протянул тебе посадочный талон. На обороте нацарапано «А барашек умеет летать?»','Твоя копия уже взяла на твоё имя кредит.','Пилот дочитал инструкцию и тихо пересел к окну.','Телепат говорит, что ты уже знаешь, что сейчас случится.','Дед Мороз просит не трогать ничего красного.'];
 return [
 ['Осторожно, рога!', 'Главный талант — '+names[best].toLowerCase()+'. '+comments[best], 'Пока Санта печатал твой портрет, барашек зацепил провод рогом и выдернул вилку. Вместо портрета на экране замигало «Конец света». До взрыва Земли — 60 секунд!', 'Собрать вещи'],
 ['Лишний багаж',packed+' В чемодане Санты он нашёл лампу и протёр её носком.', '«У вас два желания, — зевнул джинн. — Мелкий шрифт я бы на вашем месте прочитал».','Загадать'],
 ['Рейс домой',magic,'«Ну ладно, самолёт за мой счёт», — сказал джинн. Барашек поправил очки и предъявил права на трактор. Его взяли пилотом.','Выбрать место'],
 ['Говорит капитан!',flight[seat-1], '«Ме-е-ягкой посадки!» — объявил барашек. В кабине загорелась кнопка. '+(bag.includes(5)?'Погоди. Это же твоя кнопка из багажа!':'На ней мелко написано «Премия за риск».') ,'К кнопке']
 ][n-2]
}
function scene(v,n){
 const [title,p1,p2,go]=story(n),i=n-2;
 v.innerHTML='<div class="story"><div style="position:relative">'+art('lamb-comic',3+i%2*627,3+Math.floor(i/2)*627,621,621)+'<h1 class="heading">'+title+'</h1></div><div class="bubble"><p>'+p1+'</p><p>'+p2+'</p></div></div>';
 controls(go,()=>move(n),()=>move(n-1))
}
function start(v){
 v.innerHTML=art('jingle-cover',0,0,840,1260,'Полный джингл беллс 2027. Санта и барашек в очках с рыжей бородой у сканера личности')+'<div class="paper"><h1>Кто ты на самом деле?</h1>Санта собрал сканер личности.<br>Барашек вызвался его испытать. На тебе.<br><input id="name" aria-label="Имя или псевдоним" placeholder="Имя или псевдоним" autocomplete="off" maxlength="60"></div>';
 const name=$('name');name.value=s.name;
 const go=()=>{s.name=name.value.trim();if(!s.name){$('err').textContent='Введи имя или псевдоним.';name.focus();return}move(1)};
 controls('Начать тест',go);
 name.oninput=()=>{$('err').textContent=''};name.onkeydown=e=>{if(e.key==='Enter')go()};
}
function stats(v,a){
 v.className='stats';
 v.innerHTML=art('start',634,60,620,326,titles[0])+'<div class="strip">Распредели 100 очков</div><div id="hint" class="count" aria-live="polite"></div><div id="body"></div>';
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
function choose(v,n,a){
 const bag=n===2,limit=bag?3:2;
 v.innerHTML=art('bag',bag?4:631,60,619,252,titles[n-1])+'<div class="strip">'+(bag?'Возьми с собой три предмета':'Выбери два желания')+'</div><div id="hint" class="count" aria-live="polite"></div><div id="body" class="'+(bag?'grid':'stack')+'"></div>';
 const count=()=>hint(a.length+' из '+limit);
 (bag?things:labels).forEach((label,i)=>{
 const id=i+1,b=button($('body'),'',()=>{
 if(a.includes(id))a.splice(a.indexOf(id),1);else if(a.length<limit)a.push(id);else{$('err').textContent='Сначала сними один из выбранных вариантов.';return}
 selected(b,a.includes(id));count();update()
 },bag?'tile':'wish');
 b.innerHTML=bag?(i===1?art('lamb-icons',0,0,280,280):art('inventory',362*(i%3),362*Math.floor(i/3),362,362))+'<b>'+label+'</b>':'<img class="wish-icon" alt="" src="icons/'+wishIcons[i]+'.webp"><div>'+label+'<small>'+catches[i]+'</small></div>';
 b.title=bag?items[i].slice(items[i].indexOf(' ')+1):powers[i];b.setAttribute('aria-label',b.title);selected(b,a.includes(id))
 });count()
}
function plane(v){
 v.innerHTML=art('flight',4,75,901,210,titles[3])+'<div class="strip">Лететь 12 часов. Где сядешь?<small>Нажми на пассажира для подробностей.<br>Выбери номер между соседями. Всего 8 рядов.</small></div><div id="body" class="plane"></div>';
 function seat(){v.querySelectorAll('.seat').forEach(b=>selected(b,+b.textContent===s.answers[3]));$('nav').lastChild.textContent=s.answers[3]?'Место '+s.answers[3]+' · Далее':'Дальше'}
 for(let i=0;i<8;i++){
 const row=document.createElement('div');row.className='pair';$('body').append(row);
 function person(j){
 const pic=i<4?art('flight',j*539,[406,733,1019,1306][i],370,[270,227,227,223][i]):art('seats',j*574,(i-4)*384+2,450,373);
 const k=i*2+j;
 const b=button(row,'',()=>{$('portrait').innerHTML=pic;$('who').textContent=people[k][0];$('desc').textContent=people[k][1];$('dialog').showModal()},'person');
 b.innerHTML=pic+'<b>'+passengers[k]+'</b>';b.setAttribute('aria-label',people[k][0])
 }
 person(0);const b=button(row,String(i+1),()=>{s.answers[3]=i+1;seat();update()},'seat');b.setAttribute('aria-label','Место '+(i+1));person(1)
 }seat()
}
function press(v){
 v.innerHTML=art('end',4,62,619,281,'Красная кнопка. Каждое нажатие приносит 100 000 рублей, но один случайный человек тебя возненавидит.')+'<div class="console">'+art('end',4,343,619,466)+'<button id="red" aria-label="Нажать красную кнопку"></button></div><div class="machine"><div id="sum" aria-live="polite"></div><div class="scores"><div>Нажатий<b id="clicks"></b></div><div>Новых врагов<b id="enemies"></b></div></div><div id="quip"></div></div>';
 const money=()=>{const c=s.answers[4];$('sum').textContent=(c*100000).toLocaleString('ru-RU')+' ₽';$('sum').style.fontSize=c>999?'6.5cqw':'';$('clicks').textContent=$('enemies').textContent=c;
 $('quip').textContent=!c?'Можно уйти с нулём':c===1?'Санта молча убрал тебя из друзей.':c<5?'Барашек нервно теребит бороду.':c<10?'У врагов уже есть общий чат.':'Они выбирают дату корпоратива.'};
 $('red').onclick=()=>{s.answers[4]++;chirp(330,.22,67);money();update()};money()
}
function end(v){
 const c=s.answers[4];
 v.innerHTML=art('end',631,64,619,173,'Ответы получены','titleArt').replace('<i ','<i id="endTitle" hidden ')+'<div id="unsent" class="strip"></div>'+art('lamb-finish',0,0,840,1050,'Санта и барашек с конвертом')+'<div class="strip"><span id="finalName"></span>сканер снова работает!<small>'+(c?'На первые сто тысяч барашек купил удлинитель.':'Барашек сдал кнопку в ломбард и купил удлинитель.')+' Всё это время Санта мог просто включить сканер в соседнюю розетку.</small><p style="margin-top:2cqw">Результат узнаешь 31 декабря</p></div><div id="receipt" role="status"></div>';
 $('finalName').textContent=s.name.slice(0,24)+', ';$('finalName').style.overflowWrap='anywhere'
}
function render(){
 const n=s.step,v=$('view'),nav=$('nav'),a=s.answers[n-1];
 $('pos').textContent=n===0?'':n===6?'Финал':n+' из 5';
 nav.replaceChildren();v.className='';$('err').textContent='';$('copy').hidden=true;$('note').textContent='';
 $('reset').hidden=!n;
 $('mode').textContent=demo?'Демоверсия · без отправки':!n?'Ответы сохраняются на устройстве и в Google Таблице организатора.':'Полный джингл беллс · 2027';
 if(!n)start(v);else if(n===6)end(v);else if(s.story)scene(v,n);
 else{
 controls(n===5?'Завершить':'Дальше',save,()=>move(n-1));
 if(n===1)stats(v,a);else if(n===2||n===3)choose(v,n,a);else if(n===4)plane(v);else press(v)
 }
 showStatus();
 const f=[['lamb-comic'],['bag','inventory','lamb-icons'],[],['flight','seats'],['end','lamb-finish'],[]][n]||[];for(const image of f){const preload=new Image();preload.src=image+'.webp'}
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
render();sync()




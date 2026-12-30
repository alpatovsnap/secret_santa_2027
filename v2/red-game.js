// Only the fifth answer and the current playthrough's speed flags are used here.
const redGame=(()=>{
const story={
 0:'Пока тебя все любят. Ну, почти.',
 1:'Санта удалил тебя из друзей.',
 2:'Барашек задумался.',
 3:'Третий человек даже не был с тобой знаком.',
 4:'Один из них — сотрудник техподдержки. Удачи.',
 5:'Твои враги создали общий чат.',
 6:'Чат назвали «Без него».',
 7:'Появилась аватарка чата. Это твоя неудачная фотография.',
 8:'Кто-то скинул ещё 47 фотографий.',
 9:'Они обсуждают, как давно ты всех бесишь.',
 10:'Первый миллион! В чате закрепили твой домашний адрес.',
 11:'Кто-то предложил встретиться вживую.',
 12:'Создали опрос, кому когда удобно.',
 13:'Удивительно, но всем удобно.',
 14:'Они забронировали столик.',
 15:'Два человека из чата начали встречаться.',
 16:'Тебя обсуждают уже значительно реже.',
 17:'У них появились свои локальные мемы.',
 18:'Барашек попросил ссылку на чат.',
 19:'Барашек выключил уведомления при тебе.',
 20:'Они едут на шашлыки. Тебя не позвали.',
 21:'Барашек тоже едет на шашлыки. Смелое решение.',
 22:'Барашек уточнил, из чего будут шашлыки.',
 23:'Барашек вернулся.',
 24:'Кажется, он что-то понял.',
 25:'Твои враги зарегистрировали общественную организацию.',
 30:'У них появился логотип. Дизайнер сделал бесплатно. Из личных убеждений.',
 35:'Начался сбор членских взносов.',
 40:'Они собрали больше денег, чем ты заработал.',
 45:'У организации появился первый корпоративный мерч.',
 50:'Открыт первый региональный филиал в Пензе.',
 55:'Второй филиал открыли в Заречном. Как они туда попали?',
 60:'Барашка назначили пресс-секретарём.',
 65:'У них появился собственный подкаст. Первый выпуск про тебя идёт 4 часа.',
 70:'Вышла вторая часть первого выпуска.',
 75:'Они арендовали офис. В твоём доме.',
 80:'В организации появился отдел кадров.',
 85:'Тебе отказали в трудоустройстве. Ты даже не откликался.',
 90:'Они подали заявку на регистрацию политической партии.',
 95:'Партия неожиданно лидирует в опросах.',
 100:'Поздравляем! Основана Народная Республика Твоих Врагов.',
 110:'Барашек избран президентом.',
 120:'Принята Конституция. Статья первая — ты чмо.',
 130:'Утверждён государственный гимн. Там есть мат.',
 140:'Появилась национальная валюта — ненависть.',
 150:'Курс ненависти к рублю стабильно растёт.',
 175:'Тебе отказали в выдаче визы.',
 200:'Открыто посольство в Пензе.',
 225:'В школах появился предмет «Почему ты такой».',
 250:'По этому предмету уже вышло три тома учебника.',
 275:'Первый ученик получил двойку за попытку тебя оправдать.',
 300:'Барашек переизбран на второй срок.',
 350:'В стране введена четырёхдневная рабочая неделя.',
 400:'Средняя зарплата превысила твою.',
 450:'Ты начал интересоваться программой получения гражданства.',
 500:'Тебе снова отказали.',
 550:'Республика впервые выиграла Евровидение.',
 600:'Уровень счастья населения достиг 99%.',
 650:'Оставшийся 1% составляют люди, которые до сих пор тебя помнят.',
 700:'Барашек обнулил сроки.',
 750:'В столице открыли памятник неизвестному хейтеру.',
 800:'Республика полностью перешла на возобновляемые источники ненависти.',
 900:'Учёные доказали, что ты мог просто не нажимать кнопку.',
 1000:'Первый космонавт республики вышел на орбиту. Передал, что ты всё ещё бесишь.',
 1100:'Запущен спутник. Теперь тебя видно даже из космоса.',
 1250:'На Луне обнаружены следы твоих врагов.',
 1500:'На Луне построена первая колония.',
 1750:'Луна отменила с тобой дипломатические отношения.',
 2000:'Республика начала терраформирование Марса.',
 2500:'Температура, кислород и все девять океанов. А ты всё ещё здесь.',
 3000:'На Марсе вырос первый урожай картошки.',
 3500:'Марсиане требуют независимости. Тебя они тоже не любят.',
 4000:'Установлен первый контакт с внеземной цивилизацией.',
 4500:'Инопланетянам скинули твою фотографию.',
 5000:'Создана Межгалактическая коалиция против тебя.',
 6000:'Изобретена машина времени.',
 7000:'Твои враги отправились в прошлое.',
 8000:'Они пытаются убедить разработчика не добавлять эту кнопку.',
 9000:'Разработчик отказался. Ему самому интересно, когда ты остановишься.',
 9999:'Осталось одно нажатие. Как думаешь, оно того стоит?',
 10000:'Ты заработал миллиард. Твои враги создали новую Вселенную. Тебя туда не взяли.',
 10001:'Серьёзно? Я же уже написал концовку.'
};
const eggs={
 27:'27 врагов на пороге 2027 года. Красиво.',
 33:'Началась распродажа ненависти. Три по цене трёх.',
 42:'Ответ на главный вопрос жизни, Вселенной и всего такого. «Сколько людей тебя ненавидят?»',
 58:'Пензенская область официально присоединилась к чату.',
 67:'SIX SEVEEEEEN! Барашек снова начал делать это копытами.',
 69:'Найс. Даже враги согласны.',
 99:'У тебя 99 проблем. И кнопка — одна из них.',
 101:'Один враг пришёл с далматинцами.',
 111:'Загадай желание. Хотя с желаниями у тебя уже были проблемы.',
 228:'Барашек попросил тебя вести себя естественно.',
 300:'Барашек переизбран! «ЭТО СПАРТА!» — крикнул он и скинул тебя из общего чата.',
 404:'Ошибка 404. Друзья не найдены.',
 420:'Враги что-то обсуждали, но забыли что.',
 500:'В визе снова отказали. Internal Server Error. Даже сервер тебя ненавидит.',
 666:'В чат зашёл администратор. Очень древний.',
 777:'Джекпот! Ты выиграл ещё одного врага.',
 911:'Ты позвонил в службу спасения. Там поднял трубку твой враг №384.',
 1024:'Поздравляем, у тебя один киловраг.',
 1337:'Барашек сменил ник на xXx_BAPAWEK_1337_xXx.',
 1988:'Барашек ищет смысл в этом числе. Его нет.',
 2007:'Верните мой 2007-й. Враги поставили грустный статус в аське.',
 2027:'С Новым годом! Ты вообще помнишь, зачем проходишь этот тест?',
 8008:'Переверни калькулятор. Ладно, не надо.'
};
const milestones=Object.keys(story).map(Number).reverse();
const channels=[
 [0,'Довольный барашек'],[5,'Враги собираются в общем чате'],[20,'Пикник врагов'],[50,'Митинг против красной кнопки'],
 [100,'Барашек-президент'],[500,'Столица республики'],[1000,'Запуск ракеты'],[2000,'Колония на Марсе'],
 [5000,'Межгалактический совет'],[10000,'Новая Вселенная']
];
const exits=[
 [10000,'Выйти из матрицы'],[1000,'Верните мне жизнь'],[500,'Мне нужна помощь'],
 [100,'Остановите меня'],[50,'Я всё осознал'],[10,'Пожалуй, достаточно'],[1,'Хватит'],[0,'Я хороший человек']
];
const speed=[
 [10,2000,2,'Эй, полегче! Это не кликер!'],
 [30,5000,0,'Хотя, видимо, теперь кликер.'],
 [100,15000,1,'Барашек подозревает, что ты тестировщик.'],
 [200,30000,2,'Ты что, автокликер скачал?']
];
const idle=[
 [5,0,'Ну?'],[10,1,'Ты там моральную дилемму решаешь?'],
 [20,0,'Один человек… Два человека… Три человека…'],
 [30,1,'Можешь просто закончить. Это бесплатно.'],
 [60,2,'За это время Земля уже должна была взорваться.'],
 [120,3,'Мы пока чай поставили.'],[300,3,'Если ты уснул, то твои характеристики сна были весьма оптимистичны.']
];
const rubles=new Intl.NumberFormat('ru-RU');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function mount(v,session,update,chirp,onEgg=()=>{}){
 const byId=id=>document.getElementById(id);
 const finish=byId('nav').lastElementChild;
 finish.classList.add('cash-out');
 finish.title='Завершить тест';
 v.className='clicker';
 v.innerHTML=`
 <div class="red-banner" role="img" aria-label="Красная кнопка"></div>
 <div class="red-rules">За нажатие ты получишь <strong>100 000 ₽</strong>.<br>Один случайный человек тебя возненавидит.</div>
 <div class="console">
   <div class="screen">
    <div id="broadcast" role="img"></div>
    <canvas id="static-tv" width="160" height="80" hidden aria-hidden="true"></canvas>
    <div class="six-seven" hidden aria-hidden="true"><b>6</b><b>7</b></div>
    <div id="presenter" hidden><span id="remark" role="status"></span><i aria-hidden="true"></i></div>
   </div>
   <button id="red" aria-label="Нажать красную кнопку"></button>
 </div>
 <div class="machine">
  <div id="sum" aria-live="polite"></div>
  <div class="scores"><div>Нажатий<b id="clicks"></b></div><div>Новых врагов<b id="enemies"></b></div></div>
  <div id="quip"></div>
 </div>`;
 const red=byId('red'),screen=byId('broadcast'),noise=byId('static-tv'),ram=byId('presenter');
 const quip=byId('quip'),numbers=v.querySelector('.six-seven');
 const taps=[];
 let channel=-1,hideTimer,idleTimer,numberTimer,frame,sceneTimer,idleStart;
 // Small monochrome noise buffer. Only the monitor animates, never the controls.
 function changeChannel(index){
  const first=channel<0;
  channel=index;
  const late=index>=4,cell=late?index-4:index;
  screen.style.backgroundImage=late?'url(cosmos39.webp)':'url(tv39.webp)';
  screen.style.backgroundSize=late?'200% 300%':'200% 200%';
  screen.style.backgroundPosition=(cell%2*100)+'% '+(Math.floor(cell/2)*(late?50:100))+'%';
  screen.setAttribute('aria-label',channels[index][1]);
  if(first||motion.matches)return;
  cancelAnimationFrame(frame);
  clearTimeout(sceneTimer);
  const ctx=noise.getContext('2d');
  if(!ctx)return;
  const pixels=ctx.createImageData(noise.width,noise.height),start=performance.now();
  function tune(){
   const age=performance.now()-start;
   if(age>=240){noise.hidden=true;return}
   for(let p=0;p<pixels.data.length;p+=4){
    const value=40+Math.floor(Math.random()*174);
    pixels.data[p]=pixels.data[p+1]=pixels.data[p+2]=value;
    pixels.data[p+3]=255
   }
   ctx.putImageData(pixels,0,0);
   ctx.fillStyle='#ddf5ff99';
   ctx.fillRect(0,age/3,noise.width,3);
   noise.style.opacity=String(.88*(1-age/240));
   frame=requestAnimationFrame(tune)
  }
  noise.hidden=false;tune();
  // Also remove the overlay if animation frames are paused in a background tab.
  sceneTimer=setTimeout(()=>{noise.hidden=true},260)
 }
 function display(count){
  const stage=channels.reduce((current,[min],i)=>count>=min?i:current,0);
  if(channel!==stage)changeChannel(stage);
  const sum=byId('sum');
  sum.textContent=rubles.format(count*100000)+' ₽';
  sum.style.fontSize=count>=1000000?'5.8cqw':count>=10000?'7cqw':'8.4cqw';
  byId('clicks').textContent=byId('enemies').textContent=count;
  const line=eggs[count]||story[milestones.find(n=>n<=count)];
  if(eggs[count])onEgg('r'+count);
  if(quip.textContent!==line){
   quip.textContent=line;
   quip.classList.toggle('long',line.length>62);
   quip.classList.toggle('egg',!!eggs[count])
  }
  const label=exits.find(([min])=>count>=min)[1];
  if(finish.textContent!==label){
   finish.textContent=label;
   finish.classList.toggle('wide',label.length>15)
  }
 }
 function showRam(face,message,kind){
  ram.dataset.kind=kind;
  ram.lastElementChild.style.backgroundPosition=(face%2*100)+'% '+(face>1?100:0)+'%';
  byId('remark').textContent=message;
  ram.hidden=false
 }
 function hideRam(){ram.hidden=true;ram.removeAttribute('data-kind')}
 function armIdle(i=0){
  if(i>=idle.length||document.hidden)return;
  const [seconds,face,message]=idle[i];
  idleTimer=setTimeout(()=>{
   if(document.hidden)return;
   showRam(face,message,'idle');
   armIdle(i+1)
  },Math.max(0,idleStart+seconds*1000-performance.now()))
 }
 function resetIdle(){
  clearTimeout(idleTimer);
  if(ram.dataset.kind==='idle')hideRam();
  idleStart=performance.now();armIdle()
 }
 function recordTap(){
  const now=performance.now();
  taps.push(now);
  if(taps.length>200)taps.shift();
  // A sliding window for each threshold. Flags survive reloads but are not part of answers.
  speed.forEach(([n,ms,face,message],i)=>{
   const flag=1<<i;
   if((session.speedFlags&flag)||taps.length<n||now-taps[taps.length-n]>ms)return;
   session.speedFlags=(session.speedFlags||0)|flag;
   clearTimeout(hideTimer);
   showRam(face,message,'speed');
   hideTimer=setTimeout(hideRam,3000)
  })
 }
 function tabChange(){
  taps.length=0;
  clearTimeout(hideTimer);hideRam();resetIdle()
 }
 red.onclick=()=>{
  const count=++session.answers[4];
  if(count===1)warm('cosmos39.webp');
  resetIdle();recordTap();display(count);chirp(330,.22,67);
  if(count===67){
   numbers.hidden=false;
   numberTimer=setTimeout(()=>{numbers.hidden=true},2100)
  }
  update()
 };
 document.addEventListener('visibilitychange',tabChange);
 display(session.answers[4]);resetIdle();
 return ()=>{
  document.removeEventListener('visibilitychange',tabChange);
  [hideTimer,idleTimer,numberTimer,sceneTimer].forEach(clearTimeout);
  cancelAnimationFrame(frame)
 }
}
return {mount};
})();

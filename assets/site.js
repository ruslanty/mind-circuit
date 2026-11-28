(()=>{
  const langs=['en','ru','lv'],key='mvm.lang';
  const metadata={
    home:{
      en:['MIND CIRCUIT — Play. Learn. Outthink.','Explore six interactive experiments in classical AI: prediction, logic, learning, classification and strategic search.'],
      ru:['MIND CIRCUIT — классический искусственный интеллект','Шесть интерактивных экспериментов: предсказание, логика, обучение, классификация и поиск ходов.'],
      lv:['MIND CIRCUIT — klasiskais mākslīgais intelekts','Seši klasiskā MI eksperimenti: prognozēšana, loģika, mācīšanās, klasifikācija un gājienu meklēšana.']
    },
    'predict-me':{
      en:['Predict Me — Markov chains | MIND CIRCUIT','Test whether Markov chains and online learning can predict your next choice in this browser-based classical AI experiment.'],
      ru:['Predict Me — цепи Маркова | MIND CIRCUIT','Проверь, смогут ли цепи Маркова и онлайн-обучение предсказать твой следующий выбор. Эксперимент работает в браузере.'],
      lv:['Predict Me — Markova ķēdes | MIND CIRCUIT','Pārbaudi, vai Markova ķēdes un mācīšanās tiešsaistē spēj paredzēt tavu nākamo izvēli. Eksperiments darbojas pārlūkā.']
    },
    deduction:{
      en:['Deduction — logical reasoning | MIND CIRCUIT','Investigate a case alongside a classical AI assistant using evidence, constraints and information gain.'],
      ru:['Deduction — логический вывод | MIND CIRCUIT','Расследуй дело вместе с классическим ИИ-ассистентом, выбирая улики по их полезности и стоимости.'],
      lv:['Deduction — loģiskā spriešana | MIND CIRCUIT','Izmeklē lietu kopā ar klasiskā MI asistentu, izvēloties pierādījumus pēc to lietderības un izmaksām.']
    },
    hunter:{
      en:['Hunter — Q-learning | MIND CIRCUIT','Escape a pursuer that learns with tabular Q-learning in this browser-based game.'],
      ru:['Hunter — обучение с подкреплением | MIND CIRCUIT','Сбеги от преследователя, который обучается с помощью табличного Q-learning. Игра работает в браузере.'],
      lv:['Hunter — pastiprinātā mācīšanās | MIND CIRCUIT','Izbēdz no vajātāja, kas mācās ar tabulāru Q-learning. Spēle darbojas pārlūkā.']
    },
    classifier:{
      en:['Classifier — K-nearest neighbors | MIND CIRCUIT','Draw an object and test K-nearest neighbors on Google Quick, Draw! examples, including held-out samples.'],
      ru:['Classifier — метод ближайших соседей | MIND CIRCUIT','Нарисуй предмет и проверь метод ближайших соседей на рисунках Google Quick, Draw!, включая контрольные примеры.'],
      lv:['Classifier — k tuvāko kaimiņu metode | MIND CIRCUIT','Uzzīmē priekšmetu un pārbaudi k tuvāko kaimiņu metodi ar Google Quick, Draw! attēliem, tostarp testa piemēriem.']
    },
    five:{
      en:['Five — Regret Matching+ | MIND CIRCUIT','Play a five-gesture game against a classical opponent that adapts with Regret Matching+.'],
      ru:['Five — адаптивная стратегия | MIND CIRCUIT','Сыграй в игру с пятью жестами против классического соперника, который адаптируется с помощью Regret Matching+.'],
      lv:['Five — adaptīva stratēģija | MIND CIRCUIT','Spēlē piecu žestu spēli pret klasisku pretinieku, kas pielāgojas ar Regret Matching+.']
    },
    tactics:{
      en:['Tactics — Minimax and Alpha-Beta | MIND CIRCUIT','Play 6×6 Reversi against a Minimax opponent and review its searched moves and Alpha-Beta pruning.'],
      ru:['Tactics — поиск ходов | MIND CIRCUIT','Сыграй в реверси 6×6 против Minimax и изучи перебранные ходы и отсечения Alpha-Beta.'],
      lv:['Tactics — gājienu meklēšana | MIND CIRCUIT','Spēlē 6×6 Reversi pret Minimax un apskati meklētos gājienus un Alpha-Beta atzarojumu atmešanu.']
    }
  };
  const allowed=l=>langs.includes(l);
  function read(){try{const p=new URLSearchParams(location.search).get('lang');if(allowed(p))return p;const s=localStorage.getItem(key);if(allowed(s))return s}catch{}return null}
  window.siteLanguage=read;
  function update(l){
    if(!allowed(l))l='en';
    try{localStorage.setItem(key,l)}catch{}
    const page=document.body.dataset.experiment||'home',copy=metadata[page]?.[l]||metadata[page]?.en;
    if(copy){document.title=copy[0];document.querySelector('meta[name="description"]')?.setAttribute('content',copy[1]);}
    document.querySelectorAll('[data-site-link]').forEach(a=>{let u=new URL(a.getAttribute('href'),document.baseURI);u.searchParams.set('lang',l);a.href=u.href});
    document.querySelectorAll('[data-site-label="catalog"]').forEach(a=>a.textContent={en:'All experiments',ru:'Все эксперименты',lv:'Visi eksperimenti'}[l]);
    document.querySelectorAll('.site-lang [data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===l)));
  }
  window.siteUpdate=update;
  document.addEventListener('click',e=>{const b=e.target.closest('.site-lang [data-lang]');if(b){update(b.dataset.lang);try{const u=new URL(location.href);u.searchParams.set('lang',b.dataset.lang);history.replaceState(null,'',u.href)}catch{}}},true);
  if(read())update(read());
})();

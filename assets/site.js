(()=>{
  const langs=['en','ru','lv'],key='mvm.lang';
  const metadata={
    "home":{
      en:["MIND CIRCUIT — Interactive Classical AI Experiments","Play six interactive experiments in classical AI. Explore prediction, logical reasoning, Q-learning, drawing recognition and game search in your browser."],
      ru:["MIND CIRCUIT — интерактивные эксперименты с классическим ИИ","Шесть интерактивных экспериментов с классическим ИИ: предсказание поведения, логический вывод, обучение, распознавание рисунков и поиск ходов."],
      lv:["MIND CIRCUIT — interaktīvi klasiskā MI eksperimenti","Seši interaktīvi klasiskā MI eksperimenti: uzvedības prognozēšana, loģiskā spriešana, mācīšanās, zīmējumu atpazīšana un gājienu meklēšana."]
    },
    "predict-me":{
      en:["Predict Me — AI Prediction Game | MIND CIRCUIT","Can AI predict your next move? Choose shapes and test an adaptive predictor based on Markov chains. See which patterns it learns over time."],
      ru:["Predict Me — предсказание ходов с помощью ИИ | MIND CIRCUIT","Выбирай фигуры и проверяй, сможет ли ИИ предсказать твой следующий ход. Наблюдай, какие закономерности обнаруживают цепи Маркова."],
      lv:["Predict Me — MI gājienu prognozēšanas spēle | MIND CIRCUIT","Izvēlies figūras un pārbaudi, vai MI spēj paredzēt tavu nākamo gājienu. Vēro, kādas likumsakarības atklāj Markova ķēdes."]
    },
    "deduction":{
      en:["Deduction — Detective Logic Game vs AI | MIND CIRCUIT","Solve a mystery against an AI detective. Choose evidence, eliminate suspects and compare your investigation with an information gain algorithm."],
      ru:["Deduction — детективная логическая игра против ИИ | MIND CIRCUIT","Раскрой дело быстрее ИИ. Изучай улики, исключай подозреваемых и сравнивай свои решения с алгоритмом, оценивающим полезность информации."],
      lv:["Deduction — detektīvspēle pret MI | MIND CIRCUIT","Atklāj vainīgo ātrāk par MI. Izvēlies pierādījumus, izslēdz aizdomās turamos un salīdzini savu izmeklēšanu ar informācijas ieguvuma algoritmu."]
    },
    "hunter":{
      en:["Hunter — AI Chase Game with Q-Learning | MIND CIRCUIT","Collect energy and escape an AI hunter in a maze. See how reinforcement learning and a Q-table change the opponent's decisions across matches."],
      ru:["Hunter — погоня с Q-learning | MIND CIRCUIT","Собери энергию и сбеги от ИИ-охотника в лабиринте. Наблюдай, как обучение с подкреплением меняет его решения от матча к матчу."],
      lv:["Hunter — MI vajāšanas spēle ar Q-learning | MIND CIRCUIT","Savāc enerģiju un izbēdz no MI mednieka labirintā. Vēro, kā pastiprinātā mācīšanās un Q-tabula maina pretinieka lēmumus."]
    },
    "classifier":{
      en:["Classifier — AI Drawing Recognition | MIND CIRCUIT","Draw an object and see what AI recognises using K-nearest neighbors. Inspect real Quick, Draw! examples and teach the classifier your own drawings."],
      ru:["Classifier — распознавание рисунков с помощью ИИ | MIND CIRCUIT","Нарисуй предмет и узнай, как ИИ распознаёт его методом ближайших соседей. Изучай примеры Quick, Draw! и обучай классификатор своим рисункам."],
      lv:["Classifier — zīmējumu atpazīšana ar MI | MIND CIRCUIT","Uzzīmē priekšmetu un uzzini, kā MI to atpazīst ar k tuvāko kaimiņu metodi. Apskati Quick, Draw! piemērus un apmāci klasifikatoru ar saviem zīmējumiem."]
    },
    "five":{
      en:["Rock Paper Scissors Lizard Spock vs AI — MIND CIRCUIT","Play rock, paper, scissors, lizard, Spock online against an adaptive AI. Challenge its Regret Matching+ strategy over 25 rounds and see how it learns."],
      ru:["Камень, ножницы, бумага, ящерица, Спок против ИИ | MIND CIRCUIT","Играй онлайн в камень, ножницы, бумагу, ящерицу, Спока против адаптивного ИИ. Проверь свою стратегию за 25 раундов и наблюдай за Regret Matching+."],
      lv:["Akmens, šķēres, papīrs, ķirzaka, Spoks pret MI | MIND CIRCUIT","Spēlē akmens, šķēres, papīrs, ķirzaka, Spoks tiešsaistē pret adaptīvu MI. Pārbaudi savu stratēģiju 25 raundos un vēro Regret Matching+ darbībā."]
    },
    "tactics":{
      en:["Tactics — Play Reversi vs AI | MIND CIRCUIT","Play 6×6 Reversi online against AI. Explore Minimax and Alpha-Beta pruning, compare possible moves and inspect the opponent's simulated responses."],
      ru:["Tactics — играть в реверси против ИИ | MIND CIRCUIT","Играй в реверси 6×6 онлайн против ИИ. Изучай Minimax, альфа-бета-отсечения, оценки ходов и просчитанные ответы соперника."],
      lv:["Tactics — spēlē Reversi pret MI | MIND CIRCUIT","Spēlē 6×6 Reversi tiešsaistē pret MI. Izpēti Minimax un alfa-beta atzarošanu, gājienu vērtējumus un pretinieka simulētās atbildes."]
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

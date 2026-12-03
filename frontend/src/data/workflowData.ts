export interface WorkflowStage {
  id: string
  title: string
  duration: string
  aiRole: string
  humanRole: string
  promptSample: string
  aiMistake: string
  humanFix: string
}

export const WORKFLOW_TOOLS = [
  {
    category: 'Среда, модель и скиллы',
    items: [
      'Antigravity IDE + Gemini 4 Hydrogen (Medium)',
      'Modern Web Guidance (доступность WCAG, prefers-reduced-motion, touch-action, GPU clip-path)',
      'Mobbin MCP (подключён, на вызове вернул Forbidden — зафиксировано честно)',
      'Chrome DevTools Plugin (браузерный QA и проверка вёрстки)',
    ],
  },
  {
    category: 'Визуальный, 3D и деплой-стек',
    items: [
      'Three.js + @react-three/fiber + @react-three/drei (мягкие MeshDistortMaterial сферы)',
      'GSAP ScrollTrigger (scrub: 1 на 760vh-треке на ПК + scroll-reveal на мобильных)',
      'Lenis (инерционный скролл) + Motion (spring-линза) + Canvas 2D (FinaleWave)',
      'Типографика Unbounded + Manrope + JetBrains Mono, GitHub Actions CI и Docker (linux/arm64)',
    ],
  },
]

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'backend',
    title: '01. Go API + PostgreSQL + embed.FS',
    duration: '~20 мин',
    aiRole: 'Проектирование Go 1.26 сервера (chi + pgxpool), SQL-миграций, OG-генерации (/og.svg) и встраивания статики через embed.FS.',
    humanRole: 'Контроль безопасности (секреты только в env DATABASE_URL), fallback на in-memory хранилище и выбор лёгкого контейнера без лишних зависимостей.',
    promptSample:
      'Спроектируй Go API на chi + pgx/v5 с автомиграцией таблицы sessions, агрегацией статистики и раздачей собранного React через embed.FS.',
    aiMistake:
      'При инициализации фронтенда Vite в PowerShell создался vanilla-шаблон, а TypeScript 7 ругался на устаревший baseUrl.',
    humanFix:
      'Доустановлены react, react-dom, @vitejs/plugin-react, очищен tsconfig.json и добавлены типы vite/client.',
  },
  {
    id: 'pivot',
    title: '02. Эволюция концепции: к открытому холсту',
    duration: '~45 мин',
    aiRole: 'Реализация нескольких итераций: от статичных карточек к приклеенному 760vh-треку с GSAP ScrollTrigger (scrub: 1) и сменой палитры по главам.',
    humanRole: 'Жёсткий визуальный ревью каждой итерации: отказ от «коробочных» карточек, резкого 3D Bloom и мелкого шрифта; подбор цветовых пар для каждой сцены.',
    promptSample:
      'Убери все карточки, сделай открытый холст как на lusion.co, добавь плавный Preloader, уникальные цвета для каждой главы и смену цвета всей страницы от шторки.',
    aiMistake:
      'В ранних версиях экраны накладывались друг на друга, 3D-скульптура резала глаза, а внутри модальных окон не работал скролл из-за Lenis.',
    humanFix:
      'Сведена единая мастер-шкала GSAP без перекрытий, 3D заменено на мягкие матовые сферы, а на модалки добавлен data-lenis-prevent.',
  },
  {
    id: 'branching',
    title: '03. Ветвящаяся майнд-карта и Финал',
    duration: '~40 мин',
    aiRole: 'Связка всех глав в единый ветвящийся сюжет (MindMapTrail + причинно-следственный итог в Финале), плавные счётчики и Canvas 2D волна FinaleWave.',
    humanRole: 'Отбраковка лишнего: полный отказ от навязчивого UI-звука, формы сохранения в Финале и пафосного тона в тексте «Зачем это приложение».',
    promptSample:
      'Сделай так, чтобы выбор в каждой главе реально менял сюжет следующей, а в Финале покажи причинно-следственный итог и живую переливающуюся волну.',
    aiMistake:
      'Первая волна в Финале была статичной размытой полосой и залезала на нижнюю навигацию, а текст звучал слишком самонадеянно.',
    humanFix:
      'Волна переписана на органический Canvas 2D (FinaleWave) строго над навигацией, а финальный текст переведён в спокойный и честный тон.',
  },
  {
    id: 'mobile',
    title: '04. Мобильная полировка и touch-жесты',
    duration: '~25 мин',
    aiRole: 'Добавление мобильных ScrollTrigger-анимаций (max-width: 767px), защита слайдеров от смахивания браузера и адаптация высоты карточки в Главе 2.',
    humanRole: 'Проверка на реальном телефоне: выявлены обрезанная кнопка в шторке, скролл-коллизия шапки, белая полоса под Финалом и тесные отступы.',
    promptSample:
      'Почини всё на телефоне: добавь эффекты появления, чтобы ползунки не смахивали браузер, убери белое поле внизу Финала и поправь отступы.',
    aiMistake:
      'GSAP-анимации были только на min-width: 768px, на контейнере висел лишний pb-20, а у карточки шторки не хватало высоты на узком экране.',
    humanFix:
      'Добавлены мобильные ScrollTrigger-эффекты, touch-none + overscroll-behavior-x: none, убран pb-20 и увеличены отступы между главами.',
  },
  {
    id: 'deploy',
    title: '05. Сборка, CI и деплой на SnapDeploy',
    duration: '~15 мин',
    aiRole: 'Двухступенчатый Dockerfile (Node 24 → Go 1.26 → Alpine linux/arm64), GitHub Actions CI (.github/workflows/ci.yml) и e2e-проверка API.',
    humanRole: 'Проверка живого контейнера на телефоне и ПК, финальный контроль кода перед отправкой ссылки.',
    promptSample:
      'Собери production-билд, проверь работу эндпоинтов и подготовь чистый контейнер под SnapDeploy.',
    aiMistake:
      'На некоторых облачных раннерах трёхступенчатый Dockerfile не поддерживался, а архитектура контейнера требовала linux/arm64.',
    humanFix:
      'Dockerfile сжат до 2 стадий с целевой платформой linux/arm64 и проверен через CI.',
  },
]

export const STACK_ITEMS = [
  {
    name: 'React 19 + TypeScript 7 + Vite 8',
    role: 'Frontend',
    why: 'Быстрая сборка, строгая типизация и реактивное управление ветвящимся сюжетом без лишних зависимостей.',
  },
  {
    name: 'Three.js + R3F + Drei + Canvas 2D',
    role: 'WebGL и графика',
    why: 'Мягкие матовые 3D-сферы (MeshDistortMaterial) на фоне сцен и живая переливающаяся волна FinaleWave на Canvas 2D в финале.',
  },
  {
    name: 'GSAP ScrollTrigger + Lenis + Motion',
    role: 'Скролл и анимации',
    why: 'Инерционный скролл Lenis, единая шкала GSAP (760vh на ПК и scroll-reveal на мобильных) и spring-физика в интерактивной шторке.',
  },
  {
    name: 'Tailwind CSS v4 + Unbounded',
    role: 'Типографика и адаптив',
    why: 'Выразительный кириллический шрифт Unbounded, открытая вёрстка без карточных рамок и корректные touch-жесты на смартфонах.',
  },
  {
    name: 'Go 1.26 (chi + pgx/v5 + embed.FS)',
    role: 'Backend',
    why: 'Один лёгкий бинарник со встроенным фронтендом, /api/health, /api/sessions, /api/stats и fallback-хранилищем в памяти.',
  },
  {
    name: 'Docker (2-stage) + GitHub Actions + SnapDeploy',
    role: 'CI и хостинг',
    why: 'Автопроверка TypeScript/Vite/Go в CI и компактный Alpine-контейнер (linux/arm64) для стабильного продакшена.',
  },
]

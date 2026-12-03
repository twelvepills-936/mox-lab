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
      'Modern Web Guidance (доступность WCAG, prefers-reduced-motion, GPU clip-path)',
      'Mobbin MCP (подключён, на вызове вернул Forbidden — зафиксировано честно)',
      'Chrome DevTools Plugin (ожидает remote debugging в браузере)',
    ],
  },
  {
    category: 'Визуальный и 3D-стек',
    items: [
      'Three.js + @react-three/fiber + @react-three/drei (мягкие MeshDistortMaterial сферы)',
      'GSAP ScrollTrigger (scrub: 1, clip-path & 3D perspective transitions)',
      'Lenis (инерционный скролл) + Motion (spring-линза и микро-анимации)',
      'Типографика: Unbounded + Manrope + JetBrains Mono',
    ],
  },
]

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'backend',
    title: '01. Go API + PostgreSQL + embed.FS',
    duration: '~20 мин',
    aiRole: 'Проектирование Go 1.26 сервера (chi + pgxpool), SQL-миграций и встраивания статики через embed.FS.',
    humanRole: 'Контроль безопасности (секреты только в env DATABASE_URL), выбор связки Neon + Koyeb/Render для стабильной работы 7+ дней.',
    promptSample:
      'Спроектируй Go API на chi + pgx/v5 с автомиграцией таблицы sessions, агрегацией статистики и раздачей собранного React через embed.FS.',
    aiMistake:
      'При инициализации фронтенда Vite в PowerShell создался vanilla-шаблон, а TypeScript 7 ругался на устаревший baseUrl.',
    humanFix:
      'Доустановлены react, react-dom, @vitejs/plugin-react, очищен tsconfig.json и добавлены типы vite/client.',
  },
  {
    id: 'pivot',
    title: '02. Эволюция концепции: от сайта к Lusion-холсту',
    duration: '~45 мин',
    aiRole: 'Реализация нескольких итераций: от статичных карточек к приклеенному 580vh-треку с GSAP ScrollTrigger (scrub: 1).',
    humanRole: 'Жёсткий визуальный ревью каждой итерации: отказ от «коробочных» карточек, резкого 3D Bloom и мелкого шрифта; подбор цветовых пар (кобальт #1423B5 + жёлтый #F5E663).',
    promptSample:
      'Убери все карточки, сделай открытый холст как на lusion.co, добавь плавный Preloader, уникальные цвета для каждой главы и смену цвета всей страницы от шторки.',
    aiMistake:
      'В ранних версиях экраны накладывались друг на друга, 3D-скульптура резала глаза, а внутри модальных окон не работал скролл из-за Lenis.',
    humanFix:
      'Сведена единая мастер-шкала GSAP без перекрытий, 3D заменено на мягкие матовые сферы, а на модалки добавлен data-lenis-prevent.',
  },
  {
    id: 'content',
    title: '03. Модернизация фактов и интерактива',
    duration: '~35 мин',
    aiRole: 'Интеграция spring-линзы 0–100%, безкарточного слайдера погружения в Главе 1, ползунков нагрузки и дедлайнов.',
    humanRole: 'Переработка текстов: убран лишний технический жаргон и мета-подсказки, усилены аргументы про бизнес, UX и ответственность.',
    promptSample:
      'Сделай так, чтобы в каждой главе был понятный факт, сильный аргумент и интерактив, который реально меняет смысл и визуал.',
    aiMistake:
      'Первые формулировки содержали слишком много упоминаний стека вместо человеческих качеств и мета-текста вроде «двигай шторку».',
    humanFix:
      'Все 4 главы переписаны в формате живых продуктовых аргументов и интерактивных сценариев.',
  },
  {
    id: 'deploy',
    title: '04. Сборка, AI_WORKLOG.md и деплой',
    duration: '~15 мин',
    aiRole: 'Multi-stage Dockerfile (Node 24 → Go 1.26 → Alpine), e2e-проверка API и ведение AI_WORKLOG.md.',
    humanRole: 'Финальная проверка в браузере и публикация с подключённой БД Neon.',
    promptSample:
      'Собери production-билд, проверь работу всех эндпоинтов и обнови AI_WORKLOG.md по реальному процессу.',
    aiMistake:
      '— (этап финальной проверки и полировки).',
    humanFix:
      'Контроль публичной ссылки перед отправкой в MOX Studio.',
  },
]

export const STACK_ITEMS = [
  {
    name: 'React 19 + TypeScript + Vite',
    role: 'Frontend',
    why: 'Быстрая сборка, строгая типизация и реактивное управление интерактивными сценариями.',
  },
  {
    name: 'Three.js + R3F + Drei',
    role: 'WebGL-фон',
    why: 'Мягкие матово-органические 3D-формы с MeshDistortMaterial, реагирующие на скролл, курсор и действия пользователя.',
  },
  {
    name: 'GSAP ScrollTrigger + Lenis + Motion',
    role: 'Скролл и анимации',
    why: 'Инерционный скролл Lenis, единая шкала GSAP (scrub: 1, clip-path и 3D-переходы) на 580vh-треке и spring-физика в UI.',
  },
  {
    name: 'Tailwind CSS v4 + Unbounded',
    role: 'Типографика и стиль',
    why: 'Выразительный кириллический дисплейный шрифт Unbounded, чистая вёрстка без лишних рамок и адаптив для мобильных.',
  },
  {
    name: 'Go 1.26 (chi + pgx/v5 + embed.FS)',
    role: 'Backend',
    why: 'Высокая скорость, минимум памяти на бесплатном тире и единый бинарник со встроенным фронтендом.',
  },
  {
    name: 'PostgreSQL (Neon) + Docker',
    role: 'БД и хостинг',
    why: 'Надёжное хранение персональных карточек (/s/:id) и live-статистики без автоудаления на бесплатном тарифе.',
  },
]

window.MB = (() => {
  const library = [
    { id: 'v1', title: 'Welcome to the floor', duration: '3:12', thumb: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&h=240&fit=crop', tags: ['intro'] },
    { id: 'v2', title: 'Basic salsa step', duration: '7:40', thumb: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=240&fit=crop', tags: ['salsa'] },
    { id: 'v3', title: 'Cross-body lead', duration: '9:05', thumb: 'https://images.unsplash.com/photo-1547153760-18fc86324424?w=400&h=240&fit=crop', tags: ['salsa'] },
    { id: 'v4', title: 'Body rolls warm-up', duration: '5:22', thumb: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=240&fit=crop', tags: ['warmup'] },
    { id: 'v5', title: 'Musicality drills', duration: '11:18', thumb: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=240&fit=crop', tags: ['musicality'] },
    { id: 'v6', title: 'Partner connection', duration: '8:44', thumb: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400&h=240&fit=crop', tags: ['partner'] },
    { id: 'v7', title: 'Cool-down stretch', duration: '4:01', thumb: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&h=240&fit=crop', tags: ['cooldown'] },
    { id: 'v8', title: 'Shines practice', duration: '6:33', thumb: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=240&fit=crop', tags: ['salsa'] }
  ];

  const state = {
    product: "Let's Dance Flow Pack",
    lang: 'en',
    mode: 'edit',
    libraryQuery: '',
    modules: [
      {
        id: 'm1', open: true, status: 'published', drip: 0,
        title: { en: 'Start here', es: 'Comienza aquí' },
        lessons: [
          { id: 'l1', title: { en: 'Welcome', es: 'Bienvenida' }, status: 'published', videoId: 'v1' },
          { id: 'l2', title: { en: 'How this pack works', es: 'Cómo funciona' }, status: 'published', videoId: null },
          { id: 'l3', title: { en: 'Your first dance', es: 'Tu primer baile' }, status: 'draft', videoId: 'v4' }
        ]
      },
      {
        id: 'm2', open: true, status: 'published', drip: 3,
        title: { en: 'Salsa', es: 'Salsa' },
        lessons: [
          { id: 'l4', title: { en: 'Basic step', es: 'Paso básico' }, status: 'published', videoId: 'v2' },
          { id: 'l5', title: { en: 'Cross-body lead', es: 'Cruce' }, status: 'published', videoId: 'v3' },
          { id: 'l6', title: { en: 'Shines', es: 'Shines' }, status: 'draft', videoId: null }
        ]
      },
      {
        id: 'm3', open: false, status: 'draft', drip: 7,
        title: { en: 'Musicality', es: 'Musicalidad' },
        lessons: [
          { id: 'l7', title: { en: 'Hearing the clave', es: 'Escuchar la clave' }, status: 'draft', videoId: 'v5' }
        ]
      }
    ],
    selected: { moduleId: 'm1', lessonId: 'l1' }
  };

  const listeners = [];
  let toastTimer;

  function t(loc) { return loc?.[state.lang] ?? loc?.en ?? ''; }
  function video(id) { return library.find((v) => v.id === id) || null; }
  function findLesson(lessonId) {
    for (const module of state.modules) {
      const lesson = module.lessons.find((l) => l.id === lessonId);
      if (lesson) return { module, lesson };
    }
    return null;
  }
  function renderAll() { listeners.forEach((fn) => fn(state)); }
  function onRender(fn) { listeners.push(fn); }
  function toast(msg) {
    let el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1700);
  }
  function selectLesson(moduleId, lessonId) {
    state.selected = { moduleId, lessonId }; renderAll();
  }
  function attachVideo(videoId) {
    const hit = findLesson(state.selected.lessonId);
    if (!hit) return;
    hit.lesson.videoId = videoId; toast('Video attached'); renderAll();
  }
  function clearVideo() {
    const hit = findLesson(state.selected.lessonId);
    if (!hit) return;
    hit.lesson.videoId = null; toast('Video removed'); renderAll();
  }
  function addLesson(moduleId) {
    const m = state.modules.find((x) => x.id === moduleId);
    if (!m) return;
    const id = 'l' + Math.random().toString(36).slice(2, 7);
    m.lessons.push({ id, title: { en: 'New lesson', es: 'Nueva lección' }, status: 'draft', videoId: null });
    m.open = true; state.selected = { moduleId, lessonId: id };
    toast('Lesson added — pick a video'); renderAll();
  }
  function addModule() {
    const id = 'm' + Math.random().toString(36).slice(2, 7);
    state.modules.push({ id, open: true, status: 'draft', drip: 0, title: { en: 'New module', es: 'Nuevo módulo' }, lessons: [] });
    toast('Module added'); renderAll();
  }
  function setLang(lang) { state.lang = lang; renderAll(); }
  function setMode(mode) { state.mode = mode; renderAll(); }
  function filteredLibrary() {
    const q = state.libraryQuery.trim().toLowerCase();
    if (!q) return library;
    return library.filter((v) => v.title.toLowerCase().includes(q) || v.tags.some((tag) => tag.includes(q)));
  }
  function updateLessonTitle(value) {
    const hit = findLesson(state.selected.lessonId);
    if (!hit) return;
    hit.lesson.title[state.lang] = value;
  }
  function toggleModule(id) {
    const m = state.modules.find((x) => x.id === id);
    if (m) { m.open = !m.open; renderAll(); }
  }

  return {
    state, library, t, video, findLesson, selectLesson, attachVideo, clearVideo,
    addLesson, addModule, setLang, setMode, toast, filteredLibrary, updateLessonTitle,
    toggleModule, onRender, renderAll
  };
})();

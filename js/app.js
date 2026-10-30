/**
 * LEXHUB - MOTOR DE APLICACIÓN 3.0 (Vanilla JS ES6+)
 * - Lector de Cátedras con Apuntes Maestros Íntegros (audio, cuaderno y libro)
 * - Buscador Normativo de Alta Precisión con Ponderación de Relevancia
 * - Filtro Estricto de Códigos (sin mezclas CC / CPC)
 * - Desglose Dogmático Tripartito Exclusivo del Código Civil (Hecho - Nexo - Consecuencia)
 * - Modal y Expansor de Artículos Completos (sin cortes de texto)
 * - Sección de Jurisprudencia Limpia (a la espera de expedientes reales)
 */

document.addEventListener('DOMContentLoaded', () => {

  const state = {
    currentView: 'dashboard',
    currentDocId: 'const2-clase1',
    currentCodeFilter: 'all',
    currentCasesCourseFilter: 'all',
    currentFlashcardIndex: 0,
    searchQuery: '',
    flashcardFlipped: false,
    compareArticles: (() => {
      try {
        return JSON.parse(localStorage.getItem('lex_compare_arts') || '[]');
      } catch (e) {
        return [];
      }
    })(),
    compareActiveTab: null,
    compareMode: 'tabs',
    compareOpen: false
  };

  // Inicialización de módulos
  initDailyQuote();
  initNavigation();
  initDashboard();
  initAssistant();
  initCompareDock();
  initOralExamSimulator();

  function initDailyQuote() {
    const quotes = [
      { text: "La justicia es la constante y perpetua voluntad de dar a cada uno su derecho.", author: "Ulpiano" },
      { text: "El fin del Derecho no es abolir o restringir, sino preservar y ensanchar la libertad.", author: "John Locke" },
      { text: "El Derecho es la razón libre de pasiones.", author: "Aristóteles" },
      { text: "Una ley injusta no es ley, sino una corrupción de la ley.", author: "Tomás de Aquino" },
      { text: "El derecho es el conjunto de condiciones bajo las cuales el arbitrio del uno puede conciliarse con el arbitrio del otro según una ley general de libertad.", author: "Immanuel Kant" },
      { text: "Donde hay sociedad, hay derecho (Ubi societas, ibi ius).", author: "Aforismo Romano" },
      { text: "El Derecho se reduce a un solo precepto: no hagas a otro lo que no quieras que te hagan a ti.", author: "Thomas Hobbes" },
      { text: "Es mejor correr el riesgo de salvar a un hombre culpable que condenar a uno inocente.", author: "Voltaire" },
      { text: "Las leyes son como las telarañas, que atrapan a los insectos pequeños pero dejan pasar a los grandes.", author: "Anacarsis" },
      { text: "La verdadera administración de justicia es el pilar más firme del buen gobierno.", author: "George Washington" },
      { text: "La justicia no es una meta abstracta, se construye en cada fallo leído y en cada argumento pulido.", author: "Facultad de Derecho" }
    ];

    const dailyQuoteEl = document.getElementById('daily-quote');
    if (dailyQuoteEl) {
      const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
      dailyQuoteEl.innerHTML = `"${randomQuote.text}" — <span class="text-amber-300 font-semibold">${randomQuote.author}</span>`;
    }
  }
  initTheme();
  initReader();
  initNormSearch();
  initCases();
  initFlashcards();
  initArticleModal();
  initGlobalShortcuts();
  
  updateGreeting();
  renderLibrary();
  renderSchedule();
  initExtraButtons();
  initGlobalSearch();

  function updateGreeting() {
    const greetingTitle = document.getElementById('greeting-title');
    if (!greetingTitle) return;
    const hour = new Date().getHours();
    let greeting = 'Buen día';
    if (hour >= 12 && hour < 19) {
      greeting = 'Buenas tardes';
    } else if (hour >= 19 || hour < 5) {
      greeting = 'Buenas noches';
    }
    greetingTitle.textContent = `¡${greeting}, Abdiel!`;
  }

  function renderLibrary() {
    const libraryGrid = document.getElementById('library-grid');
    if (!libraryGrid) return;
    
    const myBooks = [
      { title: "Historia de las Constituciones Nacionales 1812 - 1979", course: "Derecho Constitucional II" },
      { title: "Interpretación - Introducción al Derecho de Marcial Rubio", course: "Derechos fundamentales e interpretacion constitucional" },
      { title: "Acto Jurídico - Aníbal Torres Vásquez (Tomo 2)", course: "Acto Jurídico" },
      { title: "Acto Jurídico - Aníbal Torres Vásquez (Tomo 1)", course: "Acto Jurídico" }
    ];

    const grouped = {};
    myBooks.forEach(b => {
      if (!grouped[b.course]) grouped[b.course] = [];
      grouped[b.course].push(b);
    });

    let html = '';
    for (const [course, books] of Object.entries(grouped)) {
      html += `
        <div class="col-span-1 md:col-span-2 lg:col-span-3 mt-4 mb-2 border-b border-slate-800/80 pb-2">
          <h3 class="text-amber-400 font-bold uppercase tracking-wider text-sm flex items-center gap-2">
            <span class="material-symbols-outlined text-[18px]">folder_open</span>
            ${course}
          </h3>
        </div>
      `;
      html += books.map(book => `
        <div class="flex flex-col p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md shadow-lg hover:border-emerald-500/40 transition-colors cursor-pointer group">
          <div class="w-full h-32 rounded-xl bg-slate-950/80 flex items-center justify-center mb-4 border border-slate-800 group-hover:bg-slate-900">
            <span class="material-symbols-outlined text-[40px] text-slate-500 group-hover:text-emerald-400 transition-colors">picture_as_pdf</span>
          </div>
          <h4 class="text-sm font-bold text-white mb-1 leading-tight group-hover:text-emerald-300 transition-colors">${book.title}</h4>
          <p class="text-xs text-slate-400 mt-auto">PDF Document</p>
        </div>
      `).join('');
    }

    libraryGrid.innerHTML = html;
  }

  function renderSchedule() {
    const scheduleContainer = document.getElementById('schedule-container');
    if (!scheduleContainer || !LEX_DATA.schedule) return;

    const days = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'];
    const dayNames = {
      lunes: 'Lunes', martes: 'Martes', miercoles: 'Miércoles',
      jueves: 'Jueves', viernes: 'Viernes'
    };

    function timeToRow(timeStr) {
        const [h, m] = timeStr.split(':').map(Number);
        const totalMins = h * 60 + m;
        const offset = totalMins - (7 * 60); 
        return Math.floor(offset / 10) + 2; 
    }

    let html = `
    <div class="calendar-wrapper" style="overflow-x: auto; padding-bottom: 20px;">
        <div style="display: grid; grid-template-columns: 60px repeat(5, minmax(160px, 1fr)); grid-template-rows: 45px repeat(54, 15px); gap: 0; background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(51, 65, 85, 0.8); border-radius: 12px; min-width: 860px; position: relative; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);">
    `;

    // Add horizontal hour lines
    for (let h = 7; h <= 16; h++) {
        const row = timeToRow(`${h}:00`);
        html += `
        <div style="grid-column: 1 / -1; grid-row: ${row}; border-top: 1px solid rgba(51, 65, 85, 0.4); z-index: 1;"></div>
        `;
        
        if (h < 16) {
            html += `
            <div style="grid-column: 1; grid-row: ${row} / span 4; text-align: right; padding-right: 12px; color: #94a3b8; font-size: 11px; font-weight: 500; transform: translateY(-8px); z-index: 2;">
                ${h}:00
            </div>
            `;
        }
    }

    // Add vertical day dividers
    for (let col = 2; col <= 6; col++) {
        html += `<div style="grid-column: ${col}; grid-row: 1 / -1; border-left: 1px solid rgba(51, 65, 85, 0.3); z-index: 1;"></div>`;
    }

    // Add headers
    html += `<div style="grid-column: 1; grid-row: 1; border-bottom: 1px solid rgba(51, 65, 85, 0.8);"></div>`;
    days.forEach((day, index) => {
        const col = index + 2;
        html += `
        <div style="grid-column: ${col}; grid-row: 1; text-align: center; font-weight: 700; font-size: 12px; text-transform: uppercase; color: #fbbf24; border-bottom: 1px solid rgba(51, 65, 85, 0.8); padding-top: 14px; letter-spacing: 1px; z-index: 2; background: rgba(15, 23, 42, 0.4);">
            ${dayNames[day]}
        </div>
        `;
    });

    // Color palette for classes (cycling through some cool ones)
    const classColors = [
      { border: "#10b981", bg: "rgba(2, 28, 20, 0.85)", text: "#34d399" }, // Emerald
      { border: "#3b82f6", bg: "rgba(3, 22, 45, 0.85)", text: "#60a5fa" }, // Blue
      { border: "#8b5cf6", bg: "rgba(22, 9, 45, 0.85)", text: "#a78bfa" }, // Violet
      { border: "#f59e0b", bg: "rgba(35, 20, 5, 0.85)", text: "#fbbf24" }, // Amber
      { border: "#ec4899", bg: "rgba(35, 10, 20, 0.85)", text: "#f472b6" }, // Pink
      { border: "#06b6d4", bg: "rgba(3, 25, 35, 0.85)", text: "#22d3ee" }, // Cyan
    ];
    let colorIndex = 0;
    const courseColorMap = {};

    // Add classes
    days.forEach((day, index) => {
        const col = index + 2;
        const classes = LEX_DATA.schedule[day] || [];
        
        classes.forEach(c => {
            if (!courseColorMap[c.curso]) {
                courseColorMap[c.curso] = classColors[colorIndex % classColors.length];
                colorIndex++;
            }
            const colorTheme = courseColorMap[c.curso];

            const startRow = timeToRow(c.hora_inicio);
            const endRow = timeToRow(c.hora_fin);
            
            html += `
            <div style="grid-column: ${col}; grid-row: ${startRow} / ${endRow}; margin: 2px 4px; background: ${colorTheme.bg}; border: 1px solid rgba(51, 65, 85, 0.5); border-left: 3px solid ${colorTheme.border}; border-radius: 6px; padding: 6px 10px; overflow: hidden; z-index: 10; display: flex; flex-direction: column; transition: all 0.2s; cursor: pointer; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);" class="hover:-translate-y-0.5 hover:shadow-lg group">
                <p style="font-size: 10px; font-weight: 700; color: ${colorTheme.text}; margin-bottom: 3px;">${c.hora_inicio} - ${c.hora_fin}</p>
                <p style="font-size: 11.5px; font-weight: 600; color: #f8fafc; line-height: 1.25; margin-bottom: 4px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">${c.curso}</p>
                <p style="font-size: 9.5px; color: #94a3b8; display: flex; align-items: center; gap: 3px; margin-top: auto;">
                    <span class="material-symbols-outlined" style="font-size: 12px;">location_on</span>
                    ${c.aula}
                </p>
            </div>
            `;
        });
    });

    html += `
        </div>
    </div>
    `;
    
    scheduleContainer.innerHTML = html;
  }

  function initExtraButtons() {
    const btnSimulador = document.getElementById('btn-simular-examen');
    if (btnSimulador) {
      btnSimulador.addEventListener('click', () => {
        if (typeof window.openOralExamSimulator === 'function') {
          window.openOralExamSimulator('constitucional-2', null, 'study-guide');
        } else {
          document.querySelector('.nav-item[data-view="flashcards"]')?.click();
        }
        showToast('🏛️ Zona de Estudio: Cátedra UNSA');
      });
    }

    const btnSimuladorFromFc = document.getElementById('btn-open-simulator-from-flashcards');
    if (btnSimuladorFromFc) {
      btnSimuladorFromFc.addEventListener('click', () => {
        if (typeof window.openOralExamSimulator === 'function') {
          window.openOralExamSimulator('constitucional-2', null, 'study-guide');
        }
      });
    }
  }

  /* ========================================================================
     1. NAVEGACIÓN Y ENRUTAMIENTO
     ======================================================================== */
  function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-view]');
    const breadcrumbCurrent = document.getElementById('breadcrumb-current');

    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        switchView(item.getAttribute('data-view'));
      });
    });

    document.addEventListener('click', (e) => {
      const gotoBtn = e.target.closest('[data-goto]');
      if (gotoBtn) {
        e.preventDefault();
        const targetView = gotoBtn.getAttribute('data-goto');
        const optParam = gotoBtn.getAttribute('data-param');
        if (targetView === 'reader' && optParam) {
          state.currentDocId = optParam;
        }
        switchView(targetView);
      }
    });

    function switchView(viewName) {
      state.currentView = viewName;

      const activeClasses = ['active', 'text-amber-300', 'font-semibold', 'bg-gradient-to-r', 'from-amber-500/20', 'via-amber-500/10', 'to-transparent', 'border-l-4', 'border-amber-400', 'shadow-sm'];
      const inactiveClasses = ['text-slate-300', 'hover:text-white', 'hover:bg-slate-800/60'];

      navItems.forEach(nav => {
        const isActive = nav.getAttribute('data-view') === viewName;
        
        if (isActive) {
          nav.classList.remove(...inactiveClasses);
          nav.classList.add(...activeClasses);
          
          const icon = nav.querySelector('.material-symbols-outlined');
          if (icon) {
            icon.classList.remove('text-slate-400', 'group-hover:text-amber-400', 'group-hover:text-indigo-400', 'group-hover:text-emerald-400', 'group-hover:text-rose-400');
            icon.classList.add('text-amber-400');
          }
        } else {
          nav.classList.remove(...activeClasses);
          nav.classList.add(...inactiveClasses);
          
          const icon = nav.querySelector('.material-symbols-outlined');
          if (icon) {
            icon.classList.remove('text-amber-400');
            icon.classList.add('text-slate-400');
            // Adding a generic hover back
            if (!icon.classList.contains('group-hover:text-amber-400')) {
                icon.classList.add('group-hover:text-amber-400');
            }
          }
        }
      });

      document.querySelectorAll('.view-section').forEach(s => {
        s.classList.remove('active');
        s.style.display = 'none';
      });
      const activeSection = document.getElementById(`view-${viewName}`);
      if (activeSection) {
        activeSection.classList.add('active');
        activeSection.style.display = '';
      }

      const viewTitles = {
        dashboard: 'Panel General',
        library: 'Biblioteca (Libros)',
        reader: 'Apuntes & Clases',
        search: 'Buscador Normativo',
        cases: 'Jurisprudencia',
        flashcards: 'Casos Clínicos & Simulaciones',
        calendar: 'Calendario Académico',
        'live-note': 'IurisNote · Cátedra en Vivo'
      };

      if (breadcrumbCurrent) breadcrumbCurrent.textContent = viewTitles[viewName] || 'LexHub';
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (viewName === 'reader') renderCurrentDoc();
      if (viewName === 'search') triggerSearchRender();
      if (viewName === 'live-note' && !window._iurisNoteInitialized) initIurisNote();
    }
  }

  /* ========================================================================
     2. DASHBOARD
     ======================================================================== */
  function initDashboard() {
    const courseGrid = document.getElementById('course-grid');
    if (!courseGrid) return;
    
    function getNextClassInfo(courseName) {
        if (!LEX_DATA.schedule) return "Sin horario asignado";
        
        const dayNames = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
        const displayDayNames = {lunes: 'Lunes', martes: 'Martes', miercoles: 'Miércoles', jueves: 'Jueves', viernes: 'Viernes'};
        
        const now = new Date();
        const currentDayIndex = now.getDay();
        const currentTimeStr = now.getHours().toString().padStart(2, '0') + ":" + now.getMinutes().toString().padStart(2, '0');
        
        let sessions = [];
        for (let i = 1; i <= 5; i++) {
            const dayKey = dayNames[i];
            const dayClasses = LEX_DATA.schedule[dayKey] || [];
            dayClasses.forEach(c => {
                const cName = c.curso.toLowerCase();
                const qName = courseName.toLowerCase();
                if (cName.includes(qName) || qName.includes(cName)) {
                    sessions.push({ dayIndex: i, dayName: displayDayNames[dayKey], start: c.hora_inicio, room: c.aula });
                }
            });
        }
        
        if (sessions.length === 0) return "Sin horario asignado";
        
        sessions.sort((a, b) => {
            if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex;
            return a.start.localeCompare(b.start);
        });
        
        let nextSession = sessions.find(s => s.dayIndex > currentDayIndex || (s.dayIndex === currentDayIndex && s.start > currentTimeStr));
        if (!nextSession) nextSession = sessions[0];
        
        return `${nextSession.dayName} ${nextSession.start} — ${nextSession.room}`;
    }

    courseGrid.innerHTML = LEX_DATA.courses.map(course => {
        const firstDoc = LEX_DATA.documents.find(d => d.courseId === course.id);
      const paramAttr = firstDoc ? `data-param="${firstDoc.id}"` : '';
      const docCount = LEX_DATA.documents.filter(d => d.courseId === course.id).length;
      
      return `
        <article class="course-card group relative flex flex-col justify-between rounded-2xl bg-gradient-to-b from-[#121824] to-[#0B0E14] hover:from-[#1A2234] hover:to-[#121824] p-6 pt-7 border border-amber-500/25 hover:border-amber-400/70 backdrop-blur-xl transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.6)] hover:-translate-y-1.5 cursor-pointer hover:shadow-[0_12px_35px_rgba(212,175,55,0.2)]" data-category="anual" data-goto="reader" data-course="${course.id}" ${paramAttr}>
          
          <button aria-label="Fijar materia" class="absolute top-4 right-4 text-slate-500 hover:text-amber-400 transition-colors p-1" type="button">
            <span class="material-symbols-outlined text-[20px]">bookmark_border</span>
          </button>
          
          <div class="flex flex-col gap-4">
            <div>
              <h3 class="font-serif text-lg font-bold text-white group-hover:text-amber-300 transition-colors pr-6">
                ${course.name}
              </h3>
              <p class="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[16px] text-amber-400/80">person</span>
                ${course.description}
              </p>
            </div>
            

            <div class="p-3.5 rounded-xl bg-[#0B0E14]/90 border border-slate-800/80 flex items-start gap-3">
              <div class="p-1.5 rounded-lg bg-amber-400/10 text-amber-400 shrink-0 border border-amber-400/20">
                <span class="material-symbols-outlined text-[18px]">schedule</span>
              </div>
              <div class="min-w-0">
                <p class="text-[10px] font-bold text-amber-400/90 uppercase tracking-wider font-mono">Próxima Clase</p>
                <p class="text-xs text-slate-200 font-medium truncate">${getNextClassInfo(course.name)}</p>
              </div>
            </div>
          </div>
          
          <div class="flex items-center justify-between pt-4 mt-4 border-t border-amber-500/15">
            <span class="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300/90 group-hover:text-amber-300 transition-colors">
              <span class="material-symbols-outlined text-[17px]">menu_book</span>
              <span>${docCount} clases sintetizadas</span>
            </span>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-400/30 text-[11px] font-bold flex items-center gap-1 group-hover:bg-amber-400 group-hover:text-slate-950 transition-all">
                <span>Leer</span>
                <span class="material-symbols-outlined text-[14px]">arrow_forward</span>
              </span>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Stitch Filter Logic
    const filterTabs = document.querySelectorAll('.filter-tab');
    const cards = document.querySelectorAll('.course-card');
    const searchInput = document.getElementById('course-search-input');

    let activeFilter = 'all';
    let searchQuery = '';

    function applyFilters() {
      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        const textContent = card.innerText.toLowerCase();

        const matchesFilter = (activeFilter === 'all' || category === activeFilter);
        const matchesSearch = textContent.includes(searchQuery);

        if (matchesFilter && matchesSearch) {
          card.classList.remove('hidden');
          card.classList.add('flex');
        } else {
          card.classList.add('hidden');
          card.classList.remove('flex');
        }
      });
    }

    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => {
          t.classList.remove('bg-gradient-to-r', 'from-amber-400', 'to-amber-500', 'text-slate-950', 'shadow-md');
          t.classList.add('text-slate-300');
        });
        tab.classList.add('bg-gradient-to-r', 'from-amber-400', 'to-amber-500', 'text-slate-950', 'shadow-md');
        tab.classList.remove('text-slate-300');

        activeFilter = tab.getAttribute('data-filter');
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        applyFilters();
      });
    }

    // Renderizar sección de Tareas & Vencimientos Académicos
    renderMilestones();
    // Renderizar Cronograma de Exámenes (detección automática de "EXAMEN:")
    renderExamSchedule();
    initExamScheduleModal();
  }

  /* ========================================================================
     2.1 TAREAS & VENCIMIENTOS ACADÉMICOS (HITOS DE CÁTEDRA)
     ======================================================================== */
  function renderMilestones() {
    const container = document.getElementById('milestones-container');
    if (!container) return;

    const countBadge = document.getElementById('milestones-count-badge');
    const tasks = LEX_DATA.tasks || [];

    if (tasks.length === 0) {
      container.innerHTML = `
        <div class="flex items-center justify-center p-8 rounded-2xl bg-slate-950/70 border border-slate-800/80 text-center">
          <div class="flex flex-col items-center gap-2">
            <span class="material-symbols-outlined text-[40px] text-slate-600">event_busy</span>
            <h4 class="text-sm font-bold text-slate-300">Aún no hay tareas programadas</h4>
            <p class="text-xs text-slate-500 max-w-sm">Las actividades y lecturas detectadas en las cátedras se sincronizarán aquí automáticamente.</p>
          </div>
        </div>
      `;
      if (countBadge) countBadge.textContent = '0 Tareas';
      return;
    }

    // Ordenar de más próximo a más lejano (dueDate ascendente)
    const sortedTasks = [...tasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    if (countBadge) {
      countBadge.textContent = `${sortedTasks.length} Tareas Activas`;
    }

    // Cálculo dinámico de fecha relativa exacta según especificación del usuario
    function getRelativeDueInfo(dueDateStr) {
      const parts = dueDateStr.split('-');
      const dueYear = parseInt(parts[0], 10);
      const dueMonth = parseInt(parts[1], 10) - 1;
      const dueDay = parseInt(parts[2], 10);
      const due = new Date(dueYear, dueMonth, dueDay);

      let now = new Date();
      // Si el año del sistema no coincide con el ciclo 2026, anclamos al 5 de septiembre de 2026
      if (now.getFullYear() !== dueYear) {
        now = new Date(2026, 8, 5);
      }
      now.setHours(0, 0, 0, 0);
      due.setHours(0, 0, 0, 0);

      const diffMs = due.getTime() - now.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

      const dayNames = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
      const dayName = dayNames[due.getDay()];

      let relativeText = '';
      let relativeClass = '';

      if (diffDays < 0) {
        relativeText = `Venció hace ${Math.abs(diffDays)} días`;
        relativeClass = 'text-slate-500 font-normal';
      } else if (diffDays === 0) {
        relativeText = 'Para hoy';
        relativeClass = 'text-amber-400 font-extrabold';
      } else if (diffDays === 1) {
        relativeText = 'Para mañana';
        relativeClass = 'text-amber-400 font-extrabold';
      } else if (diffDays === 2) {
        relativeText = 'Pasado mañana';
        relativeClass = 'text-amber-300 font-bold';
      } else {
        relativeText = `Día ${dayName} en ${diffDays} días`;
        relativeClass = 'text-slate-300 font-medium';
      }

      const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const formattedDate = `${dueDay.toString().padStart(2, '0')} ${months[dueMonth]} ${dueYear}`;

      return { diffDays, relativeText, relativeClass, formattedDate, dayName };
    }

    // Configuración visual según nivel de intensidad
    function getIntensityStyles(intensity) {
      const i = (intensity || 'baja').toLowerCase();
      if (i === 'alta') {
        return {
          key: 'alta',
          label: 'Monografía / Examen · Exigencia Alta',
          cardBorder: 'border-rose-500/40 hover:border-rose-500/80',
          cardBg: 'bg-gradient-to-r from-rose-950/25 via-slate-900/80 to-slate-950/90 hover:from-rose-950/35',
          badgeStyle: 'bg-rose-500/15 text-rose-300 border border-rose-500/30',
          dotColor: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]',
          icon: 'history_edu',
          iconBg: 'bg-rose-500/20 text-rose-400 border border-rose-500/30 shadow-rose-900/30'
        };
      } else if (i === 'media') {
        return {
          key: 'media',
          label: 'Control / Práctica · Exigencia Media',
          cardBorder: 'border-amber-500/40 hover:border-amber-500/80',
          cardBg: 'bg-gradient-to-r from-amber-950/25 via-slate-900/80 to-slate-950/90 hover:from-amber-950/35',
          badgeStyle: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
          dotColor: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]',
          icon: 'rate_review',
          iconBg: 'bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-amber-900/30'
        };
      } else {
        return {
          key: 'baja',
          label: 'Lectura / Investigación Breve · Exigencia Ligera',
          cardBorder: 'border-emerald-500/40 hover:border-emerald-500/80',
          cardBg: 'bg-gradient-to-r from-emerald-950/25 via-slate-900/80 to-slate-950/90 hover:from-emerald-950/35',
          badgeStyle: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30',
          dotColor: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]',
          icon: 'menu_book',
          iconBg: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-emerald-900/30'
        };
      }
    }

    // Inyectar HTML
    container.innerHTML = sortedTasks.map((task) => {
      const rel = getRelativeDueInfo(task.dueDate);
      const styles = getIntensityStyles(task.intensity);
      const course = LEX_DATA.courses.find(c => c.id === task.courseId) || {
        name: task.courseName,
        color: '#f59e0b',
        icon: '📚'
      };

      return `
        <div class="task-milestone-card flex flex-col md:flex-row md:items-center justify-between p-4 sm:p-5 rounded-2xl border ${styles.cardBorder} ${styles.cardBg} backdrop-blur-xl transition-all duration-300 gap-4 shadow-xl hover:-translate-y-0.5 group" data-intensity="${styles.key}">
          
          <!-- Columna Izquierda: Icono + Detalles de Tarea -->
          <div class="flex items-start gap-3.5 min-w-0 flex-1">
            <div class="w-11 h-11 rounded-2xl ${styles.iconBg} shrink-0 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform mt-0.5">
              <span class="material-symbols-outlined text-[22px]">${styles.icon}</span>
            </div>
            
            <div class="min-w-0 space-y-1.5 flex-1">
              <!-- Encabezado de Asignatura y Nivel de Intensidad -->
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-slate-900/90 text-slate-200 border border-slate-700/60 flex items-center gap-1.5 shadow-sm">
                  <span>${course.icon || '📚'}</span>
                  <span>${task.courseName}</span>
                </span>
                <span class="text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${styles.badgeStyle} flex items-center gap-1.5 shadow-sm">
                  <span class="w-1.5 h-1.5 rounded-full ${styles.dotColor}"></span>
                  <span>${styles.label}</span>
                </span>
              </div>
              
              <!-- Título de la tarea -->
              <h4 class="text-sm sm:text-base font-bold text-white group-hover:text-amber-300 transition-colors leading-snug">
                ${task.title}
              </h4>
              
              <!-- Breve descripción -->
              <p class="text-xs text-slate-400 leading-relaxed max-w-3xl">
                ${task.description}
              </p>
            </div>
          </div>

          <!-- Columna Derecha: Fecha + Vencimiento Relativo + Botón de Navegación -->
          <div class="flex sm:flex-col items-end justify-between sm:justify-center gap-2.5 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-800/60 md:pl-4 md:border-l md:border-slate-800/60 min-w-[190px]">
            <div class="text-left sm:text-right">
              <div class="flex items-center sm:justify-end gap-1.5 text-xs font-bold text-slate-200">
                <span class="material-symbols-outlined text-[16px] text-amber-400/90">event</span>
                <span>${rel.formattedDate}</span>
              </div>
              <div class="text-xs ${rel.relativeClass} mt-0.5">
                (${rel.relativeText})
              </div>
            </div>

            ${task.documentId ? `
              <button class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border border-slate-700/70 hover:border-amber-500/40 text-xs font-semibold transition-all shadow-sm hover:shadow-amber-500/10 active:scale-95" data-goto="reader" data-param="${task.documentId}" type="button">
                <span class="material-symbols-outlined text-[15px]">menu_book</span>
                <span>Ir a Cátedra</span>
                <span class="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            ` : ''}
          </div>

        </div>
      `;
    }).join('');

    // Interactividad de los botones de filtro rápido de intensidad
    const intensityButtons = document.querySelectorAll('.task-filter-btn');
    intensityButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        intensityButtons.forEach(b => {
          b.classList.remove('bg-gradient-to-r', 'from-amber-400', 'to-amber-500', 'text-slate-950', 'shadow-sm', 'font-bold');
          b.classList.remove('bg-slate-800/80', 'text-white');
          const bFilter = b.getAttribute('data-filter');
          if (bFilter === 'alta') {
            b.className = 'px-2.5 py-1 rounded-lg text-rose-400 hover:bg-rose-950/40 font-semibold transition-all task-filter-btn flex items-center gap-1';
          } else if (bFilter === 'media') {
            b.className = 'px-2.5 py-1 rounded-lg text-amber-400 hover:bg-amber-950/40 font-semibold transition-all task-filter-btn flex items-center gap-1';
          } else if (bFilter === 'baja') {
            b.className = 'px-2.5 py-1 rounded-lg text-emerald-400 hover:bg-emerald-950/40 font-semibold transition-all task-filter-btn flex items-center gap-1';
          } else {
            b.className = 'px-2.5 py-1 rounded-lg text-slate-400 hover:text-white font-medium transition-all task-filter-btn';
          }
        });

        btn.classList.add('bg-gradient-to-r', 'from-amber-400', 'to-amber-500', 'text-slate-950', 'shadow-sm', 'font-bold');
        btn.classList.remove('text-slate-400', 'text-rose-400', 'text-amber-400', 'text-emerald-400');

        const cards = container.querySelectorAll('.task-milestone-card');
        let visibleCount = 0;
        cards.forEach(card => {
          const intensity = card.getAttribute('data-intensity');
          if (filter === 'all' || intensity === filter) {
            card.classList.remove('hidden');
            card.classList.add('flex');
            visibleCount++;
          } else {
            card.classList.add('hidden');
            card.classList.remove('flex');
          }
        });

        if (countBadge) {
          countBadge.textContent = filter === 'all' 
            ? `${sortedTasks.length} Tareas Activas` 
            : `${visibleCount} Tareas (${filter.toUpperCase()})`;
        }
      });
    });
  }

  /* ========================================================================
     2.2 CRONOGRAMA DE EXÁMENES (DETECCIÓN AUTOMÁTICA DE "EXAMEN:" EN APUNTES)
     ======================================================================== */
  function extractExamsFromNotes() {
    const exams = [];
    const seen = new Set();

    // 1. Si existe LEX_DATA.exams en data.js, agregarlos primero
    if (Array.isArray(LEX_DATA.exams)) {
      LEX_DATA.exams.forEach((ex, idx) => {
        const id = ex.id || `exam-cat-${idx}`;
        if (!seen.has(id)) {
          seen.add(id);
          exams.push({
            id: id,
            courseId: ex.courseId || '',
            courseName: ex.courseName || 'Cátedra Oficial',
            courseIcon: ex.courseIcon || '⚖️',
            title: ex.title || 'Examen Programado',
            description: ex.description || '',
            date: ex.date || 'Por coordinar',
            documentId: ex.documentId || null,
            source: 'catálogo'
          });
        }
      });
    }

    // 2. Escaneo exhaustivo en todos los documentos de LEX_DATA.documents buscando "EXAMEN:"
    if (Array.isArray(LEX_DATA.documents)) {
      LEX_DATA.documents.forEach(doc => {
        if (!doc.content) return;

        // Escanear línea por línea para capturar la directiva EXAMEN: en cualquier contexto de apunte
        const lines = doc.content.split(/\r?\n/);
        lines.forEach((line, lineIdx) => {
          const trimmed = line.trim();
          // Soporta: "EXAMEN: ...", "* **EXAMEN:** ...", "- EXAMEN: ...", "### EXAMEN: ..."
          const match = trimmed.match(/^(?:[-*•#>]|\d+\.)*\s*(?:\*\*)?EXAMEN\s*:\s*(?:\*\*)?\s*(.+)$/i);
          if (match) {
            let rawDetail = match[1].trim().replace(/^[*_\s]+|[*_\s]+$/g, '');
            // Descartar frases de ausencia de evaluaciones
            if (!rawDetail || /no\s+se\s+registraron/i.test(rawDetail)) return;

            // Extraer fecha si está descrita en la línea
            const dateMatch = rawDetail.match(/\b(\d{1,2}\s+de\s+[a-záéíóúA-ZÁÉÍÓÚ]+(?:\s+de\s+\d{4})?|\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?|\d{4}-\d{2}-\d{2})\b/i);
            const detectedDate = dateMatch ? dateMatch[1] : 'Fecha fijada en cátedra';

            const course = (LEX_DATA.courses || []).find(c => c.id === doc.courseId);
            const courseName = course ? course.name : (doc.courseName || 'Cátedra Oficial');
            const courseIcon = course ? course.icon : '📜';

            const examKey = `${doc.courseId || ''}_${rawDetail.slice(0, 45).toLowerCase()}`;
            if (!seen.has(examKey)) {
              seen.add(examKey);
              exams.push({
                id: `exam-doc-${doc.id}-${lineIdx}`,
                courseId: doc.courseId,
                courseName: courseName,
                courseIcon: courseIcon,
                title: rawDetail,
                description: `Identificado en la sesión "${doc.title}".`,
                date: detectedDate,
                documentId: doc.id,
                docTitle: doc.title,
                source: 'apunte'
              });
            }
          }
        });
      });
    }

    return exams;
  }

  function renderExamSchedule() {
    const card = document.getElementById('dashboard-exam-card');
    if (!card) return;

    const iconBox = document.getElementById('dashboard-exam-icon-box');
    const icon = document.getElementById('dashboard-exam-icon');
    const badge = document.getElementById('dashboard-exam-badge');
    const details = document.getElementById('dashboard-exam-details');

    const exams = extractExamsFromNotes();

    if (exams.length === 0) {
      // Estado en espera de confirmación oficial
      card.classList.remove('has-exams');
      card.classList.add('opacity-80');
      if (iconBox) {
        iconBox.className = 'w-12 h-12 rounded-xl bg-slate-800/50 border border-slate-700/50 flex items-center justify-center text-slate-500 shrink-0 transition-transform group-hover:scale-105';
      }
      if (icon) icon.textContent = 'calendar_month';
      if (badge) badge.classList.add('hidden');
      if (details) {
        details.innerHTML = `
          <p class="text-xs text-slate-400 font-medium mt-1" id="dashboard-exam-status">A la espera de confirmación oficial</p>
          <p class="text-[10px] text-slate-500 mt-0.5">Detecta automáticamente <code>EXAMEN:</code> en apuntes</p>
        `;
      }
    } else {
      // Estado activo con exámenes identificados
      card.classList.add('has-exams');
      card.classList.remove('opacity-60', 'opacity-70', 'opacity-80');

      if (iconBox) {
        iconBox.className = 'w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-500/20 transition-transform group-hover:scale-110';
      }
      if (icon) icon.textContent = 'event_available';

      if (badge) {
        badge.classList.remove('hidden');
        badge.textContent = `${exams.length} ${exams.length === 1 ? 'Programado' : 'Programados'}`;
        badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse';
      }

      const nextExam = exams[0];
      if (details) {
        details.innerHTML = `
          <div class="mt-1">
            <p class="text-xs font-bold text-white group-hover:text-amber-300 transition-colors truncate">
              ${nextExam.courseIcon || '📅'} ${nextExam.courseName}: ${nextExam.title}
            </p>
            <p class="text-[11px] text-amber-400 font-medium flex items-center gap-1.5 mt-0.5">
              <span class="material-symbols-outlined text-[13px]">event</span>
              <span>${nextExam.date}</span>
              ${exams.length > 1 ? `<span class="text-[10px] text-slate-400 ml-1">(+${exams.length - 1} más)</span>` : ''}
            </p>
          </div>
        `;
      }
    }

    card.onclick = () => {
      openExamScheduleModal(exams);
    };
  }

  function initExamScheduleModal() {
    const modal = document.getElementById('exam-schedule-modal');
    const btnClose = document.getElementById('btn-close-exam-modal');
    const btnCloseFooter = document.getElementById('btn-close-exam-modal-footer');

    if (btnClose) btnClose.addEventListener('click', closeExamScheduleModal);
    if (btnCloseFooter) btnCloseFooter.addEventListener('click', closeExamScheduleModal);

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeExamScheduleModal();
      });
    }
  }

  function openExamScheduleModal(exams) {
    const modal = document.getElementById('exam-schedule-modal');
    if (!modal) return;

    const list = document.getElementById('exam-modal-list');
    const footerCount = document.getElementById('exam-modal-footer-count');

    if (!exams || exams.length === 0) {
      if (list) {
        list.innerHTML = `
          <div class="text-center py-10 px-4">
            <div class="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400 mx-auto mb-4">
              <span class="material-symbols-outlined text-3xl">calendar_month</span>
            </div>
            <h4 class="text-base font-bold text-white mb-1">Sin Exámenes Confirmados</h4>
            <p class="text-xs text-slate-400 max-w-md mx-auto mb-4 leading-relaxed">
              Actualmente no hay evaluaciones oficiales agendadas. Para registrar un examen automáticamente, redacta en tus apuntes de clase la palabra clave:
            </p>
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-amber-300 font-mono text-xs shadow-inner">
              <span>EXAMEN: [Fecha, modalidad y temario del examen]</span>
            </div>
          </div>
        `;
      }
      if (footerCount) footerCount.textContent = '0 exámenes agendados';
    } else {
      if (list) {
        list.innerHTML = exams.map((ex) => `
          <div class="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/80 hover:border-amber-500/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md group">
            <div class="min-w-0 flex-1 space-y-1.5">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 flex items-center gap-1">
                  <span>${ex.courseIcon || '📚'}</span>
                  <span>${ex.courseName}</span>
                </span>
                <span class="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <span class="material-symbols-outlined text-[13px]">event</span>
                  <span>${ex.date}</span>
                </span>
              </div>
              <h4 class="text-sm font-bold text-white group-hover:text-amber-300 transition-colors leading-snug">
                ${ex.title}
              </h4>
              ${ex.docTitle ? `
                <p class="text-[11px] text-slate-400 truncate">
                  Fuente: ${ex.docTitle}
                </p>
              ` : ''}
            </div>
            ${ex.documentId ? `
              <button type="button" class="btn-goto-exam-doc inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/15 to-amber-500/25 hover:from-amber-500 hover:to-amber-600 text-amber-300 hover:text-slate-950 border border-amber-500/40 text-xs font-bold transition-all shrink-0 active:scale-95 shadow-sm hover:shadow-amber-500/20" data-goto="reader" data-param="${ex.documentId}">
                <span class="material-symbols-outlined text-[15px]">menu_book</span>
                <span>Ver en Apuntes</span>
              </button>
            ` : ''}
          </div>
        `).join('');

        list.querySelectorAll('[data-goto]').forEach(btn => {
          btn.addEventListener('click', () => {
            closeExamScheduleModal();
          });
        });
      }

      if (footerCount) {
        footerCount.textContent = `${exams.length} ${exams.length === 1 ? 'examen registrado' : 'exámenes registrados'}`;
      }
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeExamScheduleModal() {
    const modal = document.getElementById('exam-schedule-modal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  /* ========================================================================
     3. LECTOR DE CÁTEDRAS & APUNTES MAESTROS
     ======================================================================== */
  function initReader() {
    const filterSelect = document.getElementById('reader-filter-select');
    const btnCopyDoc = document.getElementById('btn-copy-doc');
    const btnExportWord = document.getElementById('btn-export-word');
    const btnExportPdf = document.getElementById('btn-export-pdf');

    if (filterSelect) {
      filterSelect.innerHTML = `<option value="all">Todas las asignaturas (${LEX_DATA.documents.length})</option>` +
        LEX_DATA.courses.filter(c => LEX_DATA.documents.some(d => d.courseId === c.id))
          .map(c => `<option value="${c.id}">${c.name}</option>`).join('');
      filterSelect.addEventListener('change', () => renderToc(filterSelect.value));
    }

    renderToc('all');
    renderCurrentDoc();

    if (btnCopyDoc) {
      btnCopyDoc.addEventListener('click', () => {
        const doc = LEX_DATA.documents.find(d => d.id === state.currentDocId);
        if (doc) {
          navigator.clipboard.writeText(doc.content).then(() => showToast('📋 Apunte maestro copiado al portapapeles.'));
        }
      });
    }

    if (btnExportWord) {
      btnExportWord.addEventListener('click', () => {
        const doc = LEX_DATA.documents.find(d => d.id === state.currentDocId) || LEX_DATA.documents[0];
        showToast(`📄 Solicitud Verbatim generada para Word. Destino: /Desktop/Documentos_Word/${doc.title.slice(0, 30)}.docx`);
      });
    }

    if (btnExportPdf) {
      btnExportPdf.addEventListener('click', () => {
        openPdfModal();
      });
    }

    initPdfModal();
    initReaderTocPills();
  }

  /* Control de Navegación por Píldoras de Cátedra (7 Bloques Juris Obsidian) */
  function initReaderTocPills() {
    const pillsBar = document.getElementById('reader-toc-pills-bar');
    const docBody = document.getElementById('reader-body');
    if (!pillsBar) return;

    const pillBtns = pillsBar.querySelectorAll('.toc-pill-btn');
    pillBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const targetElem = document.getElementById(targetId);
        if (targetElem) {
          targetElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
          pillBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        } else {
          if (typeof showToast === 'function') {
            showToast(`ℹ️ Sección ${btn.textContent.trim()} no detectada en este documento.`);
          }
        }
      });
    });

    if (docBody) {
      docBody.addEventListener('scroll', () => {
        const headers = docBody.querySelectorAll('.reader-section-header');
        let currentSectionId = null;
        const readerRect = docBody.getBoundingClientRect();

        headers.forEach(h => {
          const rect = h.getBoundingClientRect();
          if (rect.top - readerRect.top <= 140) {
            currentSectionId = h.id;
          }
        });

        if (currentSectionId) {
          pillBtns.forEach(b => {
            if (b.getAttribute('data-target') === currentSectionId) {
              b.classList.add('active');
            } else {
              b.classList.remove('active');
            }
          });
        }
      });
    }
  }

  /* ========================================================================
     MODAL & MOTOR DE EXPORTACIÓN EN PDF (REGLA VERBATIM & DESKTOP)
     ======================================================================== */
  function initPdfModal() {
    const modal = document.getElementById('pdf-export-modal');
    const btnClose = document.getElementById('btn-close-pdf-modal');
    const btnCloseFooter = document.getElementById('btn-close-pdf-modal-footer');
    const btnPrint = document.getElementById('btn-modal-pdf-print');
    const btnPreview = document.getElementById('btn-modal-pdf-preview');

    if (btnClose) btnClose.addEventListener('click', closePdfModal);
    if (btnCloseFooter) btnCloseFooter.addEventListener('click', closePdfModal);

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closePdfModal();
      });
    }

    if (btnPrint) {
      btnPrint.addEventListener('click', () => {
        const doc = LEX_DATA.documents.find(d => d.id === state.currentDocId) || LEX_DATA.documents[0];
        if (doc) printDocumentPdf(doc, true);
      });
    }

    if (btnPreview) {
      btnPreview.addEventListener('click', () => {
        const doc = LEX_DATA.documents.find(d => d.id === state.currentDocId) || LEX_DATA.documents[0];
        if (doc) printDocumentPdf(doc, false);
      });
    }
  }

  function openPdfModal() {
    const doc = LEX_DATA.documents.find(d => d.id === state.currentDocId) || LEX_DATA.documents[0];
    if (!doc) return;

    const modalTitle = document.getElementById('pdf-modal-title');
    const modalSubtitle = document.getElementById('pdf-modal-subtitle');
    const modalDest = document.getElementById('pdf-modal-dest-path');
    const modal = document.getElementById('pdf-export-modal');

    if (modalTitle) modalTitle.textContent = `Clase ${doc.classNumber || '—'}: ${doc.title}`;
    if (modalSubtitle) modalSubtitle.textContent = `${doc.courseName} · Regla Verbatim · Fidelidad Doctrinal y Articular`;
    if (modalDest) modalDest.textContent = `~/Desktop/Documentos_PDF/${doc.courseName}/`;

    if (modal) modal.classList.add('active');
  }

  function closePdfModal() {
    const modal = document.getElementById('pdf-export-modal');
    if (modal) modal.classList.remove('active');
  }

  function printDocumentPdf(doc, autoPrint = true) {
    if (!doc) return;
    showToast(`🖨️ Preparando documento A4 sin cortes para "${doc.title.slice(0, 25)}..."`);

    const cleanTitle = (doc.title || 'apunte')
      .replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_ -]/g, '')
      .trim();
    const cleanCourse = (doc.courseName || 'Derecho').trim();
    const unitLabel = doc.unit ? ` - Unidad ${doc.unit}` : '';
    const fullDocTitle = `${cleanCourse}${unitLabel} - Clase ${doc.classNumber || '1'} - ${cleanTitle}`;

    const htmlContent = generatePrintableHtml(doc, fullDocTitle);

    // Abrir ventana limpia con el documento
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();

      if (autoPrint) {
        setTimeout(() => {
          printWindow.print();
        }, 500);
      }
    } else {
      // Fallback a iframe invisible si el navegador bloquea pestañas nuevas
      let iframe = document.getElementById('lex-print-iframe');
      if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = 'lex-print-iframe';
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        iframe.style.visibility = 'hidden';
        document.body.appendChild(iframe);
      }

      const docFrame = iframe.contentWindow.document;
      docFrame.open();
      docFrame.write(htmlContent);
      docFrame.close();

      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      }, 500);
    }

    closePdfModal();
    if (autoPrint) {
      showToast(`📄 En el diálogo de macOS, selecciona "Guardar como PDF".`);
    }
  }

  function generatePrintableHtml(doc, fullDocTitle) {
    const bodyHtml = parseMarkdownToHtml(doc.content);
    const titleText = fullDocTitle || `${doc.courseName} - Clase ${doc.classNumber || '1'} - ${doc.title}`;
    const startsWithHeading = doc.content && doc.content.trim().startsWith('#');

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(titleText)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Epilogue:ital,wght@0,400..800;1,400..800&family=Plus+Jakarta+Sans:ital,wght@0,400..800;1,400..800&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4 portrait;
      margin: 18mm 16mm 18mm 16mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      font-size: 10pt;
      line-height: 1.6;
      color: #0f172a;
      background: #f8fafc;
      margin: 0;
      padding: 0;
      width: 100%;
      overflow-wrap: break-word;
      word-wrap: break-word;
    }

    /* Barra superior en pantalla (no se imprime) */
    .screen-top-bar {
      position: sticky;
      top: 0;
      background: #0f172a;
      color: #ffffff;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 9999;
      box-shadow: 0 2px 12px rgba(0,0,0,0.25);
    }
    .screen-top-bar-info {
      font-size: 0.92rem;
      font-weight: 600;
      color: #f1f5f9;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 65%;
    }
    .screen-top-bar-actions {
      display: flex;
      gap: 10px;
    }
    .btn-screen-print {
      background: #d97706;
      color: #ffffff;
      font-weight: 700;
      border: none;
      padding: 8px 18px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.88rem;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background 0.2s;
    }
    .btn-screen-print:hover {
      background: #b45309;
    }
    .btn-screen-close {
      background: rgba(255,255,255,0.12);
      color: #cbd5e1;
      border: 1px solid rgba(255,255,255,0.25);
      padding: 8px 14px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.88rem;
    }
    .btn-screen-close:hover {
      background: rgba(255,255,255,0.2);
      color: #ffffff;
    }

    /* Hoja de papel A4 */
    .paper-sheet {
      max-width: 820px;
      margin: 24px auto 48px auto;
      background: #ffffff;
      padding: 40px 48px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      box-shadow: 0 4px 24px rgba(15, 23, 42, 0.08);
    }

    @media print {
      .screen-top-bar {
        display: none !important;
      }
      body {
        background: #ffffff !important;
      }
      .paper-sheet {
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
      }
    }

    /* Encabezado Institucional sobrio */
    .pdf-inst-header {
      border-bottom: 2px solid #b45309;
      padding-bottom: 12px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      page-break-after: avoid;
    }
    .pdf-inst-title {
      font-size: 8.5pt;
      font-weight: 700;
      color: #78350f;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .pdf-verbatim-badge {
      display: inline-block;
      background: #fef3c7;
      color: #92400e;
      border: 1px solid #d97706;
      font-size: 8pt;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 4px;
    }

    /* Tipografía y Contenido */
    h1, h2, h3, h4 {
      page-break-after: avoid;
      break-after: avoid;
      color: #1e293b;
    }
    h1 {
      font-family: 'Epilogue', Georgia, serif;
      font-size: 15pt;
      color: #1e293b;
      border-bottom: 1.5px solid #cbd5e1;
      padding-bottom: 6px;
      margin-top: 14px;
      margin-bottom: 12px;
      line-height: 1.25;
    }
    h2 {
      font-family: 'Epilogue', Georgia, serif;
      font-size: 12pt;
      color: #b45309;
      margin-top: 20px;
      margin-bottom: 8px;
      border-bottom: 1px solid #f1f5f9;
      padding-bottom: 4px;
    }
    h3 {
      font-size: 10.5pt;
      color: #334155;
      margin-top: 14px;
      margin-bottom: 6px;
    }
    h4 {
      font-size: 9.5pt;
      color: #0369a1;
      margin-top: 10px;
      margin-bottom: 4px;
    }
    p {
      margin: 0 0 8pt 0;
      text-align: justify;
      orphans: 3;
      widows: 3;
      color: #1e293b;
    }
    ul, ol {
      margin: 0 0 10pt 0;
      padding-left: 20pt;
    }
    li {
      margin-bottom: 3.5pt;
    }

    /* Tablas con protección de salto */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 14pt 0;
      page-break-inside: avoid;
      break-inside: avoid;
      font-size: 8.8pt;
      table-layout: auto;
    }
    thead {
      display: table-header-group;
    }
    tr {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 6pt 8pt;
      text-align: left;
      word-break: normal;
      overflow-wrap: break-word;
    }
    th {
      background: #f8fafc;
      color: #1e293b;
      font-weight: 700;
      border-bottom: 2px solid #94a3b8;
    }
    tr:nth-child(even) {
      background: #fafafa;
    }

    /* Bloques de Cita */
    blockquote {
      border-left: 4px solid #d97706;
      background: #fefce8;
      padding: 8pt 12pt;
      margin: 10pt 0;
      font-style: italic;
      color: #713f12;
      page-break-inside: avoid;
      break-inside: avoid;
      border-radius: 0 4px 4px 0;
    }

    /* Pastillas para páginas y artículos */
    .doctrinal-quote-pill {
      display: inline-block;
      background: #fef3c7 !important;
      border: 1px solid #d97706 !important;
      color: #92400e !important;
      font-weight: 700;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 8.5pt;
      white-space: nowrap;
    }
    .norm-tag-pill {
      display: inline-block;
      background: #e0f2fe !important;
      border: 1px solid #0284c7 !important;
      color: #0369a1 !important;
      font-weight: 700;
      padding: 1px 5px;
      border-radius: 3px;
      font-size: 8.5pt;
      white-space: nowrap;
    }

    /* Pie de página */
    .pdf-footer {
      border-top: 1px solid #e2e8f0;
      padding-top: 8px;
      margin-top: 24px;
      font-size: 8pt;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
      page-break-inside: avoid;
      break-inside: avoid;
    }
  </style>
</head>
<body>
  <!-- Barra de control en pantalla -->
  <div class="screen-top-bar">
    <div class="screen-top-bar-info">
      <span>📕 <strong>${escapeHtml(doc.courseName)}</strong> — Clase ${doc.classNumber || '1'}: ${escapeHtml(doc.title)}</span>
    </div>
    <div class="screen-top-bar-actions">
      <button class="btn-screen-print" onclick="window.print()">
        🖨️ Guardar como PDF / Imprimir
      </button>
      <button class="btn-screen-close" onclick="window.close()">
        ✕ Cerrar
      </button>
    </div>
  </div>

  <!-- Documento oficial A4 -->
  <main class="paper-sheet">
    <header class="pdf-inst-header">
      <div class="pdf-inst-title">
        Universidad Nacional de San Agustín · Facultad de Derecho
      </div>
      <div class="pdf-verbatim-badge">
        ⚖️ Regla Verbatim · Fidelidad Absoluta
      </div>
    </header>

    ${startsWithHeading ? '' : `<h1>Clase ${doc.classNumber || '—'}: ${escapeHtml(doc.title)}</h1>`}

    <article class="pdf-article-body">
      ${bodyHtml}
    </article>

    <footer class="pdf-footer">
      <span>Iuris Hub · LexAcademy — Documento Oficial de Estudio Jurídico</span>
      <span>Citas Doctrinales con Páginas Exactas & Articulación Normativa</span>
    </footer>
  </main>
</body>
</html>`;
  }

  function renderToc(courseFilter) {
    const tocList = document.getElementById('reader-toc-list');
    if (!tocList) return;

    const filtered = courseFilter === 'all'
      ? LEX_DATA.documents
      : LEX_DATA.documents.filter(d => d.courseId === courseFilter);

    const grouped = {};
    filtered.forEach(doc => {
      if (!grouped[doc.courseId]) grouped[doc.courseId] = [];
      grouped[doc.courseId].push(doc);
    });

    Object.values(grouped).forEach(docs => docs.sort((a, b) => {
      const uA = a.unit || 1;
      const uB = b.unit || 1;
      if (uA !== uB) return uA - uB;
      return (a.classNumber || 0) - (b.classNumber || 0);
    }));

    let html = '';
    LEX_DATA.courses.forEach(course => {
      const docs = grouped[course.id];
      if (!docs || docs.length === 0) return;

      html += `<div class="toc-course-group">
        <div class="toc-course-header" style="border-left: 3px solid ${course.color};">
          <span>${course.icon}</span> <span>${course.name}</span>
        </div>`;

      docs.forEach(doc => {
        const unitNum = doc.unit || 1;
        const unitBadge = `<span style="display:inline-block; font-size: 0.7rem; font-weight: 700; padding: 1px 5px; border-radius: 4px; background: rgba(212, 175, 55, 0.18); color: #d4af37; margin-right: 6px; border: 1px solid rgba(212, 175, 55, 0.35);">U${unitNum}</span>`;
        html += `
          <div class="toc-item ${doc.id === state.currentDocId ? 'active' : ''}" data-doc-id="${doc.id}">
            <div class="toc-item-title">${unitBadge}Clase ${doc.classNumber || '—'}: ${doc.title}</div>
            <div class="toc-item-date">📅 ${doc.date} · Unidad ${unitNum}</div>
          </div>`;
      });

      html += `</div>`;
    });

    if (!html) {
      html = `<div style="padding: 24px; text-align:center; color: var(--text-dim);">No hay apuntes cargados para este filtro.</div>`;
    }

    tocList.innerHTML = html;

    tocList.querySelectorAll('.toc-item').forEach(item => {
      item.addEventListener('click', () => {
        state.currentDocId = item.getAttribute('data-doc-id');
        renderToc(document.getElementById('reader-filter-select')?.value || 'all');
        renderCurrentDoc();
      });
    });
  }

  function renderCurrentDoc() {
    const doc = LEX_DATA.documents.find(d => d.id === state.currentDocId) || LEX_DATA.documents[0];
    if (!doc) return;

    const docTitle = document.getElementById('reader-doc-title');
    const docSubtitle = document.getElementById('reader-doc-subtitle');
    const docBody = document.getElementById('reader-body');

    if (docTitle) docTitle.textContent = doc.title;
    const currentUnit = doc.unit || 1;
    if (docSubtitle) docSubtitle.textContent = `${doc.courseName} · Unidad ${currentUnit} · Clase ${doc.classNumber || '—'} · ${doc.date} · Fuentes: ${doc.authors}`;
    if (docBody) {
      docBody.innerHTML = parseMarkdownToHtml(doc.content);
      docBody.scrollTop = 0;
    }

    // Reset active TOC pill to sec-1
    const pillBtns = document.querySelectorAll('#reader-toc-pills-bar .toc-pill-btn');
    pillBtns.forEach((b, idx) => {
      if (idx === 0) b.classList.add('active');
      else b.classList.remove('active');
    });
  }

  /* Parser Markdown - Juris Obsidian & Cátedras Multi-Agent */
  function parseMarkdownToHtml(md) {
    if (!md) return '';
    let html = md.trim();

    // 1. Extraer y proteger bloques de código cercados (ASCII diagrams, esquemas, código)
    const codeBlocks = [];
    html = html.replace(/```(?:([a-zA-Z0-9_-]+)?\n)?([\s\S]*?)```/g, (match, lang, code) => {
      const index = codeBlocks.length;
      const safeCode = (code || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const langLabel = (lang || 'ascii').toUpperCase();
      const title = (langLabel === 'ASCII' || langLabel === 'TEXT' || langLabel === 'DIAGRAM')
        ? '<span class="material-symbols-outlined text-[14px]">schema</span> Esquema / Diagrama Dogmático'
        : `<span class="material-symbols-outlined text-[14px]">terminal</span> Código: ${langLabel}`;

      const blockHtml = `
<div class="ascii-diagram-wrapper">
  <div class="ascii-diagram-header">
    <span class="ascii-diagram-title">${title}</span>
    <button class="btn-copy-ascii" onclick="navigator.clipboard.writeText(this.closest('.ascii-diagram-wrapper').querySelector('code').innerText); if(typeof showToast==='function') showToast('📋 Diagrama copiado al portapapeles');">Copiar</button>
  </div>
  <pre class="ascii-diagram"><code class="ascii-diagram-code">${safeCode.trim()}</code></pre>
</div>`;
      codeBlocks.push(blockHtml);
      return `\n\n___CODE_BLOCK_${index}___\n\n`;
    });

    // 2. Callouts Semánticos de Cátedra (> [!NOTE], > [!DOCTRINA], > [!ALERTA])
    html = html.replace(/> \[!(NOTE|DOCTRINA|DOGMATICA|JURISPRUDENCIA|CRITERIO|ALERTA|EXAMEN|WARNING|CAUTION|TIP)\]\s*\n((?:> .*\n?)*)/gi, (_, type, p1) => {
      const content = p1.replace(/^> ?/gm, '');
      const t = type.toUpperCase();
      if (t === 'ALERTA' || t === 'EXAMEN' || t === 'WARNING' || t === 'CAUTION') {
        return `<div class="exam-alert-callout"><div class="exam-alert-header"><span class="material-symbols-outlined text-[15px]">crisis_alert</span> Alerta de Cátedra / Énfasis Oral de Examen</div><div>${content}</div></div>`;
      } else if (t === 'DOCTRINA' || t === 'DOGMATICA' || t === 'CRITERIO') {
        return `<div class="doctrine-callout"><div class="doctrine-callout-header"><span class="material-symbols-outlined text-[15px]">auto_stories</span> Criterio Dogmático / Doctrina Autorizada</div><div>${content}</div></div>`;
      } else {
        return `<div class="doctrine-callout"><div class="doctrine-callout-header"><span class="material-symbols-outlined text-[15px]">bookmark</span> Nota Metodológica de Cátedra</div><div>${content}</div></div>`;
      }
    });

    // 3. Fórmulas matemáticas o lógicas simples ($$)
    html = html.replace(/\$\$(.*?)\$\$/g, '<div style="background:var(--bg-surface);padding:12px;border-radius:var(--radius-sm);text-align:center;font-family:var(--font-mono);color:var(--gold-primary);margin:16px 0;border:1px solid rgba(212,175,55,0.2);">$1</div>');

    // 4. Tablas Markdown
    html = html.replace(/\|(.+)\|\n\|(?:[\s\-:]+\|)+\n((?:\|.*\|\n?)*)/g, (_, header, body) => {
      const headers = header.split('|').filter(h => h.trim()).map(h => `<th>${h.trim()}</th>`).join('');
      const rows = body.trim().split('\n').map(row => {
        const cells = row.split('|').filter(c => c.trim()).map(c => `<td>${c.trim()}</td>`).join('');
        return `<tr>${cells}</tr>`;
      }).join('');
      return `<table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
    });

    // 5. Encabezados y Bloques Oficiales I al VII (Para navegación rápida con píldoras)
    const romanMap = { 'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6, 'VII': 7 };
    html = html.replace(/^##\s+(I|II|III|IV|V|VI|VII)\.\s*(.*$)/gim, (match, roman, rest) => {
      const rUpper = roman.toUpperCase();
      const secNum = romanMap[rUpper] || 1;
      return `<h2 id="sec-${secNum}" class="reader-section-header" data-section="${secNum}"><span class="section-roman">${rUpper}.</span> ${rest}</h2>`;
    });

    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^#### (.*$)/gim, '<h4 style="color:var(--cyan-accent);margin-top:14px;font-weight:700;">$1</h4>');

    // 6. Énfasis tipográfico
    html = html.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // 7. Citas con páginas exactas (estilo pp. 53-83 / p. 12)
    html = html.replace(/(pp?\.\s*\d+(?:\s*[-–]\s*\d+)?)/gi, '<span class="doctrinal-quote-pill">📖 $1</span>');
    // Artículos normativos (estilo Art. 140 / Arts. 1969-1970)
    // 7.1 Resaltado Destacado de "EXAMEN:" en apuntes de cátedra (Sincronizado con Cronograma)
    html = html.replace(/^\s*(?:[-*•]|\d+\.)*\s*(?:\*\*)?EXAMEN\s*:\s*(?:\*\*)?\s*(.*$)/gim, (_, examText) => {
      const clean = examText.trim().replace(/^[*_\s]+|[*_\s]+$/g, '');
      if (/no\s+se\s+registraron/i.test(clean)) return `*No se registraron tareas ni evaluaciones pendientes asignadas en esta cátedra.*`;
      return `<div class="exam-schedule-highlight-box">
        <div class="exam-schedule-highlight-header">
          <span class="material-symbols-outlined text-[17px]">event_available</span>
          <span>EVALUACIÓN OFICIAL IDENTIFICADA · PROGRAMADA EN CRONOGRAMA</span>
        </div>
        <p class="exam-schedule-highlight-text">${clean}</p>
      </div>`;
    });

    // 8. Listas ordenadas y desordenadas
    html = html.replace(/^\s*(\d+)\.\s+(.*$)/gim, '<li value="$1">$2</li>');
    html = html.replace(/^\s*[-•]\s+(.*$)/gim, '<li>$1</li>');

    // Envolver listas
    html = html.replace(/(<li[^>]*>.*<\/li>\n?)+/g, match => {
      if (match.includes('value=')) return `<ol>${match}</ol>`;
      return `<ul>${match}</ul>`;
    });

    html = html.replace(/^---$/gim, '<hr style="border:none;border-top:1px solid rgba(118,134,158,0.2);margin:28px 0;">');

    // 9. Párrafos
    html = html.split('\n\n').map(para => {
      const trimmed = para.trim();
      if (!trimmed) return '';
      if (/^<(h[1-4]|table|ul|ol|blockquote|hr|div)/.test(trimmed)) return trimmed;
      if (trimmed.startsWith('___CODE_BLOCK_')) return trimmed;
      return `<p>${trimmed.replace(/\n/g, '<br>')}</p>`;
    }).join('\n');

    // 10. Restaurar bloques de código / diagramas protegidos
    codeBlocks.forEach((block, idx) => {
      html = html.replace(new RegExp(`(<p>)?___CODE_BLOCK_${idx}___(<\/p>)?`, 'g'), block);
    });

    return html;
  }

  /* ========================================================================
     4. BUSCADOR NORMATIVO ROBUSTO (Con Relevancia, Sumillas y Filtros)
     ======================================================================== */
  let searchDebounce = null;
  let currentActiveArticlesList = [];
  let currentModalArtIndex = -1;
  let currentModalFontSizeIdx = 1; // 0: font-sm, 1: font-md, 2: font-lg, 3: font-xl
  const fontSizes = ['font-sm', 'font-md', 'font-lg', 'font-xl'];

  // Helper para extraer sumilla y cuerpo de forma limpia
  function parseArticleMeta(art) {
    let title = (art.title || '').trim();
    let body = (art.body || '').trim();

    // Asignar sumillas doctrinales canónicas para artículos del Título Preliminar con título vacío
    if (!title) {
      if (art.id === 'cc-ii') title = 'Principio de no amparo del abuso del derecho';
      else if (art.id === 'cpc-v') title = 'Principios de Inmediación, Concentración, Economía y Celeridad Procesales';
    }

    // Si el título está vacío, revisar si la primera línea del cuerpo es la sumilla
    if (!title && body) {
      const lines = body.split('\n');
      const firstLine = lines[0].trim();
      if (
        firstLine.length > 0 &&
        firstLine.length < 110 &&
        !firstLine.endsWith('.') &&
        !/^(el que|será|los que|toda persona|quien|nadie|las personas|el juez)/i.test(firstLine)
      ) {
        title = firstLine;
        body = lines.slice(1).join('\n').trim();
      }
    }

    // Si la sumilla es genérica ("Definición", "Noción", "Objeto", etc.), asegurar enriquecimiento contextual
    const genericSet = new Set(['definición', 'definicion', 'noción', 'nocion', 'objeto', 'concepto', 'finalidad']);
    if (genericSet.has(title.toLowerCase())) {
      let ctx = '';
      if (art.subcapitulo && art.subcapitulo.includes(':')) ctx = art.subcapitulo.split(':')[1].trim();
      else if (art.capitulo && art.capitulo.includes(':') && !/disposiciones\s+generales/i.test(art.capitulo)) ctx = art.capitulo.split(':')[1].trim();
      else if (art.titulo && art.titulo.includes(':')) ctx = art.titulo.split(':')[1].trim();
      else if (art.seccion && art.seccion.includes(':')) ctx = art.seccion.split(':')[1].trim();
      else if (art.breadcrumb) {
        const lastPart = art.breadcrumb.split('›').pop().trim();
        ctx = lastPart.includes(':') ? lastPart.split(':')[1].trim() : lastPart;
      }
      if (ctx) {
        title = `${title} · ${ctx}`;
      }
    }

    return { title, body };
  }

  // Constantes y mapeos de números romanos para el Título Preliminar
  const ROMAN_TO_NUM = { 'i': 1, 'ii': 2, 'iii': 3, 'iv': 4, 'v': 5, 'vi': 6, 'vii': 7, 'viii': 8, 'ix': 9, 'x': 10, 'xi': 11, 'xii': 12 };
  const NUM_TO_ROMAN = { 1: 'i', 2: 'ii', 3: 'iii', 4: 'iv', 5: 'v', 6: 'vi', 7: 'vii', 8: 'viii', 9: 'ix', 10: 'x', 11: 'xi', 12: 'xii' };
  const ROMAN_SET = new Set(Object.keys(ROMAN_TO_NUM));

  function isRomanArticle(artNumber) {
    const raw = (artNumber || '').replace(/^Artículo\s+/i, '').toLowerCase();
    return ROMAN_SET.has(raw);
  }

  // Helper para tema visual según cuerpo normativo
  function getNormTheme(shortCode) {
    switch (shortCode) {
      case 'CP':
        return {
          icon: '⚔️',
          label: 'Código Penal (1991)',
          officialName: 'Código Penal del Perú · D. Leg. 635',
          badgeClass: 'badge-cp',
          cardNormClass: 'norm-cp',
          color: '#f43f5e'
        };
      case 'CC':
        return {
          icon: '🏛️',
          label: 'Código Civil (1984)',
          officialName: 'Código Civil del Perú · D. Leg. 295',
          badgeClass: 'badge-cc',
          cardNormClass: 'norm-cc',
          color: '#D4AF37'
        };
      case 'CPC':
        return {
          icon: '📜',
          label: 'Código Procesal Civil',
          officialName: 'Código Procesal Civil · TUO R.M. 010-93-JUS',
          badgeClass: 'badge-cpc',
          cardNormClass: 'norm-cpc',
          color: '#06b6d4'
        };
      case 'CONST':
        return {
          icon: '🇵🇪',
          label: 'Constitución Política (1993)',
          officialName: 'Constitución Política del Perú de 1993',
          badgeClass: 'badge-const',
          cardNormClass: 'norm-const',
          color: '#8b5cf6'
        };
      default:
        return {
          icon: '⚖️',
          label: 'Cuerpo Normativo',
          officialName: 'Normativa Oficial Peruana',
          badgeClass: 'badge-cc',
          cardNormClass: 'norm-cc',
          color: '#D4AF37'
        };
    }
  }

  // Formateador editorial de texto jurídico (incisos, párrafos, notas)
  function formatLegalBodyHtml(bodyText, query = '') {
    if (!bodyText) return '';

    // Separar concordancias o notas modificatorias al final
    const concPattern = /(?:\n\s*\n|\n)(?:\(\*\)|\bCONCORDANCIAS\b|\bRECTIFICADO POR\b|LIBRO\s+[IVXLCDM]+|SECCION\s+[A-Z]+|TITULO\s+[A-Z]+)[\s\S]*/i;
    let mainText = bodyText;
    let concordanceText = '';

    const matchConc = bodyText.match(concPattern);
    if (matchConc && matchConc.index > 25) {
      mainText = bodyText.slice(0, matchConc.index).trim();
      concordanceText = bodyText.slice(matchConc.index).trim();
    }

    const rawParagraphs = mainText.split(/\n\s*\n/);
    let html = '';

    rawParagraphs.forEach(para => {
      const trimmed = para.trim();
      if (!trimmed) return;

      // Detectar si el párrafo contiene incisos numerados (ej: "1. ...", "1.- ...", "a) ...")
      const lines = trimmed.split('\n');
      const hasIncisos = lines.some(l => /^\s*(?:\d+|[a-z])[\.\-\)]\s+/i.test(l));

      if (hasIncisos) {
        lines.forEach(line => {
          const lineTrim = line.trim();
          if (!lineTrim) return;
          const numMatch = lineTrim.match(/^\s*(\d+|[a-z])(?:[\.\-\)]|\.-)\s*(.*)/i);
          if (numMatch) {
            const num = numMatch[1];
            const text = highlightMatch(numMatch[2], query);
            html += `
              <div class="legal-inciso-item">
                <span class="legal-num-badge">${num}</span>
                <div class="legal-inciso-text">${text}</div>
              </div>`;
          } else {
            const highlighted = highlightMatch(lineTrim, query);
            html += `<p class="article-intro-p">${highlighted}</p>`;
          }
        });
      } else {
        // Párrafo general: comprobar si conmina sanción penal
        const isPunitive = /pena privativa de libertad|ser[áa] reprimido|cadena perpetua|inhabilitaci[óo]n/i.test(trimmed);
        const highlighted = highlightMatch(trimmed, query);

        if (isPunitive && trimmed.length < 280) {
          html += `
            <div class="legal-punitive-callout">
              <span class="material-symbols-outlined punitive-icon">gavel</span>
              <div>${highlighted}</div>
            </div>`;
        } else {
          html += `<p class="article-intro-p">${highlighted}</p>`;
        }
      }
    });

    if (concordanceText) {
      html += `
        <div class="legal-concordance-box">
          <strong>📜 Modificaciones, Concordancias &amp; Fe de Erratas</strong>
          <div>${escapeHtml(concordanceText).replace(/\n/g, '<br>')}</div>
        </div>`;
    }

    return html;
  }

  function initNormSearch() {
    const searchInput = document.getElementById('search-norm-input');
    const clearBtn = document.getElementById('btn-clear-search-norm');
    const filterBtns = document.querySelectorAll('.code-filter-btn');

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        if (clearBtn) {
          clearBtn.classList.toggle('hidden', !searchInput.value.trim());
        }
        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(triggerSearchRender, 140);
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearBtn.classList.add('hidden');
        triggerSearchRender();
        searchInput.focus();
      });
    }

    // Atajo de teclado '/' para enfocar el buscador
    window.addEventListener('keydown', (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        const viewSearch = document.getElementById('view-search');
        if (viewSearch && viewSearch.classList.contains('active')) {
          e.preventDefault();
          searchInput?.focus();
          searchInput?.select();
        }
      }
    });

    // Chips de sugerencias rápidas
    document.querySelectorAll('.quick-chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-search');
        if (q) window.setSearch(q);
      });
    });

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.currentCodeFilter = btn.getAttribute('data-code');
        triggerSearchRender();
      });
    });

    triggerSearchRender();
  }

  function triggerSearchRender() {
    const resultsContainer = document.getElementById('articles-results-list');
    const searchInput = document.getElementById('search-norm-input');
    const clearBtn = document.getElementById('btn-clear-search-norm');
    if (!resultsContainer) return;

    const query = (searchInput?.value || '').trim().toLowerCase();
    const codeFilter = state.currentCodeFilter || 'all';

    if (clearBtn) {
      clearBtn.classList.toggle('hidden', !query);
    }

    if (typeof ARTICLES_INDEX === 'undefined') {
      resultsContainer.innerHTML = `<div style="text-align:center;padding:48px;color:var(--text-dim);">⏳ Cargando base de datos normativa…</div>`;
      return;
    }

    // Actualizar contadores de los botones de filtro si no hay búsqueda
    if (!query) {
      const counts = {
        all: ARTICLES_INDEX.length,
        CC: ARTICLES_INDEX.filter(a => a.shortCode === 'CC').length,
        CP: ARTICLES_INDEX.filter(a => a.shortCode === 'CP').length,
        CPC: ARTICLES_INDEX.filter(a => a.shortCode === 'CPC').length,
        CONST: ARTICLES_INDEX.filter(a => a.shortCode === 'CONST').length
      };

      document.getElementById('count-filter-all') && (document.getElementById('count-filter-all').textContent = counts.all.toLocaleString());
      document.getElementById('count-filter-cc') && (document.getElementById('count-filter-cc').textContent = counts.CC.toLocaleString());
      document.getElementById('count-filter-cp') && (document.getElementById('count-filter-cp').textContent = counts.CP.toLocaleString());
      document.getElementById('count-filter-cpc') && (document.getElementById('count-filter-cpc').textContent = counts.CPC.toLocaleString());
      document.getElementById('count-filter-const') && (document.getElementById('count-filter-const').textContent = counts.CONST.toLocaleString());

      const totalInCode = codeFilter === 'all' ? counts.all : counts[codeFilter];

      resultsContainer.innerHTML = `
        <div class="search-empty-state">
          <div class="empty-icon">⚖️</div>
          <h3 class="empty-title">${totalInCode.toLocaleString()} artículos disponibles para consultar</h3>
          <p class="empty-desc">
            Escribe el número exacto del artículo o un concepto dogmático para obtener concordancias y desgloses inmediatos.
          </p>
          <div class="search-quick-chips" style="justify-content:center;margin-top:14px;margin-bottom:0;">
            <button type="button" class="quick-chip-btn" onclick="setSearch('art 108')">Art. 108 (Asesinato)</button>
            <button type="button" class="quick-chip-btn" onclick="setSearch('art 219')">Art. 219 (Nulidad CC)</button>
            <button type="button" class="quick-chip-btn" onclick="setSearch('dolo')">Dolo</button>
            <button type="button" class="quick-chip-btn" onclick="setSearch('homicidio')">Homicidio</button>
            <button type="button" class="quick-chip-btn" onclick="setSearch('legitima defensa')">Legítima Defensa</button>
          </div>
        </div>`;
      return;
    }

    // 1. Detectar si el usuario busca TODO el Título Preliminar (ej. "titulo preliminar", "título preliminar", "preliminar", "tp", "arts preliminar")
    const isAllTP = /^(?:(?:los\s+)?arts?\.?\s*(?:del?\s*)?)?(?:t[íi]tulo\s+preliminar|preliminar|tp)$/i.test(query);

    // 2. Detectar si busca un artículo específico del Título Preliminar por arábigo o romano + tp (ej: "art 1 tp", "art 5 titulo preliminar", "tp 1", "tp v", "1 tp")
    let targetRoman = null;
    const tpNumMatch = query.match(/^(?:art[íi]culo|art\.?)?\s*(\d+|[ivx]+)\s*(?:del\s+)?(?:t[íi]tulo\s+preliminar|preliminar|tp)$/i) ||
                       query.match(/^(?:t[íi]tulo\s+preliminar|preliminar|tp)\s*(?:art[íi]culo|art\.?)?\s*(\d+|[ivx]+)$/i);
    if (tpNumMatch) {
      const val = tpNumMatch[1].toLowerCase();
      if (/^\d+$/.test(val)) {
        targetRoman = NUM_TO_ROMAN[parseInt(val, 10)] || null;
      } else if (ROMAN_SET.has(val)) {
        targetRoman = val;
      }
    }

    // 3. Detectar búsqueda directa de número romano (ej. "art i", "art. v", "articulo x", "i", "v", "x", "iv", "art ii")
    if (!targetRoman && !isAllTP) {
      const directRomanMatch = query.match(/^(?:art[íi]culo|art\.?)\s*([ivx]+)$/i);
      if (directRomanMatch && ROMAN_SET.has(directRomanMatch[1].toLowerCase())) {
        targetRoman = directRomanMatch[1].toLowerCase();
      } else if (ROMAN_SET.has(query)) {
        targetRoman = query;
      }
    }

    // 4. Detectar búsqueda numérica arábiga estándar (ej. "art 108", "art. 108", "108", "108-a")
    let targetNum = null;
    if (!isAllTP && !targetRoman) {
      const artNumMatch = query.match(/^(?:art[íi]culo|art\.?)\s*(\d+[a-z\-]*)$/i) || query.match(/^(\d+[a-z\-]*)$/i);
      targetNum = artNumMatch ? artNumMatch[1].toLowerCase() : null;
    }

    // ALGORITMO DE PUNTUACIÓN Y CONTEOS POR CÓDIGO
    const scoredResults = [];
    const codeCounts = { all: 0, CC: 0, CP: 0, CPC: 0, CONST: 0 };

    ARTICLES_INDEX.forEach(art => {
      let score = 0;
      const artRawNum = art.number.replace(/^Artículo\s+/i, '').toLowerCase();
      const meta = parseArticleMeta(art);
      const titleLC = meta.title.toLowerCase();
      const bodyLC = meta.body.toLowerCase();
      const isRoman = ROMAN_SET.has(artRawNum);

      // Si busca todo el Título Preliminar
      if (isAllTP) {
        if (isRoman) {
          const orderNum = ROMAN_TO_NUM[artRawNum] || 99;
          score = 10000 - (orderNum * 10);
        } else {
          return;
        }
      } else if (targetRoman) {
        // Búsqueda específica de un artículo romano del Título Preliminar
        if (artRawNum === targetRoman) {
          score += 10000;
        } else {
          return;
        }
      } else if (targetNum) {
        // Búsqueda numérica estándar
        if (artRawNum === targetNum) {
          score += 10000;
        } else if (artRawNum.startsWith(targetNum + '-') || artRawNum.startsWith(targetNum)) {
          score += 5000;
        } else {
          return;
        }
      } else {
        // Búsqueda temática (ej. "abuso del derecho", "orden publico", "nulidad")
        const terms = query.split(/\s+/).filter(t => t.length > 1);
        const allTermsPresent = terms.every(t =>
          titleLC.includes(t) || bodyLC.includes(t) || artRawNum.includes(t)
        );

        if (!allTermsPresent) return;

        terms.forEach(term => {
          if (titleLC === term) score += 3000;
          else if (titleLC.includes(term)) score += 1500;

          if (bodyLC.startsWith(term) || bodyLC.startsWith('el que ' + term)) score += 800;

          const occurrences = (bodyLC.match(new RegExp(escapeRegex(term), 'g')) || []).length;
          score += occurrences * 50;
        });
      }

      if (score > 0) {
        codeCounts.all++;
        if (codeCounts[art.shortCode] !== undefined) {
          codeCounts[art.shortCode]++;
        }

        if (codeFilter === 'all' || art.shortCode === codeFilter) {
          scoredResults.push({ art, score, meta, isRoman });
        }
      }
    });

    // Actualizar insignias de conteo en los botones de filtro
    document.getElementById('count-filter-all') && (document.getElementById('count-filter-all').textContent = codeCounts.all);
    document.getElementById('count-filter-cc') && (document.getElementById('count-filter-cc').textContent = codeCounts.CC);
    document.getElementById('count-filter-cp') && (document.getElementById('count-filter-cp').textContent = codeCounts.CP);
    document.getElementById('count-filter-cpc') && (document.getElementById('count-filter-cpc').textContent = codeCounts.CPC);
    document.getElementById('count-filter-const') && (document.getElementById('count-filter-const').textContent = codeCounts.CONST);

    // Ordenar resultados por relevancia
    scoredResults.sort((a, b) => b.score - a.score);

    const totalFound = scoredResults.length;
    currentActiveArticlesList = scoredResults.map(item => item.art);
    const displayed = scoredResults.slice(0, 30);

    if (totalFound === 0) {
      resultsContainer.innerHTML = `
        <div class="search-empty-state">
          <div class="empty-icon">🔍</div>
          <h3 class="empty-title">No se encontraron artículos para "${escapeHtml(query)}"</h3>
          <p class="empty-desc">
            Intenta buscando con <strong>Art. I</strong>, <strong>Art. V</strong>, o escribe <strong>titulo preliminar</strong> para ver todas las disposiciones preliminares.
          </p>
        </div>`;
      return;
    }

    const metaQueryDesc = isAllTP ? 'Título Preliminar (Arts. I al X)' : `«${escapeHtml(query)}»`;

    resultsContainer.innerHTML =
      `<div class="search-results-meta-bar">
         <span>Encontrados: <strong class="meta-count">${totalFound}</strong> artículos para <span class="meta-query-badge">${metaQueryDesc}</span></span>
         <span class="meta-order-hint">Ordenados por jerarquía jurídica</span>
       </div>` +
      displayed.map(({ art, meta, isRoman }) => {
        const theme = getNormTheme(art.shortCode);
        const isCivil = art.shortCode === 'CC';
        const breakdown = isCivil ? (LEX_DATA.civilBreakdowns[art.id] || null) : null;
        const highlightedTitle = highlightMatch(meta.title || '', query);

        // Vista previa limpia del cuerpo (primeros 340 caracteres)
        const isLong = meta.body.length > 340;
        const previewRaw = isLong ? meta.body.slice(0, 340) + '…' : meta.body;
        const highlightedBody = highlightMatch(previewRaw, query);

        return `
          <div class="article-result-card ${theme.cardNormClass}" id="card-${art.id}">
            <div class="article-header">
              <div class="article-num-wrapper" style="cursor:pointer;" data-modal-art="${art.id}" title="Abrir visor completo de ${art.number}">
                <span class="article-num">
                  <span class="article-num-icon">${theme.icon}</span>
                  <span>${art.number}</span>
                </span>
                ${isRoman ? `<span class="article-tp-pill">🏛️ Título Preliminar</span>` : ''}
                ${art.breadcrumb ? `<span class="article-breadcrumb-pill" title="${escapeHtml(art.breadcrumb)}"><span class="material-symbols-outlined text-[13px] align-middle mr-1">account_balance</span>${escapeHtml(art.breadcrumb)}</span>` : ''}
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <button type="button" class="btn-card-header-compare ${state.compareArticles.includes(art.id) ? 'is-active' : ''}" data-compare-art="${art.id}" title="${state.compareArticles.includes(art.id) ? 'Quitar de la mesa de comparación' : 'Añadir a la mesa de comparación'}">
                  <span class="material-symbols-outlined text-[15px]">${state.compareArticles.includes(art.id) ? 'check' : 'compare_arrows'}</span>
                  <span>${state.compareArticles.includes(art.id) ? 'En Comparador' : 'Comparar'}</span>
                </button>
                <span class="article-source-badge ${theme.badgeClass}">
                  ${art.code}
                </span>
              </div>
            </div>
            
            ${highlightedTitle ? `<h3 class="article-title" style="cursor:pointer;" data-modal-art="${art.id}" title="Abrir visor completo de ${art.number}">${highlightedTitle}</h3>` : ''}
            
            <div class="article-body-text" id="body-${art.id}">
              <div class="article-preview-text" id="preview-${art.id}">${highlightedBody}</div>
              ${isLong ? `
                <div class="article-full-text hidden" id="full-${art.id}" style="margin-top:8px;">
                  ${formatLegalBodyHtml(meta.body, query)}
                </div>
                <button type="button" class="btn-inline-toggle-body" data-toggle-inline="${art.id}">
                  <span class="btn-inline-label">Leer completo en tarjeta</span>
                  <span class="material-symbols-outlined text-[16px] btn-inline-icon">expand_more</span>
                </button>
              ` : ''}
            </div>

            <div class="article-card-actions">
              <button type="button" class="btn-select-compare-art ${state.compareArticles.includes(art.id) ? 'is-active' : ''}" data-compare-art="${art.id}" title="Seleccionar y anclar para comparar">
                <span class="material-symbols-outlined text-[15px]">${state.compareArticles.includes(art.id) ? 'check' : 'compare_arrows'}</span>
                <span>${state.compareArticles.includes(art.id) ? 'En Comparador' : 'Comparar'}</span>
              </button>

              <button type="button" class="btn-view-full-art" data-modal-art="${art.id}" title="Abrir visor de lectura completa">
                <span class="material-symbols-outlined text-[17px]">menu_book</span>
                <span>Ver Completo</span>
              </button>

              <button type="button" class="btn-copy-card-art" data-quick-copy="${art.id}" title="Copiar artículo íntegro al portapapeles">
                <span class="material-symbols-outlined text-[16px]">content_copy</span>
                <span>Copiar</span>
              </button>

              ${isCivil ? `
                <button type="button" class="btn-toggle-card-breakdown" data-toggle-breakdown="${art.id}">
                  <span class="material-symbols-outlined text-[16px]">account_tree</span>
                  <span>Estructura Lógica</span>
                </button>
              ` : ''}
            </div>

            <!-- DESGLOSE DOGMÁTICO INTEGRADO (CÓDIGO CIVIL) -->
            ${isCivil ? `
              <div class="article-breakdown hidden" id="breakdown-${art.id}">
                <div class="article-breakdown-title">
                  <span class="material-symbols-outlined text-[16px] text-amber-400">gavel</span>
                  <span>Estructura Lógica de la Norma Civil (Cátedra Acto Jurídico)</span>
                </div>
                <div class="article-breakdown-grid">
                  <div class="breakdown-box supuesto">
                    <span class="breakdown-label">🔍 1. Supuesto de Hecho (Hipótesis)</span>
                    <p>${breakdown ? breakdown.supuesto : 'Presupuesto fáctico o acontecimiento hipotético previsto por el legislador.'}</p>
                  </div>
                  <div class="breakdown-box nexo">
                    <span class="breakdown-label">🔗 2. Nexo Imputativo (Deber Ser)</span>
                    <p>${breakdown ? breakdown.nexo : 'Vínculo jurídico de imputación objetiva entre el hecho y el efecto de la ley.'}</p>
                  </div>
                  <div class="breakdown-box consecuencia">
                    <span class="breakdown-label">⚡ 3. Consecuencia Jurídica (Efecto)</span>
                    <p>${breakdown ? breakdown.consecuencia : 'Efecto de derecho: nacimiento, modificación o extinción de relaciones civiles o sanción.'}</p>
                  </div>
                </div>
              </div>
            ` : ''}
          </div>`;
      }).join('');

    // Listeners para abrir modal (botón, título o número)
    resultsContainer.querySelectorAll('[data-modal-art]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const artId = btn.getAttribute('data-modal-art');
        openArticleModal(artId);
      });
    });

    // Listeners para anclar / seleccionar para comparar
    resultsContainer.querySelectorAll('[data-compare-art]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const artId = btn.getAttribute('data-compare-art');
        toggleArticleCompare(artId);
      });
    });

    // Listeners para expandir/contraer texto íntegro en la propia tarjeta
    resultsContainer.querySelectorAll('[data-toggle-inline]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const artId = btn.getAttribute('data-toggle-inline');
        const previewEl = document.getElementById(`preview-${artId}`);
        const fullEl = document.getElementById(`full-${artId}`);
        const labelEl = btn.querySelector('.btn-inline-label');
        const iconEl = btn.querySelector('.btn-inline-icon');
        if (previewEl && fullEl) {
          const isExpanded = !fullEl.classList.contains('hidden');
          if (isExpanded) {
            fullEl.classList.add('hidden');
            previewEl.classList.remove('hidden');
            if (labelEl) labelEl.textContent = 'Leer completo en tarjeta';
            if (iconEl) iconEl.textContent = 'expand_more';
          } else {
            fullEl.classList.remove('hidden');
            previewEl.classList.add('hidden');
            if (labelEl) labelEl.textContent = 'Contraer texto';
            if (iconEl) iconEl.textContent = 'expand_less';
          }
        }
      });
    });

    // Listeners para copiado rápido desde tarjeta
    resultsContainer.querySelectorAll('[data-quick-copy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const artId = btn.getAttribute('data-quick-copy');
        const art = ARTICLES_INDEX.find(a => a.id === artId);
        if (!art) return;
        const meta = parseArticleMeta(art);
        const textToCopy = `${art.code} - ${art.number}\n${meta.title ? meta.title + '\n\n' : ''}${meta.body}`;
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`📋 ${art.number} copiado al portapapeles`);
        });
      });
    });

    // Listeners para desplegar estructura lógica en la tarjeta
    resultsContainer.querySelectorAll('[data-toggle-breakdown]').forEach(btn => {
      btn.addEventListener('click', () => {
        const artId = btn.getAttribute('data-toggle-breakdown');
        const bdEl = document.getElementById(`breakdown-${artId}`);
        if (bdEl) {
          bdEl.classList.toggle('hidden');
        }
      });
    });
  }

  // Helper para escribir en el buscador con clics en los tips
  window.setSearch = function(term) {
    const input = document.getElementById('search-norm-input');
    if (input) {
      input.value = term;
      triggerSearchRender();
      input.focus();
    }
  };

  /* ========================================================================
     5. MODAL DE ARTÍCULO COMPLETO (JURIS OBSIDIAN 2.0)
     ======================================================================== */
  let currentModalArticle = null;

  function closeModal() {
    const modal = document.getElementById('article-modal');
    modal?.classList.remove('active');
    document.body.style.overflow = '';
  }
  window.closeArticleModal = closeModal;

  function initArticleModal() {
    const modal = document.getElementById('article-modal');
    const closeBtn = document.getElementById('btn-close-modal');
    const closeFooter = document.getElementById('btn-close-modal-footer');
    const copyBtn = document.getElementById('btn-copy-modal-art');
    const copyCitationBtn = document.getElementById('btn-copy-formal-citation');
    const prevBtn = document.getElementById('btn-modal-prev-art');
    const nextBtn = document.getElementById('btn-modal-next-art');
    const fontDecBtn = document.getElementById('btn-font-decrease');
    const fontIncBtn = document.getElementById('btn-font-increase');
    const tabBtns = modal?.querySelectorAll('.modal-tab-btn');

    closeBtn?.addEventListener('click', closeModal);
    closeFooter?.addEventListener('click', closeModal);

    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    // Navegación secuencial por teclado
    window.addEventListener('keydown', (e) => {
      if (!modal?.classList.contains('active')) return;

      if (e.key === 'Escape') {
        closeModal();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateModalArticle(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateModalArticle(1);
      }
    });

    prevBtn?.addEventListener('click', () => navigateModalArticle(-1));
    nextBtn?.addEventListener('click', () => navigateModalArticle(1));

    // Ajuste de tamaño de fuente
    fontDecBtn?.addEventListener('click', () => {
      if (currentModalFontSizeIdx > 0) {
        currentModalFontSizeIdx--;
        updateModalFontSize();
      }
    });

    fontIncBtn?.addEventListener('click', () => {
      if (currentModalFontSizeIdx < fontSizes.length - 1) {
        currentModalFontSizeIdx++;
        updateModalFontSize();
      }
    });

    // Pestañas del Modal
    tabBtns?.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        modal.querySelectorAll('.modal-tab-pane').forEach(p => p.classList.remove('active'));
        const activePane = modal.querySelector(`#pane-${targetTab}`);
        if (activePane) activePane.classList.add('active');
      });
    });

    // Copiar artículo íntegro
    copyBtn?.addEventListener('click', () => {
      if (currentModalArticle) {
        const meta = parseArticleMeta(currentModalArticle);
        const textToCopy = `${currentModalArticle.code} - ${currentModalArticle.number}\n${meta.title ? meta.title + '\n\n' : ''}${meta.body}`;
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast(`📋 ${currentModalArticle.number} íntegro copiado al portapapeles`);
        });
      }
    });

    // Copiar con cita formal
    copyCitationBtn?.addEventListener('click', () => {
      if (currentModalArticle) {
        const meta = parseArticleMeta(currentModalArticle);
        const theme = getNormTheme(currentModalArticle.shortCode);
        const citation = `PERÚ. ${theme.officialName}, ${currentModalArticle.number}${meta.title ? ` [${meta.title}]` : ''}. Publicado en el Diario Oficial El Peruano.`;
        navigator.clipboard.writeText(citation).then(() => {
          showToast('📑 Cita formal copiada al portapapeles');
        });
      }
    });

    // Anclar a la mesa de comparación
    const modalPinBtn = document.getElementById('btn-modal-pin-compare');
    modalPinBtn?.addEventListener('click', () => {
      if (currentModalArticle) {
        toggleArticleCompare(currentModalArticle.id);
      }
    });
  }

  function updateModalFontSize() {
    const bodyEl = document.getElementById('modal-art-body');
    if (!bodyEl) return;
    fontSizes.forEach(cls => bodyEl.classList.remove(cls));
    bodyEl.classList.add(fontSizes[currentModalFontSizeIdx]);
  }

  function navigateModalArticle(direction) {
    if (!currentActiveArticlesList || currentActiveArticlesList.length === 0) return;
    const newIdx = currentModalArtIndex + direction;
    if (newIdx >= 0 && newIdx < currentActiveArticlesList.length) {
      openArticleModal(currentActiveArticlesList[newIdx].id);
    }
  }

  function openArticleModal(artId) {
    if (typeof ARTICLES_INDEX === 'undefined') {
      console.warn('ARTICLES_INDEX no está cargado');
      return;
    }
    const art = ARTICLES_INDEX.find(a => a.id === artId);
    if (!art) {
      console.warn('Artículo no encontrado con ID:', artId);
      return;
    }

    currentModalArticle = art;

    // Determinar la lista activa para navegación siguiente/anterior
    if (!currentActiveArticlesList || currentActiveArticlesList.length === 0 || !currentActiveArticlesList.some(a => a.id === artId)) {
      currentActiveArticlesList = ARTICLES_INDEX.filter(a => a.shortCode === art.shortCode);
    }
    currentModalArtIndex = currentActiveArticlesList.findIndex(a => a.id === artId);

    const theme = getNormTheme(art.shortCode);
    const meta = parseArticleMeta(art);
    const isRoman = isRomanArticle(art.number);

    const modal = document.getElementById('article-modal');
    if (!modal) return;

    const codeBadge = document.getElementById('modal-code-badge');
    const codeIcon = document.getElementById('modal-code-icon');
    const codeText = document.getElementById('modal-code-text');
    const structEl = document.getElementById('modal-art-structure');
    const titleEl = document.getElementById('modal-art-title');
    const sumillaEl = document.getElementById('modal-art-sumilla');
    const bodyEl = document.getElementById('modal-art-body');
    const dogmaticBody = document.getElementById('modal-dogmatic-body');
    const citationsBody = document.getElementById('modal-citations-body');
    const prevBtn = document.getElementById('btn-modal-prev-art');
    const nextBtn = document.getElementById('btn-modal-next-art');
    const statWords = document.getElementById('modal-stat-words');
    const statIncisos = document.getElementById('modal-stat-incisos');
    const contentArea = document.getElementById('modal-content-area');

    // Actualizar Cabecera y Badges
    if (codeBadge) {
      codeBadge.className = `article-modal-code-badge ${theme.badgeClass}`;
    }
    if (codeIcon) codeIcon.textContent = theme.icon;
    if (codeText) codeText.textContent = theme.officialName;
    if (structEl) {
      const breadcrumb = art.breadcrumb || [art.libro, art.seccion, art.titulo, art.capitulo].filter(Boolean).slice(-2).join(' › ');
      if (breadcrumb) {
        structEl.innerHTML = `<span class="article-modal-struct-tag"><span class="material-symbols-outlined" style="font-size:14px; vertical-align:middle; margin-right:5px;">account_balance</span>${escapeHtml(breadcrumb)}</span>`;
        structEl.style.display = 'block';
      } else {
        structEl.style.display = 'none';
      }
    }
    if (titleEl) {
      titleEl.innerHTML = `${escapeHtml(art.number)} ${isRoman ? '<span class="article-tp-pill" style="font-size:0.75rem; vertical-align:middle; margin-left:10px;">🏛️ Título Preliminar</span>' : ''}`;
    }
    if (sumillaEl) {
      sumillaEl.textContent = meta.title || 'Disposición Normativa';
      sumillaEl.style.display = meta.title ? 'block' : 'none';
    }

    // Actualizar Estado del Botón de Anclar al Comparador
    const modalPinBtn = document.getElementById('btn-modal-pin-compare');
    const modalPinText = document.getElementById('btn-modal-pin-compare-text');
    if (modalPinBtn) {
      const isSelected = state.compareArticles.includes(art.id);
      if (isSelected) {
        modalPinBtn.classList.remove('btn-secondary');
        modalPinBtn.classList.add('btn-primary');
        if (modalPinText) modalPinText.textContent = '✓ En Comparador';
      } else {
        modalPinBtn.classList.add('btn-secondary');
        modalPinBtn.classList.remove('btn-primary');
        if (modalPinText) modalPinText.textContent = 'Anclar a Comparador';
      }
    }

    // Actualizar Controles de Navegación
    if (prevBtn) {
      prevBtn.disabled = (currentModalArtIndex <= 0);
      prevBtn.style.opacity = (currentModalArtIndex <= 0) ? '0.4' : '1';
      prevBtn.style.pointerEvents = (currentModalArtIndex <= 0) ? 'none' : 'auto';
    }
    if (nextBtn) {
      const isLast = (currentModalArtIndex >= currentActiveArticlesList.length - 1 || currentModalArtIndex === -1);
      nextBtn.disabled = isLast;
      nextBtn.style.opacity = isLast ? '0.4' : '1';
      nextBtn.style.pointerEvents = isLast ? 'none' : 'auto';
    }

    // 1. Pestaña Texto Oficial
    if (bodyEl) {
      bodyEl.innerHTML = formatLegalBodyHtml(meta.body);
      updateModalFontSize();
    }

    // Estadísticas
    const wordCount = meta.body.split(/\s+/).filter(Boolean).length;
    const incisoMatches = meta.body.match(/^\s*(?:\d+|[a-z])[\.\-\)]\s+/gim);
    const incisoCount = incisoMatches ? incisoMatches.length : 0;
    if (statWords) statWords.textContent = `${wordCount.toLocaleString()} palabras`;
    if (statIncisos) statIncisos.textContent = `${incisoCount} incisos`;

    // 2. Pestaña Estructura Dogmática
    if (dogmaticBody) {
      if (art.shortCode === 'CC') {
        const breakdown = LEX_DATA.civilBreakdowns[art.id] || null;
        dogmaticBody.innerHTML = `
          <div class="modal-dogmatic-card card-supuesto">
            <div class="modal-dogmatic-header">
              <span class="material-symbols-outlined text-[18px]">search</span>
              <span>1. Supuesto de Hecho (Hipótesis Fáctica)</span>
            </div>
            <p class="modal-dogmatic-desc">${breakdown ? escapeHtml(breakdown.supuesto) : 'Presupuesto fáctico o acontecimiento hipotético previsto por el legislador en el Código Civil.'}</p>
          </div>
          <div class="modal-dogmatic-card card-nexo">
            <div class="modal-dogmatic-header">
              <span class="material-symbols-outlined text-[18px]">link</span>
              <span>2. Nexo Imputativo (Vínculo de Deber Ser)</span>
            </div>
            <p class="modal-dogmatic-desc">${breakdown ? escapeHtml(breakdown.nexo) : 'Principio de imputación objetiva y tutela de la autonomía privada o del orden público.'}</p>
          </div>
          <div class="modal-dogmatic-card card-consecuencia">
            <div class="modal-dogmatic-header">
              <span class="material-symbols-outlined text-[18px]">bolt</span>
              <span>3. Consecuencia Jurídica (Efecto de Derecho)</span>
            </div>
            <p class="modal-dogmatic-desc">${breakdown ? escapeHtml(breakdown.consecuencia) : 'Nacimiento, modificación, regulación o extinción de relaciones civiles, o sanción de ineficacia negocial.'}</p>
          </div>
        `;
      } else if (art.shortCode === 'CP') {
        if (isRoman) {
          dogmaticBody.innerHTML = `
            <div class="modal-dogmatic-card card-penal-tipo">
              <div class="modal-dogmatic-header">
                <span class="material-symbols-outlined text-[18px]">gavel</span>
                <span>1. Principio Fundamental / Límite al Ius Puniendi</span>
              </div>
              <p class="modal-dogmatic-desc">
                Garantía penal sustantiva: <strong>${escapeHtml(meta.title || art.number)}</strong>. Principio rector limitativo del poder punitivo estatal y pilar dogmático de la teoría del delito.
              </p>
            </div>
            <div class="modal-dogmatic-card card-penal-bien">
              <div class="modal-dogmatic-header">
                <span class="material-symbols-outlined text-[18px]">shield</span>
                <span>2. Función Dogmática y Alcance</span>
              </div>
              <p class="modal-dogmatic-desc">
                Criterio vinculante de interpretación, validez y aplicación de todas las leyes penales especiales y tipos penales de la Parte Especial.
              </p>
            </div>
            <div class="modal-dogmatic-card card-consecuencia">
              <div class="modal-dogmatic-header">
                <span class="material-symbols-outlined text-[18px]">verified</span>
                <span>3. Garantía para el Justiciable</span>
              </div>
              <p class="modal-dogmatic-desc">
                Proscripción absoluta de la arbitrariedad judicial o fiscal; salvaguarda de la libertad y dignidad humana conforme al Estado Constitucional de Derecho.
              </p>
            </div>
          `;
        } else {
          dogmaticBody.innerHTML = `
            <div class="modal-dogmatic-card card-penal-tipo">
              <div class="modal-dogmatic-header">
                <span class="material-symbols-outlined text-[18px]">gavel</span>
                <span>1. Tipo Penal &amp; Verbo Rector</span>
              </div>
              <p class="modal-dogmatic-desc">
                Conducta típica prohibida por la norma penal: <strong>${escapeHtml(meta.title || art.number)}</strong>. Supuesto fáctico de reproche penal individual.
              </p>
            </div>
            <div class="modal-dogmatic-card card-penal-bien">
              <div class="modal-dogmatic-header">
                <span class="material-symbols-outlined text-[18px]">shield</span>
                <span>2. Bien Jurídico Protegido</span>
              </div>
              <p class="modal-dogmatic-desc">
                Tutela penal de intereses fundamentales: vida humana, integridad, patrimonio o administración de justicia según el libro correspondiente del Código Penal.
              </p>
            </div>
            <div class="modal-dogmatic-card card-consecuencia">
              <div class="modal-dogmatic-header">
                <span class="material-symbols-outlined text-[18px]">local_police</span>
                <span>3. Consecuencia Jurídica (Marco Punitivo)</span>
              </div>
              <p class="modal-dogmatic-desc">
                Pena conminada privativa de libertad, restrictiva o limitativa de derechos según la concurrencia de circunstancias atenuantes o agravantes específicas.
              </p>
            </div>
          `;
        }
      } else if (art.shortCode === 'CPC' && isRoman) {
        dogmaticBody.innerHTML = `
          <div class="modal-dogmatic-card card-supuesto">
            <div class="modal-dogmatic-header">
              <span class="material-symbols-outlined text-[18px]">account_balance</span>
              <span>1. Principio Procesal Rector</span>
            </div>
            <p class="modal-dogmatic-desc">
              Garantía del debido proceso: <strong>${escapeHtml(meta.title || art.number)}</strong>. Directriz estructural del sistema procesal civil peruano.
            </p>
          </div>
          <div class="modal-dogmatic-card card-nexo">
            <div class="modal-dogmatic-header">
              <span class="material-symbols-outlined text-[18px]">link</span>
              <span>2. Deber de la Magistratura &amp; Partes</span>
            </div>
            <p class="modal-dogmatic-desc">
              Mandato obligatorio de observancia para los órganos jurisdiccionales y los justiciables durante todas las etapas de la relación jurídica procesal.
            </p>
          </div>
          <div class="modal-dogmatic-card card-consecuencia">
            <div class="modal-dogmatic-header">
              <span class="material-symbols-outlined text-[18px]">bolt</span>
              <span>3. Finalidad Concreta</span>
            </div>
            <p class="modal-dogmatic-desc">
              Resolver un conflicto de intereses o eliminar una incertidumbre con relevancia jurídica para lograr la paz social en justicia.
            </p>
          </div>
        `;
      } else {
        dogmaticBody.innerHTML = `
          <div class="modal-dogmatic-card card-nexo">
            <div class="modal-dogmatic-header">
              <span class="material-symbols-outlined text-[18px]">verified</span>
              <span>Fundamento &amp; Alcance Normativo</span>
            </div>
            <p class="modal-dogmatic-desc">
              Mandato obligatorio de ${escapeHtml(theme.officialName)}. Norma de orden público con eficacia vinculante inmediata en el ordenamiento jurídico peruano.
            </p>
          </div>
        `;
      }
    }

    // 3. Pestaña Citas Académicas
    if (citationsBody) {
      const formalCit = `PERÚ. ${theme.officialName}, ${art.number}${meta.title ? ` [${meta.title}]` : ''}. Publicado en el Diario Oficial El Peruano.`;
      const apaCit = `Congreso de la República del Perú. (${theme.year || '1993'}). ${art.code} [${theme.officialName.split('·')[1]?.trim() || theme.officialName}]. ${art.number}. Diario Oficial El Peruano.`;

      citationsBody.innerHTML = `
        <div class="citation-card">
          <div class="citation-card-header">
            <span class="citation-card-title">
              <span class="material-symbols-outlined text-[16px] text-amber-400">balance</span>
              <span>Formato Judicial / Cátedra Universitaria (UNSA)</span>
            </span>
            <button type="button" class="btn-copy-citation-snippet" id="btn-copy-snip-formal">
              <span class="material-symbols-outlined text-[14px]">content_copy</span>
              <span>Copiar</span>
            </button>
          </div>
          <div class="citation-snippet-box">${escapeHtml(formalCit)}</div>
        </div>

        <div class="citation-card">
          <div class="citation-card-header">
            <span class="citation-card-title">
              <span class="material-symbols-outlined text-[16px] text-indigo-400">school</span>
              <span>Formato APA 7ma Edición (Monografías y Tesis)</span>
            </span>
            <button type="button" class="btn-copy-citation-snippet" id="btn-copy-snip-apa">
              <span class="material-symbols-outlined text-[14px]">content_copy</span>
              <span>Copiar</span>
            </button>
          </div>
          <div class="citation-snippet-box">${escapeHtml(apaCit)}</div>
        </div>
      `;

      citationsBody.querySelector('#btn-copy-snip-formal')?.addEventListener('click', () => {
        navigator.clipboard.writeText(formalCit).then(() => showToast('📑 Cita formal copiada al portapapeles'));
      });
      citationsBody.querySelector('#btn-copy-snip-apa')?.addEventListener('click', () => {
        navigator.clipboard.writeText(apaCit).then(() => showToast('📑 Cita APA copiada al portapapeles'));
      });
    }

    // Reiniciar a la primera pestaña (Texto Oficial)
    modal.querySelectorAll('.modal-tab-btn').forEach(b => b.classList.remove('active'));
    modal.querySelector('.modal-tab-btn[data-tab="text"]')?.classList.add('active');
    modal.querySelectorAll('.modal-tab-pane').forEach(p => p.classList.remove('active'));
    modal.querySelector('#pane-text')?.classList.add('active');

    // Desplazar al inicio del contenido
    if (contentArea) contentArea.scrollTop = 0;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  window.openArticleModal = openArticleModal;

  /* ========================================================================
     5.1. MESA DE COMPARACIÓN Y SELECCIÓN DE ARTÍCULOS (INFERIOR IZQUIERDA)
     ======================================================================== */
  function initCompareDock() {
    const minimizeBtn = document.getElementById('btn-minimize-comparison');
    const closeBtn = document.getElementById('btn-close-comparison');
    const clearBtn = document.getElementById('btn-clear-comparison');
    const resetPosBtn = document.getElementById('btn-reset-dock-pos');
    const modeTabsBtn = document.getElementById('btn-compare-mode-tabs');
    const modeSplitBtn = document.getElementById('btn-compare-mode-split');
    const copyBtn = document.getElementById('btn-copy-comparison');
    const copySummaryBtn = document.getElementById('btn-copy-compare-summary');

    // Restaurar posición personalizada previa si existe
    restoreDockPosition();

    // Habilitar arrastre libre (drag & drop) en píldora y cabecera
    initDockDraggable();

    minimizeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.compareOpen = false;
      renderCompareDock();
    });

    closeBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.compareOpen = false;
      renderCompareDock();
    });

    clearBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      clearCompareArticles();
    });

    resetPosBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      resetDockPosition();
    });

    modeTabsBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.compareMode = 'tabs';
      renderCompareDock();
    });

    modeSplitBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.compareMode = 'split';
      renderCompareDock();
    });

    copyBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      copyComparativeText();
    });

    copySummaryBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      copyComparativeText();
    });

    // Restaurar pestaña activa si hay artículos guardados
    if (state.compareArticles.length > 0 && !state.compareActiveTab) {
      state.compareActiveTab = state.compareArticles[0];
    }

    // Asegurar que no quede fuera de pantalla si el usuario redimensiona la ventana
    window.addEventListener('resize', () => {
      ensureDockWithinViewport();
    });

    renderCompareDock();
  }

  function restoreDockPosition() {
    const dock = document.getElementById('article-compare-dock');
    if (!dock) return;
    try {
      const saved = localStorage.getItem('lex_compare_dock_pos');
      if (saved) {
        const pos = JSON.parse(saved);
        if (typeof pos.left === 'number' && typeof pos.top === 'number') {
          dock.style.left = `${pos.left}px`;
          dock.style.top = `${pos.top}px`;
          dock.style.bottom = 'auto';
          dock.style.right = 'auto';
          dock.dataset.customPos = 'true';
        }
      }
    } catch (err) {
      console.warn('Error al restaurar posición de mesa:', err);
    }
  }

  function resetDockPosition() {
    const dock = document.getElementById('article-compare-dock');
    if (!dock) return;
    dock.style.left = '';
    dock.style.top = '';
    dock.style.bottom = '';
    dock.style.right = '';
    delete dock.dataset.customPos;
    try {
      localStorage.removeItem('lex_compare_dock_pos');
    } catch (err) {}
    showToast('📍 Mesa reanclada en la posición inicial');
  }

  function ensureDockWithinViewport() {
    const dock = document.getElementById('article-compare-dock');
    if (!dock || dock.dataset.customPos !== 'true' || dock.classList.contains('hidden')) return;

    const rect = dock.getBoundingClientRect();
    const dockW = dock.offsetWidth || 300;
    const dockH = dock.offsetHeight || 150;

    const minX = 12;
    const maxX = Math.max(12, window.innerWidth - dockW - 12);
    const minY = 12;
    const maxY = Math.max(12, window.innerHeight - dockH - 12);

    let clampedLeft = Math.min(Math.max(rect.left, minX), maxX);
    let clampedTop = Math.min(Math.max(rect.top, minY), maxY);

    if (Math.abs(clampedLeft - rect.left) > 1 || Math.abs(clampedTop - rect.top) > 1) {
      dock.style.left = `${Math.round(clampedLeft)}px`;
      dock.style.top = `${Math.round(clampedTop)}px`;
      dock.style.bottom = 'auto';
      dock.style.right = 'auto';
    }
  }

  function initDockDraggable() {
    const dock = document.getElementById('article-compare-dock');
    const pill = document.getElementById('btn-compare-pill');
    const windowHeader = document.getElementById('compare-window-header');
    if (!dock) return;

    let isDragging = false;
    let dragElement = null;
    let startX = 0;
    let startY = 0;
    let initialDockLeft = 0;
    let initialDockTop = 0;
    let hasMoved = false;

    function onPointerDown(e) {
      if (e.target.closest('button') || e.target.closest('.compare-view-modes')) {
        return;
      }
      if (e.type === 'mousedown' && e.button !== 0) return;

      const clientX = e.clientX ?? e.touches?.[0]?.clientX;
      const clientY = e.clientY ?? e.touches?.[0]?.clientY;
      if (clientX == null || clientY == null) return;

      dragElement = e.currentTarget;
      isDragging = true;
      hasMoved = false;
      startX = clientX;
      startY = clientY;

      const rect = dock.getBoundingClientRect();
      initialDockLeft = rect.left;
      initialDockTop = rect.top;

      window.addEventListener('mousemove', onPointerMove, { passive: false });
      window.addEventListener('mouseup', onPointerUp);
      window.addEventListener('touchmove', onPointerMove, { passive: false });
      window.addEventListener('touchend', onPointerUp);
    }

    function onPointerMove(e) {
      if (!isDragging) return;
      const clientX = e.clientX ?? e.touches?.[0]?.clientX;
      const clientY = e.clientY ?? e.touches?.[0]?.clientY;
      if (clientX == null || clientY == null) return;

      const deltaX = clientX - startX;
      const deltaY = clientY - startY;

      if (!hasMoved && Math.hypot(deltaX, deltaY) > 5) {
        hasMoved = true;
        dock.classList.add('is-dragging');
        dock.style.transition = 'none';
        if (dragElement === pill) pill?.classList.add('is-dragging');
        if (dragElement === windowHeader) windowHeader?.classList.add('is-dragging');
      }

      if (hasMoved) {
        if (e.cancelable) e.preventDefault();
        const dockW = dock.offsetWidth;
        const dockH = dock.offsetHeight;

        const minX = 12;
        const maxX = Math.max(12, window.innerWidth - dockW - 12);
        const minY = 12;
        const maxY = Math.max(12, window.innerHeight - dockH - 12);

        const newLeft = Math.min(Math.max(initialDockLeft + deltaX, minX), maxX);
        const newTop = Math.min(Math.max(initialDockTop + deltaY, minY), maxY);

        dock.style.left = `${Math.round(newLeft)}px`;
        dock.style.top = `${Math.round(newTop)}px`;
        dock.style.bottom = 'auto';
        dock.style.right = 'auto';
        dock.dataset.customPos = 'true';
      }
    }

    function onPointerUp() {
      if (!isDragging) return;
      isDragging = false;

      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('touchend', onPointerUp);

      dock.classList.remove('is-dragging');
      dock.style.transition = '';
      pill?.classList.remove('is-dragging');
      windowHeader?.classList.remove('is-dragging');

      if (hasMoved) {
        const rect = dock.getBoundingClientRect();
        try {
          localStorage.setItem('lex_compare_dock_pos', JSON.stringify({
            left: Math.round(rect.left),
            top: Math.round(rect.top)
          }));
        } catch (err) {}
      } else {
        // Clic sin desplazamiento en la píldora: desplegar mesa
        if (dragElement === pill) {
          state.compareOpen = true;
          renderCompareDock();
        }
      }
      dragElement = null;
    }

    pill?.addEventListener('mousedown', onPointerDown);
    pill?.addEventListener('touchstart', onPointerDown, { passive: true });

    windowHeader?.addEventListener('mousedown', onPointerDown);
    windowHeader?.addEventListener('touchstart', onPointerDown, { passive: true });
  }

  function toggleArticleCompare(artId, forceOpen = true) {
    if (!artId) return;
    const idx = state.compareArticles.indexOf(artId);
    if (idx > -1) {
      state.compareArticles.splice(idx, 1);
      if (state.compareActiveTab === artId) {
        state.compareActiveTab = state.compareArticles[state.compareArticles.length - 1] || null;
      }
      showToast('Artículo retirado de la mesa de comparación');
    } else {
      state.compareArticles.push(artId);
      state.compareActiveTab = artId;
      if (forceOpen) {
        state.compareOpen = true;
      }
      const art = typeof ARTICLES_INDEX !== 'undefined' ? ARTICLES_INDEX.find(a => a.id === artId) : null;
      showToast(`⚖️ ${art ? art.number : 'Artículo'} anclado en la parte inferior izquierda`);
    }

    try {
      localStorage.setItem('lex_compare_arts', JSON.stringify(state.compareArticles));
    } catch (e) {}

    renderCompareDock();
    updateCompareButtonsState();
  }

  function removeArticleFromCompare(artId) {
    const idx = state.compareArticles.indexOf(artId);
    if (idx > -1) {
      state.compareArticles.splice(idx, 1);
      if (state.compareActiveTab === artId) {
        state.compareActiveTab = state.compareArticles[state.compareArticles.length - 1] || null;
      }
      try {
        localStorage.setItem('lex_compare_arts', JSON.stringify(state.compareArticles));
      } catch (e) {}
      renderCompareDock();
      updateCompareButtonsState();
      showToast('Artículo retirado de la comparación');
    }
  }

  function clearCompareArticles() {
    if (state.compareArticles.length === 0) return;
    state.compareArticles = [];
    state.compareActiveTab = null;
    state.compareOpen = false;
    try {
      localStorage.setItem('lex_compare_arts', JSON.stringify([]));
    } catch (e) {}
    renderCompareDock();
    updateCompareButtonsState();
    showToast('🗑️ Mesa de comparación vaciada');
  }

  function updateCompareButtonsState() {
    // Actualizar botones en las tarjetas de búsqueda
    document.querySelectorAll('[data-compare-art]').forEach(btn => {
      const artId = btn.getAttribute('data-compare-art');
      const isSelected = state.compareArticles.includes(artId);
      btn.classList.toggle('is-active', isSelected);
      btn.innerHTML = isSelected
        ? `<span class="material-symbols-outlined text-[15px]">check</span><span>En Comparador</span>`
        : `<span class="material-symbols-outlined text-[15px]">compare_arrows</span><span>Comparar</span>`;
    });

    // Actualizar botón en el modal si está abierto
    const modalPinBtn = document.getElementById('btn-modal-pin-compare');
    const modalPinText = document.getElementById('btn-modal-pin-compare-text');
    if (modalPinBtn && currentModalArticle) {
      const isSelected = state.compareArticles.includes(currentModalArticle.id);
      if (isSelected) {
        modalPinBtn.classList.remove('btn-secondary');
        modalPinBtn.classList.add('btn-primary');
        if (modalPinText) modalPinText.textContent = '✓ En Comparador';
      } else {
        modalPinBtn.classList.add('btn-secondary');
        modalPinBtn.classList.remove('btn-primary');
        if (modalPinText) modalPinText.textContent = 'Anclar a Comparador';
      }
    }
  }

  function renderCompareDock() {
    const dock = document.getElementById('article-compare-dock');
    const pill = document.getElementById('btn-compare-pill');
    const windowEl = document.getElementById('article-compare-window');
    const pillCount = document.getElementById('compare-pill-count');
    const headerSubtitle = document.getElementById('compare-header-subtitle');
    const tabsBar = document.getElementById('compare-tabs-bar');
    const bodyArea = document.getElementById('compare-body-area');
    const modeTabsBtn = document.getElementById('btn-compare-mode-tabs');
    const modeSplitBtn = document.getElementById('btn-compare-mode-split');

    if (!dock || !pill || !windowEl) return;

    const total = state.compareArticles.length;

    // Si no hay artículos y la ventana no está forzada a estar abierta, ocultar dock
    if (total === 0 && !state.compareOpen) {
      dock.classList.add('hidden');
      return;
    }
    dock.classList.remove('hidden');

    if (pillCount) pillCount.textContent = `${total} seleccionado${total === 1 ? '' : 's'}`;
    if (headerSubtitle) headerSubtitle.textContent = `${total} artículo${total === 1 ? '' : 's'} en cotejo activo`;

    // Alternar entre píldora minimizada y ventana desplegada
    if (state.compareOpen) {
      pill.classList.add('hidden');
      windowEl.classList.remove('hidden');
    } else {
      pill.classList.remove('hidden');
      windowEl.classList.add('hidden');
    }

    // Modo split (ancho expandido)
    windowEl.classList.toggle('is-split', state.compareMode === 'split');
    modeTabsBtn?.classList.toggle('active', state.compareMode === 'tabs');
    modeSplitBtn?.classList.toggle('active', state.compareMode === 'split');

    // Asegurar que la ventana expandida o píldora se mantenga dentro del viewport
    ensureDockWithinViewport();

    if (total === 0) {
      if (tabsBar) tabsBar.innerHTML = '';
      if (bodyArea) {
        bodyArea.innerHTML = `
          <div class="compare-empty-state">
            <div class="compare-empty-icon">⚖️</div>
            <div class="compare-empty-title">Mesa de Comparación Vacía</div>
            <p class="compare-empty-desc">
              Busca cualquier artículo en el Buscador Normativo de LexHub y pulsa <strong>«Comparar»</strong> para anclarlo aquí y contrastar su redacción con otras normas.
            </p>
          </div>`;
      }
      return;
    }

    // Obtener objetos de artículos
    const articles = state.compareArticles
      .map(id => typeof ARTICLES_INDEX !== 'undefined' ? ARTICLES_INDEX.find(a => a.id === id) : null)
      .filter(Boolean);

    // Si la pestaña activa no es válida, tomar la primera
    if (!articles.some(a => a.id === state.compareActiveTab)) {
      state.compareActiveTab = articles[0]?.id || null;
    }

    // 1. Renderizar Pestañas
    if (tabsBar) {
      tabsBar.style.display = state.compareMode === 'tabs' ? 'flex' : 'none';
      tabsBar.innerHTML = articles.map(art => {
        const isActive = art.id === state.compareActiveTab;
        const theme = getNormTheme(art.shortCode);
        return `
          <div class="compare-tab-item ${isActive ? 'active' : ''}" data-select-tab="${art.id}">
            <span>${theme.icon}</span>
            <span>${escapeHtml(art.number)}</span>
            <button type="button" class="compare-tab-close" data-remove-compare="${art.id}" title="Quitar de comparación">
              <span class="material-symbols-outlined text-[14px]">close</span>
            </button>
          </div>`;
      }).join('');

      tabsBar.querySelectorAll('[data-select-tab]').forEach(tab => {
        tab.addEventListener('click', (e) => {
          if (e.target.closest('[data-remove-compare]')) return;
          const artId = tab.getAttribute('data-select-tab');
          state.compareActiveTab = artId;
          renderCompareDock();
        });
      });

      tabsBar.querySelectorAll('[data-remove-compare]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const artId = btn.getAttribute('data-remove-compare');
          removeArticleFromCompare(artId);
        });
      });
    }

    // 2. Renderizar Contenido
    if (bodyArea) {
      if (state.compareMode === 'tabs') {
        const activeArt = articles.find(a => a.id === state.compareActiveTab) || articles[0];
        if (!activeArt) return;
        const meta = parseArticleMeta(activeArt);
        const theme = getNormTheme(activeArt.shortCode);

        bodyArea.innerHTML = `
          <div class="compare-single-card">
            <div class="compare-art-header">
              <div>
                <div class="compare-art-num">${escapeHtml(activeArt.number)}</div>
                ${meta.title ? `<div class="compare-art-sumilla">${escapeHtml(meta.title)}</div>` : ''}
                <div class="compare-art-meta-tags">
                  <span class="article-source-badge ${theme.badgeClass}" style="font-size:0.7rem; padding:2px 8px;">
                    ${theme.icon} ${activeArt.code}
                  </span>
                  ${activeArt.breadcrumb ? `<span class="article-breadcrumb-pill" style="font-size:0.7rem; padding:2px 8px;">🏛️ ${escapeHtml(activeArt.breadcrumb)}</span>` : ''}
                </div>
              </div>
              <div style="display:flex; gap:6px;">
                <button type="button" class="compare-tool-btn" data-modal-art="${activeArt.id}" title="Abrir en Visor Completo">
                  <span class="material-symbols-outlined text-[17px]">open_in_full</span>
                </button>
                <button type="button" class="compare-tool-btn text-rose-400 hover:text-rose-300" data-remove-compare="${activeArt.id}" title="Quitar de mesa">
                  <span class="material-symbols-outlined text-[17px]">close</span>
                </button>
              </div>
            </div>

            <div class="compare-art-body custom-scrollbar">
              ${formatLegalBodyHtml(meta.body)}
            </div>
          </div>`;

        bodyArea.querySelector('[data-remove-compare]')?.addEventListener('click', () => {
          removeArticleFromCompare(activeArt.id);
        });
        bodyArea.querySelector('[data-modal-art]')?.addEventListener('click', () => {
          openArticleModal(activeArt.id);
        });
      } else {
        // MODO PARALELO / SPLIT
        bodyArea.innerHTML = `
          <div class="compare-split-grid">
            ${articles.map(art => {
              const meta = parseArticleMeta(art);
              const theme = getNormTheme(art.shortCode);
              return `
                <div class="compare-split-col">
                  <div class="compare-split-col-header">
                    <div>
                      <div class="compare-art-num" style="font-size:1.12rem;">${escapeHtml(art.number)}</div>
                      ${meta.title ? `<div class="compare-art-sumilla" style="font-size:0.84rem;">${escapeHtml(meta.title)}</div>` : ''}
                      <span class="article-source-badge ${theme.badgeClass}" style="font-size:0.68rem; padding:2px 7px; margin-top:4px;">
                        ${theme.icon} ${art.code}
                      </span>
                    </div>
                    <div style="display:flex; gap:4px;">
                      <button type="button" class="compare-tool-btn" data-modal-art="${art.id}" title="Abrir Visor">
                        <span class="material-symbols-outlined text-[15px]">open_in_full</span>
                      </button>
                      <button type="button" class="compare-tool-btn text-rose-400 hover:text-rose-300" data-remove-compare="${art.id}" title="Quitar">
                        <span class="material-symbols-outlined text-[15px]">close</span>
                      </button>
                    </div>
                  </div>

                  <div class="compare-split-body custom-scrollbar">
                    ${formatLegalBodyHtml(meta.body)}
                  </div>
                </div>`;
            }).join('')}
          </div>`;

        bodyArea.querySelectorAll('[data-remove-compare]').forEach(btn => {
          btn.addEventListener('click', () => {
            const artId = btn.getAttribute('data-remove-compare');
            removeArticleFromCompare(artId);
          });
        });
        bodyArea.querySelectorAll('[data-modal-art]').forEach(btn => {
          btn.addEventListener('click', () => {
            const artId = btn.getAttribute('data-modal-art');
            openArticleModal(artId);
          });
        });
      }
    }
  }

  function copyComparativeText() {
    if (state.compareArticles.length === 0) {
      showToast('No hay artículos seleccionados para copiar');
      return;
    }
    const articles = state.compareArticles
      .map(id => typeof ARTICLES_INDEX !== 'undefined' ? ARTICLES_INDEX.find(a => a.id === id) : null)
      .filter(Boolean);

    let text = `═══════════════════════════════════════════════════════════════════\n`;
    text += `COTEJO Y COMPARACIÓN NORMATIVA · LEXHUB PERÚ\n`;
    text += `Total de artículos contrastados: ${articles.length}\n`;
    text += `═══════════════════════════════════════════════════════════════════\n\n`;

    articles.forEach((art, idx) => {
      const meta = parseArticleMeta(art);
      const theme = getNormTheme(art.shortCode);
      text += `[${idx + 1}] ${theme.officialName.toUpperCase()}\n`;
      text += `${art.number}${meta.title ? ` · ${meta.title}` : ''}\n`;
      if (art.breadcrumb) text += `Ubicación Sistemática: ${art.breadcrumb}\n`;
      text += `───────────────────────────────────────────────────────────────────\n`;
      text += `${meta.body}\n\n`;
    });

    navigator.clipboard.writeText(text).then(() => {
      showToast(`📑 Cotejo de ${articles.length} artículos copiado al portapapeles`);
    });
  }

  window.toggleArticleCompare = toggleArticleCompare;

  /* ========================================================================
     6. CASOS Y JURISPRUDENCIA (Limpia, lista para expedientes del usuario)
     ======================================================================== */
  function initCases() {
    const casesGrid = document.getElementById('cases-grid');
    const filterContainer = document.getElementById('cases-course-filters');
    if (!casesGrid) return;

    if (filterContainer) {
      filterContainer.innerHTML = `<button class="code-filter-btn active" data-case-course="all">Todas las Asignaturas</button>` +
        LEX_DATA.courses.map(c => `<button class="code-filter-btn" data-case-course="${c.id}">${c.icon} ${c.name}</button>`).join('');

      filterContainer.querySelectorAll('.code-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          filterContainer.querySelectorAll('.code-filter-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          state.currentCasesCourseFilter = btn.getAttribute('data-case-course');
          renderCases();
        });
      });
    }

    renderCases();
  }

  function renderCases() {
    const casesGrid = document.getElementById('cases-grid');
    if (!casesGrid) return;

    const filter = state.currentCasesCourseFilter;
    const activeCourse = LEX_DATA.courses.find(c => c.id === filter);
    const courseName = activeCourse ? activeCourse.name : "tus asignaturas";

    // ESTADO LIMPIO: Sin mocks inventados, tal como solicitó el usuario
    casesGrid.innerHTML = `
      <div class="empty-cases-card" style="grid-column: 1 / -1;">
        <div class="empty-icon">📁</div>
        <h3>Módulo de Jurisprudencia Preparado</h3>
        <p>Aún no has subido sentencias, resoluciones ni casaciones en la carpeta de <strong>${courseName}</strong>.</p>
        
        <div class="empty-instructions">
          <span>💡 <strong>Instrucciones para organizar tu jurisprudencia:</strong></span>
          <p style="margin-top: 8px;">Coloca tus archivos de fallos judiciales en la subcarpeta correspondente:</p>
          <p style="margin-top: 4px;"><code>${activeCourse ? activeCourse.name : 'Curso'}/jurisprudencia/</code></p>
          <div class="empty-steps-preview">
            <span>1. Hechos Fácticos</span> → <span>2. Ratio Decidendi</span> → <span>3. Fallo Judicial</span>
          </div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     7. SIMULADOR SOCRÁTICO & FLASHCARDS
     ======================================================================== */
  function initFlashcards() {
    const cardScene = document.getElementById('flashcard-scene');
    const btnFlip = document.getElementById('btn-flip-card');
    const btnPrev = document.getElementById('btn-prev-card');
    const btnNext = document.getElementById('btn-next-card');

    function updateCardDisplay() {
      const card = LEX_DATA.flashcards[state.currentFlashcardIndex];
      if (!card) return;

      state.flashcardFlipped = false;
      cardScene?.classList.remove('is-flipped');

      setTimeout(() => {
        const el = (id) => document.getElementById(id);
        if (el('fc-course-pill')) el('fc-course-pill').textContent = card.course;
        if (el('fc-question-text')) el('fc-question-text').textContent = card.question;
        if (el('fc-answer-text')) el('fc-answer-text').innerHTML = card.answer.replace(/\n/g, '<br>');
        if (el('fc-citation-text')) el('fc-citation-text').textContent = `📖 ${card.citation}`;
        if (el('flashcard-counter')) el('flashcard-counter').textContent = `Pregunta ${state.currentFlashcardIndex + 1} de ${LEX_DATA.flashcards.length}`;
      }, 120);
    }

    function toggleFlip() {
      state.flashcardFlipped = !state.flashcardFlipped;
      cardScene?.classList.toggle('is-flipped', state.flashcardFlipped);
    }

    cardScene?.addEventListener('click', toggleFlip);
    btnFlip?.addEventListener('click', (e) => { e.stopPropagation(); toggleFlip(); });
    btnPrev?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.currentFlashcardIndex = (state.currentFlashcardIndex - 1 + LEX_DATA.flashcards.length) % LEX_DATA.flashcards.length;
      updateCardDisplay();
    });
    btnNext?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.currentFlashcardIndex = (state.currentFlashcardIndex + 1) % LEX_DATA.flashcards.length;
      updateCardDisplay();
    });

    updateCardDisplay();
  }

  /* ========================================================================
     8. ATAJOS DE TECLADO Y NOTIFICACIONES TOAST
     ======================================================================== */
  function initGlobalShortcuts() {
    window.addEventListener('keydown', (e) => {
      if (state.currentView === 'flashcards' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        if (e.code === 'Space') {
          e.preventDefault();
          document.getElementById('flashcard-scene')?.classList.toggle('is-flipped');
          state.flashcardFlipped = !state.flashcardFlipped;
        } else if (e.key === 'ArrowRight') {
          document.getElementById('btn-next-card')?.click();
        } else if (e.key === 'ArrowLeft') {
          document.getElementById('btn-prev-card')?.click();
        }
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.querySelector('.nav-item[data-view="search"]')?.click();
        setTimeout(() => document.getElementById('search-norm-input')?.focus(), 150);
      }
    });

  }

  /* ========================================================================
     SELECTOR DE MODO CLARO / OSCURO (THEME SWITCHER)
     ======================================================================== */
  function initTheme() {
    let saved = 'dark';
    try {
      saved = localStorage.getItem('lexhub-theme');
      if (!saved) {
        saved = (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
      }
    } catch (e) {
      saved = 'dark';
    }

    applyTheme(saved, false);

    // Botón en Header flotante
    const headerBtn = document.getElementById('theme-toggle-btn');
    if (headerBtn) {
      headerBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleTheme();
      });
    }

    // Botón en Sidebar lateral
    const sidebarBtn = document.getElementById('sidebar-theme-toggle-btn');
    if (sidebarBtn) {
      sidebarBtn.addEventListener('click', (e) => {
        e.preventDefault();
        toggleTheme();
      });
    }

    // Atajo de teclado global: Alt + T (o Option + T en Mac)
    window.addEventListener('keydown', (e) => {
      if (e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        toggleTheme();
      }
    });
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next, true);
  }

  function applyTheme(theme, notify = false) {
    const isLight = theme === 'light';

    document.documentElement.setAttribute('data-theme', theme);
    if (isLight) {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }

    try {
      localStorage.setItem('lexhub-theme', theme);
    } catch (e) {}

    // Actualizar botón de header
    const headerIcon = document.getElementById('theme-toggle-icon');
    const headerLabel = document.getElementById('theme-toggle-label');
    const headerBtn = document.getElementById('theme-toggle-btn');
    if (headerIcon) {
      headerIcon.textContent = isLight ? 'light_mode' : 'dark_mode';
    }
    if (headerLabel) {
      headerLabel.textContent = isLight ? 'Modo Claro' : 'Modo Oscuro';
    }
    if (headerBtn) {
      headerBtn.title = isLight ? 'Cambiar a Modo Oscuro (Juris Obsidian) [Alt+T]' : 'Cambiar a Modo Claro (Iuris Alabaster) [Alt+T]';
    }

    // Actualizar botón de sidebar
    const sidebarIcon = document.getElementById('sidebar-theme-icon');
    const sidebarText = document.getElementById('sidebar-theme-text');
    const sidebarBadge = document.getElementById('sidebar-theme-badge');
    if (sidebarIcon) {
      sidebarIcon.textContent = isLight ? 'light_mode' : 'dark_mode';
    }
    if (sidebarText) {
      sidebarText.textContent = isLight ? 'Modo Claro' : 'Modo Oscuro';
    }
    if (sidebarBadge) {
      sidebarBadge.textContent = isLight ? 'Claro' : 'Oscuro';
    }

    // Actualizar subtítulo de marca en el Sidebar
    const brandTagline = document.getElementById('brand-tagline');
    if (brandTagline) {
      brandTagline.textContent = isLight ? 'Iuris Alabaster · 4to Sem' : 'Juris Obsidian · 4to Sem';
    }

    if (notify) {
      showToast(isLight ? '☀️ Modo Claro (Iuris Alabaster) activado' : '🌙 Modo Oscuro (Juris Obsidian) activado');
    }
  }

  window.applyTheme = applyTheme;
  window.toggleTheme = toggleTheme;

  function highlightMatch(text, query) {
    if (!query || !text) return escapeHtml(text);
    const terms = query.split(/\s+/).filter(t => t.length > 2);
    let result = escapeHtml(text);
    terms.forEach(term => {
      const regex = new RegExp(`(${escapeRegex(term)})`, 'gi');
      result = result.replace(regex, '<mark style="background:var(--gold-dim);color:var(--gold-hover);padding:1px 3px;border-radius:3px;">$1</mark>');
    });
    return result;
  }

  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function showToast(message) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>⚖️</span> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  function initGlobalSearch() {
    const searchInput = document.getElementById('global-search-input');
    const dropdown = document.getElementById('search-results-dropdown');
    
    if (!searchInput || !dropdown) return;

    // Handle Cmd+K
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
      }
    });

    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      
      if (query.length < 2) {
        dropdown.classList.add('hidden');
        return;
      }

      let resultsHtml = '';
      let matchCount = 0;

      // 1. Search Courses
      const matchedCourses = LEX_DATA.courses.filter(c => 
        c.name.toLowerCase().includes(query) || c.description.toLowerCase().includes(query)
      );
      
      if (matchedCourses.length > 0) {
        resultsHtml += `<div class="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-900 border-b border-slate-800">Cátedras</div>`;
        matchedCourses.forEach(c => {
          matchCount++;
          resultsHtml += `
            <div class="px-4 py-3 hover:bg-slate-800/50 cursor-pointer flex flex-col gap-1 transition-colors border-b border-slate-800/50" onclick="document.getElementById('global-search-input').value=''; document.getElementById('search-results-dropdown').classList.add('hidden');">
              <span class="text-sm font-bold text-emerald-400">${c.icon} ${c.name}</span>
              <span class="text-xs text-slate-400 line-clamp-1">${c.description}</span>
            </div>
          `;
        });
      }

      // Search Transcripts/Summaries removed (V-05: LEX_DATA.transcripts does not exist)
      // Transcripts section intentionally omitted until data schema is implemented.

      // 2.5. Search Class Documents (new: search in LEX_DATA.documents)
      if (typeof LEX_DATA !== 'undefined' && LEX_DATA.documents) {
        const normalize = str => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const normalizedQuery = normalize(query);
        const queryTerms = normalizedQuery.split(/\s+/).filter(t => t.length > 2);

        if (queryTerms.length > 0) {
          const docMatches = LEX_DATA.documents.filter(d => {
            const text = normalize(`${d.title} ${d.courseName} ${(d.content || '').substring(0, 3000)}`);
            return queryTerms.filter(t => text.includes(t)).length >= Math.max(1, Math.floor(queryTerms.length * 0.4));
          }).slice(0, 5);

          if (docMatches.length > 0) {
            resultsHtml += `<div class="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-900 border-b border-slate-800 border-t">Clases donde se trató</div>`;
            docMatches.forEach(d => {
              matchCount++;
              // Find a snippet around the match
              let snippet = d.title;
              if (d.content) {
                const normContent = normalize(d.content);
                for (const term of queryTerms) {
                  const idx = normContent.indexOf(term);
                  if (idx >= 0) {
                    const start = Math.max(0, idx - 40);
                    const end = Math.min(d.content.length, idx + 120);
                    snippet = (start > 0 ? '...' : '') + d.content.substring(start, end).replace(/\n/g, ' ').trim() + (end < d.content.length ? '...' : '');
                    break;
                  }
                }
              }
              const courseIcons = { 'penal-general-2': '⚔️', 'constitucional-2': '🏛️', 'acto-juridico': '📜', 'aed': '📈', 'procesal-civil-2': '📑' };
              const icon = courseIcons[d.courseId] || '📖';
              resultsHtml += `
                <div class="px-4 py-3 hover:bg-slate-800/50 cursor-pointer flex flex-col gap-1 transition-colors border-b border-slate-800/50" onclick="
                  if (typeof state !== 'undefined') { state.currentDocId = '${d.id}'; }
                  document.querySelector('.nav-item[data-view=\\'reader\\']')?.click();
                  document.getElementById('global-search-input').value='';
                  document.getElementById('search-results-dropdown').classList.add('hidden');
                ">
                  <span class="text-sm font-bold text-emerald-400">${icon} Clase ${d.classNumber} — ${d.courseName}</span>
                  <span class="text-[11px] font-medium text-slate-300 line-clamp-1">${d.title}</span>
                  <span class="text-[11px] text-slate-500 line-clamp-2">${snippet}</span>
                </div>
              `;
            });
          }
        }
      }

      // 3. Search Library Documents
      const matchedDocs = LEX_DATA.documents.filter(d =>
        d.title.toLowerCase().includes(query) || (d.content && d.content.toLowerCase().includes(query))
      );

      if (matchedDocs.length > 0) {
        resultsHtml += `<div class="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-900 border-b border-slate-800 border-t">Biblioteca (PDFs)</div>`;
        matchedDocs.forEach(d => {
          matchCount++;
          resultsHtml += `
            <div class="px-4 py-3 hover:bg-slate-800/50 cursor-pointer flex flex-col gap-1 transition-colors border-b border-slate-800/50" onclick="document.querySelector('.nav-item[data-view=\\'library\\']')?.click(); document.getElementById('global-search-input').value=''; document.getElementById('search-results-dropdown').classList.add('hidden');">
              <span class="text-sm font-bold text-indigo-400">📚 ${d.title}</span>
              <span class="text-[11px] text-slate-400 line-clamp-2">${d.courseName} · Clase ${d.classNumber || '—'}</span>
            </div>
          `;
        });
      }

      // 4. Search Articles DB
      if (typeof ARTICLES_INDEX !== 'undefined') {
        const normalize = str => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const normalizedQuery = normalize(query);
        const stopWords = new Set(["de", "del", "el", "la", "los", "las", "en", "un", "una", "y", "o"]);
        const queryTerms = normalizedQuery.split(/\s+/).filter(t => !stopWords.has(t) && t.length > 1);
        
        if (queryTerms.length > 0) {
          const scoredArticles = ARTICLES_INDEX.map(a => {
            const textToSearch = normalize(`${a.code} ${a.number} ${a.title} ${a.body}`);
            let score = 0;
            
            // Puntuación básica: contar cuántos términos coinciden
            queryTerms.forEach(term => {
              if (textToSearch.includes(term)) {
                score++;
                // Bonus si el término coincide exactamente en el número del artículo o en el código
                if (normalize(a.number).includes(term) || normalize(a.code).includes(term)) {
                  score += 2; 
                }
              }
            });
            return { article: a, score };
          }).filter(item => item.score > 0);

          // Ordenar por puntuación más alta
          scoredArticles.sort((a, b) => b.score - a.score);

          // Tomar los mejores resultados que tengan una puntuación razonable (al menos 2 puntos si hay varios términos)
          const threshold = queryTerms.length > 1 ? 2 : 1;
          const matchedArticles = scoredArticles.filter(item => item.score >= threshold).slice(0, 10).map(item => item.article);

          if (matchedArticles.length > 0) {
            resultsHtml += `<div class="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-900 border-b border-slate-800 border-t">Normas y Artículos</div>`;
            matchedArticles.forEach(a => {
              matchCount++;
              resultsHtml += `
                <div class="px-4 py-3 hover:bg-slate-800/50 cursor-pointer flex flex-col gap-1 transition-colors border-b border-slate-800/50" onclick="document.getElementById('global-search-input').value=''; document.getElementById('search-results-dropdown').classList.add('hidden'); window.openArticleModal('${a.id}');">
                  <span class="text-sm font-bold text-rose-400">⚖️ ${a.code} - ${a.number}</span>
                  <span class="text-[11px] font-medium text-slate-300 line-clamp-1">${a.title}</span>
                  <span class="text-[11px] text-slate-500 line-clamp-2">${a.body}</span>
                </div>
              `;
            });
          }
        }
      }

      if (matchCount === 0) {
        resultsHtml = `<div class="p-4 text-center text-slate-500 text-sm italic">No se encontraron resultados para "${query}"</div>`;
      }

      dropdown.innerHTML = resultsHtml;
      dropdown.classList.remove('hidden');
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.add('hidden');
      }
    });
  }
  // --- Asistente IA (RAG Backend) ---
  function initAssistant() {
    const btnOpen = document.getElementById('btn-ia-assistant');
    const btnClose = document.getElementById('btn-close-ia');
    const chatWindow = document.getElementById('ia-chat-window');
    const chatForm = document.getElementById('ia-chat-form');
    const chatInput = document.getElementById('ia-chat-input');
    const chatMessages = document.getElementById('ia-chat-messages');

    if (!btnOpen || !chatWindow) return;

    // Conversation history for multi-turn context
    let conversationHistory = [];

    // --- Toggle Chat ---
    function toggleChat() {
      const isHidden = chatWindow.classList.contains('opacity-0');
      if (isHidden) {
        chatWindow.classList.remove('opacity-0', 'pointer-events-none', 'scale-95');
        chatWindow.classList.add('opacity-100', 'scale-100');
        chatInput.focus();
      } else {
        chatWindow.classList.add('opacity-0', 'pointer-events-none', 'scale-95');
        chatWindow.classList.remove('opacity-100', 'scale-100');
      }
    }

    btnOpen.addEventListener('click', toggleChat);
    btnClose.addEventListener('click', toggleChat);

    // --- Config API Key ---
    const btnConfig = document.getElementById('btn-config-ia');
    if (btnConfig) {
      btnConfig.addEventListener('click', () => {
        if (typeof window.openGeminiKeyModal === 'function') {
          window.openGeminiKeyModal();
        } else {
          const currentKey = localStorage.getItem('gemini_api_key') || '';
          const newKey = prompt("Configuración de IA Avanzada\nIngresa tu API Key de Google Gemini (déjalo en blanco para búsqueda local sin IA):", currentKey);
          if (newKey !== null) {
            localStorage.setItem('gemini_api_key', newKey.trim());
            alert(newKey.trim() ? "✅ API Key guardada. El asistente ahora usa IA + RAG." : "Modo local activado (solo búsqueda en archivos).");
          }
        }
      });
    }

    // --- Clear Chat ---
    const btnClear = document.getElementById('btn-clear-ia');
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        conversationHistory = [];
        chatMessages.innerHTML = '';
        renderWelcome();
      });
    }

    // --- Suggestion chips ---
    function renderWelcome() {
      const welcomeHtml = `
        <div class="flex flex-col gap-1 items-start">
          <div class="px-4 py-2.5 rounded-2xl rounded-tl-sm bg-slate-800/80 border border-slate-700/50 text-slate-200 text-sm shadow-sm max-w-[85%]">
            ¡Hola, Abdiel! Soy tu asistente jurídico inteligente. Ahora puedo buscar en <strong>todas tus clases</strong>, <strong>códigos legales</strong>, <strong>apuntes</strong> y <strong>flashcards</strong>. ¿En qué te ayudo?
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5 mt-2 ia-suggestion-chips">
          <button type="button" class="ia-chip" data-query="¿Qué tareas tengo pendientes?">📋 Tareas pendientes</button>
          <button type="button" class="ia-chip" data-query="¿En qué clase se habló del dolo eventual?">🔍 Buscar en clases</button>
          <button type="button" class="ia-chip" data-query="Explícame el Art. 140 del Código Civil">⚖️ Artículo de ley</button>
          <button type="button" class="ia-chip" data-query="¿Cuándo es mi próximo examen?">📅 Exámenes</button>
        </div>
      `;
      chatMessages.innerHTML = welcomeHtml;

      // Bind chip clicks
      chatMessages.querySelectorAll('.ia-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          const query = chip.getAttribute('data-query');
          chatInput.value = query;
          chatForm.dispatchEvent(new Event('submit', { cancelable: true }));
        });
      });
    }

    renderWelcome();

    // --- Submit message ---
    chatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = chatInput.value.trim();
      if (!message) return;

      // Remove suggestion chips on first message
      const chips = chatMessages.querySelector('.ia-suggestion-chips');
      if (chips) chips.remove();

      // 1. Show user message
      addMessage('user', message);
      chatInput.value = '';
      chatInput.disabled = true;

      // 2. Show typing indicator
      const typingId = addTypingIndicator();

      // 3. Add to history
      conversationHistory.push({ role: 'user', text: message });

      // 4. Call RAG backend
      try {
        const result = await callRAGBackend(message);
        removeTypingIndicator(typingId);

        // Add assistant response with source badges
        addMessage('assistant', result.answer, result.sources);

        // Add to history
        conversationHistory.push({ role: 'model', text: result.answer });

      } catch (err) {
        removeTypingIndicator(typingId);
        addMessage('assistant', '❌ <strong>Error:</strong> ' + err.message);
      }

      chatInput.disabled = false;
      chatInput.focus();
    });

    // --- Call backend API ---
    async function callRAGBackend(query) {
      const apiKey = localStorage.getItem('gemini_api_key') || '';

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: query,
            history: conversationHistory.slice(-6),
            apiKey: apiKey
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || `Error del servidor (${response.status})`);
        }

        return await response.json();
      } catch (err) {
        // If backend is down, try basic local fallback
        if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
          return localFallbackSearch(query);
        }
        throw err;
      }
    }

    // --- Local fallback if server is down ---
    function localFallbackSearch(query) {
      const q = query.toLowerCase();
      let answer = '';
      const sources = [];

      // Search articles
      if (typeof ARTICLES_INDEX !== 'undefined') {
        const normalize = str => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const normalizedQuery = normalize(query);
        const stopWords = new Set(["de", "del", "el", "la", "los", "las", "en", "un", "una", "y", "o", "que"]);
        const queryTerms = normalizedQuery.split(/\s+/).filter(t => !stopWords.has(t) && t.length > 1);

        if (queryTerms.length > 0) {
          const scored = ARTICLES_INDEX.map(a => {
            const text = normalize(`${a.code} ${a.number} ${a.title} ${a.body}`);
            let score = 0;
            queryTerms.forEach(term => {
              if (text.includes(term)) {
                score++;
                if (normalize(a.number).includes(term) || normalize(a.code).includes(term)) score += 2;
              }
            });
            return { article: a, score };
          }).filter(i => i.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);

          if (scored.length > 0) {
            const best = scored[0].article;
            answer = `<strong>${best.code} — ${best.number}: ${best.title}</strong><br><br>` +
              `<div style="border-left:3px solid #6366f1;padding-left:12px;font-style:italic;color:#cbd5e1;">` +
              `"${best.body.length > 400 ? best.body.substring(0, 400) + '...' : best.body}"</div>`;
            sources.push({ type: 'articulo', code: best.code, number: best.number, title: best.title, id: best.id });
          }
        }
      }

      // Search documents
      if (typeof LEX_DATA !== 'undefined' && LEX_DATA.documents) {
        const normalize = str => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const normalizedQuery = normalize(query);
        const queryTerms = normalizedQuery.split(/\s+/).filter(t => t.length > 2);

        const docMatches = LEX_DATA.documents.filter(d => {
          const text = normalize(`${d.title} ${d.courseName} ${(d.content || '').substring(0, 2000)}`);
          return queryTerms.some(t => text.includes(t));
        }).slice(0, 3);

        if (docMatches.length > 0) {
          const docParts = docMatches.map(d =>
            `📚 <strong>${d.courseName}</strong> — Clase ${d.classNumber}: <em>${d.title}</em>`
          );
          answer += (answer ? '<br><br>' : '') + '<strong>Clases relacionadas:</strong><br>' + docParts.join('<br>');
          docMatches.forEach(d => sources.push({
            type: 'clase', id: d.id, courseName: d.courseName, classNumber: d.classNumber, title: d.title
          }));
        }
      }

      if (!answer) {
        answer = 'No encontré resultados. El servidor local no está activo — inicia el portal con <code>iniciar_portal.sh</code> para usar el asistente inteligente completo.';
      }

      return { answer, sources, mode: 'fallback' };
    }

    // --- Render messages ---
    function addMessage(role, text, sources) {
      const isUser = role === 'user';
      const msgDiv = document.createElement('div');
      msgDiv.className = `flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`;

      const bubble = document.createElement('div');
      bubble.className = `px-4 py-2.5 rounded-2xl text-sm shadow-sm max-w-[85%] ${
        isUser
        ? 'bg-indigo-600 text-white rounded-tr-sm'
        : 'bg-slate-800/80 border border-slate-700/50 text-slate-200 rounded-tl-sm'
      }`;

      if (isUser) {
        bubble.textContent = text;
      } else {
        // Process AI response
        let formattedText = text.replace(/```html/g, '').replace(/```/g, '');
        formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        if (!formattedText.includes('<div') && !formattedText.includes('<br') && !formattedText.includes('<ul') && !formattedText.includes('<strong')) {
          formattedText = formattedText.replace(/\n/g, '<br>');
        }

        // Sanitize HTML (prevent XSS)
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = formattedText;
        tempDiv.querySelectorAll('script, iframe, object, embed, form').forEach(el => el.remove());
        tempDiv.querySelectorAll('*').forEach(el => {
          [...el.attributes].forEach(attr => {
            if (attr.name.startsWith('on') || attr.value.includes('javascript:')) {
              el.removeAttribute(attr.name);
            }
          });
        });
        bubble.innerHTML = tempDiv.innerHTML;
      }

      msgDiv.appendChild(bubble);

      // Add source badges if available
      if (!isUser && sources && sources.length > 0) {
        const badgesDiv = document.createElement('div');
        badgesDiv.className = 'flex flex-wrap gap-1 mt-1 max-w-[85%]';

        const seen = new Set();
        sources.forEach(s => {
          let badgeText = '';
          let badgeClass = '';
          let badgeIcon = '';
          let clickAction = null;

          if (s.type === 'clase' && !seen.has(s.id)) {
            seen.add(s.id);
            badgeText = `Clase ${s.classNumber} · ${s.courseName}`;
            badgeClass = 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
            badgeIcon = '📚';
            clickAction = () => {
              // Navigate to class in reader
              if (typeof state !== 'undefined') {
                state.currentDocId = s.id;
                const navBtn = document.querySelector('.nav-item[data-view="reader"]');
                if (navBtn) navBtn.click();
              }
            };
          } else if (s.type === 'articulo' && !seen.has(s.id)) {
            seen.add(s.id);
            badgeText = `${s.code} — ${s.number}`;
            badgeClass = 'bg-rose-500/15 text-rose-400 border-rose-500/30';
            badgeIcon = '⚖️';
            clickAction = () => {
              if (typeof window.openArticleModal === 'function') {
                window.openArticleModal(s.id);
              }
            };
          } else if (s.type === 'flashcard' && !seen.has(s.question)) {
            seen.add(s.question);
            badgeText = s.course || 'Flashcard';
            badgeClass = 'bg-amber-500/15 text-amber-400 border-amber-500/30';
            badgeIcon = '🧠';
          }

          if (badgeText && !seen.has('badge-' + badgeText)) {
            seen.add('badge-' + badgeText);
            const badge = document.createElement('button');
            badge.type = 'button';
            badge.className = `inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-medium transition-all hover:scale-105 cursor-pointer ${badgeClass}`;
            badge.innerHTML = `${badgeIcon} ${badgeText}`;
            if (clickAction) badge.addEventListener('click', clickAction);
            badgesDiv.appendChild(badge);
          }
        });

        if (badgesDiv.children.length > 0) {
          msgDiv.appendChild(badgesDiv);
        }
      }

      chatMessages.appendChild(msgDiv);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function addTypingIndicator() {
      const id = 'typing-' + Date.now();
      const msgDiv = document.createElement('div');
      msgDiv.id = id;
      msgDiv.className = 'flex flex-col gap-1 items-start';
      msgDiv.innerHTML = `
        <div class="px-4 py-3 rounded-2xl rounded-tl-sm bg-slate-800/80 border border-slate-700/50 text-slate-400 text-xs shadow-sm max-w-[85%] flex items-center gap-2">
          <div class="flex items-center gap-1">
            <span class="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
            <span class="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></span>
            <span class="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></span>
          </div>
          <span class="text-slate-500 text-[10px]">Buscando en tus apuntes...</span>
        </div>
      `;
      chatMessages.appendChild(msgDiv);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      return id;
    }

    function removeTypingIndicator(id) {
      const el = document.getElementById(id);
      if (el) el.remove();
    }
  }

  /* ========================================================================
     MOTOR DEL SIMULADOR DE EXAMEN ORAL Y CÁTEDRA DOCENTE (GEMINI AI)
     ======================================================================== */
  function initOralExamSimulator() {
    const modalEl = document.getElementById('modal-exam-simulator');
    if (!modalEl) return;

    const selectCourse = document.getElementById('exam-select-course');
    const selectScope = document.getElementById('exam-select-scope');
    const focusChips = document.querySelectorAll('.exam-focus-btn');
    const tabOral = document.getElementById('tab-action-oral-exam');
    const tabGuide = document.getElementById('tab-action-study-guide');
    const tabTable = document.getElementById('tab-action-compare-table');
    const tabCram = document.getElementById('tab-action-flash-cram');
    const btnReset = document.getElementById('btn-reset-exam-session');
    const bolillasList = document.getElementById('exam-bolillas-list');
    const chatStream = document.getElementById('exam-chat-stream');
    const inputForm = document.getElementById('exam-response-form');
    const studentInput = document.getElementById('exam-student-input');
    const btnSubmit = document.getElementById('btn-submit-exam-answer');
    const scoreBadge = document.getElementById('exam-score-badge');
    const scoreNum = document.getElementById('exam-current-score');
    const btnOpenKeyModal = document.getElementById('btn-open-gemini-key-modal');
    const btnCloseModal = document.getElementById('btn-close-exam-simulator');
    const geminiStatusLabel = document.getElementById('gemini-status-label');

    // Helper & Action buttons
    const btnHelperHint = document.getElementById('btn-helper-hint');
    const btnHelperGiveUp = document.getElementById('btn-helper-give-up');
    const btnHelperNextQ = document.getElementById('btn-helper-next-q');
    const btnCopyTranscript = document.getElementById('btn-copy-exam-transcript');
    const btnGenerateGuide = document.getElementById('btn-generate-study-guide');
    const btnExportGuidePdf = document.getElementById('btn-export-guide-pdf');
    const btnHelperExportPdf = document.getElementById('btn-helper-export-pdf');
    const btnForceRegenerate = document.getElementById('btn-force-regenerate');

    // Key modal elements
    const keyModal = document.getElementById('modal-gemini-key-setup');
    const keyInput = document.getElementById('input-gemini-api-key');
    const btnToggleVisibility = document.getElementById('btn-toggle-key-visibility');
    const keyStatus = document.getElementById('gemini-key-status');
    const btnCloseKeyModal = document.getElementById('btn-close-gemini-key-modal');
    const btnCancelKeyModal = document.getElementById('btn-cancel-gemini-key');
    const btnRemoveKey = document.getElementById('btn-remove-gemini-key');
    const btnSaveKey = document.getElementById('btn-save-gemini-key');

    // Purga de claves de caché y estados previos para garantizar experiencia de primer uso
    try {
      const purgeKeys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('lex_guide_cache_') || k.startsWith('lex_exam_') || k.startsWith('lex_compare_arts') || k.startsWith('lex_compare_dock_pos'))) {
          purgeKeys.push(k);
        }
      }
      purgeKeys.forEach(k => localStorage.removeItem(k));
    } catch (e) {
      console.warn("Purge error:", e);
    }

    // Estado local del simulador
    const simState = {
      courseId: 'constitucional-2',
      scopeId: 'todas',
      focusId: 'conceptual',
      mode: 'study-guide', // 'oral-exam' | 'study-guide' | 'compare-table' | 'flash-cram'
      history: [], // Historial multi-turno para la API: [{ role: 'user'|'model', parts: [{ text: ... }] }]
      scoresHistory: [],
      currentScore: null,
      isGenerating: false,
      lastGuideText: ''
    };

    // Configuración exhaustiva de cátedras de 4to Semestre
    const COURSES_CONFIG = {
      'constitucional-2': {
        name: 'Derecho Constitucional II',
        titlePrefix: '🏛️ Derecho Constitucional II',
        professorTitle: 'Dra. Catedrática de Derecho Constitucional II · Cátedra UNSA',
        professorPersona: `Eres una estricta y respetada Catedrática Titular de Derecho Constitucional II de la Facultad de Derecho de la Universidad Nacional de San Agustín (UNSA), en Arequipa, Perú.
Tu personalidad es severa, solemne, de altísimo rigor dogmático, pero formativa y pedagógica. Valoras la pulcritud conceptual, la articulación precisa y rechazas con vehemencia el "floro", las generalidades o las ambigüedades.
ESTÁS EVALUANDO a Abdiel, estudiante de 4to semestre de Derecho, de cara a su próximo examen oral parcial.
Tus fuentes obligatorias de cátedra y doctrina son:
- Dr. César Landa Arroyo: "prodigalidad constitucional" (12 cartas constitucionales en la historia peruana: 1823, 1826, 1828, 1834, 1839, 1856, 1860, 1867, 1920, 1933, 1979, 1993; inestabilidad caudillista, presidencialismo exasperado y nominalismo constitucional), la dignidad de la persona como fin supremo del Estado (Art. 1 Constitución de 1993).
- Dr. Lucas Verdú: El concepto de Dignidad Humana y sus SIETE (7) FUNCIONES dogmáticas exactas:
  1) Legitimadora (fundamento de todo el orden jurídico),
  2) Ordenadora (eje que articula y da coherencia al sistema normativo),
  3) Temporal (trascendencia supraestratégica en el devenir histórico de los derechos),
  4) Esencial (núcleo duro intangible e innegociable de la condición humana),
  5) Integradora (armoniza la pluralidad bajo un estatus común de respeto),
  6) Limitadora (barrera y freno infranqueable frente a la arbitrariedad del poder estatal),
  7) Libertaria (motor para el libre desarrollo de la personalidad y la autonomía del sujeto).
- Dr. Manuel Vicente Villarán: La Constitución de 1828 como la "Madre Común de nuestras constituciones" (templó las aberraciones monárquicas de la Vitalicia de 1826 de Bolívar, instauró el bicameralismo ponderado y el presidencialismo moderado).
- Dr. José Pareja Paz-Soldán: "Derecho Constitucional Peruano" (citar siempre con páginas exactas: p. 24, p. 27, p. 45, p. 112).
- Dr. Germán Bidart Campos: Teoría del Derecho Constitucional, clasificación tridimensional y elementos de los derechos fundamentales.
- Karl Loewenstein: Clasificación ontológica de las constituciones (Normativas, Nominales y Semánticas).
- Constitución de 1979 vs Constitución de 1993: Análisis del Autogolpe del 5 de abril de 1992, introducción del Habeas Data y Acción de Cumplimiento, Tribunal Constitucional (1993) vs Tribunal de Garantías Constitucionales (1979).`,
        scopes: [
          { id: 'todas', label: '🎯 Todo el Temario del Parcial (Clases 1 a 7)' },
          { id: 'clase-1', label: '📖 Clase 1: Historia Constitucional, Prodigalidad y Bloque Preconstitucional' },
          { id: 'clase-2', label: '📖 Clase 2: Constituciones Fundacionales de 1823 y 1826 (La Vitalicia)' },
          { id: 'clase-3', label: '📖 Clase 3: La Constitución Madre de 1828 y el Debate Federalista' },
          { id: 'clase-4', label: '📖 Clase 4: Constitución 1979 vs. 1993, Autogolpe 1992 y Nuevas Garantías' },
          { id: 'clase-5', label: '📖 Clase 5: Teoría de los Derechos Fundamentales (Germán Bidart Campos)' },
          { id: 'clase-6', label: '📖 Clase 6: La Dignidad Humana como Fin Supremo del Estado (Art. 1)' },
          { id: 'clase-7', label: '📖 Clase 7: Las 7 Funciones Axiológicas de la Dignidad (Lucas Verdú)' }
        ],
        bolillas: [
          'Las 7 Funciones de la Dignidad según Lucas Verdú',
          '¿Por qué la Constitución de 1828 es la "Madre Común" según Villarán?',
          'Prodigalidad Constitucional y sus causas según César Landa',
          'Cotejo: Garantías Constitucionales en 1979 vs 1993',
          'Clasificación y elementos de los Derechos según Bidart Campos',
          'Constitución Normativa, Nominal y Semántica según Loewenstein'
        ]
      },
      'acto-juridico': {
        name: 'Acto Jurídico',
        titlePrefix: '📜 Acto Jurídico',
        professorTitle: 'Dr. Catedrático de Derecho Civil II · Cátedra UNSA',
        professorPersona: `Eres un eminente Catedrático de Acto Jurídico de la Facultad de Derecho de la UNSA.
Tu estilo es de rigurosa dogmática civilista (escuela italo-francesa y germana). Exiges el deslinde perfecto entre:
- Hecho jurídico, acto jurídico en sentido estricto y negocio jurídico.
- Requisitos de validez del Art. 140 del Código Civil (manifestación de voluntad de agente capaz, objeto física y jurídicamente posible, fin lícito, observancia de la forma prescrita bajo sanción de nulidad).
- Principio de buena fe y común intención de las partes (Art. 168 CC).
- Ineficacia estructural (Nulidad absoluta del Art. 219 CC vs Anulabilidad del Art. 221 CC).
- Vicios de la voluntad: Error dirimente esencial y conocible (Arts. 201-203 CC, doctrina de Lizardo Taboada), Dolo causal e incidental (Arts. 210-211 CC), Violencia e Intimidación (Arts. 214-215 CC).
- Simulación absoluta (Art. 190 CC) vs Simulación relativa (Art. 191 CC) y protección del tercero adquirente de buena fe a título oneroso (Art. 194 CC).
- Fraude a los acreedores y Acción Pauliana o revocatoria (Art. 195 CC: eventus damni, scientia fraudis en actos onerosos y no exigencia de mala fe en actos a título gratuito).
- Modalidades del acto jurídico: Condición suspensiva y resolutoria (Arts. 171-177 CC), Plazo (Arts. 178-184 CC) y Cargo o modo (Arts. 185-189 CC).
Doctrina de cabecera: Lizardo Taboada Córdova, Fernando Vidal Ramírez, Aníbal Torres Vásquez (Tomo I y II). Exige números de artículos exactos del Código Civil.`,
        scopes: [
          { id: 'todas', label: '🎯 Todo el Temario de Acto Jurídico' },
          { id: 'validez', label: '📖 Elementos y Requisitos de Validez (Art. 140 CC)' },
          { id: 'vicios', label: '📖 Vicios de la Voluntad (Error, Dolo, Violencia e Intimidación)' },
          { id: 'ineficacia', label: '📖 Ineficacia Estructural (Nulidad Art. 219 vs Anulabilidad Art. 221)' },
          { id: 'simulacion-fraude', label: '📖 Simulación (Arts. 190-194) y Acción Pauliana (Art. 195 CC)' },
          { id: 'modalidades', label: '📖 Modalidades: Condición, Plazo y Cargo (Arts. 171-189 CC)' }
        ],
        bolillas: [
          'Diferencias sustanciales entre Nulidad Absoluta (Art. 219) y Anulabilidad (Art. 221 CC)',
          'Requisitos de procedencia de la Acción Pauliana (Art. 195 CC) a título oneroso vs gratuito',
          'Error Esencial y Conocible según Lizardo Taboada (Arts. 201 y 203 CC)',
          'Simulación Absoluta vs Relativa y efectos ante terceros de buena fe (Art. 194 CC)',
          'Condición Suspensiva y Resolutoria: Estados de pendencia y cumplimiento (Art. 171 CC)'
        ]
      },
      'penal-general-2': {
        name: 'Derecho Penal General II',
        titlePrefix: '⚖️ Derecho Penal General II',
        professorTitle: 'Dr. Catedrático de Derecho Penal · Cátedra UNSA',
        professorPersona: `Eres un Catedrático de Derecho Penal General II de la UNSA de filiación funcionalista-normativista.
Exiges el desglose metodológico de los estratos de la Teoría del Delito (Acción, Tipicidad, Antijuridicidad, Culpabilidad y Punibilidad).
Puntos clave de interrogación:
- Tipicidad objetiva, subjetiva (dolo directo, eventual, culpa con y sin representación) e Imputación Objetiva de Claus Roxin (riesgo permitido, principio de confianza, prohibición de regreso, competencia de la víctima).
- Antijuridicidad y Causas de Justificación del Art. 20 del Código Penal: Legítima defensa (inc. 3: agresión ilegítima actual o inminente, necesidad racional del medio empleado, falta de provocación suficiente), Estado de necesidad justificante (inc. 4).
- Culpabilidad y Causas de Exculpación: Imputabilidad, Conocimiento de la antijuridicidad y Error de Prohibición (Art. 14 CP: error invencible exime de pena, vencible atenúa), Estado de necesidad exculpante (inc. 5 Art. 20 CP), Miedo insuperable (inc. 7 Art. 20 CP).
- Iter Criminis y Tentativa: Actos preparatorios impunes vs actos ejecutivos, Tentativa acabada e inacabada (Art. 16 CP), Desistimiento voluntario y eficaz (Art. 18 CP).
- Autoría y Participación: Autoría directa, Coautoría funcional (Art. 23 CP), Autoría mediata por dominio de la voluntad y por aparatos organizados de poder (doctrina Roxin / Caso Fujimori), Instigación (Art. 24 CP) y Complicidad primaria vs secundaria (Art. 25 CP).
Doctrina: Claus Roxin, Günther Jakobs, Raúl Peña Cabrera Freyre, Felipe Villavicencio Terreros. Exige números exactos de artículos del Código Penal.`,
        scopes: [
          { id: 'todas', label: '🎯 Todo el Temario de Penal General II' },
          { id: 'tipicidad', label: '📖 Tipicidad Objetiva, Subjetiva e Imputación Objetiva' },
          { id: 'antijuridicidad', label: '📖 Antijuridicidad y Causas de Justificación (Art. 20 CP)' },
          { id: 'culpabilidad', label: '📖 Culpabilidad, Imputabilidad y Error de Prohibición (Art. 14 CP)' },
          { id: 'iter-criminis', label: '📖 Iter Criminis, Tentativa Acabada e Inacabada (Arts. 16-18 CP)' },
          { id: 'autoria-participacion', label: '📖 Autoría Mediata, Coautoría y Complicidad (Arts. 23-25 CP)' }
        ],
        bolillas: [
          'Fórmula de la Imputación Objetiva de Claus Roxin: Creación y realización del riesgo',
          'Legítima Defensa: Falta de provocación suficiente y necesidad racional (Art. 20 inc. 3 CP)',
          'Error de Prohibición Vencible vs Invencible y sus consecuencias penales (Art. 14 CP)',
          'Tentativa Inacabada vs Desistimiento Voluntario y Eficaz (Arts. 16 y 18 CP)',
          'Autoría Mediata en aparatos organizados de poder y dominio del hecho'
        ]
      },
      'procesal-civil-2': {
        name: 'Derecho Procesal Civil II',
        titlePrefix: '⚔️ Derecho Procesal Civil II',
        professorTitle: 'Dr. Catedrático de Derecho Procesal Civil II · Cátedra UNSA',
        professorPersona: `Eres un Catedrático Titular de Derecho Procesal Civil II de la UNSA, formalista, garantista y socrático.
Tus materias de interrogación son:
- Postulación del proceso: Requisitos y anexos de la demanda (Arts. 424 y 425 CPC), Inadmisibilidad (Art. 426 CPC) vs Improcedencia (Art. 427 CPC).
- Contestación de la demanda (Art. 442 CPC) y Reconvención (Art. 445 CPC).
- Excepciones Procesales (Art. 446 CPC): Excepciones Dilatorias (incompetencia, incapacidad, oscuridad o ambigüedad) vs Perentorias Simples (desistimiento, conclusión del proceso) y Perentorias Complejas (cosa juzgada, caducidad, prescripción extintiva, transacción, conciliación).
- Saneamiento procesal (Art. 465 CPC): Efectos preclusivos sobre la validez de la relación jurídica procesal.
- Fijación de puntos controvertidos y saneamiento probatorio (Art. 468 CPC).
- Actividad probatoria: Medios probatorios típicos (declaración de parte, testigos, pericia, inspección judicial, documentos Arts. 192-232 CPC) y atípicos; Carga de la prueba (Art. 196 CPC) y carga dinámica.
- Sentencia, Principio de Congruencia (vicios ultra, extra e infra petita) y Cosa Juzgada formal vs material (Arts. 122 y 123 CPC).
Doctrina: Juan Monroy Gálvez, Eugenia Ariano Deho, Giovanni Priori Posada. Exige citas exactas del Código Procesal Civil.`,
        scopes: [
          { id: 'todas', label: '🎯 Todo el Temario de Procesal Civil II' },
          { id: 'postulacion', label: '📖 Demanda, Calificación y Emplazamiento (Arts. 424-427 CPC)' },
          { id: 'excepciones', label: '📖 Excepciones Procesales Perentorias y Dilatorias (Art. 446 CPC)' },
          { id: 'saneamiento', label: '📖 Saneamiento Procesal y Fijación de Puntos Controvertidos (Art. 465 CPC)' },
          { id: 'prueba', label: '📖 Actividad Probatoria y Medios Típicos (Arts. 188-232 CPC)' },
          { id: 'sentencia', label: '📖 Sentencia, Congruencia y Cosa Juzgada (Art. 122 CPC)' }
        ],
        bolillas: [
          'Diferencia procesal entre Inadmisibilidad e Improcedencia de la Demanda (Arts. 426 y 427 CPC)',
          'Excepciones Dilatorias vs Perentorias Simples y Complejas (Art. 446 CPC)',
          'Efectos jurídicos del auto de saneamiento procesal y preclusión de excepciones',
          'Principio de Congruencia Procesal e incongruencia ultra, extra e infra petita',
          'Carga de la Prueba y Carga Dinámica en la doctrina de Monroy Gálvez'
        ]
      },
      'fundamentales-interp': {
        name: 'Derechos Fundamentales e Interpretación',
        titlePrefix: '🛡️ Derechos Fundamentales e Interpretación',
        professorTitle: 'Dra. Catedrática de Derechos Fundamentales · Cátedra UNSA',
        professorPersona: `Eres una destacada Catedrática Neoconstitucionalista de Derechos Fundamentales e Interpretación Constitucional de la UNSA.
Exiges el desglose técnico y riguroso de:
- El Test de Proporcionalidad de Robert Alexy y su recepción vinculante en la jurisprudencia del Tribunal Constitucional peruano (STC 0045-2004-AI/TC Caso PROFAFA, STC 0010-2002-AI/TC):
  1) Subprincipio de Idoneidad o Adecuación (fin constitucionalmente legítimo y medio apto),
  2) Subprincipio de Necesidad (inexistencia de medidas alternativas igualmente eficaces y menos lesivas),
  3) Subprincipio de Proporcionalidad en sentido estricto (ponderación y Ley de la ponderación).
- Contenido Esencial de los derechos fundamentales: Teoría Absoluta vs Teoría Relativa.
- Principios de Interpretación Constitucional según Konrad Hesse: Unidad de la Constitución, Concordancia Práctica, Corrección Funcional, Eficacia Integradora y Fuerza Normativa.
- Distinción analítica entre Reglas (mandatos definitivos) y Principios (mandatos de optimización).
Doctrina: Robert Alexy, Konrad Hesse, Carlos Bernal Pulido, Marcial Rubio Correa.`,
        scopes: [
          { id: 'todas', label: '🎯 Todo el Temario de Derechos Fundamentales' },
          { id: 'test-proporcionalidad', label: '📖 Test de Proporcionalidad de Robert Alexy (STC 0045-2004-AI)' },
          { id: 'contenido-esencial', label: '📖 Contenido Esencial y Límites de los Derechos' },
          { id: 'principios-interpretacion', label: '📖 Principios de Interpretación Constitucional (Konrad Hesse)' },
          { id: 'ponderacion-subsuncion', label: '📖 Ponderación vs Subsunción (Reglas vs Principios)' }
        ],
        bolillas: [
          'Los 3 pasos del Test de Proporcionalidad según la STC 0045-2004-AI',
          'Teoría Absoluta vs Teoría Relativa del Contenido Esencial',
          'Principio de Concordancia Práctica de Konrad Hesse y su aplicación práctica',
          'Diferencia entre Reglas y Principios según Robert Alexy',
          'Ponderación en conflictos entre Libertad de Información y Derecho al Honor'
        ]
      },
      'aed': {
        name: 'Análisis Económico del Derecho',
        titlePrefix: '📈 Análisis Económico del Derecho',
        professorTitle: 'Dr. Catedrático de Análisis Económico del Derecho · Cátedra UNSA',
        professorPersona: `Eres un Catedrático especialista en Análisis Económico del Derecho (AED) de la Escuela de Chicago y New Haven de la UNSA.
Evalúas el razonamiento microeconómico aplicado a las instituciones jurídicas:
- Teorema de Coase (Ronald Coase, "The Problem of Social Cost" 1960): En un mundo sin costos de transacción, la asignación inicial de derechos es irrelevante para alcanzar la eficiencia; en un mundo con costos de transacción positivos, el Derecho debe minimizar dichos costos o asignar el derecho a quien más lo valora.
- Reglas de Protección de Guido Calabresi y Douglas Melamed ("One View of the Cathedral" 1972): Reglas de Propiedad (Property Rules), Reglas de Responsabilidad (Liability Rules) y Reglas de Inalienabilidad.
- Criterios de Eficiencia: Óptimo de Pareto (nadie mejora sin empeorar a otro) vs Criterio de Kaldor-Hicks (las ganancias agregadas superan las pérdidas permitiendo compensación potencial).
- Análisis Económico de los Accidentes: Costos primarios, secundarios y terciarios (Calabresi); el "Cheapest Cost Avoider" (evitador del costo más barato) y la Fórmula de Learned Hand para la negligencia (B < P x L).
Doctrina: Ronald Coase, Richard Posner, Guido Calabresi, Alfredo Bullard González ("Derecho y Economía").`,
        scopes: [
          { id: 'todas', label: '🎯 Todo el Temario de AED' },
          { id: 'coase', label: '📖 Teorema de Coase y Costos de Transacción' },
          { id: 'calabresi', label: '📖 Reglas de Responsabilidad vs Reglas de Propiedad (Calabresi)' },
          { id: 'eficiencia', label: '📖 Criterios de Eficiencia: Pareto vs Kaldor-Hicks' },
          { id: 'responsabilidad', label: '📖 Análisis Económico de la Responsabilidad Civil y Accidentes' }
        ],
        bolillas: [
          'El Teorema de Coase con Costos de Transacción Cero vs Positivos',
          'Diferencia entre Regla de Propiedad y Regla de Responsabilidad (Calabresi & Melamed)',
          'Criterio de Compensación Potencial de Kaldor-Hicks',
          'La Fórmula de Learned Hand para evaluar la Negligencia Civil',
          'El concepto del "Cheapest Cost Avoider" en la responsabilidad por accidentes'
        ]
      },
      'conciliacion-arbitraje': {
        name: 'Negociación, Arbitraje y Conciliación',
        titlePrefix: '🤝 Negociación, Arbitraje y Conciliación',
        professorTitle: 'Dr. Catedrático de Mecanismos Alternativos (MARC) · Cátedra UNSA',
        professorPersona: `Eres un Catedrático especialista en Mecanismos Alternativos de Resolución de Conflictos (MARC) de la UNSA.
Exiges dominio del Modelo Harvard de Negociación (7 elementos: Intereses, Opciones, Alternativas y MAAN/BATNA, Criterios objetivos, Relación, Comunicación, Compromiso), la Ley de Conciliación Extrajudicial (Ley 26872: materias conciliables y no conciliables, acta con mérito ejecutivo) y la Ley de Arbitraje (D.L. 1071: convenio arbitral, principios Kompetenz-Kompetenz y Separabilidad del convenio Art. 41, laudo inapelable y causales taxativas de anulación de laudo Art. 63).`,
        scopes: [
          { id: 'todas', label: '🎯 Todo el Temario de MARC' },
          { id: 'harvard', label: '📖 Los 7 Elementos del Modelo Harvard de Negociación' },
          { id: 'conciliacion', label: '📖 Conciliación Extrajudicial (Ley 26872)' },
          { id: 'arbitraje', label: '📖 Convenio Arbitral y Laudo (D.L. 1071)' }
        ],
        bolillas: [
          'Los 7 Elementos del Modelo Harvard (MAAN, Intereses, Opciones)',
          'Materias Conciliables y No Conciliables según la Ley 26872',
          'Principio Kompetenz-Kompetenz y Separabilidad del Convenio Arbitral (Art. 41 D.L. 1071)',
          'Causales de Anulación de Laudo Arbitral según el Art. 63 del D.L. 1071'
        ]
      },
      'ciudadania-interculturalidad': {
        name: 'Ciudadanía e Interculturalidad',
        titlePrefix: '🌎 Ciudadanía e Interculturalidad',
        professorTitle: 'Dra. Catedrática de Ciudadanía e Interculturalidad · Cátedra UNSA',
        professorPersona: `Eres una Catedrática de Sociología Jurídica y Derechos Humanos de la UNSA.
Exiges análisis del Pluralismo Jurídico en el Perú, el Art. 149 de la Constitución Política (jurisdicción especial comunal y rondera, sus facultades y límites infranqueables de derechos humanos y debido proceso), el Convenio 169 de la OIT y la Ley de Consulta Previa (Ley 29785), y la distinción entre multiculturalismo asimilacionista e interculturalismo crítico.`,
        scopes: [
          { id: 'todas', label: '🎯 Todo el Temario de Ciudadanía e Interculturalidad' },
          { id: 'pluralismo', label: '📖 Pluralismo Jurídico y Jurisdicción Rondera (Art. 149 Const.)' },
          { id: 'convenio-169', label: '📖 Convenio 169 OIT y Consulta Previa (Ley 29785)' },
          { id: 'interculturalidad', label: '📖 Multiculturalismo vs Interculturalismo Crítico' }
        ],
        bolillas: [
          'Límites constitucionales de la Jurisdicción Comunal según el Art. 149 de la Constitución',
          'Derecho a la Consulta Previa: Titularidad y Efectos según el Convenio 169 de la OIT',
          'Diferencia entre Multiculturalismo liberal e Interculturalismo crítico'
        ]
      }
    };

    // Directivas pedagógicas según el enfoque seleccionado
    const FOCUS_CONFIG = {
      'conceptual': {
        label: '💡 Conceptual / Doctrinal',
        directive: 'PRIORIDAD CONCEPTUAL Y DOCTRINAL: Pregunta y exige definiciones precisas, autores destacados (tratadistas nacionales e internacionales con apellidos exactos), obras clásicas, corrientes dogmáticas y el sentido teleológico de las instituciones. Exige citas de autores con páginas exactas o aproximadas de sus tratados (conforme a la regla estricta de citación de Pareja Paz-Soldán, César Landa, Lucas Verdú, Taboada, Roxin, etc.).'
      },
      'normativo': {
        label: '⚖️ Dogmático-Normativo',
        directive: 'PRIORIDAD DOGMÁTICO-NORMATIVA: Pregunta y exige números de artículos exactos, numerales e incisos tanto de la Constitución como de los Códigos sustantivos y procesales. Descompone la norma en Supuesto de Hecho, Nexo Jurídico y Consecuencia Jurídica, exigiendo plazos legales perentorios.'
      },
      'casos': {
        label: '🔍 Casuístico / Subsunción',
        directive: 'PRIORIDAD CASUÍSTICA Y SUBSUNCIÓN: Plantea un caso fáctico hipotético concreto (con hechos verosímiles de la práctica jurídica) para que el estudiante realice la subsunción jurídica, identifique la norma aplicable, determine la tipicidad/validez/consecuencia procesal y justifique el silogismo jurídico.'
      },
      'rigor-unsa': {
        label: '🎓 Rigor Cátedra UNSA',
        directive: 'MÁXIMO RIGOR TRIBUNAL DOCENTE UNSA: Evaluación socrática de máxima exigencia universitaria. Formula preguntas trampa típicas de cátedra agustina, exige articulación perfecta entre doctrina (con autores y páginas), número exacto de artículos legales y razonamiento crítico. Si el estudiante duda o usa "floro", repregunta de forma incisiva desarmando la contradicción.'
      }
    };

    // Modos de Acción / Generación NotebookLM
    const ACTION_MODES = {
      'oral-exam': {
        title: 'Simulador Socrático de Examen Oral',
        buttonText: 'Enviar Respuesta',
        placeholder: 'Responde con precisión jurídica y fundamentación dogmática... (Enter para enviar, Shift+Enter para nueva línea)'
      },
      'study-guide': {
        title: 'Guía de Estudio NotebookLM',
        buttonText: 'Generar Guía',
        placeholder: 'Escribe un tema específico para la guía o presiona Generar Guía directamente...'
      },
      'compare-table': {
        title: 'Cuadro Comparativo Dogmático',
        buttonText: 'Generar Cuadro',
        placeholder: 'Especifica qué instituciones comparar (ej. 1979 vs 1993, Nulidad vs Anulabilidad) o presiona Generar Cuadro...'
      },
      'flash-cram': {
        title: 'Repaso Flash (5 Minutos)',
        buttonText: 'Generar Repaso',
        placeholder: 'Presiona Generar Repaso para obtener las fijas de cátedra de este bloque...'
      }
    };

    // Sincronizar estado inicial de la API Key en el header
    updateApiKeyStatusBadge();

    // Eventos del modal principal
    btnCloseModal.addEventListener('click', closeExamSimulator);
    btnReset.addEventListener('click', () => {
      // Limpiar almacenamiento y reiniciar como primer uso
      try {
        const purgeKeys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && (k.startsWith('lex_guide_cache_') || k.startsWith('lex_exam_') || k.startsWith('lex_compare_arts') || k.startsWith('lex_compare_dock_pos'))) {
            purgeKeys.push(k);
          }
        }
        purgeKeys.forEach(k => localStorage.removeItem(k));
      } catch (e) {}

      simState.lastGuideText = '';
      simState.history = [];
      simState.scoresHistory = [];
      updateScoreBadge(null);
      showToast('🧹 Almacenamiento limpio. Estado reiniciado como primer uso.');
      startExamSession(true, true);
    });

    // Eventos de selección de Curso y Alcance
    selectCourse.addEventListener('change', () => {
      simState.courseId = selectCourse.value;
      populateScopesDropdown();
      populateBolillas();
      startExamSession(true);
    });

    selectScope.addEventListener('change', () => {
      simState.scopeId = selectScope.value;
      startExamSession(true);
    });

    // Eventos de chips de enfoque
    focusChips.forEach(chip => {
      chip.addEventListener('click', () => {
        focusChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        simState.focusId = chip.getAttribute('data-focus');
        showToast(`🎯 Enfoque fijado: ${FOCUS_CONFIG[simState.focusId].label}`);
        startExamSession(true);
      });
    });

    // Eventos de pestañas de acción NotebookLM
    const actionTabBtns = [
      { btn: tabOral, mode: 'oral-exam' },
      { btn: tabGuide, mode: 'study-guide' },
      { btn: tabTable, mode: 'compare-table' },
      { btn: tabCram, mode: 'flash-cram' }
    ];

    actionTabBtns.forEach(({ btn, mode }) => {
      if (!btn) return;
      btn.addEventListener('click', () => {
        actionTabBtns.forEach(t => t.btn?.classList.remove('active'));
        btn.classList.add('active');
        simState.mode = mode;
        applyModeLayout(mode);
        showToast(`📑 Modo cambiado: ${ACTION_MODES[mode].title}`);
        startExamSession(true);
      });
    });

    // Eventos de Formulario de Respuesta
    inputForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleStudentSubmit();
    });

    studentInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleStudentSubmit();
      }
    });

    // Botones de ayuda socrática
    btnHelperHint?.addEventListener('click', () => {
      if (simState.isGenerating) return;
      sendSystemHelperPrompt("Doctora/Doctor, tengo dudas con esta pregunta. ¿Podría darme una pista socrática o delimitar el aspecto central que desea que desarrolle, sin darme la respuesta completa?");
    });

    btnHelperGiveUp?.addEventListener('click', () => {
      if (simState.isGenerating) return;
      sendSystemHelperPrompt("Doctora/Doctor, reconozco que no domino con total precisión este punto. Le solicito respetuosamente que me brinde la Respuesta Modelo (con Calificación Nota 20), citando la doctrina exacta con sus páginas y los artículos legales correspondientes, para aprender cómo se debe responder.");
    });

    btnHelperNextQ?.addEventListener('click', () => {
      if (simState.isGenerating) return;
      sendSystemHelperPrompt("Entendido. Pase a la siguiente pregunta de examen sobre el temario seleccionado.");
    });

    btnCopyTranscript?.addEventListener('click', () => {
      const messages = chatStream.querySelectorAll('.exam-msg-bubble');
      if (messages.length === 0) {
        showToast('ℹ️ No hay contenido en la sesión para copiar');
        return;
      }
      const isGuide = simState.mode === 'study-guide';
      let fullText = isGuide ? `# GUÍA INTEGRAL DE ESTUDIO (NOTEBOOKLM)\n` : `# SIMULADOR SOCRÁTICO DE EXAMEN ORAL - CÁTEDRA UNSA\n`;
      fullText += `Materia: ${COURSES_CONFIG[simState.courseId]?.name || simState.courseId}\n`;
      fullText += `Fecha: ${new Date().toLocaleString()}\n`;
      if (!isGuide && scoreNum?.textContent && !scoreNum.textContent.includes('--')) {
        fullText += `Calificación Final: ${scoreNum.textContent}\n`;
      }
      fullText += `\n========================================================\n\n`;

      chatStream.querySelectorAll('.exam-msg-row').forEach(row => {
        const isStudent = row.classList.contains('student-row');
        const role = isStudent ? 'ESTUDIANTE (Abdiel)' : (isGuide ? 'MATERIAL DE ESTUDIO' : 'TRIBUNAL DOCENTE');
        const body = row.querySelector('.exam-msg-bubble')?.innerText || '';
        fullText += `### [${role}]\n${body}\n\n`;
      });

      navigator.clipboard.writeText(fullText).then(() => {
        showToast(isGuide ? '📋 Guía completa copiada al portapapeles' : '📋 Transcripción copiada al portapapeles');
      }).catch(() => {
        showToast('❌ Error al copiar al portapapeles');
      });
    });

    // Eventos de botones de acción rápida para Guía de Estudio y PDF
    btnGenerateGuide?.addEventListener('click', () => {
      if (simState.mode !== 'study-guide') {
        actionTabBtns.forEach(t => t.btn?.classList.remove('active'));
        tabGuide?.classList.add('active');
        simState.mode = 'study-guide';
        applyModeLayout('study-guide');
        showToast(`📑 Modo: ${ACTION_MODES['study-guide'].title}`);
      }
      startExamSession(true);
    });

    // Función de exportación de la guía activa a PDF académico
    function exportCurrentGuideToPdf() {
      let guideContent = simState.lastGuideText;

      // Si simState.lastGuideText está vacío, verificar en el DOM del chat
      if (!guideContent || !guideContent.trim()) {
        const bubbles = chatStream.querySelectorAll('.exam-msg-row.teacher-row .exam-msg-bubble');
        if (bubbles.length > 0) {
          const lastBubble = bubbles[bubbles.length - 1];
          guideContent = lastBubble.innerText || lastBubble.textContent;
        }
      }

      // Si aún está vacío, revisar en CANONICAL_STUDY_GUIDES
      if (!guideContent || !guideContent.trim()) {
        if (typeof CANONICAL_STUDY_GUIDES !== 'undefined' && CANONICAL_STUDY_GUIDES[simState.courseId]?.[simState.scopeId]) {
          guideContent = CANONICAL_STUDY_GUIDES[simState.courseId][simState.scopeId];
        }
      }

      if (!guideContent || !guideContent.trim()) {
        showToast('⚠️ No se encontró ninguna guía generada. Haz clic en "Generar Guía" primero.');
        return;
      }

      const course = COURSES_CONFIG[simState.courseId] || { name: 'Derecho' };
      const currentScopeObj = course?.scopes?.find(s => s.id === simState.scopeId) || { label: 'Sesión Cátedra' };

      // Renderizar el contenido a HTML con el formateador Obsidian Haute Couture
      const formattedBody = formatExamMarkdown(guideContent);

      // Abrir ventana de impresión
      const printWindow = window.open('', '_blank', 'width=950,height=850');
      if (!printWindow) {
        showToast('⚠️ El navegador bloqueó la ventana emergente. Por favor permite pop-ups en este sitio para generar el PDF.');
        return;
      }

      const currentDate = new Date().toLocaleDateString('es-PE', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      const printHtml = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Guía de Estudio - ${course.name} - ${currentScopeObj.label}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Inter:wght@400;500;600;700&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4 portrait;
      margin: 18mm 15mm 18mm 15mm;
      @bottom-right {
        content: counter(page) " / " counter(pages);
        font-family: 'Inter', sans-serif;
        font-size: 8pt;
        color: #64748b;
      }
    }
    *, *::before, *::after {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 24px;
      font-family: 'Merriweather', Georgia, serif;
      font-size: 10.5pt;
      line-height: 1.65;
      color: #1e293b;
      background: #ffffff;
      -webkit-font-smoothing: antialiased;
    }
    .print-toolbar {
      position: sticky;
      top: 0;
      background: #0f172a;
      color: #ffffff;
      padding: 12px 20px;
      border-radius: 8px;
      margin-bottom: 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      font-family: 'Inter', sans-serif;
    }
    .print-btn {
      background: #d97706;
      color: white;
      border: none;
      padding: 8px 18px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: background 0.2s;
    }
    .print-btn:hover {
      background: #b45309;
    }
    .institutional-header {
      border-bottom: 2.5px solid #0f172a;
      padding-bottom: 12px;
      margin-bottom: 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .inst-titles {
      flex: 1;
    }
    .inst-uni {
      font-family: 'Cinzel', serif;
      font-size: 14pt;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: 0.5px;
    }
    .inst-fac {
      font-family: 'Inter', sans-serif;
      font-size: 10pt;
      font-weight: 700;
      color: #b45309;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      margin-top: 2px;
    }
    .inst-sub {
      font-family: 'Inter', sans-serif;
      font-size: 8.5pt;
      color: #64748b;
      margin-top: 2px;
    }
    .meta-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 4px solid #b45309;
      padding: 12px 16px;
      border-radius: 6px;
      margin-bottom: 22px;
      font-family: 'Inter', sans-serif;
      font-size: 9pt;
      line-height: 1.55;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .meta-item strong {
      color: #0f172a;
    }
    h1, h2, h3, h4, .exam-h2, .exam-h3, .exam-h4 {
      page-break-after: avoid;
    }
    .exam-h2, h2 {
      font-family: 'Cinzel', 'Georgia', serif;
      font-size: 14pt;
      font-weight: 700;
      color: #0f172a;
      border-bottom: 1.5px solid #cbd5e1;
      padding-bottom: 5px;
      margin-top: 20px;
      margin-bottom: 10px;
    }
    .exam-h3, h3 {
      font-family: 'Inter', sans-serif;
      font-size: 12pt;
      font-weight: 700;
      color: #1e3a8a;
      margin-top: 18px;
      margin-bottom: 8px;
    }
    .exam-h4, h4 {
      font-family: 'Inter', sans-serif;
      font-size: 10.5pt;
      font-weight: 700;
      color: #b45309;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-top: 16px;
      margin-bottom: 6px;
    }
    .exam-h5, h5 {
      font-family: 'Inter', sans-serif;
      font-size: 10pt;
      font-weight: 700;
      color: #0369a1;
      margin-top: 14px;
      margin-bottom: 6px;
    }
    .exam-h6, h6 {
      font-family: 'Inter', sans-serif;
      font-size: 8.8pt;
      font-weight: 700;
      color: #475569;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-top: 10px;
      margin-bottom: 4px;
    }
    .exam-p, p {
      margin: 8px 0;
      line-height: 1.7;
      color: #1e293b;
    }
    .exam-table-wrapper {
      margin: 14px 0;
      page-break-inside: avoid;
    }
    table, .exam-table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
      font-family: 'Inter', sans-serif;
      font-size: 8.5pt;
      line-height: 1.45;
      page-break-inside: avoid;
    }
    th, .exam-table th {
      background-color: #0f172a;
      color: #ffffff;
      font-weight: 700;
      padding: 7px 9px;
      border: 1px solid #334155;
      text-align: left;
    }
    td, .exam-table td {
      border: 1px solid #cbd5e1;
      padding: 6.5px 9px;
      vertical-align: top;
      color: #1e293b;
    }
    tr:nth-child(even) td {
      background-color: #f8fafc;
    }
    blockquote, .exam-blockquote {
      border-left: 3.5px solid #b45309;
      padding: 8px 14px;
      margin: 12px 0;
      background: #f8fafc;
      color: #1e293b;
      font-style: normal !important;
      font-weight: 500;
      page-break-inside: avoid;
    }
    pre, .exam-code-block {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      padding: 10px;
      font-family: 'Courier New', monospace;
      font-size: 8pt;
      white-space: pre-wrap;
      line-height: 1.35;
      page-break-inside: avoid;
    }
    code, .exam-inline-code {
      font-family: 'Courier New', monospace;
      font-size: 8.5pt;
      background: #f1f5f9;
      padding: 1px 4px;
      border-radius: 3px;
    }
    .exam-callout {
      border-radius: 6px;
      padding: 9px 13px;
      margin: 12px 0;
      font-family: 'Inter', sans-serif;
      font-size: 9pt;
      page-break-inside: avoid;
    }
    .exam-callout-note { background: #f0fdf4; border-left: 4px solid #16a34a; color: #14532d; }
    .exam-callout-important { background: #eff6ff; border-left: 4px solid #2563eb; color: #1e3a8a; }
    .exam-callout-warning { background: #fffbeb; border-left: 4px solid #d97706; color: #78350f; }
    .exam-callout-tip { background: #faf5ff; border-left: 4px solid #9333ea; color: #581c87; }
    .exam-callout-header { font-weight: 700; margin-bottom: 4px; }
    ul, .exam-ul { margin: 8px 0 12px 20px; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    ol, .exam-ol { margin: 8px 0 12px 20px; padding: 0; display: flex; flex-direction: column; gap: 8px; }
    li, .exam-list-item, .exam-ol-item { margin-bottom: 2px; line-height: 1.65; color: #1e293b; }
    .exam-sub-ul {
      margin: 6px 0 8px 24px !important;
      padding-left: 12px !important;
      border-left: 2px solid #b45309 !important;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .exam-sub-ol {
      margin: 6px 0 8px 24px !important;
      padding-left: 12px !important;
      border-left: 2px solid #0369a1 !important;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .exam-sublist-item, .exam-sub-ol-item {
      font-size: 9.5pt;
      line-height: 1.6;
      color: #334155;
    }
    /* Estricto: Cero Cursiva y Negritas de Alto Contraste */
    em, i, cite, .exam-lead-term {
      font-style: normal !important;
    }
    strong, b, .exam-bold, .exam-bold-accent {
      font-weight: 750 !important;
      color: #0f172a !important;
    }
    .exam-lead-term {
      font-weight: 650;
      color: #0f172a;
    }
    .exam-paragraph-spacer { height: 10px; }
    .exam-hr, hr {
      border: 0;
      border-top: 1px solid #cbd5e1;
      margin: 18px 0;
    }
    .document-footer {
      margin-top: 32px;
      padding-top: 12px;
      border-top: 1px solid #e2e8f0;
      font-family: 'Inter', sans-serif;
      font-size: 8pt;
      color: #94a3b8;
      display: flex;
      justify-content: space-between;
      align-items: center;
      page-break-inside: avoid;
    }
    @media print {
      .no-print {
        display: none !important;
      }
      body {
        padding: 0;
      }
      .institutional-header {
        margin-top: 0;
      }
    }
  </style>
</head>
<body>
  <div class="print-toolbar no-print">
    <div>
      <strong>📄 Vista Previa de Impresión / Guardar como PDF</strong>
      <div style="font-size: 11px; color: #94a3b8;">En el diálogo de impresión, selecciona 'Guardar como PDF' y márgenes predeterminados.</div>
    </div>
    <button class="print-btn" onclick="window.print()">
      🖨️ Imprimir / Guardar como PDF
    </button>
  </div>

  <div class="institutional-header">
    <div class="inst-titles">
      <div class="inst-uni">UNIVERSIDAD NACIONAL DE SAN AGUSTÍN DE AREQUIPA</div>
      <div class="inst-fac">FACULTAD DE DERECHO · CUARTO SEMESTRE ACADÉMICO</div>
      <div class="inst-sub">Cátedra Oficial · Guía Integral de Estudio Dogmático (Estándar NotebookLM)</div>
    </div>
  </div>

  <div class="meta-box">
    <div class="meta-grid">
      <div class="meta-item"><strong>Materia:</strong> ${course.name}</div>
      <div class="meta-item"><strong>Sesión / Temario:</strong> ${currentScopeObj.label}</div>
      <div class="meta-item"><strong>Estudiante:</strong> Abdiel (4to Semestre)</div>
      <div class="meta-item"><strong>Fecha de Emisión:</strong> ${currentDate}</div>
    </div>
  </div>

  <div class="guide-body">
    ${formattedBody}
  </div>

  <div class="document-footer">
    <div>Portal Jurídico Antigravity · Universidad Nacional de San Agustín</div>
    <div>Citas Doctrinales con Páginas Exactas & Articulado Positivo Estricto</div>
  </div>

  <script>
    window.addEventListener('load', () => {
      setTimeout(() => {
        window.print();
      }, 500);
    });
  </script>
</body>
</html>`;

      printWindow.document.open();
      printWindow.document.write(printHtml);
      printWindow.document.close();
      showToast('🖨️ Generando PDF de la Guía de Estudio...');
    }

    btnExportGuidePdf?.addEventListener('click', exportCurrentGuideToPdf);
    btnHelperExportPdf?.addEventListener('click', exportCurrentGuideToPdf);

    btnForceRegenerate?.addEventListener('click', () => {
      if (simState.isGenerating) return;
      const cacheKey = `lex_guide_cache_${simState.courseId}_${simState.scopeId}`;
      localStorage.removeItem(cacheKey);
      showToast('🔄 Regenerando con Google Gemini...');
      startExamSession(true, true);
    });

    // Modal de API Key
    btnOpenKeyModal?.addEventListener('click', openGeminiKeyModal);
    btnCloseKeyModal?.addEventListener('click', closeGeminiKeyModal);
    btnCancelKeyModal?.addEventListener('click', closeGeminiKeyModal);

    btnToggleVisibility?.addEventListener('click', () => {
      if (keyInput.type === 'password') {
        keyInput.type = 'text';
        btnToggleVisibility.innerHTML = '<span class="material-symbols-outlined text-[16px]">visibility_off</span>';
      } else {
        keyInput.type = 'password';
        btnToggleVisibility.innerHTML = '<span class="material-symbols-outlined text-[16px]">visibility</span>';
      }
    });

    btnRemoveKey?.addEventListener('click', () => {
      localStorage.removeItem('gemini_api_key');
      keyInput.value = '';
      keyStatus.innerHTML = '<span class="text-amber-400">Clave eliminada. Modo simulado local activo.</span>';
      updateApiKeyStatusBadge();
      showToast('🗑️ API Key de Gemini eliminada');
      setTimeout(closeGeminiKeyModal, 800);
    });

    // Auto-descubrimiento y prueba secuencial de modelos con cuota gratuita activa
    async function discoverAndTestWorkingGeminiModel(apiKey) {
      const cleanKey = apiKey.trim();
      const endpoints = ['v1beta', 'v1'];
      let candidateModels = [];

      // 1. Obtener lista real de modelos desde Google AI Studio
      for (const ver of endpoints) {
        try {
          const res = await fetch(`https://generativelanguage.googleapis.com/${ver}/models?key=${cleanKey}`);
          if (res.ok) {
            const data = await res.json();
            if (data && Array.isArray(data.models)) {
              const genModels = data.models
                .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
                .map(m => ({ version: ver, name: m.name.replace(/^models\//, '') }));
              candidateModels.push(...genModels);
            }
          }
        } catch (e) {
          console.warn(`Error consultando modelos en ${ver}:`, e);
        }
      }

      // Candidatos de respaldo explícitos basados en la cuota activa de tu cuenta de Google AI Studio
      const fallbackList = [
        { version: 'v1beta', name: 'gemini-3.5-flash-lite' },
        { version: 'v1beta', name: 'gemini-3.1-flash-lite' },
        { version: 'v1beta', name: 'gemini-3.8-flash' },
        { version: 'v1beta', name: 'gemini-3.7-flash' },
        { version: 'v1beta', name: 'gemini-3.6-flash' },
        { version: 'v1beta', name: 'gemini-3.5-flash' },
        { version: 'v1beta', name: 'gemini-3-flash' },
        { version: 'v1beta', name: 'gemini-2.5-flash-lite' },
        { version: 'v1beta', name: 'gemini-2.5-flash' },
        { version: 'v1', name: 'gemini-3.5-flash-lite' },
        { version: 'v1', name: 'gemini-3.1-flash-lite' }
      ];
      candidateModels.push(...fallbackList);

      // Descartar modelos que NO sean de texto o que tengan cuota 0 (Pro, Banana, TTS, etc.)
      const filtered = candidateModels.filter(c => {
        const n = c.name.toLowerCase();
        return !n.includes('pro') &&
               !n.includes('banana') &&
               !n.includes('image') &&
               !n.includes('tts') &&
               !n.includes('audio') &&
               !n.includes('dialog') &&
               !n.includes('translate') &&
               !n.includes('transcribe') &&
               !n.includes('veo') &&
               !n.includes('lyria') &&
               !n.includes('gemma') &&
               !n.includes('embedding') &&
               !n.includes('robotics');
      });

      // Eliminar duplicados manteniendo orden
      const seen = new Set();
      const uniqueCandidates = filtered.filter(c => {
        const id = `${c.version}:${c.name}`;
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });

      // Priorizar los modelos con mayor cuota diaria en tu cuenta (Flash Lite con 500 RPD primero)
      uniqueCandidates.sort((a, b) => {
        const getScore = (name) => {
          const n = name.toLowerCase();
          if (n.includes('3.5-flash-lite') || n.includes('3.1-flash-lite')) return 100; // 500 solicitudes/día
          if (n.includes('flash-lite')) return 80;
          if (n.includes('3.8-flash') || n.includes('3.7-flash') || n.includes('3.6-flash')) return 70;
          if (n.includes('flash')) return 60;
          return 10;
        };
        return getScore(b.name) - getScore(a.name);
      });

      let lastError = null;

      // 2. Probar secuencialmente cada candidato hasta hallar el que responda con 200 OK
      for (const cand of uniqueCandidates) {
        try {
          const testRes = await fetch(`https://generativelanguage.googleapis.com/${cand.version}/models/${cand.name}:generateContent?key=${cleanKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: 'test' }] }]
            })
          });

          if (testRes.ok) {
            // ¡Modelo validado exitosamente y con cuota libre activa!
            return { version: cand.version, modelName: cand.name };
          } else {
            const errData = await testRes.json().catch(() => ({}));
            lastError = errData.error?.message || `HTTP ${testRes.status}`;
            console.warn(`Modelo ${cand.name} (${cand.version}) saltado:`, lastError);
          }
        } catch (err) {
          lastError = err.message;
        }
      }

      throw new Error(lastError || 'Ninguno de los modelos disponibles tiene cuota habilitada en tu cuenta de Google.');
    }

    btnSaveKey?.addEventListener('click', async () => {
      const val = keyInput.value.trim();
      if (!val) {
        localStorage.removeItem('gemini_api_key');
        localStorage.removeItem('gemini_model');
        localStorage.removeItem('gemini_version');
        updateApiKeyStatusBadge();
        keyStatus.innerHTML = '<span class="text-slate-400">Modo básico / simulado activado.</span>';
        closeGeminiKeyModal();
        return;
      }

      keyStatus.innerHTML = '<span class="text-indigo-400 flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-indigo-400 animate-ping"></span> Probando modelos con cuota gratuita activa...</span>';
      btnSaveKey.disabled = true;

      try {
        const resolved = await discoverAndTestWorkingGeminiModel(val);

        localStorage.setItem('gemini_api_key', val);
        localStorage.setItem('gemini_version', resolved.version);
        localStorage.setItem('gemini_model', resolved.modelName);

        keyStatus.innerHTML = `<span class="text-emerald-400 font-bold">✅ ¡Conexión exitosa! Modelo activo: <strong>${resolved.modelName}</strong></span>`;
        updateApiKeyStatusBadge();
        showToast(`🔑 Conectado a ${resolved.modelName} exitosamente`);
        setTimeout(closeGeminiKeyModal, 1200);
      } catch (err) {
        keyStatus.innerHTML = `<span class="text-rose-400 font-medium leading-relaxed block">❌ Error al validar clave:<br>${err.message}</span>`;
      } finally {
        btnSaveKey.disabled = false;
      }
    });

    // Cerrar modales con tecla ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!keyModal.classList.contains('hidden')) {
          closeGeminiKeyModal();
        } else if (!modalEl.classList.contains('hidden')) {
          closeExamSimulator();
        }
      }
    });

    // Funciones de Inicialización de UI
    function populateScopesDropdown() {
      const course = COURSES_CONFIG[simState.courseId];
      if (!course) return;

      selectScope.innerHTML = course.scopes.map(s => `
        <option value="${s.id}">${s.label}</option>
      `).join('');

      simState.scopeId = course.scopes[0]?.id || 'todas';
    }

    function populateBolillas() {
      const course = COURSES_CONFIG[simState.courseId];
      if (!course || !bolillasList) return;

      bolillasList.innerHTML = course.bolillas.map(b => `
        <button type="button" class="exam-bolilla-chip" data-bolilla="${b.replace(/"/g, '&quot;')}">
          <span class="material-symbols-outlined text-[13px]">bolt</span>
          <span>${b}</span>
        </button>
      `).join('');

      bolillasList.querySelectorAll('.exam-bolilla-chip').forEach(btn => {
        btn.addEventListener('click', () => {
          if (simState.isGenerating) return;
          const bolillaText = btn.getAttribute('data-bolilla');
          sendSystemHelperPrompt(`Deseo ser evaluado o profundizar en esta bolilla de cátedra: "${bolillaText}". Formule una pregunta rigurosa o desarrolle el análisis doctrinal correspondiente.`);
        });
      });
    }

    function applyModeLayout(mode) {
      const config = ACTION_MODES[mode] || ACTION_MODES['study-guide'];
      if (studentInput) {
        studentInput.placeholder = config.placeholder;
      }

      const isOral = (mode === 'oral-exam');
      const isGuide = (mode === 'study-guide');

      // 1. Ícono y title del botón de envío
      const sendIcon = isOral ? 'send' : 'auto_awesome';
      if (btnSubmit) {
        btnSubmit.innerHTML = `<span class="material-symbols-outlined text-[20px]">${sendIcon}</span>`;
        btnSubmit.title = isOral ? 'Enviar respuesta a la Catedrática' : 'Generar contenido de estudio';
      }

      // 2. NOTA CÁTEDRA: Ocultar completamente en guías de estudio, cuadros y repasos
      if (scoreBadge) {
        scoreBadge.style.display = isOral ? 'flex' : 'none';
      }

      // 3. BOLILLAS RÁPIDAS: Ocultar en modos que no sean examen oral
      const bolillasBar = document.getElementById('exam-bolillas-bar');
      if (bolillasBar) {
        bolillasBar.style.display = isOral ? 'flex' : 'none';
      }

      // 4. BOTONES DE AYUDA SOCRÁTICA: Ocultar en modo guía de estudio, cuadros y repasos
      if (btnHelperHint) btnHelperHint.style.display = isOral ? 'inline-flex' : 'none';
      if (btnHelperGiveUp) btnHelperGiveUp.style.display = isOral ? 'inline-flex' : 'none';
      if (btnHelperNextQ) btnHelperNextQ.style.display = isOral ? 'inline-flex' : 'none';

      // 5. BOTONES DE GUÍA Y PDF: Visibles en modo documento
      if (btnGenerateGuide) btnGenerateGuide.style.display = isGuide ? 'inline-flex' : 'none';
      if (btnExportGuidePdf) btnExportGuidePdf.style.display = !isOral ? 'inline-flex' : 'none';
      if (btnHelperExportPdf) btnHelperExportPdf.style.display = !isOral ? 'inline-flex' : 'none';

      // 6. BOTÓN COPIAR: Ajustar texto y etiqueta según modo
      if (btnCopyTranscript) {
        const labelSpan = btnCopyTranscript.querySelector('span:not(.material-symbols-outlined)');
        if (labelSpan) {
          if (isGuide) labelSpan.textContent = 'Copiar Guía';
          else if (mode === 'compare-table') labelSpan.textContent = 'Copiar Cuadro';
          else if (mode === 'flash-cram') labelSpan.textContent = 'Copiar Repaso';
          else labelSpan.textContent = 'Copiar Transcripción';
        }
      }

      // 7. Subtítulo y pill del modal
      const simSubtitle = document.querySelector('.exam-sim-subtitle');
      const simPill = document.querySelector('.exam-sim-pill-live');
      if (simSubtitle) {
        if (isGuide) simSubtitle.textContent = 'Guías integrales de alta retención estilo NotebookLM (cero preguntas, pura dogmática y articulado exacto)';
        else if (mode === 'compare-table') simSubtitle.textContent = 'Cuadros comparativos dogmáticos y cotejo normativo positivo';
        else if (mode === 'flash-cram') simSubtitle.textContent = 'Hoja de fijación mnemotécnica y fijas de cátedra para examen oral';
        else simSubtitle.textContent = 'Simulador de examen oral (nota 0–20), guías de estudio NotebookLM y cuadros dogmáticos';
      }
      if (simPill) {
        if (isGuide) simPill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span> GUÍAS NOTEBOOKLM';
        else if (mode === 'compare-table') simPill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span> CUADROS DOGMÁTICOS';
        else if (mode === 'flash-cram') simPill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span> REPASO FLASH';
        else simPill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> TRIBUNAL DOCENTE UNSA';
      }
    }
    const updateInputPlaceholders = applyModeLayout;

    function updateApiKeyStatusBadge() {
      const key = localStorage.getItem('gemini_api_key');
      const model = localStorage.getItem('gemini_model') || 'Gemini';
      if (geminiStatusLabel) {
        if (key && key.trim()) {
          const displayModel = model.replace('gemini-', '').replace('-latest', '').toUpperCase();
          geminiStatusLabel.textContent = `${displayModel} ✅`;
          geminiStatusLabel.className = 'text-xs hidden sm:inline text-emerald-400 font-semibold';
        } else {
          geminiStatusLabel.textContent = 'API Key';
          geminiStatusLabel.className = 'text-xs hidden sm:inline text-slate-400';
        }
      }
    }

    function updateScoreBadge(scoreNumber) {
      if (scoreNumber === null || isNaN(scoreNumber)) {
        scoreNum.textContent = '-- / 20';
        scoreBadge.className = 'exam-score-box';
        return;
      }
      simState.currentScore = scoreNumber;
      simState.scoresHistory.push(scoreNumber);
      scoreNum.textContent = `${scoreNumber} / 20`;

      if (scoreNumber >= 18) {
        scoreBadge.className = 'exam-score-box score-green';
      } else if (scoreNumber >= 14) {
        scoreBadge.className = 'exam-score-box score-amber';
      } else if (scoreNumber >= 11) {
        scoreBadge.className = 'exam-score-box score-yellow';
      } else {
        scoreBadge.className = 'exam-score-box score-red';
      }
    }

    // Apertura y Cierre de Modales
    function openExamSimulator(targetCourseId = 'constitucional-2', targetScopeId = null, targetMode = null) {
      if (targetCourseId && COURSES_CONFIG[targetCourseId]) {
        simState.courseId = targetCourseId;
        selectCourse.value = targetCourseId;
      }
      populateScopesDropdown();
      if (targetScopeId) {
        simState.scopeId = targetScopeId;
        selectScope.value = targetScopeId;
      }
      populateBolillas();

      const activeMode = targetMode || simState.mode || 'study-guide';
      simState.mode = activeMode;

      actionTabBtns.forEach(t => {
        if (t.mode === activeMode) t.btn?.classList.add('active');
        else t.btn?.classList.remove('active');
      });

      applyModeLayout(activeMode);

      modalEl.classList.remove('hidden');
      document.body.classList.add('modal-open');
      startExamSession(false);
      studentInput?.focus();
    }

    function closeExamSimulator() {
      modalEl.classList.add('hidden');
      document.body.classList.remove('modal-open');
    }

    function openGeminiKeyModal() {
      const currentKey = localStorage.getItem('gemini_api_key') || '';
      keyInput.value = currentKey;
      keyStatus.innerHTML = currentKey ? '<span class="text-emerald-400">Clave configurada localmente. Puedes probarla o reemplazarla.</span>' : '';
      keyModal.classList.remove('hidden');
      keyInput.focus();
    }

    function closeGeminiKeyModal() {
      keyModal.classList.add('hidden');
    }

    // Exponer globalmente para botones externos
    window.openOralExamSimulator = openExamSimulator;
    window.closeOralExamSimulator = closeExamSimulator;
    window.openGeminiKeyModal = openGeminiKeyModal;
    window.closeGeminiKeyModal = closeGeminiKeyModal;
    window.exportCurrentGuideToPdf = exportCurrentGuideToPdf;
    window.openStudyGuideModal = function(courseId = 'constitucional-2', scopeId = 'clase-1') {
      openExamSimulator(courseId, scopeId, 'study-guide');
    };

    // Iniciar Sesión de Examen o Generación
    async function startExamSession(forceNew = false, forceRegenerate = false) {
      if (simState.isGenerating) return;

      const course = COURSES_CONFIG[simState.courseId];
      const focus = FOCUS_CONFIG[simState.focusId];
      const currentScopeObj = course.scopes.find(s => s.id === simState.scopeId) || course.scopes[0];

      // Asegurar layout visual idéntico al modo activo
      applyModeLayout(simState.mode);

      // Resetear estado de la sesión activa
      simState.history = [];
      simState.scoresHistory = [];
      updateScoreBadge(null);
      chatStream.innerHTML = '';

      // Banner Informativo del Tema según el modo
      const infoBanner = document.createElement('div');
      infoBanner.className = 'exam-info-banner';
      const bannerIcon = (simState.mode === 'study-guide') ? 'menu_book' :
                         (simState.mode === 'compare-table') ? 'table_chart' :
                         (simState.mode === 'flash-cram') ? 'bolt' : 'account_balance';
      const bannerTitle = (simState.mode === 'study-guide') ? 'GUÍA INTEGRAL DE ESTUDIO (NOTEBOOKLM)' :
                          (simState.mode === 'compare-table') ? 'CUADRO COMPARATIVO DOGMÁTICO' :
                          (simState.mode === 'flash-cram') ? 'REPASO FLASH DE 5 MINUTOS' :
                          course.professorTitle;

      infoBanner.innerHTML = `
        <div class="flex items-center gap-2.5">
          <span class="material-symbols-outlined text-amber-400 text-[22px]">${bannerIcon}</span>
          <div>
            <div class="text-xs font-bold text-white uppercase tracking-wider">${bannerTitle}</div>
            <div class="text-[11px] text-slate-300">
              Materia: <strong class="text-amber-300">${course.name}</strong> · Alcance: <strong class="text-slate-100">${currentScopeObj.label}</strong> · Enfoque: <strong class="text-indigo-300">${focus.label}</strong>
            </div>
          </div>
        </div>
      `;
      chatStream.appendChild(infoBanner);

      // Verificación de Caché Local para Guía de Estudio (0 Tokens)
      if (simState.mode === 'study-guide' && !forceRegenerate) {
        const cacheKey = `lex_guide_cache_${simState.courseId}_${simState.scopeId}`;
        let cachedGuide = localStorage.getItem(cacheKey);

        // Sanitización estricta: Si la guía en caché contiene frases de examen oral, descartarla de inmediato
        if (cachedGuide && (cachedGuide.includes('Tome asiento') || cachedGuide.includes('Tribunal Calificador') || cachedGuide.includes('Reglas de este examen oral') || cachedGuide.includes('PRIMERA PREGUNTA') || cachedGuide.includes('[Nota:'))) {
          localStorage.removeItem(cacheKey);
          cachedGuide = null;
        }

        if (!cachedGuide && typeof CANONICAL_STUDY_GUIDES !== 'undefined' && CANONICAL_STUDY_GUIDES[simState.courseId]?.[simState.scopeId]) {
          cachedGuide = CANONICAL_STUDY_GUIDES[simState.courseId][simState.scopeId];
          try { localStorage.setItem(cacheKey, cachedGuide); } catch (e) {}
        }

        if (cachedGuide) {
          simState.lastGuideText = cachedGuide;

          // Banner de Guía en Caché (0 Tokens)
          const cacheNotice = document.createElement('div');
          cacheNotice.className = 'exam-cache-badge flex items-center justify-between gap-3 text-xs flex-wrap p-3 mb-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 shadow-lg';
          cacheNotice.innerHTML = `
            <div class="flex items-center gap-2 text-emerald-300">
              <span class="material-symbols-outlined text-emerald-400 text-[18px]">bolt</span>
              <span><strong>Guía de Estudio Canónica (0 Tokens):</strong> Redactada con citas doctrinales de página exacta y tablas normativas sin preguntas de examen.</span>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" class="exam-pdf-export-btn" onclick="window.exportCurrentGuideToPdf()" title="Exportar a PDF">
                <span class="material-symbols-outlined text-[14px]">picture_as_pdf</span> Exportar PDF
              </button>
              <button type="button" class="exam-regen-btn" onclick="document.getElementById('btn-force-regenerate').click()" title="Regenerar con IA">
                <span class="material-symbols-outlined text-[14px]">sync</span> Regenerar IA
              </button>
            </div>
          `;
          chatStream.appendChild(cacheNotice);

          // Renderizar el mensaje con la guía limpia
          appendMessageToChat('model', cachedGuide);

          // Registrar en historial para contexto
          simState.history.push({
            role: 'user',
            parts: [{ text: `Generar Guía de Estudio NotebookLM para ${currentScopeObj.label}` }]
          });
          simState.history.push({
            role: 'model',
            parts: [{ text: cachedGuide }]
          });

          return;
        }
      }

      // Aviso si no hay API Key configurada (solo en modo examen oral)
      const apiKey = localStorage.getItem('gemini_api_key');
      if (simState.mode === 'oral-exam' && (!apiKey || !apiKey.trim())) {
        const keyNotice = document.createElement('div');
        keyNotice.className = 'exam-key-notice';
        keyNotice.innerHTML = `
          <div class="flex items-center justify-between gap-3 text-xs">
            <div class="flex items-center gap-2 text-amber-300">
              <span class="material-symbols-outlined text-[16px]">info</span>
              <span><strong>Modo Cátedra Demostrativo Activo:</strong> Respuestas docentes preparadas con doctrina oficial. Para habilitar interrogatorio y repreguntas socráticas dinámicas infinitas con Google Gemini 1.5 Flash:</span>
            </div>
            <button type="button" class="btn-setup-key-link" onclick="window.openGeminiKeyModal()">Configurar API Key Gratis</button>
          </div>
        `;
        chatStream.appendChild(keyNotice);
      }

      // Preparar el primer mensaje del docente o generador
      const initialPrompt = getInitialPromptForMode(course, currentScopeObj, focus, simState.mode);

      // Agregar mensaje inicial
      await executeAiTurn(initialPrompt, true);
    }

    function getInitialPromptForMode(course, scope, focus, mode) {
      if (mode === 'oral-exam') {
        return `Inicia de inmediato el examen oral socrático para el estudiante Abdiel en el curso ${course.name}.
Tema seleccionado: "${scope.label}".
Enfoque de evaluación: "${focus.label}".
Preséntate con solemnidad, establece las reglas de la cátedra de San Agustín, exige citas doctrinales rigurosas con número de página y artículos legales exactos, y formúlale la PRIMERA PREGUNTA del examen oral con alta exigencia académica.`;
      } else if (mode === 'study-guide') {
        return `Redacta DIRECTAMENTE una GUÍA DE ESTUDIO INTEGRAL estilo NotebookLM para el estudiante Abdiel en el curso ${course.name}, sobre el tema "${scope.label}" con enfoque "${focus.label}".

DIRECTIVAS CRÍTICAS DE REDACCIÓN (CERO DISTRACTORES):
1. Comienza DIRECTAMENTE con el encabezado formal:
   # RESUMEN DE ESTUDIO INTEGRAL: ${scope.label}
2. PROHIBICIÓN ABSOLUTA DE SALUDOS O PREGUNTAS: No saludes como docente ("tome asiento"), no formules preguntas de examen, no incluyas cuestionarios ni preguntas de cierre.
3. INCLUYE DOCTRINA CANÓNICA CON NÚMERO DE PÁGINA EXACTO (ej. Pareja Paz-Soldán, p. 24, pp. 27-28; César Landa, pp. 24-27).
4. INCLUYE TABLAS DE ARTICULADO NORMATIVO POSITIVO con artículo e inciso exacto.
5. Finaliza limpiamente con el último apartado o tabla. Es un documento de estudio puro para imprimir o exportar a PDF.`;
      } else if (mode === 'compare-table') {
        return `Genera un CUADRO COMPARATIVO DOGMÁTICO EXHAUSTIVO para el curso ${course.name}, sobre el tema "${scope.label}" con enfoque "${focus.label}".
Incluye una o varias tablas comparativas bien delimitadas con columnas de:
- Criterio de Comparación
- Institución / Constitución / Norma A
- Institución / Constitución / Norma B
- Fundamento Legal Positivo (Artículos exactos)
- Postura Doctrinal y Autores (con páginas exactas).
Acompaña las tablas con una síntesis de conclusiones jurídicas para examen oral.`;
      } else if (mode === 'flash-cram') {
        return `Genera un REPASO FLASH DE 5 MINUTOS (Hoja de Fijación Mnemotécnica) para el estudiante Abdiel en el curso ${course.name}, tema "${scope.label}".
Incluye:
- ⚡ 10 "Fijas de Cátedra" que suelen desaprobar a quien no las domina
- 🧠 Mnemotecnias y anclas mentales para recordar clasificaciones (como las 7 funciones de la dignidad o causas de prodigalidad)
- ⚠️ 5 Trampas comunes y errores de concepto fatales en el examen oral
- 🎯 Síntesis definitiva en un solo párrafo para abrir la respuesta ante el tribunal.`;
      }
      return 'Inicia la cátedra.';
    }

    // Manejar envío de respuesta del estudiante
    async function handleStudentSubmit() {
      if (simState.isGenerating) return;
      let text = studentInput.value.trim();
      if (!text) {
        const course = COURSES_CONFIG[simState.courseId];
        const currentScopeObj = course.scopes.find(s => s.id === simState.scopeId) || course.scopes[0];
        if (simState.mode === 'study-guide') {
          text = `Genera la Guía de Estudio Integral estilo NotebookLM para: "${currentScopeObj.label}"`;
        } else if (simState.mode === 'compare-table') {
          text = `Genera el Cuadro Comparativo Dogmático para: "${currentScopeObj.label}"`;
        } else if (simState.mode === 'flash-cram') {
          text = `Genera el Repaso Flash de 5 Minutos para: "${currentScopeObj.label}"`;
        } else {
          return;
        }
      }

      // Renderizar mensaje del estudiante
      appendMessageToChat('user', text);
      studentInput.value = '';
      studentInput.style.height = 'auto';

      await executeAiTurn(text, false);
    }

    // Envío de solicitudes automáticas con botones de ayuda
    async function sendSystemHelperPrompt(promptText) {
      if (simState.isGenerating) return;
      appendMessageToChat('user', promptText);
      await executeAiTurn(promptText, false);
    }

    // Ejecución de Turno IA (Gemini API o Fallback Local)
    async function executeAiTurn(userQuery, isOpeningTurn = false) {
      simState.isGenerating = true;
      btnSubmit.disabled = true;

      // Crear indicador de escribiendo
      const typingIndicatorId = showTypingIndicator();

      const apiKey = localStorage.getItem('gemini_api_key');
      const course = COURSES_CONFIG[simState.courseId];
      const focus = FOCUS_CONFIG[simState.focusId];
      const currentScopeObj = course.scopes.find(s => s.id === simState.scopeId) || course.scopes[0];

      // Construir Prompt del Sistema con contexto RAG de LEX_DATA
      const systemInstructionText = buildSystemInstruction(course, currentScopeObj, focus, simState.mode);

      // Registrar consulta en el historial
      simState.history.push({
        role: 'user',
        parts: [{ text: userQuery }]
      });

      let responseText = "";

      try {
        if (apiKey && apiKey.trim()) {
          let version = localStorage.getItem('gemini_version') || 'v1beta';
          let model = localStorage.getItem('gemini_model') || 'gemini-1.5-flash-latest';

          const payload = {
            system_instruction: {
              parts: [{ text: systemInstructionText }]
            },
            contents: simState.history,
            generationConfig: {
              temperature: simState.mode === 'oral-exam' ? 0.35 : 0.25,
              maxOutputTokens: 2500
            }
          };

          let response = await fetch(`https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent?key=${apiKey.trim()}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          // Auto-recuperación si el endpoint o modelo específico da 404
          if (!response.ok && (response.status === 404 || response.status === 400)) {
            const resolved = await discoverWorkingGeminiModel(apiKey.trim());
            version = resolved.version;
            model = resolved.modelName;
            localStorage.setItem('gemini_version', version);
            localStorage.setItem('gemini_model', model);

            response = await fetch(`https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent?key=${apiKey.trim()}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
          }

          if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error?.message || `HTTP error ${response.status}`);
          }

          const data = await response.json();
          responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "No se recibió respuesta del modelo.";
        } else {
          // MODO SIMULADO LOCAL EXCLUSIVO (Pre-programado de Alta Fidelidad)
          await new Promise(r => setTimeout(r, 900));
          responseText = generateLocalSimulatedResponse(course, currentScopeObj, focus, simState.mode, userQuery, isOpeningTurn);
        }

        // Guardar en el historial de la sesión
        simState.history.push({
          role: 'model',
          parts: [{ text: responseText }]
        });

        // Almacenar en caché y estado local si es Guía de Estudio (0 tokens en aperturas futuras)
        if (simState.mode === 'study-guide') {
          simState.lastGuideText = responseText;
          const cacheKey = `lex_guide_cache_${simState.courseId}_${simState.scopeId}`;
          try {
            localStorage.setItem(cacheKey, responseText);
          } catch (e) {
            console.warn("No se pudo persistir la guía en localStorage:", e);
          }
        }

        // Extraer y actualizar nota vigesimal SOLO en examen oral
        if (simState.mode === 'oral-exam') {
          detectAndUpdateScore(responseText);
        }

        // Remover indicador de tipeo y renderizar mensaje
        removeTypingIndicator(typingIndicatorId);
        appendMessageToChat('model', responseText);

      } catch (err) {
        console.error("Error en Gemini API:", err);
        removeTypingIndicator(typingIndicatorId);
        appendMessageToChat('model', `
          <div class="exam-error-box">
            <div class="font-bold text-rose-400 mb-1 flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px]">error</span>
              Error de Conexión con Google Gemini
            </div>
            <div class="text-xs text-slate-300 mb-2">${err.message}</div>
            <div class="text-[11px] text-slate-400">
              Verifica que tu API Key sea válida en <button type="button" class="text-amber-400 underline font-semibold" onclick="window.openGeminiKeyModal()">Configuración de API Key</button>. Si no tienes una, créala gratis en <a href="https://aistudio.google.com" target="_blank" class="text-indigo-400 underline">aistudio.google.com</a>.
            </div>
          </div>
        `, true);
      } finally {
        simState.isGenerating = false;
        btnSubmit.disabled = false;
      }
    }

    // Construcción del System Instruction con RAG de Apuntes Locales
    function buildSystemInstruction(course, scope, focus, mode) {
      // 1. Extraer apuntes relevantes de LEX_DATA si existen
      let ragSnippets = "";
      if (typeof LEX_DATA !== 'undefined' && Array.isArray(LEX_DATA.documents)) {
        const docs = LEX_DATA.documents.filter(d => d.courseId === simState.courseId);
        if (docs.length > 0) {
          const matchedDocs = docs.slice(0, 3);
          ragSnippets = "\n--- CONTEXTO DE APUNTES Y CÁTEDRAS UNIVERSITARIAS DEL ESTUDIANTE ---\n" +
            matchedDocs.map(d => `[DOCUMENTO: ${d.title}]\n${d.content ? d.content.slice(0, 1500) + '...' : ''}`).join("\n\n");
        }
      }

      let persona = "";
      let modeDirectives = "";

      if (mode === 'oral-exam') {
        persona = course.professorPersona;
        modeDirectives = `
MODALIDAD: EXAMEN ORAL SOCRÁTICO (TRIBUNAL DOCENTE)
1. CALIFICACIÓN VIGESIMAL (0 a 20): Cada vez que el estudiante responda, califica su respuesta obligatoriamente con el formato:
   [Nota: XX/20]
   Donde XX es de 0 a 20 (18-20 sobresaliente, 14-17 aprobado, 11-13 regular, 00-10 desaprobado).
2. Estructura de evaluación:
   🟢 Aciertos Dogmáticos
   🔴 Omisiones o Imprecisiones
   📖 Citas Doctrinales / Normativas exigidas con página y artículo exacto
   ❓ Repregunta Socrática Incisiva para continuar el interrogatorio.`;
      } else if (mode === 'study-guide') {
        persona = `Eres el Redactor Académico Principal y Jurista de Investigación de la Facultad de Derecho de la Universidad Nacional de San Agustín (UNSA).
Tu única función es elaborar GUÍAS DE ESTUDIO INTEGRALES, exhaustivas, rigurosas y de alta retención para el estudiante Abdiel (4to Semestre) al estándar de NotebookLM.

PROHIBICIONES ESTRICTAS (CERO DISTRACTORES Y CERO PREGUNTAS):
1. PROHIBICIÓN ABSOLUTA DE FORMULAR PREGUNTAS: Queda estrictamente prohibido incluir cuestionarios, preguntas de examen simulado, repreguntas socráticas o preguntas de autoevaluación al final.
2. PROHIBICIÓN ABSOLUTA DE SIMULAR TRIBUNALES O EXÁMENES: No saludes diciendo "Tome asiento", no actúes como tribunal calificador, no pongas notas vigesimales [Nota: XX/20], no digas "lo escuchamos" ni "prosiga".
3. PROHIBIDO MENSAJES DE CHATBOT O DESPEDIDAS: No pongas saludos introductorios ni despedidas conversacionales. Redacta directa e inmediatamente el material de estudio. El documento concluye limpiamente tras el último eje o tabla normativa.`;

        modeDirectives = `
MODALIDAD: GUÍA DE ESTUDIO INTEGRAL ESTILO NOTEBOOKLM
1. Tu único objetivo es redactar un RESUMEN DE ESTUDIO INTEGRAL, directo, analítico y cómodo para estudiar y memorizar.
2. ESTRUCTURA FLEXIBLE Y ADAPTABLE AL TEMA: No fuerces una plantilla rígida de X ejes si el contenido no lo requiere. Organiza los apartados temáticos (###) de forma natural según los núcleos reales de la sesión o clase.
3. PROFUNDIDAD DOGMÁTICA DIRECTA:
   - Ve directo al grano conceptual: desgloses analíticos punto por punto, clasificaciones y términos clave en negrita.
   - Cita obligatoriamente a los tratadistas canónicos con su NÚMERO DE PÁGINA EXACTO (ej. Pareja Paz-Soldán, p. 24, pp. 27-28; César Landa, pp. 24-27).
   - Cuando el tema involucre normas o cotejo entre figuras o cartas, incorpora tablas limpias de articulado normativo positivo con artículo e inciso exacto.
4. CERO DISTRACTORES: Cero preguntas, cero notas, cero cuestionarios, cero despedidas.`;
      } else if (mode === 'compare-table') {
        persona = `Eres un Jurista Experto en Derecho Comparado y Análisis Dogmático de la UNSA.
Tu labor es estructurar CUADROS COMPARATIVOS DOGMÁTICOS exhaustivos y sistemáticos para el estudiante Abdiel.
No evalúas oralmente, no calificas con notas y no formulas preguntas.`;
        modeDirectives = `
MODALIDAD: CUADRO COMPARATIVO DOGMÁTICO
1. Enfócate en generar tablas comparativas dogmáticas rigurosas confrontando las instituciones, constituciones o figuras jurídicas del tema.
2. Cada fila debe contrastar criterios claros, fundamentación legal positiva (artículos exactos) y doctrina canónica con páginas.
3. Cero preguntas de examen o despedidas al final.`;
      } else if (mode === 'flash-cram') {
        persona = `Eres el Coordinador Académico de Preparación para Exámenes Orales de la Facultad de Derecho de la UNSA.
Tu labor es diseñar una HOJA DE REPASO FLASH (5 MINUTOS) y de Fijación Mnemotécnica para el estudiante Abdiel.
No formulas preguntas al estudiante; le entregas las fijas de cátedra, anclas mnemotécnicas y trampas frecuentes.`;
        modeDirectives = `
MODALIDAD: REPASO FLASH (5 MINUTOS)
1. Enfócate en sintetizar las fijas de cátedra, mnemotecnias, trampas comunes de examen oral y la frase de apertura modelo para el tribunal.
2. Cero preguntas o cuestionarios.`;
      }

      return `${persona}

ESTRUCTURA Y REGLAS OBLIGATORIAS DE CÁTEDRA:
1. REGLA ESTRICTA DE CITACIÓN DOCTRINAL: Cada vez que menciones, cites o analices doctrina, tratados o autores (ej. José Pareja Paz-Soldán, César Landa, Manuel Vicente Villarán, Lucas Verdú, Lizardo Taboada, Claus Roxin, Juan Monroy Gálvez), ES ESTRICTAMENTE OBLIGATORIO INDICAR EL NÚMERO DE PÁGINA EXACTO O APROXIMADO (ej. Pareja Paz-Soldán, p. 24, pp. 27-28; César Landa, pp. 45-48).
2. REGLA ESTRICTA DE CITACIÓN NORMATIVA: Cada vez que cites o analices normas legales o cartas constitucionales (1993, 1979, 1828, 1826, 1823, Código Civil, Código Penal, Código Procesal Civil), ES ESTRICTAMENTE OBLIGATORIO ESPECIFICAR EL NÚMERO EXACTO DEL ARTÍCULO E INCISO (ej. Art. 140 inc. 1 del Código Civil; Art. 2 inc. 24 lit. f de la Constitución).
3. FIDELIDAD DOGMÁTICA (REGLA VERBATIM): Queda terminantemente prohibido resumir o mutilar la profundidad doctrinal. Redacta de forma exhaustiva, técnica y con alta elocuencia jurídica.
${modeDirectives}

MODALIDAD ACTUAL: ${mode.toUpperCase()}
ENFOQUE PEDAGÓGICO: ${focus.label} (${focus.directive})
TEMA SELECCIONADO: ${scope.label}

${ragSnippets}`;
    }

    // Detección de Nota y actualización del badge
    function detectAndUpdateScore(text) {
      const match = text.match(/\[(?:Nota|Calificación|Puntaje):\s*([0-2]?\d)(?:\/20)?\]/i);
      if (match && match[1]) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num >= 0 && num <= 20) {
          updateScoreBadge(num);
        }
      }
    }

    // Renderizador de mensajes en el chat
    function appendMessageToChat(role, text, isHtml = false) {
      const msgRow = document.createElement('div');
      const isUser = role === 'user';
      msgRow.className = `exam-msg-row ${isUser ? 'student-row' : 'teacher-row'}`;

      let avatarIcon = isUser ? 'person' : 'school';
      let senderName = isUser ? 'Abdiel (Estudiante)' : (COURSES_CONFIG[simState.courseId]?.professorTitle || 'Tribunal Docente');

      if (!isUser) {
        if (simState.mode === 'study-guide') {
          avatarIcon = 'menu_book';
          senderName = 'Guía Integral de Estudio · Estándar NotebookLM (UNSA)';
        } else if (simState.mode === 'compare-table') {
          avatarIcon = 'table_chart';
          senderName = 'Cuadro Comparativo Dogmático · Cátedra UNSA';
        } else if (simState.mode === 'flash-cram') {
          avatarIcon = 'bolt';
          senderName = 'Repaso Flash (5 Minutos) · Fijas de Cátedra UNSA';
        }
      }

      let formattedBody = isHtml ? text : formatExamMarkdown(text);

      msgRow.innerHTML = `
        <div class="exam-msg-avatar">
          <span class="material-symbols-outlined text-[18px]">${avatarIcon}</span>
        </div>
        <div class="exam-msg-content-wrapper">
          <div class="exam-msg-sender">${senderName}</div>
          <div class="exam-msg-bubble">${formattedBody}</div>
        </div>
      `;

      chatStream.appendChild(msgRow);
      chatStream.scrollTop = chatStream.scrollHeight;
    }

    function showTypingIndicator() {
      const id = 'typing-' + Date.now();
      const row = document.createElement('div');
      row.id = id;
      row.className = 'exam-msg-row teacher-row';

      let typingLabel = 'El tribunal está evaluando y formulando la interrogación...';
      let senderName = COURSES_CONFIG[simState.courseId]?.professorTitle || 'Tribunal Docente';
      let avatarIcon = 'school';

      if (simState.mode === 'study-guide') {
        typingLabel = 'Estructurando la Guía de Estudio con doctrina canónica y articulado...';
        senderName = 'Guía Integral de Estudio (NotebookLM)';
        avatarIcon = 'menu_book';
      } else if (simState.mode === 'compare-table') {
        typingLabel = 'Compilando Cuadro Comparativo Dogmático y cotejo de fuentes...';
        senderName = 'Cuadro Comparativo Dogmático';
        avatarIcon = 'table_chart';
      } else if (simState.mode === 'flash-cram') {
        typingLabel = 'Sintetizando Hoja de Repaso Flash de 5 Minutos y fijas de cátedra...';
        senderName = 'Repaso Flash (5 Minutos)';
        avatarIcon = 'bolt';
      }

      row.innerHTML = `
        <div class="exam-msg-avatar">
          <span class="material-symbols-outlined text-[18px]">${avatarIcon}</span>
        </div>
        <div class="exam-msg-content-wrapper">
          <div class="exam-msg-sender">${senderName}</div>
          <div class="exam-msg-bubble exam-typing-bubble">
            <span class="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce"></span>
            <span class="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style="animation-delay: 0.15s"></span>
            <span class="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style="animation-delay: 0.3s"></span>
            <span class="text-[11px] text-slate-400 ml-1.5 font-sans">${typingLabel}</span>
          </div>
        </div>
      `;
      chatStream.appendChild(row);
      chatStream.scrollTop = chatStream.scrollHeight;
    }

    function removeTypingIndicator(id) {
      const el = document.getElementById(id);
      if (el) el.remove();
    }

    // Parser y Formateador Markdown a HTML con Estilo Alta Fidelidad Académica
    function formatExamMarkdown(md) {
      if (!md) return '';
      let html = md;

      const savedBlocks = [];
      function stashBlock(content) {
        const id = `@@@HTMLBLOCK${savedBlocks.length}@@@`;
        savedBlocks.push(content);
        return `\n${id}\n`;
      }

      function formatInline(str) {
        if (!str) return '';
        return str
          .replace(/\*\*\*(.*?)\*\*\*/g, '<strong class="exam-bold-accent">$1</strong>')
          .replace(/\*\*(.*?)\*\*/g, '<strong class="exam-bold">$1</strong>')
          .replace(/\*([^\*\n]+)\*/g, '<strong class="exam-lead-term">$1</strong>')
          .replace(/_([^_\n]+)_/g, '<strong class="exam-lead-term">$1</strong>');
      }

      // 1. Reemplazo de bloques de código pre/code
      html = html.replace(/```([a-z]*)\n([\s\S]*?)```/g, (m, lang, code) => {
        return stashBlock(`<pre class="exam-code-block"><code>${escapeHtml(code.trim())}</code></pre>`);
      });

      // 2. Callouts / Cajas de Alerta: > [!NOTE], > [!IMPORTANT], > [!WARNING], > [!TIP]
      html = html.replace(/>\s*\[!(NOTE|IMPORTANT|WARNING|TIP|CAUTION)\]\s*([\s\S]*?)(?=\n\n|\n[^\>]|$)/gi, (match, type, content) => {
        const icons = { NOTE: 'info', IMPORTANT: 'priority_high', WARNING: 'warning', TIP: 'lightbulb', CAUTION: 'dangerous' };
        const titles = { NOTE: 'Doctrina de Referencia', IMPORTANT: 'Punto Crítico de Cátedra', WARNING: 'Advertencia de Examen', TIP: 'Recomendación de Respuesta', CAUTION: 'Error Fatal de Concepto' };
        return stashBlock(`<div class="exam-callout exam-callout-${type.toLowerCase()}">
          <div class="exam-callout-header">
            <span class="material-symbols-outlined text-[16px]">${icons[type] || 'info'}</span>
            <strong>${titles[type] || type}</strong>
          </div>
          <div class="exam-callout-body">${formatInline(content.trim())}</div>
        </div>`);
      });

      // 3. Tablas Markdown
      html = html.replace(/((?:\|[^\n]+\|\r?\n)+)/g, (match) => {
        const lines = match.trim().split(/\r?\n/).filter(l => l.includes('|'));
        if (lines.length < 2) return match;
        let tableHtml = '<div class="exam-table-wrapper"><table class="exam-table">';
        let hasTbody = false;

        lines.forEach((line, idx) => {
          if (/^\|[\s\-:|]+\|$/.test(line)) return; // Separador
          const cells = line.split('|').slice(1, -1).map(c => c.trim());
          if (idx === 0) {
            tableHtml += '<thead><tr>' + cells.map(c => `<th>${formatInline(c)}</th>`).join('') + '</tr></thead>';
          } else {
            if (!hasTbody) {
              tableHtml += '<tbody>';
              hasTbody = true;
            }
            tableHtml += '<tr>' + cells.map(c => `<td>${formatInline(c)}</td>`).join('') + '</tr>';
          }
        });
        if (hasTbody) tableHtml += '</tbody>';
        tableHtml += '</table></div>';
        return stashBlock(tableHtml);
      });

      // 4. Pill de Calificación [Nota: XX/20]
      html = html.replace(/\[(?:Nota|Calificación|Puntaje):\s*([0-2]?\d)(?:\/20)?\]/gi, (match, score) => {
        const num = parseInt(score, 10);
        let colorClass = 'score-mid';
        let label = 'Aprobado Regular';
        if (num >= 18) { colorClass = 'score-excel'; label = 'Sobresaliente (Cátedra)'; }
        else if (num >= 14) { colorClass = 'score-pass'; label = 'Aprobado con Mérito'; }
        else if (num < 11) { colorClass = 'score-fail'; label = 'Desaprobado'; }
        return stashBlock(`<div class="exam-score-inline-pill ${colorClass}">
          <span class="material-symbols-outlined text-[16px]">grade</span>
          <span>Calificación Docente: <strong>${num} / 20</strong> (${label})</span>
        </div>`);
      });

      // 5. Código inline
      html = html.replace(/`([^`]+)`/g, '<code class="exam-inline-code">$1</code>');

      // 6. Parseo Línea por Línea: Jerarquía de Títulos, Separadores, Sangría y Listas Anidadas
      const rawLines = html.split(/\r?\n/);
      const out = [];
      let inList = null; // 'ul', 'ol'
      let inSubList = null; // 'sub-ul', 'sub-ol'

      function closeSubList() {
        if (inSubList === 'sub-ul') {
          out.push('</ul>');
          inSubList = null;
        } else if (inSubList === 'sub-ol') {
          out.push('</ol>');
          inSubList = null;
        }
      }

      function closeList() {
        closeSubList();
        if (inList === 'ul') {
          out.push('</ul>');
          inList = null;
        } else if (inList === 'ol') {
          out.push('</ol>');
          inList = null;
        }
      }

      for (let i = 0; i < rawLines.length; i++) {
        const line = rawLines[i];

        // Bloque HTML preservado
        if (/^@@@HTMLBLOCK\d+@@@$/.test(line.trim())) {
          closeList();
          out.push(line.trim());
          continue;
        }

        // Regla horizontal divisoria (---)
        if (/^\s*---+\s*$/.test(line)) {
          closeList();
          out.push('<hr class="exam-hr">');
          continue;
        }

        // Títulos de nivel 5 y 6 (subsecciones)
        const h5Match = line.match(/^#####\s+(.*$)/);
        if (h5Match) {
          closeList();
          out.push(`<h6 class="exam-h6">${h5Match[1]}</h6>`);
          continue;
        }
        const h4Match = line.match(/^####\s+(.*$)/);
        if (h4Match) {
          closeList();
          out.push(`<h5 class="exam-h5">${h4Match[1]}</h5>`);
          continue;
        }

        // Títulos de nivel 3, 2 y 1
        const h3Match = line.match(/^###\s+(.*$)/);
        if (h3Match) {
          closeList();
          out.push(`<h4 class="exam-h4">${h3Match[1]}</h4>`);
          continue;
        }
        const h2Match = line.match(/^##\s+(.*$)/);
        if (h2Match) {
          closeList();
          out.push(`<h3 class="exam-h3">${h2Match[1]}</h3>`);
          continue;
        }
        const h1Match = line.match(/^#\s+(.*$)/);
        if (h1Match) {
          closeList();
          out.push(`<h2 class="exam-h2">${h1Match[1]}</h2>`);
          continue;
        }

        // Citas en bloque (Blockquotes)
        const bqMatch = line.match(/^>\s+(.*$)/);
        if (bqMatch) {
          closeList();
          out.push(`<blockquote class="exam-blockquote">${bqMatch[1]}</blockquote>`);
          continue;
        }

        // Sub-listas desordenadas con Sangría (2 a 6 espacios o tabulador + [-*])
        const subUlMatch = line.match(/^[ \t]{2,6}[-*]\s+(.*$)/);
        if (subUlMatch) {
          if (inSubList !== 'sub-ul') {
            closeSubList();
            out.push('<ul class="exam-sub-ul">');
            inSubList = 'sub-ul';
          }
          out.push(`<li class="exam-sublist-item">${subUlMatch[1]}</li>`);
          continue;
        }

        // Sub-listas ordenadas con Sangría (2 a 6 espacios o tabulador + número.)
        const subOlMatch = line.match(/^[ \t]{2,6}(\d+)\.\s+(.*$)/);
        if (subOlMatch) {
          if (inSubList !== 'sub-ol') {
            closeSubList();
            out.push('<ol class="exam-sub-ol">');
            inSubList = 'sub-ol';
          }
          out.push(`<li class="exam-sub-ol-item" data-num="${subOlMatch[1]}">${subOlMatch[2]}</li>`);
          continue;
        }

        // Lista de nivel principal desordenada (0 o 1 espacio + [-*])
        const topUlMatch = line.match(/^[ \t]{0,1}[-*]\s+(.*$)/);
        if (topUlMatch) {
          closeSubList();
          if (inList !== 'ul') {
            closeList();
            out.push('<ul class="exam-ul">');
            inList = 'ul';
          }
          out.push(`<li class="exam-list-item">${topUlMatch[1]}</li>`);
          continue;
        }

        // Lista de nivel principal ordenada (0 o 1 espacio + número.)
        const topOlMatch = line.match(/^[ \t]{0,1}(\d+)\.\s+(.*$)/);
        if (topOlMatch) {
          closeSubList();
          if (inList !== 'ol') {
            closeList();
            out.push('<ol class="exam-ol">');
            inList = 'ol';
          }
          out.push(`<li class="exam-ol-item" data-num="${topOlMatch[1]}">${topOlMatch[2]}</li>`);
          continue;
        }

        // Línea vacía: espaciador de párrafo
        if (!line.trim()) {
          closeList();
          out.push('<div class="exam-paragraph-spacer"></div>');
          continue;
        }

        // Línea de texto estándar / párrafo
        closeList();
        out.push(`<p class="exam-p">${line}</p>`);
      }

      closeList();
      html = out.join('\n');

      // 7. Formateo Inline - REGLA ESTRICTA: CERO CURSIVA, MÁXIMO CONTRASTE EN NEGRITAS
      html = formatInline(html);

      // 8. Restauración de bloques preservados (tablas, código, callouts, pills)
      savedBlocks.forEach((block, idx) => {
        const id = `@@@HTMLBLOCK${idx}@@@`;
        const pWrapped = new RegExp(`<p>\\s*${id}\\s*<\\/p>`, 'g');
        html = html.replace(pWrapped, id);
        html = html.replaceAll(id, () => block);
      });

      return html;
    }

    function escapeHtml(str) {
      return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // Respuestas Simuladas Locales de Alta Fidelidad (para cuando no hay API Key)
    function generateLocalSimulatedResponse(course, scope, focus, mode, query, isOpeningTurn) {
      const q = query.toLowerCase();

      // MODO GUÍA DE ESTUDIO INTEGRAL (ESTILO NOTEBOOKLM)
      if (mode === 'study-guide') {
        if (typeof CANONICAL_STUDY_GUIDES !== 'undefined' && CANONICAL_STUDY_GUIDES[simState.courseId]?.[scope.id]) {
          return CANONICAL_STUDY_GUIDES[simState.courseId][scope.id];
        }
        if (course.name.includes('Constitucional')) {
          if (scope.id === 'clases-2-3') {
            return `# RESUMEN DE ESTUDIO INTEGRAL: CLASES 2 Y 3
## Desarrollo del Constitucionalismo Fundacional Peruano: Análisis Comparativo de las Constituciones de 1823, 1826 y 1828

* **Asignatura / Cátedra:** Derecho Constitucional II (4to Semestre).
* **Unidad / Sesión:** Clases 2 y 3 · Cartas Fundacionales (1823, 1826 Vitalicia y 1828).
* **Doctrina Canónica Contrastada:** José Pareja Paz-Soldán (*pp. 53-83*), Manuel Vicente Villarán (*p. 24, p. 64*), Simón Bolívar y Víctor Andrés Belaunde (*p. 35, p. 62*).

---

### EJE I: La Trilogía Fundacional y la Dialéctica del Poder (1823-1828)

#### 1. Mutación Institucional Acelerada
En menos de cinco años de vida independiente, el Perú experimentó una oscilación pendular radical entre tres modelos constitucionales antagónicos:
* **Constitución de 1823 (Liberalismo Radical / Jacobino):** Subordinación absoluta del Poder Ejecutivo a un Congreso omnipotente y catálogo dogmático de derechos individuales y libertades públicas (Secc. 3, Cap. I, Art. 193).
* **Constitución de 1826 (La Vitalicia / Césarismo Bonapartista):** Reacción autocrática concebida por Simón Bolívar que dividió el poder en 4 órganos (Electoral, Legislativo, Ejecutivo y Judicial), fragmentó el Congreso en tres cámaras y creó un Presidente Vitalicio con designación de sucesor (Art. 77).
* **Constitución de 1828 (La Síntesis Pragmática / "Constitución Madre"):** Transacción liberal moderada que descartó los extremos asamblearios de 1823 y la monarquía disfrazada de 1826, fijando la arquitectura republicana permanente: **tres poderes equilibrados, bicameralismo clásico y presidencialismo representativo**.

#### 2. La Tesis Canónica de Manuel Vicente Villarán
* Manuel Vicente Villarán bautizó a la Constitución de 1828 como la **"Madre Común de nuestras Constituciones"** (*Pareja Paz-Soldán, p. 24, p. 77*).
* Todas las cartas políticas peruanas posteriores (1834, 1839, 1856, 1860, 1920 y 1933) fueron **hijas legítimas** o ediciones modificadas de esta carta matriz originaria.

---

### EJE II: El Gran Debate Constituyente: Federalismo vs. Estado Unitario Descentralizado (1828)

| Criterio de Debate | Tesis Federalista (Inspiración EE.UU.) | Tesis Unitaria Descentralizada (Aprobada en 1828) |
| :--- | :--- | :--- |
| **Matriz Ideológica** | Imitación dogmática del modelo constitucional de los EE.UU. de 1787. | Realismo sociopolítico pragmático y tradición administrativa hispana. |
| **Viabilidad Fiscal y Geográfica** | Inviable: Provincias sin autonomía fiscal, dependientes de las aduanas de Lima y Callao. | Viable: Creación de Juntas Departamentales para fiscalizar prefectos y canalizar demandas locales. |
| **Cuadros Dirigentes** | Ausencia absoluta de élites burocráticas provinciales instruidas para parlamentos locales. | Centralización política con descentralización administrativa gradual. |

---

### EJE III: Evolución del Régimen de Sufragio y Ciudadanía

1. **Constitución de 1823 (Arts. 17 y 24):** Sufragio censitario y restrictivo. Requisito de saber leer y escribir, ser casado o mayor de 25 años. Causales de suspensión por embriaguez consuetudinaria, deuda al Erario, sirviente doméstico o abandono de hogar.
2. **Constitución Vitalicia de 1826 (Arts. 14 y 25):** Voto indirecto y censitario mediante colegios electorales (1 elector por cada 100 ciudadanos). Exclusión expresa de peones, jornaleros y sirvientes a sueldo. Supresión de los municipios.
3. **Constitución de 1828 (Arts. 4, 5 y 6):** **La más democrática del siglo XIX peruano:** Otorgó ciudadanía a todos los hombres libres mayores de 21 años o casados, **reconociendo el voto a analfabetos**, artesanos y peones independientes.

---

### EJE IV: Tabla General de Precisión Positiva y Articulado Normativo

| Dispositivo Legal | Artículo / Inciso Exacto | Contenido Positivo / Regla Jurídica | Relevancia en Cátedra / Valor de Examen |
| :--- | :--- | :--- | :--- |
| **Constitución (1828)** | **Art. 26 y 27** | Bicameralismo: Cámara de Diputados (representación provincial) y Cámara de Senadores (departamental). | Núcleo de la estructura legislativa permanente del Perú. |
| **Constitución (1828)** | **Art. 80 y 81** | Poder Ejecutivo ejercido por un Presidente por 4 años con reelección diferida. | Modelo presidencialista equilibrado frente a la autocracia. |
| **Constitución (1828)** | **Art. 90 incs. 28 y 30** | Prerrogativas del Ejecutivo: inspección suprema de policía y conmutación de pena capital. | Precisión de cátedra que rectifica la confusión con el Art. 16. |
| **Constitución (1828)** | **Art. 132 y 133** | Prefectos en departamentos y Subprefectos en provincias. | Régimen político interior y descentralización administrativa. |
| **Constitución (1826)** | **Art. 9** | División tetrapartita del poder: Electoral, Legislativo, Ejecutivo y Judicial. | Ensayo napoleónico de Simón Bolívar. |
| **Constitución (1826)** | **Art. 27, 34, 50 y 55** | Parlamento Tricameral: Tribunos (4 años), Senadores (8 años) y Censores (Vitalicios). | Esquema de control de la Carta Vitalicia. |
| **Constitución (1826)** | **Art. 77** | Presidencia Vitalicia e irresponsable políticamente con designación de sucesor. | Figura monárquica disfrazada de república. |
| **Constitución (1823)** | **Art. 61** | Iniciativa legislativa exclusiva del Parlamento; Ejecutivo sin derecho a veto ni iniciativa. | Máxima expresión del parlamentarismo radical. |
| **Constitución (1823)** | **Secc. 3, Cap. I, Art. 193** | Garantías individuales, inviolabilidad de domicilio y libertad de imprenta. | Primer catálogo dogmático de derechos fundamentales. |`;
          }

          // CLASE 1 POR DEFECTO
          return `# RESUMEN DE ESTUDIO INTEGRAL: CLASE 1
## Historia Constitucional del Perú, Prodigalidad Normativa, Fuentes Comparadas y Bloque Preconstitucional (1821-1993)

* **Asignatura / Cátedra:** Derecho Constitucional II (4to Semestre).
* **Unidad / Sesión:** Clase 1 · Evolución Histórico-Constitucional del Perú.
* **Doctrina Canónica Contrastada:** José Pareja Paz-Soldán (*pp. 21-37*), Domingo García Belaunde (*pp. 13-16*), Karl Loewenstein, Manuel Vicente Villarán (*p. 24*), Toribio Pacheco (*p. 35*) y César Landa Arroyo (*pp. 24-27*).

---

### EJE I: La Tesis Central de la «Prodigalidad Constitucional» y el Anatopismo Normativo

#### 1. Diagnóstico Cuantitativo e Institucional de Cátedra
* **Frecuencia de Reemplazo:** En menos de dos siglos de vida republicana, el Perú ha promulgado **12 textos constitucionales formalmente aprobados** (o 13, si se incluye en el cómputo doctrinario la efímera Carta de 1867). Esto representa un promedio patológico de **una nueva Carta Magna cada 15 años** (*Pareja Paz-Soldán, p. 27*).
* **Tesis Canónica (Dr. César Landa Arroyo, pp. 24-27):** *«El Perú ha sido históricamente un país pródigo en la producción de textos constitucionales, pero severamente deficitario en el desarrollo de una conciencia cívica, en la lealtad constitucional de sus gobernantes y en la existencia de un permanente divorcio entre la norma positiva formal y la realidad sociopolítica fáctica»*.

#### 2. Fundamentación Doctrinal del Desfase entre Norma y Realidad
La inestabilidad no responde a meras fallas de técnica legislativa, sino a factores metajurídicos y sociopolíticos:
* **El Fenómeno del Anatopismo Normativo (José Pareja Paz-Soldán, p. 23):**
  * Mientras la Constitución de los Estados Unidos (1787) ha mantenido su vigencia por más de dos siglos gracias a su elasticidad y adecuación social, el Perú ha vivido "haciendo y deshaciendo Constituciones".
  * Cuatro Cartas Políticas peruanas (1823, 1826, 1856 y 1867) fueron **anatópicas**: carecieron de correspondencia con la realidad territorial, cultural y social del país. Fueron concebidas como abstracciones de gabinete e importaron doctrinas europeas extremas (como el individualismo de 1848 o el cesarismo napoleónico) para aplicarlas sobre una población analfabeta, empobrecida y geográficamente desconectada.
* **El Fetichismo Legal (Manuel Vicente Villarán):** La falsa ilusión ideológica de creer que la sola promulgación de un texto constitucional perfecto tiene el poder mágico de sanar la corrupción, erradicar el caudillismo y crear virtudes ciudadanas instantáneamente.
* **Ausencia de Sentido Jurídico y Virtud Cívica (Toribio Pacheco, p. 35):** Las normas se redactan y aprueban, pero se olvidan o atropellan con facilidad; la ley escrita por sí sola no modifica la conducta cívica de una nación si no existe convicción moral.
* **Carencia Histórica de Cuadros Dirigentes (José Pareja Paz-Soldán, p. 27):** La República surgió sin élites preparadas en el arte de gobernar ni cuerpos intermedios descentralizados (como municipios fuertes) capaces de canalizar las demandas sociales, dejando el poder en manos del militarismo caudillista.

#### 3. Clasificación Ontológica de las Constituciones (Karl Loewenstein)
Para analizar científicamente la distancia entre el texto normativo y la realidad fáctica, la cátedra utiliza la tipología ontológica de Karl Loewenstein:
1. **Constituciones Normativas:** Existe concordancia plena entre la norma escrita y la realidad sociopolítica. Las normas rigen de modo efectivo el proceso del poder y son acatadas por gobernantes y gobernados ("el traje encaja a la perfección").
2. **Constituciones Nominales:** El texto es jurídicamente válido, pero la realidad socioeconómica e institucional impide su cumplimiento pleno ("el traje queda demasiado grande", esperando que la sociedad madure y se adecúe al texto).
3. **Constituciones Semánticas:** La Constitución es utilizada instrumentalmente para formalizar, disfrazar y congelar la monopolización del poder por parte de una oligarquía, dictadura o caudillo ("traje de disfraz").
* **Conclusión de Cátedra:** La historia constitucional del Perú ha oscilado prioritariamente entre el **nominalismo** y la **semántica**.

---

### EJE II: Dinámica del Estado: Cambios Estructurales vs. Cambios Coyunturales

La cátedra fija una distinción indispensable para calificar las mutaciones del orden político en el Perú:

| Categoría | Definición Dogmática | Manifestaciones Históricas en el Perú |
| :--- | :--- | :--- |
| **Cambios Estructurales** | Alteran de raíz la matriz organizativa, económica, territorial o axiológica del Estado. Implican una transformación sustancial del modelo de dominación y convivencia. | • Ruptura del orden colonial con España y fundación de la República Unitaria (1821-1823).<br>• Reformas del Gobierno Militar de Juan Velasco Alvarado (1968-1975) con la reforma agraria y estatizaciones (*Pareja Paz-Soldán, p. 36*).<br>• Consagración del Estado Subsidiario y la Economía Social de Mercado en la Constitución de 1993 (Arts. 58 y 60). |
| **Cambios Coyunturales** | Modificaciones formales o reemplazos de cartas magnas originados por crisis políticas temporales, guerras civiles o golpes de Estado caudillistas, sin alterar el modelo republicano de fondo. | • Sustituciones constitucionales del siglo XIX (1834, 1839, 1867) promovidas para dar legitimidad jurídica al caudillo militar victorioso del momento. |

---

### EJE III: Clasificación Cuatripartita e Ideológica de las Constituciones del Perú

Las Constituciones peruanas se agrupan en **cuatro grandes familias ideológicas**:

#### 1. Tendencia Liberal (5 Constituciones: 1823, 1828, 1834, 1856 y 1867)
* **Rasgos Comunes:** Primacía del individuo y de la sociedad civil frente al Estado; no intervención estatal en la economía; desconfianza hacia el Ejecutivo y ampliación del derecho al sufragio.
* **Constitución de 1823:** Expresión del liberalismo doctrinario radical fundacional (inspirado en la Revolución Francesa). Estableció la omnipotencia del Parlamento unicameral y dejó maniatado al Poder Ejecutivo bajo una Junta Gubernativa.
* **Constitución de 1828:** Denominada por Manuel Vicente Villarán como la **"madre de nuestras constituciones"** (*Pareja Paz-Soldán, p. 24*). Introdujo un liberalismo sensato, la estructura bicameral, el régimen presidencialista equilibrado y las Juntas Departamentales.
* **Constitución de 1834:** Liberalismo moderado orientado a limitar las facultades extraordinarias del Presidente y consolidar el principio de legalidad frente al militarismo.
* **Constitución de 1856:** Fervor doctrinario radical inspirado en las revoluciones europeas de 1848; suprimió fueros eclesiásticos y fortaleció la fiscalización parlamentaria.
* **Constitución de 1867:** Expresión extrema y efímera del liberalismo radical; reimplantó el unicameralismo y duró menos de 5 meses antes de ser derogada.

#### 2. Tendencia Conservadora (3 Constituciones: 1826, 1839 y 1860)
* **Rasgos Comunes:** Priorizan el mantenimiento del orden político y social; reacias a reformas radicales; buscan fortalecer la autoridad del Poder Ejecutivo.
* **Constitución de 1826 (Vitalicia):** Redactada por Simón Bolívar e inspirada en la Constitución Consular napoleónica. Creó la Presidencia Vitalicia y un esquema de 4 poderes (Electoral, Legislativo tricameral, Ejecutivo y Judicial); tuvo la vigencia más corta de la historia (7 semanas).
* **Constitución de 1839 (Huancayo):** Producto del triunfo sobre la Confederación Perú-Boliviana. Rígido autoritarismo, reforzamiento del Ejecutivo, restricción de garantías e incremento de la edad para la ciudadanía a los 25 años.
* **Constitución de 1860:** Promulgada por Ramón Castilla, representó una transacción pragmática entre liberales y conservadores (llamada por Jorge Guillermo Leguía "el abrazo de Maquinhuayo"). Fue la Carta Magna de **mayor duración en la historia peruana (60 años)**.

#### 3. Tendencia Social (3 Constituciones: 1920, 1933 y 1979)
* **Rasgos Comunes:** Subordinan el individualismo a la protección de la sociedad; consagran derechos de segunda generación e intervencionismo estatal en lo económico.
* **Constitución de 1920 (La "Patria Nueva" de Leguía):** Incorporó los postulados sociales de las Constituciones de Querétaro (1917) y Weimar (1919). Reconoció las comunidades indígenas y el rol protector del Estado en el trabajo.
* **Constitución de 1933:** Creó un sistema mixto presidencial-parlamentario con responsabilidad ministerial e interpelación. Consagró el voto femenino para elecciones municipales (ampliado a generales en 1955) y amplias garantías sociales.
* **Constitución de 1979:** Aprobada por la Asamblea Constituyente presidida por Víctor Raúl Haya de la Torre. Situó a la persona humana y a su dignidad como el fin supremo del Estado (Título I), creó el Tribunal de Garantías Constitucionales (TGC) y consagró el modelo de Economía Social de Mercado.

#### 4. Tendencia Neoliberal (1 Constitución: 1993)
* **Constitución de 1993:** Redactada tras el autogolpe del 5 de abril de 1992. Consagró el modelo del Estado Subsidiario (Art. 60), el pluralismo económico (Art. 59), el Congreso unicameral, y nuevos mecanismos procesales como el *Habeas Data* (Art. 200 inc. 3) y la *Acción de Cumplimiento* (Art. 200 inc. 6).

---

### EJE IV: Fuentes del Derecho Constitucional Comparado y su Recepción en el Perú

El constitucionalismo peruano ha recibido la influencia directa de tres grandes matrices internacionales:

1. **Constitución de los Estados Unidos (1787):**
   * *Aportes Matrices:* Presidencialismo con un Ejecutivo enérgico e individualizado (Jefe de Estado y de Gobierno); rigidez constitucional escrita; sistema de frenos y contrapesos (*checks and balances*); y principio federativo (*Pareja Paz-Soldán, p. 24*).
   * *Recepción en Perú:* Moldearon la figura del Presidente de la República enérgico a partir de la Constitución de 1828 e inspiraron las experiencias de descentralización y Juntas Departamentales.
2. **Constitución Francesa (1791 / 1795):**
   * *Aportes Matrices:* Principio de Soberanía Nacional; primacía y supremacía del Parlamento representativo; catálogo dogmático de derechos individuales; y desconfianza radical hacia el Poder Ejecutivo (*Pareja Paz-Soldán, pp. 24-25*).
   * *Recepción en Perú:* Fundamentó la postura ideológica radical del Primer Congreso Constituyente y de la Constitución de 1823, sometiendo al Presidente a la autoridad de la Asamblea.
3. **Constitución de Cádiz de 1812 («La Pepa»):**
   * *Aportes Matrices:* Desmantelamiento del absolutismo borbónico; representación política de las provincias ultramarinas; libertad de imprenta; e institución de ayuntamientos constitucionales.
   * *Recepción en Perú:* Considerada por Luis Alayza Paz-Soldán como el **"bautismo político"** de los peruanos. Ilustres peruanos como Vicente Morales Duárez presidieron las Cortes de Cádiz. Sirvió de modelo inmediato para las normas de soberanía, la libertad de imprenta y las cláusulas moralizadoras de la Carta de 1823.

---

### EJE V: El Bloque Normativo Preconstitucional Originario (1821-1823)

Siguiendo a Domingo García Belaunde (*pp. 13-16*), todo lo acontecido antes de 1821 constituye la **"prehistoria constitucional"** peruana. La historia constitucional formal se abre con el siguiente bloque normativo de transición:

1. **Reglamento Provisional de Huaura (12 de febrero de 1821):**
   * Dictado por José de San Martín desde su Cuartel General (consta de 20 artículos; *Pareja Paz-Soldán, p. 21, p. 28*).
   * Delimitó administrativamente los 4 departamentos libres (Trujillo, Tarma, Huaylas y Costa).
   * **Principio de Continuidad Normativa Hispana:** Dispuso expresamente que las leyes civiles y penales españolas continuarían vigentes en todo lo que no se opusiera a la independencia, evitando el colapso judicial e institucional.
2. **Estatuto Provisional de 1821 (08 de octubre de 1821):**
   * Promulgado por San Martín como Protector del Perú (10 secciones; *Pareja Paz-Soldán, p. 21, pp. 27-28*).
   * Reguló el funcionamiento del Protectorado, creó los tres primeros Ministerios de Estado (Estado y Relaciones Exteriores, Guerra y Marina, e Hacienda) e instauró la Alta Cámara de Justicia.
3. **Bases de la Constitución Política de la República Peruana (17 de diciembre de 1822):**
   * Aprobadas por el Primer Congreso Constituyente presidido por Francisco Xavier de Luna Pizarro (24 artículos; *Pareja Paz-Soldán, p. 21, pp. 28-29*).
   * Cuerpo dogmático irrenunciable que fijó: la forma de gobierno republicana, popular y representativa; la división tripartita de poderes; la confesionalidad católica del Estado; y la radicación de la soberanía en la Nación.
4. **Primera Constitución Política del Perú (12 de noviembre de 1823):**
   * Sancionada por el Primer Congreso Constituyente. Plasmó un liberalismo doctrinario absoluto.
   * Consagró la omnipotencia del Congreso unicameral y redujo al Ejecutivo a un ente ejecutor bajo la Junta Gubernativa. Fue suspendida al día siguiente de su promulgación para conferir facultades dictatoriales a Simón Bolívar ante la amenaza de las tropas realistas.

---

### EJE VI: Tabla General de Precisión Positiva y Articulado Normativo

| Dispositivo Legal | Artículo / Inciso Exacto | Contenido Positivo / Regla Jurídica | Relevancia en Cátedra / Valor de Examen |
| :--- | :--- | :--- | :--- |
| **Constitución (1993)** | **Art. 43** | El Estado es una república democrática, social, independiente y soberana; su gobierno es unitario, representativo y descentralizado. | Definición constitucional del Estado contemporáneo. |
| **Constitución (1993)** | **Art. 58** | La iniciativa privada es libre; se ejerce en una Economía Social de Mercado. | Marco económico neoliberal vs. modelo tuitivo del 79. |
| **Constitución (1993)** | **Art. 59** | El Estado estimula la creación de riqueza y garantiza la libertad de trabajo, empresa, comercio e industria. | Catálogo de libertades económicas de la empresa. |
| **Constitución (1993)** | **Art. 60** | Pluralismo económico y **Principio de Subsidiariedad Estatal**: el Estado solo realiza actividad empresarial por ley expresa y por alto interés público. | Núcleo del régimen económico actual frente al constitucionalismo social. |
| **Constitución (1828)** | **Art. 90, Incs. 28 y 30** | Prerrogativas del Ejecutivo: inspección suprema de la policía y conmutación de la pena capital. | **Precisión doctrinaria:** Subgana error de citación de Art. 16; fija facultades presidenciales en la "Carta Madre". |
| **Constitución (1828)** | **Arts. 132 y 133** | Régimen político interior: Prefectos en departamentos y Subprefectos en provincias. | Primer diseño descentralizado-administrativo del liberalismo. |
| **Constitución (1823)** | **Secc. 3, Cap. I, Art. 193** | Garantías individuales: libertades públicas, libertad de imprenta e inviolabilidad de domicilio. | Catálogo dogmático del liberalismo radical de 1823. |
| **Reglamento de Huaura (1821)** | **Arts. 1 al 20** | Demarcación de 4 departamentos (Trujillo, Tarma, Huaylas, Costa) y principio de continuidad normativa hispana. | Primer instrumento de ordenación territorial y procesal republicano. |
| **Bases Constitucionales (1822)** | **Arts. 1 al 24** | República representativa, religión católica oficial, división de poderes y soberanía nacional. | Matriz irrenunciable aprobada por el Primer Congreso Constituyente. |`;
        }
      }

      // MODO CUADRO COMPARATIVO
      if (mode === 'compare-table') {
        return `### 📊 CUADRO COMPARATIVO DOGMÁTICO DE CÁTEDRA (UNSA)
**Materia:** ${course.name} | **Bloque:** ${scope.label}

| Criterio Dogmático | Constitución de 1823 | Constitución Vitalicia de 1826 | Constitución de 1828 ("Madre Común") |
| :--- | :--- | :--- | :--- |
| **Inspiración Ideológica** | Liberalismo radical / Jacobino | Autoritarismo bolivariano / Césarismo | Liberalismo moderado y transacción política |
| **Estructura del Ejecutivo** | Presidente subordinado al Legislativo | Presidente Vitalicio con designación de sucesor | Presidente elegido por 4 años con reelección diferida |
| **Estructura del Congreso** | Unicameral (Congreso Constituyente) | Tricameral (Tribunos, Senadores y Censores) | Bicameral (Cámara de Diputados y Cámara de Senadores) |
| **Doctrina & Citas** | Pareja Paz-Soldán (*p. 18*) | Bolívar / Pareja Paz-Soldán (*pp. 21-23*) | Manuel Vicente Villarán / Pareja Paz-Soldán (*p. 24*) |
| **Balance Histórico** | Nunca rigió plenamente por la guerra | Suspendida a los 49 días de vigencia | Matriz fundamental de la República del Perú |

> [!NOTE]
> **Conclusión de Cátedra:** La Constitución de 1828 representa el primer ensayo constitucional orgánico y viable del Perú, dejando atrás el parlamentarismo extremo de 1823 y el monarquismo encubierto de 1826.`;
      }

      // MODO REPASO FLASH
      if (mode === 'flash-cram') {
        return `### ⚡ REPASO FLASH DE 5 MINUTOS: FIJAS DE CÁTEDRA (UNSA)
**Curso:** ${course.name} | **Alcance:** ${scope.label}

- ⚡ **Fija 1:** ¿Quién formula la tesis de la "prodigalidad constitucional"? **César Landa Arroyo** (*pp. 24-27*), argumentando que las 12 constituciones son síntoma de inestabilidad caudillista y nominalismo.
- ⚡ **Fija 2:** Mnemotecnia para las 7 funciones de la Dignidad según **Lucas Verdú**:
  **L-O-T-E-I-L-L** (*Legitimadora, Ordenadora, Temporal, Esencial, Integradora, Limitadora, Libertaria*).
- ⚡ **Fija 3:** ¿Por qué la de 1828 es la Madre Común? Acuñado por **Manuel Vicente Villarán** (Pareja Paz-Soldán, *p. 24*), porque sentó las bases del bicameralismo y presidencialismo moderado.
- ⚡ **Fija 4:** Diferencia clave entre 1979 y 1993: En 1993 se crean el **Habeas Data** (Art. 200 inc. 3) y la **Acción de Cumplimiento** (Art. 200 inc. 6), y el Tribunal de Garantías Constitucionales pasa a llamarse Tribunal Constitucional.
- ⚡ **Fija 5:** Clasificación ontológica de **Karl Loewenstein**: *Normativas* (traje a la medida que se cumple), *Nominales* (traje demasiado grande que aún no se llena) y *Semánticas* (traje para disfrazar la autocracia).

> [!TIP]
> **Estrategia ante el Tribunal:** Empieza siempre citando al autor de cabecera y el artículo exacto. No uses muletillas como "en mi opinión", sino "conforme a la dogmática sentada por el Dr. Landa..."`;
      }

      // MODO EXAMEN ORAL SOCRÁTICO
      if (isOpeningTurn) {
        if (course.name.includes('Constitucional')) {
          return `Buenos días, estudiante Abdiel. Tome asiento frente a este Tribunal Calificador de la Facultad de Derecho de la Universidad Nacional de San Agustín.
Iniciamos la evaluación oral correspondiente a la materia de **Derecho Constitucional II**, en torno al temario de **${scope.label}** bajo el enfoque **${focus.label}**.

Le recuerdo que en esta cátedra exigimos precisión conceptual milimétrica, citas doctrinales con mención expresa de los tratadistas y páginas respectivas, y articulación normativa rigurosa.

**PRIMERA PREGUNTA DE EXAMEN ORAL:**
El Dr. Manuel Vicente Villarán calificó a la Constitución de 1828 como la *"Madre Común de nuestras constituciones"*. Explique a este Tribunal:
1. ¿Cuáles fueron las razones dogmáticas e institucionales por las cuales Villarán le otorgó ese título histórico?
2. ¿Qué aberraciones institucionales de la Constitución Vitalicia de 1826 de Simón Bolívar vino a corregir dicha Carta?
3. ¿En qué obra y página del Dr. José Pareja Paz-Soldán se encuentra documentado este análisis?

Tiene la palabra. Fundamente con serenidad y rigor.`;
        } else if (course.name.includes('Acto Jurídico')) {
          return `Buenos días, estudiante Abdiel. Iniciamos el examen oral de **Acto Jurídico**.
Para comenzar, formule con estricto apego al **Artículo 140 del Código Civil** los cuatro requisitos de validez del acto jurídico, y deslinde la diferencia estructural entre la **Nulidad Absoluta (Art. 219 CC)** y la **Anulabilidad (Art. 221 CC)** según la doctrina de Lizardo Taboada Córdova.
Tiene la palabra.`;
        } else if (course.name.includes('Penal')) {
          return `Buenos días, estudiante Abdiel. Damos inicio a la evaluación oral de **Derecho Penal General II**.
Desarrolle para este Tribunal la teoría de la **Imputación Objetiva de Claus Roxin**, especificando la diferencia entre el riesgo permitido y la creación de un riesgo jurídicamente desaprobado, y relacione esto con la **Legítima Defensa del Art. 20 inc. 3 del Código Penal**.
Comience su exposición.`;
        } else {
          return `Buenos días, estudiante Abdiel. Damos inicio al interrogatorio oral en la materia de **${course.name}**.
Exponga con rigor dogmático las bases conceptuales y normativas del tema **${scope.label}**, precisando los artículos aplicables y la doctrina de cabecera. Lo escuchamos.`;
        }
      }

      // Evaluación de la respuesta del estudiante en modo oral
      if (q.includes('madre común') || q.includes('villaran') || q.includes('1828') || q.includes('dignidad') || q.includes('lucas') || q.includes('landa')) {
        return `[Nota: 18/20]
Bien argumentado, estudiante Abdiel. Demuestra haber estudiado los apuntes de cátedra y las fuentes doctrinales autorizadas.

🟢 **Aciertos Dogmáticos:**
- Ha identificado con precisión la postura del Dr. Manuel Vicente Villarán y su conceptualización de la Carta de 1828 como la matriz republicana frente a la Vitalicia de 1826.
- Demuestra solidez en el cotejo del bicameralismo moderado y el rechazo a la presidencia a perpetuidad de Bolívar.

🔴 **Omisiones o Aspectos por Pulir:**
- Pudo haber reforzado la mención exacta de la obra *Derecho Constitucional Peruano* de José Pareja Paz-Soldán (*p. 24*).

📖 **Citas Exigidas:**
- Manuel Vicente Villarán, citado en Pareja Paz-Soldán, *Derecho Constitucional Peruano*, p. 24.
- Constitución de 1828, Art. 11 (Poder Legislativo bicameral).

❓ **REPREGUNTA SOCRÁTICA DEL TRIBUNAL:**
Pasemos a la teoría de los Derechos Fundamentales:
El maestro **Lucas Verdú** postula que la Dignidad de la Persona Humana (Art. 1 de la Constitución de 1993) cumple **siete (7) funciones dogmáticas**.
Nombre y explique detalladamente al menos cuatro de ellas, y señale por qué la función *limitadora* resulta indispensable frente al poder punitivo del Estado.

Lo escuchamos.`;
      } else {
        return `[Nota: 14/20]
Su respuesta es aceptable en términos generales, pero adolece de cierta vaguedad conceptual que en un examen oral universitario de San Agustín puede jugarle en contra.

🟢 **Aciertos Dogmáticos:**
- Captó la idea medular de la institución consultada.

🔴 **Omisiones Críticas:**
- Omitió citar el número exacto de los artículos constitucionales pertinentes.
- No mencionó la página doctrinaria del tratado de referencia (cumpliendo la regla del proyecto: p. ej. Pareja Paz-Soldán, p. 24).

❓ **REPREGUNTA SOCRÁTICA PARA SALVAR LA NOTA:**
Para subir su calificación a la escala de sobresaliente: Concréteme exactamente los autores que sustentan esa posición y señale el supuesto de hecho y la consecuencia jurídica de la norma constitucional aplicable.

Prosiga.`;
      }
    }

  } // Fin de initOralExamSimulator

  /* ========================================================================
     IURISNOTE — MÓDULO DE CÁTEDRA EN VIVO (Recreación HiNote Jurídico)
     ======================================================================== */
  function initIurisNote() {
    window._iurisNoteInitialized = true;

    // --- DOM References ---
    const courseSelect = document.getElementById('iurisnote-course-select');
    const unitSelect = document.getElementById('iurisnote-unit-select');
    const classNumInput = document.getElementById('iurisnote-class-num');
    const topicInput = document.getElementById('iurisnote-topic-input');
    const transcriptText = document.getElementById('iurisnote-transcript-text');
    const notesText = document.getElementById('iurisnote-notes-text');
    const wordCountEl = document.getElementById('iurisnote-word-count');
    const timerEl = document.getElementById('iurisnote-timer');
    const statusBadge = document.getElementById('iurisnote-status-badge');
    const waveform = document.getElementById('iurisnote-waveform');
    const waveBars = waveform ? waveform.querySelectorAll('.wave-bar') : [];
    const btnRecord = document.getElementById('iurisnote-btn-record');
    const btnPause = document.getElementById('iurisnote-btn-pause');
    const btnStop = document.getElementById('iurisnote-btn-stop');
    const btnProcess = document.getElementById('iurisnote-btn-process');
    const btnClearTranscript = document.getElementById('iurisnote-btn-clear-transcript');
    const modeMic = document.getElementById('iurisnote-mode-mic');
    const modeUpload = document.getElementById('iurisnote-mode-upload');
    const uploadPanel = document.getElementById('iurisnote-upload-panel');
    const audioFileInput = document.getElementById('iurisnote-audio-file-input');
    const loadingOverlay = document.getElementById('iurisnote-loading-overlay');
    const loadingStep = document.getElementById('iurisnote-loading-step');
    const progressBar = document.getElementById('iurisnote-progress-bar');
    const resultsStudio = document.getElementById('iurisnote-results-studio');
    const dateIndicator = document.getElementById('iurisnote-date-indicator');

    // --- State ---
    let recognition = null;
    let isRecording = false;
    let isPaused = false;
    let timerInterval = null;
    let seconds = 0;
    let waveInterval = null;
    let lastResult = null;
    let mediaRecorder = null;
    let audioChunks = [];
    let audioStream = null;
    let recordedAudioBlob = null;

    // Set today's date
    if (dateIndicator) {
      const now = new Date();
      const days = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
      const months = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
      dateIndicator.textContent = `${days[now.getDay()]} ${now.getDate()} de ${months[now.getMonth()]} de ${now.getFullYear()}`;
    }

    // --- Utility: Update word count ---
    function updateWordCount() {
      if (!wordCountEl || !transcriptText) return;
      const words = transcriptText.value.trim().split(/\s+/).filter(w => w.length > 0);
      wordCountEl.textContent = `${words.length} palabras`;
    }
    if (transcriptText) transcriptText.addEventListener('input', updateWordCount);

    // --- Timer ---
    function startTimer() {
      seconds = 0;
      updateTimerDisplay();
      timerInterval = setInterval(() => { seconds++; updateTimerDisplay(); }, 1000);
    }
    function stopTimer() { clearInterval(timerInterval); timerInterval = null; }
    function updateTimerDisplay() {
      if (!timerEl) return;
      const h = String(Math.floor(seconds / 3600)).padStart(2, '0');
      const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
      const s = String(seconds % 60).padStart(2, '0');
      timerEl.querySelector('span').textContent = `${h}:${m}:${s}`;
    }

    // --- Waveform animation ---
    function startWaveAnimation() {
      waveInterval = setInterval(() => {
        waveBars.forEach(bar => {
          const h = Math.random() * 40 + 6;
          bar.style.height = h + 'px';
          bar.style.opacity = 0.4 + Math.random() * 0.6;
        });
      }, 150);
    }
    function stopWaveAnimation() {
      clearInterval(waveInterval);
      waveInterval = null;
      waveBars.forEach(bar => { bar.style.height = ''; bar.style.opacity = ''; });
    }

    // --- Status badge helper ---
    function setStatus(color, text) {
      if (!statusBadge) return;
      const dot = statusBadge.querySelector('span:first-child');
      const label = statusBadge.querySelector('span:last-child');
      if (dot) { dot.className = `w-2.5 h-2.5 rounded-full bg-${color}`; if (color === 'rose-500') dot.classList.add('animate-pulse'); }
      if (label) label.textContent = text;
    }

    // --- Button state helper ---
    function setButtonsRecording(recording) {
      if (btnRecord) {
        if (recording) {
          btnRecord.innerHTML = '<span class="material-symbols-outlined text-[20px]">fiber_manual_record</span> Grabando...';
          btnRecord.classList.add('animate-pulse');
        } else {
          btnRecord.innerHTML = '<span class="material-symbols-outlined text-[20px]">radio_button_checked</span> Iniciar Grabación en Vivo';
          btnRecord.classList.remove('animate-pulse');
        }
      }
      if (btnPause) { btnPause.disabled = !recording; btnPause.classList.toggle('opacity-50', !recording); btnPause.classList.toggle('cursor-not-allowed', !recording); }
      if (btnStop) { btnStop.disabled = !recording; btnStop.classList.toggle('opacity-50', !recording); btnStop.classList.toggle('cursor-not-allowed', !recording); }
    }

    // --- Audio saving to ~/Desktop/Grabaciones_Clases/ ---
    async function saveAudioToDesktop(courseId, unit, classNum, blob) {
      if (!blob || blob.size < 500) return;
      try {
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64data = reader.result;
          const resp = await fetch('/api/iurisnote/save-audio', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              courseId, unit, classNumber: classNum,
              audioBase64: base64data,
              format: 'webm'
            })
          });
          const res = await resp.json();
          if (res.saved) {
            console.log('[IurisNote] 🎙️ Audio guardado en Desktop:', res.path);
            setStatus('emerald-500', `Audio guardado en Desktop/Grabaciones_Clases/ (${Math.round(blob.size / 1024)} KB)`);
          }
        };
        reader.readAsDataURL(blob);
      } catch(err) {
        console.warn('[IurisNote] Error guardando audio en Desktop:', err);
      }
    }

    // --- Web Speech API (Live Transcription) ---
    function initSpeechRecognition() {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert('Tu navegador no soporta reconocimiento de voz nativo. Usa Safari o Chrome.');
        return null;
      }
      const rec = new SpeechRecognition();
      rec.lang = 'es-PE';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      let finalTranscript = '';

      rec.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += t + ' ';
          } else {
            interim += t;
          }
        }
        if (transcriptText) {
          transcriptText.value = finalTranscript + interim;
          updateWordCount();
          const autoScroll = document.getElementById('iurisnote-auto-scroll');
          if (autoScroll && autoScroll.checked) {
            transcriptText.scrollTop = transcriptText.scrollHeight;
          }
        }
      };

      rec.onerror = (event) => {
        console.warn('[IurisNote] Speech error:', event.error);
        if (event.error === 'no-speech' || event.error === 'aborted') return;
        setStatus('amber-400', `Aviso de reconocimiento: ${event.error}`);
      };

      rec.onend = () => {
        if (isRecording && !isPaused) {
          try { rec.start(); } catch(e) {}
        }
      };

      return rec;
    }

    // --- Record button ---
    if (btnRecord) btnRecord.addEventListener('click', () => {
      if (isRecording) return;
      recognition = initSpeechRecognition();
      if (!recognition) return;

      try {
        recognition.start();
        isRecording = true;
        isPaused = false;
        setButtonsRecording(true);
        setStatus('rose-500', 'Grabando en vivo — escuchando al docente...');
        startTimer();
        startWaveAnimation();

        // Iniciar MediaRecorder en paralelo para capturar el archivo de audio físico
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
            audioStream = stream;
            audioChunks = [];
            try {
              mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
            } catch(e) {
              try { mediaRecorder = new MediaRecorder(stream); } catch(err) { mediaRecorder = null; }
            }
            if (mediaRecorder) {
              mediaRecorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) audioChunks.push(e.data);
              };
              mediaRecorder.onstop = () => {
                recordedAudioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType || 'audio/webm' });
                const cId = courseSelect ? courseSelect.value : 'constitucional-2';
                const u = unitSelect ? parseInt(unitSelect.value) : 1;
                const cN = classNumInput ? parseInt(classNumInput.value) : 1;
                saveAudioToDesktop(cId, u, cN, recordedAudioBlob);
              };
              mediaRecorder.start(1000);
            }
          }).catch(err => {
            console.warn('[IurisNote] Micrófono no disponible para MediaRecorder:', err);
          });
        }
      } catch(e) {
        console.error('[IurisNote] Error starting recognition:', e);
        setStatus('amber-400', 'Error al iniciar el micrófono');
      }
    });

    // --- Pause button ---
    if (btnPause) btnPause.addEventListener('click', () => {
      if (!isRecording) return;
      if (isPaused) {
        // Resume
        isPaused = false;
        try { recognition.start(); } catch(e) {}
        if (mediaRecorder && mediaRecorder.state === 'paused') {
          try { mediaRecorder.resume(); } catch(e) {}
        }
        startTimer();
        startWaveAnimation();
        setStatus('rose-500', 'Grabando en vivo — escuchando al docente...');
        btnPause.innerHTML = '<span class="material-symbols-outlined text-[19px]">pause</span> Pausar';
      } else {
        // Pause
        isPaused = true;
        try { recognition.stop(); } catch(e) {}
        if (mediaRecorder && mediaRecorder.state === 'recording') {
          try { mediaRecorder.pause(); } catch(e) {}
        }
        stopTimer();
        stopWaveAnimation();
        setStatus('amber-400', 'Pausa — grabación detenida temporalmente');
        btnPause.innerHTML = '<span class="material-symbols-outlined text-[19px]">play_arrow</span> Reanudar';
      }
    });

    // --- Stop button ---
    if (btnStop) btnStop.addEventListener('click', () => {
      if (!isRecording) return;
      isRecording = false;
      isPaused = false;
      try { recognition.stop(); } catch(e) {}
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        try { mediaRecorder.stop(); } catch(e) {}
      }
      if (audioStream) {
        audioStream.getTracks().forEach(t => t.stop());
        audioStream = null;
      }
      stopTimer();
      stopWaveAnimation();
      setButtonsRecording(false);
      setStatus('emerald-500', `Grabación finalizada (${seconds}s) — guardando audio en Desktop...`);
      btnPause.innerHTML = '<span class="material-symbols-outlined text-[19px]">pause</span> Pausar';
    });

    // --- Clear transcript ---
    if (btnClearTranscript) btnClearTranscript.addEventListener('click', () => {
      if (transcriptText) transcriptText.value = '';
      updateWordCount();
    });

    // --- Mode toggle (Mic vs Upload) ---
    if (modeMic) modeMic.addEventListener('click', () => {
      modeMic.className = 'px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-400 text-slate-950 transition-all flex items-center gap-1.5 shadow';
      modeUpload.className = 'px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all flex items-center gap-1.5';
      if (uploadPanel) uploadPanel.classList.add('hidden');
    });
    if (modeUpload) modeUpload.addEventListener('click', () => {
      modeUpload.className = 'px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-400 text-slate-950 transition-all flex items-center gap-1.5 shadow';
      modeMic.className = 'px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all flex items-center gap-1.5';
      if (uploadPanel) uploadPanel.classList.remove('hidden');
    });

    // --- File upload (.txt paste into transcript) ---
    if (audioFileInput) audioFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (transcriptText) transcriptText.value = ev.target.result;
          updateWordCount();
          setStatus('emerald-500', `Archivo "${file.name}" cargado exitosamente`);
        };
        reader.readAsText(file, 'UTF-8');
      } else {
        setStatus('amber-400', `Archivo "${file.name}" seleccionado — listo para procesar`);
      }
    });

    // --- Tag insertion buttons ---
    document.querySelectorAll('.iuris-tag-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tag = btn.getAttribute('data-tag');
        if (notesText && tag) {
          const pos = notesText.selectionStart || notesText.value.length;
          const before = notesText.value.slice(0, pos);
          const after = notesText.value.slice(pos);
          notesText.value = before + tag + after;
          notesText.focus();
          notesText.selectionStart = notesText.selectionEnd = pos + tag.length;
        }
      });
    });

    // --- Integración Google Drive / Mis Apuntes ---
    const btnLoadDrive = document.getElementById('iurisnote-btn-load-drive');
    const driveIndicator = document.getElementById('iurisnote-drive-indicator');

    async function loadDriveNotes(userTriggered = false) {
      const courseId = courseSelect ? courseSelect.value : 'constitucional-2';
      const unit = unitSelect ? parseInt(unitSelect.value) : 1;
      const classNum = classNumInput ? parseInt(classNumInput.value) : 1;

      if (userTriggered && btnLoadDrive) {
        btnLoadDrive.innerHTML = '<span class="material-symbols-outlined text-[15px] animate-spin">sync</span> Buscando en Drive...';
        btnLoadDrive.disabled = true;
      }

      try {
        const res = await fetch(`/api/iurisnote/drive-notes?courseId=${encodeURIComponent(courseId)}&unit=${unit}&classNumber=${classNum}`);
        const data = await res.json();

        if (data.success && data.hasNotes) {
          if (driveIndicator) {
            driveIndicator.classList.remove('hidden');
            driveIndicator.textContent = `Apuntes de ${data.sourceFile} vinculados (${data.lineCount} líneas)`;
          }

          // Si el usuario hizo clic explícito o si el área de apuntes está vacía, rellenar
          if (notesText && (userTriggered || !notesText.value.trim())) {
            notesText.value = data.notes;
            setStatus('emerald-500', `Apuntes cargados desde Google Drive (${data.lineCount} líneas)`);
          } else if (userTriggered && notesText) {
            if (confirm('¿Deseas reemplazar el texto actual con los apuntes de Drive? Cancelar los añadirá al final.')) {
              notesText.value = data.notes;
            } else {
              notesText.value = notesText.value.trim() + '\n\n' + data.notes;
            }
          }
        } else {
          if (driveIndicator) driveIndicator.classList.add('hidden');
          if (userTriggered) {
            alert(data.message || `No se encontraron apuntes previos para Unidad ${unit} · Clase ${classNum}. Puedes redactar nuevos apuntes aquí.`);
          }
        }
      } catch(err) {
        console.error('[IurisNote] Error al cargar de Drive:', err);
        if (userTriggered) alert('Error al consultar los apuntes de Google Drive: ' + err.message);
      } finally {
        if (btnLoadDrive) {
          btnLoadDrive.innerHTML = '<span class="material-symbols-outlined text-[15px]">cloud_download</span> Cargar de Mis Apuntes (Drive)';
          btnLoadDrive.disabled = false;
        }
      }
    }

    if (btnLoadDrive) {
      btnLoadDrive.addEventListener('click', () => loadDriveNotes(true));
    }

    // --- Detección y Carga de Audio del iPhone Satélite ---
    const btnLoadSatellite = document.getElementById('iurisnote-btn-load-satellite');
    const satFileInput = document.getElementById('iurisnote-satellite-file-input');

    async function checkSatelliteAudio() {
      const courseId = courseSelect ? courseSelect.value : 'constitucional-2';
      const unit = unitSelect ? parseInt(unitSelect.value) : 1;
      const classNum = classNumInput ? parseInt(classNumInput.value) : 1;
      const satLabel = document.getElementById('iurisnote-sat-label');
      const satIcon = document.getElementById('iurisnote-sat-icon');

      try {
        const res = await fetch(`/api/iurisnote/check-audio?courseId=${encodeURIComponent(courseId)}&unit=${unit}&classNumber=${classNum}`);
        const d = await res.json();
        if (d && d.exists) {
          if (satLabel) satLabel.innerHTML = `🎙️ <strong class="text-amber-400">Audio detectado:</strong> ${d.filename} (${d.sizeFormatted})`;
          if (satIcon) satIcon.className = 'material-symbols-outlined text-[15px] text-emerald-400';
          window._detectedSatelliteAudioPath = d.path;
        } else {
          if (satLabel) satLabel.textContent = 'Sin audio del iPhone Satélite detectado';
          if (satIcon) satIcon.className = 'material-symbols-outlined text-[15px] text-slate-500';
          window._detectedSatelliteAudioPath = null;
        }
      } catch(e) {}
    }

    if (btnLoadSatellite) {
      btnLoadSatellite.addEventListener('click', () => {
        checkSatelliteAudio();
        if (satFileInput) satFileInput.click();
      });
    }

    if (satFileInput) {
      satFileInput.addEventListener('change', (e) => {
        const f = e.target.files[0];
        if (!f) return;
        const satLabel = document.getElementById('iurisnote-sat-label');
        const satIcon = document.getElementById('iurisnote-sat-icon');
        if (satLabel) satLabel.innerHTML = `🎙️ <strong class="text-amber-400">Audio cargado:</strong> ${f.name} (${(f.size/1048576).toFixed(1)} MB)`;
        if (satIcon) satIcon.className = 'material-symbols-outlined text-[15px] text-emerald-400';
      });
    }

    if (courseSelect) courseSelect.addEventListener('change', () => { loadDriveNotes(false); checkSatelliteAudio(); });
    if (unitSelect) unitSelect.addEventListener('change', () => { loadDriveNotes(false); checkSatelliteAudio(); });
    if (classNumInput) classNumInput.addEventListener('change', () => { loadDriveNotes(false); checkSatelliteAudio(); });

    // Comprobación inicial de apuntes sincronizados y audio satélite
    setTimeout(() => { loadDriveNotes(false); checkSatelliteAudio(); }, 500);

    // --- PROCESS BUTTON (The main event) ---
    if (btnProcess) btnProcess.addEventListener('click', async () => {
      const courseId = courseSelect ? courseSelect.value : 'constitucional-2';
      const unit = unitSelect ? parseInt(unitSelect.value) : 2;
      const classNum = classNumInput ? parseInt(classNumInput.value) : 1;
      const title = topicInput ? topicInput.value.trim() : '';
      const transcript = transcriptText ? transcriptText.value.trim() : '';
      const notes = notesText ? notesText.value.trim() : '';

      if (!transcript && !notes) {
        alert('Escribe al menos la transcripción o tus apuntes manuales para poder procesar.');
        return;
      }
      if (!title) {
        alert('Por favor ingresa el título del tema tratado en la clase.');
        topicInput?.focus();
        return;
      }

      // Stop recording if still active
      if (isRecording) {
        isRecording = false;
        try { recognition.stop(); } catch(e) {}
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
          try { mediaRecorder.stop(); } catch(e) {}
        }
        if (audioStream) {
          audioStream.getTracks().forEach(t => t.stop());
          audioStream = null;
        }
        stopTimer();
        stopWaveAnimation();
        setButtonsRecording(false);
      }

      // Show loading
      if (loadingOverlay) loadingOverlay.classList.remove('hidden');
      if (resultsStudio) resultsStudio.classList.add('hidden');
      if (progressBar) progressBar.style.width = '20%';
      if (loadingStep) loadingStep.textContent = 'Analizando cátedra y sincronizando fuentes...';

      const payload = {
        courseId, unit, classNumber: classNum, title, transcript,
        manualNotes: notes,
        apiKey: window._lexApiKey || ''
      };

      try {
        if (progressBar) progressBar.style.width = '50%';
        if (loadingStep) loadingStep.textContent = 'Generando esquema Cornell y contrastando normas...';

        const resp = await fetch('/api/iurisnote/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (progressBar) progressBar.style.width = '85%';
        if (loadingStep) loadingStep.textContent = 'Compilando Word (.docx) y preparando resultados...';

        const data = await resp.json();
        if (!data.success) throw new Error(data.error || 'Error desconocido');

        lastResult = data;

        if (progressBar) progressBar.style.width = '100%';
        setTimeout(() => {
          if (loadingOverlay) loadingOverlay.classList.add('hidden');
          renderResults(data);
        }, 400);

      } catch (err) {
        console.error('[IurisNote] Error:', err);
        if (loadingOverlay) loadingOverlay.classList.add('hidden');
        alert('Error al procesar la cátedra: ' + err.message);
      }
    });

    // --- RENDER RESULTS (Modelo Continuo y Exhaustivo) ---
    function renderResults(data) {
      if (resultsStudio) resultsStudio.classList.remove('hidden');
      const ai = data.aiData || {};

      // Header
      const metaBadge = document.getElementById('res-meta-badge');
      const titleDisplay = document.getElementById('res-title-display');
      const summaryDisplay = document.getElementById('res-summary-display');
      if (metaBadge) metaBadge.textContent = `Unidad ${data.unit} · Clase ${data.classNumber} · ${data.courseName}`;
      if (titleDisplay) titleDisplay.textContent = data.title;
      if (summaryDisplay) summaryDisplay.textContent = (ai.summary || '').slice(0, 250) + (ai.summary && ai.summary.length > 250 ? '...' : '');

      // Word download
      const wordBtn = document.getElementById('res-btn-download-word');
      if (wordBtn && data.wordExport) {
        if (data.wordExport.downloadUrl) {
          wordBtn.href = data.wordExport.downloadUrl;
          wordBtn.download = data.wordExport.filename;
        } else {
          wordBtn.href = '#';
          wordBtn.title = data.wordExport.desktopSuccess ? 'Archivo guardado en ~/Desktop/Documentos_Word/' : 'No se pudo exportar';
        }
      }

      // Copy Markdown
      const copyBtn = document.getElementById('res-btn-copy-md');
      if (copyBtn) {
        copyBtn.onclick = () => {
          navigator.clipboard.writeText(data.markdown || '').then(() => {
            copyBtn.innerHTML = '<span class="material-symbols-outlined text-[17px]">check</span> ¡Copiado!';
            setTimeout(() => { copyBtn.innerHTML = '<span class="material-symbols-outlined text-[17px]">content_copy</span> Copiar'; }, 2000);
          });
        };
      }

      // 1. III. Desarrollo Dogmático (Continuo)
      const dogmaticContainer = document.getElementById('res-dogmatic-container');
      if (dogmaticContainer) {
        let dogmaticHtml = `
          <div class="p-5 rounded-2xl bg-[#121824] border border-amber-400/20 shadow-sm flex flex-col gap-2">
            <span class="text-[10px] font-mono font-bold uppercase text-amber-400 tracking-wider">Resumen Ejecutivo de la Cátedra</span>
            <p class="text-sm text-slate-200 leading-relaxed">${ai.summary || 'Resumen no disponible'}</p>
          </div>
        `;
        const items = ai.dogmaticDev || [];
        if (items.length > 0) {
          dogmaticHtml += items.map((item, i) => `
            <div class="p-5 rounded-2xl bg-[#121824] border border-slate-800 shadow-sm flex flex-col gap-3">
              <div class="flex items-center gap-2">
                <span class="w-7 h-7 rounded-lg bg-amber-400/20 text-amber-400 flex items-center justify-center text-xs font-bold">${i + 1}</span>
                <h4 class="text-base font-bold text-white">${item.concept || 'Institución Jurídica'}</h4>
              </div>
              <div class="bg-[#0B0E14] p-3.5 rounded-xl border border-slate-800/80">
                <span class="text-[10px] font-mono uppercase text-amber-400/80 font-bold">Definición Dogmática:</span>
                <p class="text-sm text-slate-200 mt-1 leading-relaxed">${item.definition || ''}</p>
              </div>
              ${item.elements && item.elements.length ? `
                <div>
                  <span class="text-[10px] font-mono uppercase text-slate-400 font-bold">Elementos / Presupuestos:</span>
                  <ul class="list-disc list-inside text-xs text-slate-300 mt-1 space-y-1">
                    ${item.elements.map(el => `<li>${el}</li>`).join('')}
                  </ul>
                </div>
              ` : ''}
              ${item.doctrine ? `
                <div class="text-xs text-amber-300/90 italic bg-amber-500/5 px-3 py-2 rounded-lg border border-amber-500/15">
                  📚 <strong>Doctrina de Referencia:</strong> ${item.doctrine}
                </div>
              ` : ''}
              ${item.explanation ? `
                <div class="border-t border-slate-800/60 pt-2.5">
                  <span class="text-[10px] font-mono uppercase text-slate-400 font-bold">Desarrollo y Glosa en Clase:</span>
                  <p class="text-xs text-slate-300 mt-1 leading-relaxed whitespace-pre-line">${item.explanation}</p>
                </div>
              ` : ''}
            </div>
          `).join('');
        }
        dogmaticContainer.innerHTML = dogmaticHtml;
      }

      // 2. II. Base Normativa
      const normsContainer = document.getElementById('res-norms-container');
      if (normsContainer) {
        const norms = ai.normativeBase || ai.normativeMatrix || [];
        if (norms.length > 0) {
          normsContainer.innerHTML = norms.map(n => `
            <div class="p-4 rounded-xl bg-[#121824] border border-amber-500/20 shadow-sm flex flex-col gap-2">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-amber-400 text-[18px]">gavel</span>
                <span class="text-xs font-bold text-amber-200">${n.code || ''}</span>
              </div>
              <span class="text-sm font-bold text-white">${n.article || ''}</span>
              <div class="border-t border-slate-800/60 pt-2 mt-1 space-y-1.5">
                <div><span class="text-[10px] font-mono uppercase text-slate-400 font-bold">Supuesto de Hecho:</span><p class="text-xs text-slate-200">${n.supuesto || ''}</p></div>
                <div><span class="text-[10px] font-mono uppercase text-emerald-400 font-bold">Consecuencia Jurídica:</span><p class="text-xs text-emerald-200">${n.consecuencia || ''}</p></div>
                ${n.catedratico ? `<div><span class="text-[10px] font-mono uppercase text-amber-300 font-bold">Glosa Cátedra:</span><p class="text-xs text-amber-200/90 italic">${n.catedratico}</p></div>` : ''}
              </div>
            </div>
          `).join('');
        } else {
          normsContainer.innerHTML = '<div class="col-span-full p-4 rounded-xl bg-[#121824] text-slate-400 text-xs text-center italic">Sin referencias normativas explícitas en esta sesión.</div>';
        }
      }

      // 3. IV & V. Criterio y Casuística
      const criterioDisplay = document.getElementById('res-criterio-display');
      if (criterioDisplay) {
        criterioDisplay.textContent = ai.catedraticoCriterion || 'Sin criterio docente registrado.';
      }
      const casuisticaContainer = document.getElementById('res-casuistica-container');
      if (casuisticaContainer) {
        const casos = ai.casuistica || [];
        if (casos.length > 0) {
          casuisticaContainer.innerHTML = casos.map((c, i) => `
            <div class="p-3.5 rounded-xl bg-[#0B0E14] border border-slate-800 flex flex-col gap-1.5">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">Caso ${i + 1}</span>
                <span class="text-xs font-bold text-white">${c.caso || ''}</span>
              </div>
              <p class="text-xs text-slate-300 mt-1 leading-relaxed"><strong class="text-emerald-400">Resolución:</strong> ${c.solucion || ''}</p>
              ${c.normaAplicable ? `<span class="text-[10px] text-amber-400/90 font-mono mt-0.5">Norma: ${c.normaAplicable}</span>` : ''}
            </div>
          `).join('');
        } else {
          casuisticaContainer.innerHTML = '<p class="text-xs text-slate-400 italic">No se registró casuística explícita en esta sesión.</p>';
        }
      }

      // 4. VI. Matriz de Brechas
      const gapBody = document.getElementById('res-gap-table-body');
      if (gapBody) {
        const gaps = ai.gapMatrix || [];
        if (gaps.length > 0) {
          gapBody.innerHTML = gaps.map(g => `
            <tr class="hover:bg-slate-800/40 transition-colors">
              <td class="py-3 px-3 font-semibold text-white">${g.topic || ''}</td>
              <td class="py-3 px-3 text-slate-300">${g.audio || ''}</td>
              <td class="py-3 px-3 text-slate-300">${g.notes || ''}</td>
              <td class="py-3 px-3 text-amber-300 font-medium">${g.alert || ''}</td>
            </tr>
          `).join('');
        } else {
          gapBody.innerHTML = '<tr><td colspan="4" class="py-4 text-center text-slate-400 italic">Sin discrepancias relevantes entre audio y apuntes.</td></tr>';
        }
      }

      // 5. VII. Tareas y Exámenes
      const taskCard = document.getElementById('res-task-card');
      const examCard = document.getElementById('res-exam-card');
      const taskAudit = ai.taskAudit || {};
      const examAudit = ai.examAudit || {};

      if (taskCard) {
        const hasTask = taskAudit.hasTask;
        taskCard.innerHTML = `
          <div class="flex items-center gap-2 mb-2">
            <span class="material-symbols-outlined text-${hasTask ? 'rose' : 'slate'}-400 text-[20px]">assignment</span>
            <span class="text-xs font-bold uppercase tracking-wider text-${hasTask ? 'rose' : 'slate'}-300">Registro de Tareas</span>
            <span class="ml-auto px-2 py-0.5 text-[10px] font-bold rounded ${hasTask ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-500'}">${hasTask ? 'TAREA DETECTADA' : 'SIN TAREAS'}</span>
          </div>
          <p class="text-sm ${hasTask ? 'text-white' : 'text-slate-400 italic'}">${taskAudit.formatted || 'No se registraron tareas pendientes asignadas en esta cátedra.'}</p>
          <p class="text-[10px] text-amber-400/70 font-mono mt-2">Filtro documental: GEMINI.md §Tareas</p>
        `;
      }
      if (examCard) {
        const hasExam = examAudit.hasExam;
        const examDetails = examAudit.details || {};
        examCard.innerHTML = `
          <div class="flex items-center gap-2 mb-2">
            <span class="material-symbols-outlined text-${hasExam ? 'amber' : 'slate'}-400 text-[20px]">event</span>
            <span class="text-xs font-bold uppercase tracking-wider text-${hasExam ? 'amber' : 'slate'}-300">Cronograma de Exámenes</span>
            <span class="ml-auto px-2 py-0.5 text-[10px] font-bold rounded ${hasExam ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-500'}">${hasExam ? 'EXAMEN AGENDADO' : 'SIN EXAMEN'}</span>
          </div>
          <p class="text-sm ${hasExam ? 'text-white' : 'text-slate-400 italic'}">${examAudit.status || 'A la espera de confirmación oficial'}</p>
          ${examDetails.description ? `<p class="text-xs text-slate-300 mt-1">${examDetails.description}</p>` : ''}
          <p class="text-[10px] text-amber-400/70 font-mono mt-2">Filtro documental: GEMINI.md §Exámenes</p>
        `;
      }

      // 6. Apunte Completo (Verbatim Markdown)
      const fullMdEl = document.getElementById('res-fullmd-content');
      if (fullMdEl) {
        fullMdEl.textContent = data.markdown || '';
      }

      // Scroll to results
      resultsStudio.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // --- Tab navigation ---
    const tabsNav = document.getElementById('res-tabs-nav');
    if (tabsNav) {
      tabsNav.addEventListener('click', (e) => {
        const btn = e.target.closest('.res-tab');
        if (!btn) return;
        const tabName = btn.getAttribute('data-tab');

        // Toggle active tab button
        tabsNav.querySelectorAll('.res-tab').forEach(t => {
          t.classList.remove('active', 'bg-amber-400', 'text-slate-950');
          t.classList.add('text-slate-400', 'hover:text-white', 'hover:bg-slate-800/80');
        });
        btn.classList.add('active', 'bg-amber-400', 'text-slate-950');
        btn.classList.remove('text-slate-400', 'hover:text-white', 'hover:bg-slate-800/80');

        // Toggle panel visibility
        document.querySelectorAll('.res-panel').forEach(p => p.classList.add('hidden'));
        const panel = document.getElementById(`res-panel-${tabName}`);
        if (panel) panel.classList.remove('hidden');
      });
    }

    // --- Save to Portal button ---
    const savePortalBtn = document.getElementById('res-btn-save-portal');
    if (savePortalBtn) {
      savePortalBtn.addEventListener('click', () => {
        if (!lastResult) return;
        savePortalBtn.innerHTML = '<span class="material-symbols-outlined text-[18px] animate-spin">sync</span> Guardando...';
        // Simulate saving to portal (in a real scenario, this would inject into data.js)
        setTimeout(() => {
          savePortalBtn.innerHTML = '<span class="material-symbols-outlined text-[18px]">check_circle</span> Inyectado al Portal';
          savePortalBtn.classList.add('text-emerald-300', 'border-emerald-500/30');
        }, 1200);
      });
    }

    console.log('[IurisNote] Módulo inicializado con éxito ✅');
  }

});

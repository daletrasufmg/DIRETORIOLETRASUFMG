/**
 * Diretório Acadêmico Carlos Drummond de Andrade — Letras UFMG
 * Script leve para navegação mobile, acordeão de dúvidas (FAQ) e destaque de seção ativa.
 */

(function () {
  'use strict';

  const header = document.getElementById('topo');
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  /* ========================================================================
     1. MENU MOBILE ACESSÍVEL
     ======================================================================== */
  function setMenuOpen(isOpen) {
    if (!navToggle || !primaryNav) return;

    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    primaryNav.classList.toggle('is-open', isOpen);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', function () {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    // Fecha o menu ao clicar em um link de seção
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    // Fecha ao pressionar Escape e devolve o foco ao botão
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    // Fecha ao clicar fora do cabeçalho
    document.addEventListener('click', function (event) {
      if (
        navToggle.getAttribute('aria-expanded') === 'true' &&
        header &&
        !header.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ========================================================================
     2. ACORDEÃO INTERATIVO DE DÚVIDAS FREQUENTES (FAQ)
     ======================================================================== */
  const accordion = document.getElementById('faq-accordion');

  if (accordion) {
    const triggers = Array.from(accordion.querySelectorAll('.accordion-trigger'));

    function toggleItem(trigger, expand) {
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      trigger.setAttribute('aria-expanded', String(expand));
      panel.hidden = !expand;
    }

    triggers.forEach(function (trigger, index) {
      trigger.addEventListener('click', function () {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        // Fecha os demais itens para manter a leitura organizada
        triggers.forEach(function (otherTrigger) {
          if (otherTrigger !== trigger) {
            toggleItem(otherTrigger, false);
          }
        });

        toggleItem(trigger, !isExpanded);
      });

      // Navegação por teclado (Setas, Home, End) conforme padrão WAI-ARIA
      trigger.addEventListener('keydown', function (event) {
        let targetIndex = null;

        if (event.key === 'ArrowDown') {
          targetIndex = (index + 1) % triggers.length;
        } else if (event.key === 'ArrowUp') {
          targetIndex = (index - 1 + triggers.length) % triggers.length;
        } else if (event.key === 'Home') {
          targetIndex = 0;
        } else if (event.key === 'End') {
          targetIndex = triggers.length - 1;
        }

        if (targetIndex !== null) {
          event.preventDefault();
          triggers[targetIndex].focus();
        }
      });
    });
  }

  /* ========================================================================
     3. DESTAQUE DO LINK ATIVO CONFORME ROLAGEM (INTERSECTION OBSERVER)
     ======================================================================== */
  if ('IntersectionObserver' in window && navLinks.length > 0) {
    const sectionMap = new Map();

    navLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        const target = document.getElementById(href.slice(1));
        if (target) {
          sectionMap.set(target, link);
        }
      }
    });

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (link) {
              link.classList.remove('is-active');
            });
            const activeLink = sectionMap.get(entry.target);
            if (activeLink) {
              activeLink.classList.add('is-active');
            }
          }
        });
      },
      {
        rootMargin: '-30% 0px -55% 0px',
        threshold: 0
      }
    );

    sectionMap.forEach(function (_link, section) {
      observer.observe(section);
    });
  }

  /* ========================================================================
     4. ABAS INTERATIVAS DE ASSISTÊNCIA ESTUDANTIL
     ======================================================================== */
  const tabContainers = Array.from(document.querySelectorAll('.assist-tabs'));

  tabContainers.forEach(function (container) {
    const tabs = Array.from(container.querySelectorAll('.assist-tab'));

    function activateTab(selectedTab) {
      tabs.forEach(function (tab) {
        const isSelected = tab === selectedTab;
        const panelId = tab.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;

        tab.setAttribute('aria-selected', String(isSelected));
        tab.classList.toggle('is-active', isSelected);

        if (panel) {
          panel.hidden = !isSelected;
          panel.classList.toggle('is-active', isSelected);

          if (isSelected) {
            if (!prefersReducedMotion) {
              panel.style.animation = 'none';
              // Force reflow so re-selecting a tab replays its entrance smoothly
              void panel.offsetWidth;
              panel.style.animation = '';
            }

            // Garante que os elementos reveláveis da aba recém-aberta apareçam suavemente
            const revealTargets = panel.querySelectorAll('[data-reveal]');
            revealTargets.forEach(function (el, idx) {
              el.style.transitionDelay = Math.min(idx * 55, 220) + 'ms';
              el.classList.add('is-revealed');
            });
          }
        }
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab);
      });

      tab.addEventListener('keydown', function (event) {
        let nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          tabs[nextIndex].focus();
          activateTab(tabs[nextIndex]);
        }
      });
    });
  });

  /* ========================================================================
     5. ANIMAÇÕES SUTIS DA ÁREA DE LETRAS (ASSISTÊNCIA ESTUDANTIL)
     ======================================================================== */
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealElements = Array.from(document.querySelectorAll('[data-reveal]'));
  const underlineElements = Array.from(document.querySelectorAll('[data-ink-underline]'));
  const typewriterElements = Array.from(document.querySelectorAll('[data-typewriter]'));
  const parallaxElements = Array.from(document.querySelectorAll('[data-parallax-speed]'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-anim');

    // Revelação das fichas catalográficas, citações e portais
    const revealObserver = new IntersectionObserver(
      function (entries, obs) {
        let batchIndex = 0;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.style.transitionDelay = Math.min(batchIndex * 65, 260) + 'ms';
            el.classList.add('is-revealed');
            obs.unobserve(el);
            batchIndex += 1;
          }
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });

    // Sublinhado à mão (Ink Underline Draw)
    const underlineObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry, idx) {
          if (entry.isIntersecting) {
            const el = entry.target;
            window.setTimeout(function () {
              el.classList.add('is-drawn');
            }, idx * 140);
            obs.unobserve(el);
          }
        });
      },
      {
        threshold: 0.35
      }
    );

    underlineElements.forEach(function (el) {
      underlineObserver.observe(el);
    });

    // Efeito máquina de escrever (Typewriter) discreto
    function runTypewriter(el) {
      const fullText = el.getAttribute('data-typewriter');
      if (!fullText || el.dataset.typed === 'true') return;

      el.dataset.typed = 'true';
      el.setAttribute('aria-label', fullText);
      el.classList.add('is-typing');
      el.textContent = '';

      let pos = 0;
      const stepMs = 26;

      function tick() {
        pos += 1;
        el.textContent = fullText.slice(0, pos);
        if (pos < fullText.length) {
          window.setTimeout(tick, stepMs);
        } else {
          window.setTimeout(function () {
            el.classList.remove('is-typing');
          }, 1400);
        }
      }

      tick();
    }

    const typeObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runTypewriter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.4
      }
    );

    typewriterElements.forEach(function (el) {
      typeObserver.observe(el);
    });

    // Parallax leve nas marcas d'água linguísticas (IPA e pontuação literária)
    if (parallaxElements.length > 0) {
      let ticking = false;

      function updateParallax() {
        ticking = false;
        const viewportH = window.innerHeight || 800;

        parallaxElements.forEach(function (el) {
          const parent = el.closest('.section-assistencia');
          if (!parent) return;

          const rect = parent.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > viewportH) return;

          const speed = parseFloat(el.getAttribute('data-parallax-speed') || '0.05');
          const centerOffset = rect.top + rect.height * 0.5 - viewportH * 0.5;
          const translateY = Math.max(-36, Math.min(36, centerOffset * speed));
          el.style.transform = 'translate3d(0, ' + translateY.toFixed(1) + 'px, 0)';
        });
      }

      window.addEventListener(
        'scroll',
        function () {
          if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateParallax);
          }
        },
        { passive: true }
      );

      updateParallax();
    }
  } else {
    // Fallback estático garantido
    revealElements.forEach(function (el) {
      el.classList.add('is-revealed');
    });
    underlineElements.forEach(function (el) {
      el.classList.add('is-drawn');
    });
  }

  /* ========================================================================
     6. OFERTA DE DISCIPLINAS 2027-1: RENDERIZAÇÃO, BUSCA E FILTRO POR TURNO
     ======================================================================== */
  const ofertaTbody = document.getElementById('oferta-tbody');
  const ofertaSearch = document.getElementById('oferta-search');
  const ofertaClearBtn = document.getElementById('oferta-clear-search');
  const ofertaCount = document.getElementById('oferta-count');
  const ofertaEmpty = document.getElementById('oferta-empty');
  const ofertaEmptyText = document.getElementById('oferta-empty-text');
  const ofertaResetBtn = document.getElementById('oferta-reset-btn');
  const ofertaTableWrap = document.querySelector('.oferta-table-wrap');
  const turnoFilterBtns = Array.from(document.querySelectorAll('[data-filter-turno]'));
  const turnoStatCards = Array.from(document.querySelectorAll('[data-stat-turno]'));

  if (ofertaTbody && Array.isArray(window.OFERTA_2027_1)) {
    const dataset = window.OFERTA_2027_1;
    let activeTurno = 'Todos';

    function normalizeText(value) {
      return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
    }

    function getTurnoBadgeClass(turno) {
      if (turno === 'Manhã') return 'turno-badge turno-badge--manha';
      if (turno === 'Tarde') return 'turno-badge turno-badge--tarde';
      if (turno === 'Noite') return 'turno-badge turno-badge--noite';
      return 'turno-badge turno-badge--online';
    }

    const fragment = document.createDocumentFragment();
    const rowItems = dataset.map(function (item) {
      const tr = document.createElement('tr');

      // Turno
      const tdTurno = document.createElement('td');
      const turnoBadge = document.createElement('span');
      turnoBadge.className = getTurnoBadgeClass(item.turno);
      turnoBadge.textContent = item.turno;
      tdTurno.appendChild(turnoBadge);
      tr.appendChild(tdTurno);

      // Dia / Seção
      const tdDia = document.createElement('td');
      tdDia.textContent = item.dia;
      tr.appendChild(tdDia);

      // Código
      const tdCodigo = document.createElement('td');
      const codePill = document.createElement('span');
      codePill.className = 'codigo-pill';
      codePill.textContent = item.codigo;
      tdCodigo.appendChild(codePill);
      tr.appendChild(tdCodigo);

      // Turma
      const tdTurma = document.createElement('td');
      tdTurma.textContent = item.turma;
      tr.appendChild(tdTurma);

      // Horário
      const tdHorario = document.createElement('td');
      tdHorario.textContent = item.horario;
      tr.appendChild(tdHorario);

      // Disciplina / Pré-requisito indicado
      const tdDisciplina = document.createElement('td');
      const marker = ' — Pré-requisito indicado pelo(a) professor(a): ';
      const splitIdx = item.disciplina.indexOf(marker);

      if (splitIdx !== -1) {
        const titleSpan = document.createElement('span');
        titleSpan.className = 'disciplina-name';
        titleSpan.textContent = item.disciplina.slice(0, splitIdx);

        const prereqSpan = document.createElement('span');
        prereqSpan.className = 'prereq-note';
        prereqSpan.textContent = 'Pré-requisito indicado pelo(a) professor(a): ' + item.disciplina.slice(splitIdx + marker.length);

        tdDisciplina.appendChild(titleSpan);
        tdDisciplina.appendChild(prereqSpan);
      } else {
        const titleSpan = document.createElement('span');
        titleSpan.className = 'disciplina-name';
        titleSpan.textContent = item.disciplina;
        tdDisciplina.appendChild(titleSpan);
      }
      tr.appendChild(tdDisciplina);

      // Área
      const tdArea = document.createElement('td');
      const areaPill = document.createElement('span');
      areaPill.className = 'area-pill';
      areaPill.textContent = item.area;
      tdArea.appendChild(areaPill);
      tr.appendChild(tdArea);

      // Professor / Tutor
      const tdProfessor = document.createElement('td');
      tdProfessor.textContent = item.professor;
      tr.appendChild(tdProfessor);

      fragment.appendChild(tr);

      return {
        el: tr,
        turno: item.turno,
        searchBlob: normalizeText(
          [item.disciplina, item.professor, item.codigo, item.area].join(' ')
        )
      };
    });

    ofertaTbody.innerHTML = '';
    ofertaTbody.appendChild(fragment);

    function applyOfertaFilters() {
      const rawQuery = ofertaSearch ? ofertaSearch.value : '';
      const query = normalizeText(rawQuery);
      let visibleCount = 0;

      if (ofertaClearBtn) {
        ofertaClearBtn.hidden = rawQuery.length === 0;
      }

      rowItems.forEach(function (row) {
        const matchesTurno = activeTurno === 'Todos' || row.turno === activeTurno;
        const matchesQuery = query.length === 0 || row.searchBlob.indexOf(query) !== -1;
        const visible = matchesTurno && matchesQuery;

        row.el.hidden = !visible;
        if (visible) {
          visibleCount += 1;
        }
      });

      if (ofertaCount) {
        ofertaCount.textContent = 'Exibindo ' + visibleCount + ' de ' + dataset.length + ' registros';
      }

      if (ofertaEmpty && ofertaTableWrap) {
        const isEmpty = visibleCount === 0;
        ofertaEmpty.hidden = !isEmpty;
        ofertaTableWrap.hidden = isEmpty;

        if (isEmpty && ofertaEmptyText) {
          ofertaEmptyText.textContent = rawQuery
            ? 'Nenhuma disciplina ou docente encontrado para "' + rawQuery + '" no filtro selecionado.'
            : 'Nenhuma disciplina encontrada para o turno selecionado.';
        }
      }
    }

    function setActiveTurno(turno) {
      activeTurno = turno;
      turnoFilterBtns.forEach(function (btn) {
        const isCurrent = btn.getAttribute('data-filter-turno') === turno;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', String(isCurrent));
      });
      applyOfertaFilters();
    }

    if (ofertaSearch) {
      ofertaSearch.addEventListener('input', applyOfertaFilters);
    }

    if (ofertaClearBtn && ofertaSearch) {
      ofertaClearBtn.addEventListener('click', function () {
        ofertaSearch.value = '';
        applyOfertaFilters();
        ofertaSearch.focus();
      });
    }

    turnoFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setActiveTurno(btn.getAttribute('data-filter-turno') || 'Todos');
      });
    });

    turnoStatCards.forEach(function (card) {
      card.addEventListener('click', function () {
        const targetTurno = card.getAttribute('data-stat-turno') || 'Todos';
        setActiveTurno(activeTurno === targetTurno ? 'Todos' : targetTurno);
        if (ofertaSearch) {
          ofertaSearch.focus({ preventScroll: true });
        }
      });
    });

    if (ofertaResetBtn) {
      ofertaResetBtn.addEventListener('click', function () {
        if (ofertaSearch) {
          ofertaSearch.value = '';
        }
        setActiveTurno('Todos');
        if (ofertaSearch) {
          ofertaSearch.focus();
        }
      });
    }

    setActiveTurno('Todos');
  }

  /* ========================================================================
     7. ANO ATUAL NO RODAPÉ
     ======================================================================== */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     8. INTERAÇÃO DA MASCOTE MAFALDA NA PÁGINA INICIAL
     ======================================================================== */
  const mascotBtns = Array.from(document.querySelectorAll('.mascot-mood-btn'));
  const mascotImg = document.getElementById('hero-mascot-img');
  const mascotTag = document.getElementById('mascot-speech-tag');
  const mascotText = document.getElementById('mascot-speech-text');

  if (mascotBtns.length > 0 && mascotImg && mascotTag && mascotText) {
    mascotBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        mascotBtns.forEach(function (b) {
          b.classList.remove('is-active');
        });
        btn.classList.add('is-active');

        const nextImg = btn.getAttribute('data-mascot-img');
        const nextAlt = btn.getAttribute('data-mascot-alt');
        const nextTag = btn.getAttribute('data-mascot-tag');
        const nextQuote = btn.getAttribute('data-mascot-quote');

        if (nextImg) mascotImg.src = nextImg;
        if (nextAlt) mascotImg.alt = nextAlt;
        if (nextTag) mascotTag.textContent = nextTag;
        if (nextQuote) mascotText.textContent = nextQuote;
      });
    });
  }
})();
let lang = 'en';
let locale = {
  es: window.locale?.es || null,
  en: window.locale?.en || null,
};

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function safeUrl(value) {
  const raw = String(value == null ? '' : value).trim();
  if (!raw) return '';
  if (/^(?:https?:|mailto:)/i.test(raw)) return raw;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return '';
  return raw;
}

/* ------------------------------------------------------------------------ */
// Efectos visuales de la landing (mejora progresiva)
/* ------------------------------------------------------------------------ */

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/* ------------------------------------------------------------------------ */

let scrollFrame = null;

function absoluteTop(element) {
  let top = 0;
  let node = element;
  while (node) {
    top += node.offsetTop || 0;
    node = node.offsetParent;
  }
  return top;
}

function smoothScrollTo(target) {
  const reduce = prefersReducedMotion();
  const offset = window.innerWidth < 992 ? 72 : 0;
  const top = Math.max(0, absoluteTop(target) - offset);

  if (scrollFrame) cancelAnimationFrame(scrollFrame);
  if (reduce) {
    window.scrollTo(0, top);
    return;
  }

  const start = window.scrollY;
  const distance = top - start;
  const duration = 450;
  const startTime = performance.now();
  const ease = t => 1 - Math.pow(1 - t, 3);
  const step = now => {
    const progress = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, start + distance * ease(progress));
    scrollFrame = progress < 1 ? requestAnimationFrame(step) : null;
  };
  scrollFrame = requestAnimationFrame(step);
}

function initNavigation() {
  const toggler = document.querySelector('.navbar-toggler');
  const collapse = document.getElementById('navbarSupportedContent');
  const setMenuOpen = open => {
    if (!collapse || !toggler) return;
    collapse.classList.toggle('show', open);
    toggler.setAttribute('aria-expanded', String(open));
    updateA11yLabels();
  };

  if (toggler && collapse) {
    toggler.addEventListener('click', () => {
      setMenuOpen(!collapse.classList.contains('show'));
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && collapse.classList.contains('show')) {
        setMenuOpen(false);
        toggler.focus();
      }
    });
  }

  const closeMobileMenu = () => {
    if (collapse && collapse.classList.contains('show')) setMenuOpen(false);
  };

  document.querySelectorAll('a.js-scroll-trigger[href*="#"]:not([href="#"])').forEach(link => {
    link.addEventListener('click', event => {
      const hash = link.hash;
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      closeMobileMenu();
      smoothScrollTo(target);
      if (history.pushState) history.pushState(null, '', hash);
    });
  });

  // Scrollspy por secciones, sin dependencias externas
  const sectionLinks = Array.from(document.querySelectorAll('#sideNav a[href^="#"]')).filter(link => {
    const id = link.getAttribute('href').slice(1);
    return id && document.getElementById(id);
  });
  const sections = sectionLinks.map(link => document.getElementById(link.getAttribute('href').slice(1)));
  let spyFrame = null;
  const updateScrollSpy = () => {
    spyFrame = null;
    if (!sections.length) return;
    const offset = window.innerWidth < 992 ? 90 : 16;
    let currentId = sections[0].id;
    sections.forEach(section => {
      if (section.getBoundingClientRect().top - offset <= 0) {
        currentId = section.id;
      }
    });
    sectionLinks.forEach(link => {
      const isCurrent = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('active', isCurrent);
      if (isCurrent) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };
  const requestScrollSpy = () => {
    if (!spyFrame) spyFrame = requestAnimationFrame(updateScrollSpy);
  };
  window.addEventListener('scroll', requestScrollSpy, { passive: true });
  window.addEventListener('resize', requestScrollSpy);
  updateScrollSpy();
}

/* ------------------------------------------------------------------------ */

function updateA11yLabels() {
  const table = locale[lang] || {};
  document.querySelectorAll('[data-a11y]').forEach(element => {
    const key = `a11y.${element.dataset.a11y}`;
    if (table[key]) element.setAttribute('aria-label', table[key]);
  });
  const toggler = document.querySelector('.navbar-toggler');
  if (toggler) {
    const expanded = toggler.getAttribute('aria-expanded') === 'true';
    const label = table[expanded ? 'a11y.closeMenu' : 'a11y.openMenu'];
    if (label) toggler.setAttribute('aria-label', label);
  }
  const portfolioContact = document.querySelector('#about-contacts a[data-contact="Portfolio"]');
  if (portfolioContact && table['home.portfolio']) {
    portfolioContact.setAttribute('aria-label', table['home.portfolio']);
  }
}

function getLang() {
  try {
    let elementos = document.querySelectorAll('[data-key]');

    actualizarTextos(locale[lang], elementos);
    updateA11yLabels();
    initKineticName();
  } catch (error) {
    // 
  }
}

function initKineticName() {
  const name = document.querySelector('.kinetic-name');
  if (!name) return;
  const lines = name.querySelectorAll('[data-key]');

  if (prefersReducedMotion()) {
    name.classList.remove('kinetic-ready');
    lines.forEach(line => {
      if (line.querySelector('.kinetic-word')) {
        line.textContent = line.dataset.rawText || line.textContent;
      }
    });
    return;
  }

  name.classList.remove('kinetic-ready');
  lines.forEach(line => {
    const hasWords = Boolean(line.querySelector('.kinetic-word'));
    const text = (hasWords ? line.dataset.rawText : line.textContent).replace(/\s+/g, ' ').trim();
    if (!text) return;
    line.dataset.rawText = text;
    line.textContent = '';

    const words = text.split(' ');
    words.forEach((word, index) => {
      const outer = document.createElement('span');
      outer.className = 'kinetic-word';
      const inner = document.createElement('span');
      inner.className = 'kinetic-word-inner';
      inner.textContent = word;
      outer.appendChild(inner);
      line.appendChild(outer);
      if (index < words.length - 1) {
        line.appendChild(document.createTextNode(' '));
      }
    });
  });

  if (name._kineticFrame) cancelAnimationFrame(name._kineticFrame);
  name._kineticFrame = requestAnimationFrame(() => {
    name.classList.add('kinetic-ready');
    name._kineticFrame = null;
  });
}

function actualizarTextos(json, elementos) {
  if (!json || !elementos) {
    return;
  }

  for (let elemento of elementos) {
    if (elemento?.dataset?.key && json[elemento.dataset.key]) {
      elemento.textContent = json[elemento.dataset.key];
    }
  }
}

/* ------------------------------------------------------------------------ */

function switchLang(newLang) {
  lang = newLang;
  document.documentElement.lang = lang;
  try {
    localStorage.setItem('selectedLanguage', lang);
  } catch (e) { }

  // Actualizar el valor de todos los selectores de idioma de la interfaz
  document.querySelectorAll('.select-lang').forEach(select => {
    select.value = lang;
  });

  let prefix = window.assetPrefix || '';
  let docName = `Rafael Guzman Developer (${lang || 'en'}).pdf`;
  document.querySelectorAll('.js-cv-link').forEach(link => {
    link.setAttribute('href', `${prefix}docs/${docName}`);
    link.setAttribute('download', docName);
  });

  if (locale[lang]) {
    getLang();
  } else if (window.locale && window.locale[lang]) {
    locale[lang] = window.locale[lang];
    getLang();
  } else {
    fetch(`${prefix}locale/${lang}.json`)
      .then(response => response.json())
      .then(data => {
        locale[lang] = data;
        getLang();
      })
      .catch(error => {
        console.log('Locale not loaded:', error);
        getLang();
      });
  }
}

/* ------------------------------------------------------------------------ */
// Funciones de Renderizado Dinámico de Secciones
/* ------------------------------------------------------------------------ */

function renderAbout(about) {
  // 1. Redes de contacto
  const contactsContainer = document.getElementById('about-contacts');
  if (contactsContainer && about.contacts) {
    contactsContainer.innerHTML = about.contacts.map(contact => {
      const portfolioLabel = (locale[lang] && locale[lang]['home.portfolio']) || 'Portfolio';
      const ariaLabel = contact.title === 'Portfolio' ? portfolioLabel : contact.title;

      return `
        <li class="list-inline-item">
          <a href="${escapeHtml(safeUrl(contact.link))}" target="_blank" rel="noopener noreferrer"
            aria-label="${escapeHtml(ariaLabel)}" data-contact="${escapeHtml(contact.title)}">
            <span class="fa-stack fa-lg" aria-hidden="true">
              <i class="fa fa-circle fa-stack-2x"></i>
              <i class="fa ${escapeHtml(contact.icon)} fa-stack-1x fa-inverse"></i>
            </span>
          </a>
        </li>
      `;
    }).join('');
  }
}

/**
 * Renderiza los skills en los siete contenedores del esquema cerrado de grupos.
 * Reparte cada entrada segun su campo type usando el mapeo explicito de
 * skills-dom-v2. Los seis grupos tecnicos conservan la li skill-item, el
 * retardo por grupo (paso 50 y reinicio sobre 300), el div skill-name y el
 * icono. El grupo transversal usa fa-check y claves skills.softskillsN
 * numeradas en orden de aparicion.
 *
 * @param {Array<Object>} skills Entrada obligatoria con title, icon y type por
 *   skill. Si es falsa, la funcion termina sin escribir en el DOM.
 * @returns {void} Sin valor de retorno; asigna innerHTML a los siete contenedores.
 * @throws {TypeError} Propaga la excepcion si un skill de grupo tecnico no tiene
 *   icon como string, igual que el codigo anterior.
 */
function renderSkills(skills) {
  // Mapeo explicito de los siete type a los ids del DOM.
  const containersByType = {
    FRONTEND_CLIENT: document.getElementById('skills-frontend'),
    BACKEND_AI: document.getElementById('skills-backend'),
    QA: document.getElementById('skills-qa'),
    AUTOMATION_AI: document.getElementById('skills-automation-ai'),
    DATABASES: document.getElementById('skills-data'),
    DEVOPS_SERVER: document.getElementById('skills-devops'),
    DESIGN: document.getElementById('skills-design'),
    TRANSVERSAL: document.getElementById('skills-transversal'),
  };

  if (!skills) return;

  const htmlByType = {
    FRONTEND_CLIENT: '',
    BACKEND_AI: '',
    QA: '',
    AUTOMATION_AI: '',
    DATABASES: '',
    DEVOPS_SERVER: '',
    DESIGN: '',
    TRANSVERSAL: '',
  };
  const delayByType = {
    FRONTEND_CLIENT: 0,
    BACKEND_AI: 0,
    QA: 0,
    AUTOMATION_AI: 0,
    DATABASES: 0,
    DEVOPS_SERVER: 0,
    DESIGN: 0,
    TRANSVERSAL: 0,
  };
  let softIndex = 1;

  skills.forEach(skill => {
    // Un type fuera del esquema cerrado se ignora; un skill puede tener varios.
    const tipos = (Array.isArray(skill.type) ? skill.type : [skill.type])
      .filter(type => Object.prototype.hasOwnProperty.call(htmlByType, type));
    const areas = Array.isArray(skill.area) ? skill.area : [skill.area];
    const esQa = areas.includes('qa');
    if (!tipos.length && !esQa) {
      return;
    }

    const skillTitle = escapeHtml(skill.title);

    if (tipos.includes('TRANSVERSAL')) {
      htmlByType.TRANSVERSAL += `
        <li>
          <i class="fa-li fa fa-check"></i>
          <span data-key="skills.softskills${softIndex}">${skillTitle}</span>
        </li>
      `;
      softIndex++;
      return;
    }

    let imgOrIcon = '';
    if (skill.icon.startsWith('http')) {
      imgOrIcon = `<img src="${escapeHtml(safeUrl(skill.icon))}" class="skill-icon" alt="" loading="lazy" decoding="async" width="56" height="56" />`;
    } else if (skill.icon.startsWith('devicons-')) {
      imgOrIcon = `
        <div class="skill-icon d-flex align-items-center justify-content-center">
          <i class="devicons ${escapeHtml(skill.icon)} fa-3x text-secondary" aria-hidden="true"></i>
        </div>
      `;
    } else {
      imgOrIcon = `
        <div class="skill-icon d-flex align-items-center justify-content-center">
          <i class="fa ${escapeHtml(skill.icon)} fa-3x text-secondary" aria-hidden="true"></i>
        </div>
      `;
    }

    if (esQa) {
      const delay = delayByType.QA;
      const delayAttr = delay > 0 ? ` data-aos-delay="${delay}"` : '';
      htmlByType.QA += `
        <li class="list-inline-item skill-item" data-aos="zoom-in"${delayAttr}>
          ${imgOrIcon}
          <div class="skill-name" title="${skillTitle}">${skillTitle}</div>
        </li>
      `;
      delayByType.QA += 50;
      if (delayByType.QA > 300) delayByType.QA = 0;
      return;
    }

    tipos.forEach(type => {
      const delay = delayByType[type];
      const delayAttr = delay > 0 ? ` data-aos-delay="${delay}"` : '';
      htmlByType[type] += `
        <li class="list-inline-item skill-item" data-aos="zoom-in"${delayAttr}>
          ${imgOrIcon}
          <div class="skill-name" title="${skillTitle}">${skillTitle}</div>
        </li>
      `;
      delayByType[type] += 50;
      if (delayByType[type] > 300) delayByType[type] = 0;
    });
  });

  Object.keys(htmlByType).forEach(type => {
    const container = containersByType[type];
    if (container) container.innerHTML = htmlByType[type];
  });
}

function renderPortfolio(awards) {
  const portfolioContainer = document.getElementById('portfolio-list');
  if (!portfolioContainer || !awards) return;
  let delay = 100;
  portfolioContainer.innerHTML = awards.map(project => {
    const delayAttr = ` data-aos-delay="${delay}"`;
    delay += 100;
    if (delay > 600) delay = 100;

    const projectId = escapeHtml(project.id);
    const projectTitle = escapeHtml(project.title);
    const projectDescription = escapeHtml(project.description);

    // Generar badges de habilidades asociadas
    const skillsBadges = project.skills ? project.skills.map(skill =>
      `<span class="badge badge-secondary project-skill-badge mr-1 mb-1">${escapeHtml(skill)}</span>`
    ).join('') : '';

    return `
      <div class="col-md-6 col-lg-4 mb-4" data-aos="zoom-in"${delayAttr} role="listitem">
        <article class="card h-100 shadow-sm border-0 project-card bg-light">
          <img src="${escapeHtml(safeUrl(project.image))}" class="card-img-top" alt=""
            loading="lazy" decoding="async" width="300" height="200">
          <div class="card-body d-flex flex-column justify-content-between">
            <div class="">
              <h3 class="card-title font-weight-bold h5" data-key="portfolio.${projectId}.title">${projectTitle}</h3>
              <p class="card-text small text-secondary" data-key="portfolio.${projectId}.description">${projectDescription}</p>
              <div class="project-skills mt-2 mb-3">
                ${skillsBadges}
              </div>
            </div>
            <div class="mt-auto">
              <a href="${escapeHtml(safeUrl(project.link))}" class="btn btn-primary btn-sm rounded-pill px-3" target="_blank"
                rel="noopener noreferrer"><span data-key="portfolio.${projectId}.button">View Project</span><span class="sr-only">: <span data-key="portfolio.${projectId}.title">${projectTitle}</span></span></a>
            </div>
          </div>
        </article>
      </div>
    `;
  }).join('');
}

function renderExperience(experiences) {
  const experienceContainer = document.getElementById('experience-list');
  if (!experienceContainer || !experiences) return;

  experienceContainer.innerHTML = experiences.map(exp => {
    const expId = escapeHtml(exp.id);
    const expRole = escapeHtml(exp.role);
    const expBusiness = escapeHtml(exp.bussiness);

    // Formatear fechas de manera que dependan de data-key de traducción
    let dateHtml = '';
    if (exp.freelance) {
      dateHtml = `<span data-key="experience.type.freelance">Freelance</span>`;
    } else if (exp.date_start && exp.date_end) {
      const startMonthKey = `month.${exp.date_start.month.toLowerCase()}`;
      const endMonthKey = `month.${exp.date_end.month.toLowerCase()}`;
      dateHtml = `
        <span data-key="${escapeHtml(startMonthKey)}">${escapeHtml(exp.date_start.month)}</span> ${escapeHtml(exp.date_start.year)} -
        <span data-key="${escapeHtml(endMonthKey)}">${escapeHtml(exp.date_end.month)}</span> ${escapeHtml(exp.date_end.year)}
      `;
    }

    // Párrafos de descripción
    const descHtml = exp.description.map((line, idx) => {
      const dataKey = `experience.${exp.id}.text${idx + 1}`;
      return `• <span data-key="${escapeHtml(dataKey)}">${escapeHtml(line)}</span>`;
    }).join('<br />');

    // Badges de habilidades asociadas
    const skillsBadges = exp.skills ? exp.skills.map(skill =>
      `<span class="badge badge-light experience-skill-badge mr-1 mb-1">${escapeHtml(skill)}</span>`
    ).join('') : '';

    return `
      <div class="resume-item d-flex flex-column mt-4 flex-md-row mb-5">
        <div class="resume-content mr-auto">
          <h3 class="mb-0" data-key="experience.${expId}.role">${expRole}</h3>
          <div class="subheading mb-3">
            ${exp.link
              ? `<a href="${escapeHtml(safeUrl(exp.link))}" target="_blank" rel="noopener noreferrer" class="subheading" data-key="experience.${expId}.business">${expBusiness}</a>`
              : `<span data-key="experience.${expId}.business">${expBusiness}</span>`}
          </div>
          <p>${descHtml}</p>
          <div class="experience-skills mt-3">
            ${skillsBadges}
          </div>
        </div>
        <div class="resume-date text-md-right">
          <span class="text-primary">${dateHtml}</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderEducation(educationList) {
  const educationContainer = document.getElementById('education-list');
  if (!educationContainer || !educationList) return;

  educationContainer.innerHTML = educationList.map((edu, index) => {
    const hrHtml = index > 0 ? `<hr class="w-100 my-4" />` : '';
    const eduId = escapeHtml(edu.id);
    const eduTitle = escapeHtml(edu.title);

    let dateHtml = '';
    if (edu.date_end) {
      const monthKey = `month.${edu.date_end.month.toLowerCase()}`;
      dateHtml = `<span data-key="${escapeHtml(monthKey)}">${escapeHtml(edu.date_end.month)}</span> ${escapeHtml(edu.date_end.year)}`;
    }

    let descHtml = '';
    if (edu.description && edu.description.length > 0) {
      descHtml = edu.description.map(line => {
        if (line.includes('Certificate:')) {
          const url = line.replace('Certificate:', '').trim();
          return `<p class="mb-0 mt-2"><a href="${escapeHtml(safeUrl(url))}" target="_blank" rel="noopener noreferrer"><span data-key="education.certificate">Certificate</span><span class="sr-only">: <span data-key="education.${eduId}.title">${eduTitle}</span></span></a></p>`;
        }
        return `<p class="mb-0">${escapeHtml(line)}</p>`;
      }).join('');
    }

    return `
      ${hrHtml}
      <div class="resume-item d-flex flex-column mt-4 flex-md-row">
        <div class="resume-content mr-auto">
          <h3 class="mb-0" data-key="education.${eduId}.title">${eduTitle}</h3>
          <div class="subheading mb-3" data-key="education.${eduId}.university">${escapeHtml(edu.university)}</div>
          <div>
            <span data-key="education.${eduId}.type">${escapeHtml(edu.career)}</span>
          </div>
          ${descHtml}
        </div>
        <div class="resume-date text-md-right">
          <span class="text-primary">${dateHtml}</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderResume(data) {
  if (data.about) renderAbout(data.about);
  if (data.skills) renderSkills(data.skills);
  if (data.awards) renderPortfolio(data.awards);
  if (data.experience) renderExperience(data.experience);
  if (data.education) renderEducation(data.education);
}

/* ------------------------------------------------------------------------ */

function initResumeApp() {
  initNavigation();

  try {
    let savedLang = localStorage.getItem('selectedLanguage');
    if (savedLang && ['es', 'en'].includes(savedLang)) {
      lang = savedLang;
    } else {
      lang = navigator.language.split('-')[0];
      if (!['es', 'en'].includes(lang)) {
        lang = 'en';
      }
    }
  } catch (error) {
    lang = 'en';
  }

  // Vincular evento al cambio de select de idioma
  document.querySelectorAll('.select-lang').forEach(select => {
    select.addEventListener('change', event => {
      switchLang(event.target.value);
    });
  });

  // Inicialización común del resume
  function initializeResume(data) {
    // 1. Renderizar dinámicamente todo el contenido
    renderResume(data);

    // 2. Ejecutar traducción sobre el contenido inyectado
    switchLang(lang);

    // 3. Inicializar animaciones AOS
    if (window.AOS) {
      window.AOS.init({
        duration: 400,
        easing: 'ease-in-out',
        once: true,
        mirror: false,
        disable: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      });
    } else {
      document.body.classList.add('no-aos');
    }
  }

  // Cargar datos (síncronamente si window.resumeData existe, o asíncronamente vía fetch como fallback)
  if (window.resumeData) {
    initializeResume(window.resumeData);
  } else {
    let prefix = window.assetPrefix || '';
    fetch(`${prefix}assets/data-resume.json`)
      .then(response => response.json())
      .then(data => {
        initializeResume(data);
      })
      .catch(error => {
        console.error('Error cargando assets/data-resume.json:', error);
        // Fallback: aplicar traducción si el fetch falla
        switchLang(lang);
      });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initResumeApp, { once: true });
} else {
  initResumeApp();
}
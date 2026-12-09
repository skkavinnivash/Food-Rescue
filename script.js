/* ==========================================================================
   Food Rescue – Food Waste Reduction and Plantation
   Demo Auth, Page-by-Page Navigation, Sample Forms, and Knowledge Check
   Note: All state is kept strictly in memory (no passwords or personal data stored).
   ========================================================================== */

(function () {
  const MODULES = [
    {
      id: 'problem',
      title: 'Food Waste Problem',
      shortDesc: 'Common causes of wasted food and why reducing waste matters.'
    },
    {
      id: 'rescue',
      title: 'How Food Rescue Works',
      shortDesc: 'Step-by-step path from identifying surplus to safe sharing.'
    },
    {
      id: 'share',
      title: 'Share Surplus Food',
      shortDesc: 'Safe food-sharing rules and a sample surplus donation form.'
    },
    {
      id: 'compost',
      title: 'Composting',
      shortDesc: 'Which suitable scraps belong in compost and how it is made.'
    },
    {
      id: 'plantation',
      title: 'Plantation & Gardening',
      shortDesc: 'How compost and community care support trees and gardens.'
    },
    {
      id: 'involved',
      title: 'Get Involved',
      shortDesc: 'Simple ways students, volunteers, donors, and groups help.'
    },
    {
      id: 'tips',
      title: 'Food-Waste Tips',
      shortDesc: 'Meal planning, proper storage, and safe leftover habits.'
    },
    {
      id: 'quiz',
      title: 'Knowledge Check',
      shortDesc: 'A short quiz with friendly feedback on what you learned.'
    },
    {
      id: 'contact',
      title: 'Contact & Thank You',
      shortDesc: 'Sample contact form, completion message, and review options.'
    }
  ];

  // In-memory demo session state only (never written to localStorage/cookies)
  const state = {
    signedIn: false,
    displayName: 'Guest',
    authMode: 'login', // 'login' | 'register'
    currentPage: 'login', // 'login' | 'welcome' | module.id
    visitedModules: new Set()
  };

  /* ------------------------------------------------------------------------
     DOM References
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const progressStrip = document.getElementById('progress-strip');
  const progressStepLabel = document.getElementById('progress-step-label');
  const progressModuleTitle = document.getElementById('progress-module-title');
  const progressBarTrack = document.getElementById('progress-bar-track');
  const progressFill = document.getElementById('progress-fill');

  const userGreetingPill = document.getElementById('user-greeting-pill');
  const welcomeUserName = document.getElementById('welcome-user-name');
  const completionUserName = document.getElementById('completion-user-name');

  const moduleDrawer = document.getElementById('module-drawer');
  const navModulesToggle = document.getElementById('nav-modules-toggle');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  const modulePillList = document.getElementById('module-pill-list');
  const welcomeOverviewGrid = document.getElementById('welcome-overview-grid');

  const appMain = document.getElementById('app-main');
  const pageViews = document.querySelectorAll('.page-view');

  /* ------------------------------------------------------------------------
     Helpers: Validation & UI Status
     ------------------------------------------------------------------------ */
  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function setFieldError(inputEl, errorEl, message) {
    if (inputEl) {
      inputEl.classList.toggle('is-invalid', Boolean(message));
      inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    if (errorEl) {
      errorEl.textContent = message || '';
    }
  }

  function showStatus(statusEl, type, message) {
    if (!statusEl) return;
    statusEl.className = `form-status ${type === 'success' ? 'is-success' : 'is-error'}`;
    statusEl.textContent = message;
  }

  function clearStatus(statusEl) {
    if (!statusEl) return;
    statusEl.className = 'form-status';
    statusEl.textContent = '';
  }

  /* ------------------------------------------------------------------------
     Page Routing & Progress Rendering
     ------------------------------------------------------------------------ */
  function closeModuleDrawer() {
    if (!moduleDrawer || !navModulesToggle) return;
    moduleDrawer.hidden = true;
    navModulesToggle.setAttribute('aria-expanded', 'false');
  }

  function renderModuleDrawer() {
    if (!modulePillList) return;
    modulePillList.replaceChildren();

    const homeLi = document.createElement('li');
    const homeBtn = document.createElement('button');
    homeBtn.type = 'button';
    homeBtn.className = `module-pill-btn${state.currentPage === 'welcome' ? ' is-current' : ''}`;
    homeBtn.textContent = 'Welcome Home';
    homeBtn.addEventListener('click', () => {
      closeModuleDrawer();
      navigateTo('welcome');
    });
    homeLi.appendChild(homeBtn);
    modulePillList.appendChild(homeLi);

    MODULES.forEach((mod, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      const isVisited = state.visitedModules.has(mod.id);
      const isCurrent = state.currentPage === mod.id;
      const isNextUnlockable =
        idx === 0 || state.visitedModules.has(MODULES[idx - 1].id);

      btn.className = `module-pill-btn${isCurrent ? ' is-current' : ''}`;
      btn.disabled = !isVisited && !isNextUnlockable;

      const labelSpan = document.createElement('span');
      labelSpan.textContent = `${idx + 1}. ${mod.title}`;
      btn.appendChild(labelSpan);

      if (isVisited && !isCurrent) {
        const badge = document.createElement('span');
        badge.setAttribute('aria-label', 'Completed');
        badge.textContent = '✓';
        btn.appendChild(badge);
      }

      btn.addEventListener('click', () => {
        closeModuleDrawer();
        navigateTo(mod.id);
      });

      li.appendChild(btn);
      modulePillList.appendChild(li);
    });
  }

  function renderWelcomeOverview() {
    if (!welcomeOverviewGrid) return;
    welcomeOverviewGrid.replaceChildren();

    MODULES.forEach((mod, idx) => {
      const card = document.createElement('article');
      const visited = state.visitedModules.has(mod.id);
      const canOpen = visited || idx === 0 || state.visitedModules.has(MODULES[idx - 1].id);
      card.className = `overview-card${visited ? ' is-done' : ''}`;

      const top = document.createElement('div');
      top.className = 'overview-top';
      const stepTxt = document.createElement('span');
      stepTxt.textContent = `Step ${idx + 1} of ${MODULES.length}`;
      const statusTxt = document.createElement('span');
      statusTxt.textContent = visited ? '✓ Visited' : canOpen ? 'Ready' : 'Up next';
      top.appendChild(stepTxt);
      top.appendChild(statusTxt);

      const heading = document.createElement('h3');
      heading.textContent = mod.title;

      const desc = document.createElement('p');
      desc.textContent = mod.shortDesc;

      const bodyWrap = document.createElement('div');
      bodyWrap.appendChild(heading);
      bodyWrap.appendChild(desc);

      card.appendChild(top);
      card.appendChild(bodyWrap);

      if (canOpen) {
        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'overview-open-btn';
        openBtn.textContent = visited ? 'Revisit module →' : 'Open module →';
        openBtn.addEventListener('click', () => navigateTo(mod.id));
        card.appendChild(openBtn);
      }

      welcomeOverviewGrid.appendChild(card);
    });
  }

  function mountModuleNavBars() {
    MODULES.forEach((mod, idx) => {
      const pageEl = document.getElementById(`page-${mod.id}`);
      if (!pageEl) return;
      const mount = pageEl.querySelector('[data-nav-mount]');
      if (!mount) return;

      mount.replaceChildren();

      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'btn btn-secondary';
      if (idx === 0) {
        backBtn.textContent = '← Back to Welcome';
        backBtn.addEventListener('click', () => navigateTo('welcome'));
      } else {
        backBtn.textContent = `← Back: ${MODULES[idx - 1].title}`;
        backBtn.addEventListener('click', () => navigateTo(MODULES[idx - 1].id));
      }

      const centerGroup = document.createElement('div');
      centerGroup.className = 'nav-bar-center';
      const homeBtn = document.createElement('button');
      homeBtn.type = 'button';
      homeBtn.className = 'btn btn-earth';
      homeBtn.textContent = 'Home';
      homeBtn.addEventListener('click', () => navigateTo('welcome'));
      centerGroup.appendChild(homeBtn);

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn btn-primary';
      if (idx < MODULES.length - 1) {
        nextBtn.textContent = `Next: ${MODULES[idx + 1].title} →`;
        nextBtn.addEventListener('click', () => navigateTo(MODULES[idx + 1].id));
      } else {
        nextBtn.textContent = 'Return to Welcome Home';
        nextBtn.addEventListener('click', () => navigateTo('welcome'));
      }

      mount.appendChild(backBtn);
      mount.appendChild(centerGroup);
      mount.appendChild(nextBtn);
    });
  }

  function navigateTo(pageId) {
    state.currentPage = pageId;

    const moduleIndex = MODULES.findIndex((m) => m.id === pageId);
    if (moduleIndex !== -1) {
      state.visitedModules.add(pageId);
    }

    pageViews.forEach((section) => {
      const match = section.dataset.page === pageId;
      section.hidden = !match;
      section.classList.toggle('is-active', match);
    });

    if (pageId === 'login') {
      siteHeader.hidden = true;
      progressStrip.hidden = true;
      closeModuleDrawer();
    } else {
      siteHeader.hidden = false;
      userGreetingPill.textContent = `Hi, ${state.displayName}`;
      welcomeUserName.textContent = state.displayName;
      completionUserName.textContent = state.displayName;

      if (moduleIndex !== -1) {
        const mod = MODULES[moduleIndex];
        const percent = Math.round(((moduleIndex + 1) / MODULES.length) * 100);
        progressStrip.hidden = false;
        progressStepLabel.textContent = `Module ${moduleIndex + 1} of ${MODULES.length}`;
        progressModuleTitle.textContent = mod.title;
        progressBarTrack.setAttribute('aria-valuenow', String(percent));
        progressFill.style.width = `${percent}%`;
      } else {
        progressStrip.hidden = true;
      }
    }

    renderModuleDrawer();
    renderWelcomeOverview();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (appMain) {
      appMain.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------------
     Demo Login / Create Account / Continue as Guest
     ------------------------------------------------------------------------ */
  const authForm = document.getElementById('auth-form');
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const switchToRegisterBtn = document.getElementById('switch-to-register-btn');
  const guestBtn = document.getElementById('guest-btn');

  const authHeading = document.getElementById('auth-heading');
  const authSubtitle = document.getElementById('auth-subtitle');
  const authSubmitBtn = document.getElementById('auth-submit-btn');
  const confirmPasswordGroup = document.getElementById('confirm-password-group');
  const authStatus = document.getElementById('auth-status');

  const authName = document.getElementById('auth-name');
  const authEmail = document.getElementById('auth-email');
  const authPassword = document.getElementById('auth-password');
  const authConfirmPassword = document.getElementById('auth-confirm-password');

  const authNameErr = document.getElementById('auth-name-error');
  const authEmailErr = document.getElementById('auth-email-error');
  const authPasswordErr = document.getElementById('auth-password-error');
  const authConfirmErr = document.getElementById('auth-confirm-error');

  function setAuthMode(mode) {
    state.authMode = mode;
    const isRegister = mode === 'register';

    tabLogin.classList.toggle('active', !isRegister);
    tabLogin.setAttribute('aria-selected', String(!isRegister));
    tabRegister.classList.toggle('active', isRegister);
    tabRegister.setAttribute('aria-selected', String(isRegister));

    confirmPasswordGroup.hidden = !isRegister;
    authHeading.textContent = isRegister ? 'Create a Demo Account' : 'Sign In to Start Learning';
    authSubtitle.textContent = isRegister
      ? 'Try creating a temporary demo profile (nothing is saved or stored).'
      : 'Enter any demo name, email, and password below, or continue straight as a guest.';
    authSubmitBtn.textContent = isRegister ? 'Create Account & Continue' : 'Login';
    switchToRegisterBtn.textContent = isRegister ? 'Back to Login' : 'Create Account';

    clearStatus(authStatus);
    setFieldError(authName, authNameErr, '');
    setFieldError(authEmail, authEmailErr, '');
    setFieldError(authPassword, authPasswordErr, '');
    setFieldError(authConfirmPassword, authConfirmErr, '');
  }

  tabLogin.addEventListener('click', () => setAuthMode('login'));
  tabRegister.addEventListener('click', () => setAuthMode('register'));
  switchToRegisterBtn.addEventListener('click', () => {
    setAuthMode(state.authMode === 'login' ? 'register' : 'login');
    authName.focus();
  });

  guestBtn.addEventListener('click', () => {
    state.signedIn = true;
    state.displayName = 'Guest';
    authForm.reset();
    navigateTo('welcome');
  });

  authForm.addEventListener('submit', (event) => {
    event.preventDefault();
    clearStatus(authStatus);

    const nameVal = authName.value.trim();
    const emailVal = authEmail.value.trim();
    const passVal = authPassword.value;
    const confirmVal = authConfirmPassword.value;

    let firstInvalid = null;

    if (!nameVal) {
      setFieldError(authName, authNameErr, 'Please enter your name.');
      firstInvalid = firstInvalid || authName;
    } else {
      setFieldError(authName, authNameErr, '');
    }

    if (!isValidEmail(emailVal)) {
      setFieldError(authEmail, authEmailErr, 'Please enter a valid email address.');
      firstInvalid = firstInvalid || authEmail;
    } else {
      setFieldError(authEmail, authEmailErr, '');
    }

    if (passVal.length < 4) {
      setFieldError(authPassword, authPasswordErr, 'Please enter at least 4 characters (demo only).');
      firstInvalid = firstInvalid || authPassword;
    } else {
      setFieldError(authPassword, authPasswordErr, '');
    }

    if (state.authMode === 'register') {
      if (confirmVal !== passVal || !confirmVal) {
        setFieldError(authConfirmPassword, authConfirmErr, 'Passwords must match.');
        firstInvalid = firstInvalid || authConfirmPassword;
      } else {
        setFieldError(authConfirmPassword, authConfirmErr, '');
      }
    }

    if (firstInvalid) {
      showStatus(authStatus, 'error', 'Please complete the highlighted demo login fields.');
      firstInvalid.focus();
      return;
    }

    // Store display name only in memory; discard password & email immediately
    state.signedIn = true;
    state.displayName = nameVal;
    authForm.reset();
    navigateTo('welcome');
  });

  /* ------------------------------------------------------------------------
     Header & Welcome Controls
     ------------------------------------------------------------------------ */
  document.getElementById('header-home-btn').addEventListener('click', () => {
    closeModuleDrawer();
    navigateTo('welcome');
  });

  document.getElementById('nav-home-btn').addEventListener('click', () => {
    closeModuleDrawer();
    navigateTo('welcome');
  });

  navModulesToggle.addEventListener('click', () => {
    const isHidden = moduleDrawer.hidden;
    moduleDrawer.hidden = !isHidden;
    navModulesToggle.setAttribute('aria-expanded', String(isHidden));
  });

  closeDrawerBtn.addEventListener('click', closeModuleDrawer);

  document.getElementById('start-learning-btn').addEventListener('click', () => {
    navigateTo(MODULES[0].id);
  });

  function resetAllLearningState() {
    state.visitedModules.clear();
    resetQuiz();
    const surplusPreview = document.getElementById('surplus-preview-card');
    if (surplusPreview) surplusPreview.hidden = true;
    clearStatus(document.getElementById('surplus-status'));
    clearStatus(document.getElementById('contact-status'));
  }

  document.getElementById('logout-btn').addEventListener('click', () => {
    state.signedIn = false;
    state.displayName = 'Guest';
    resetAllLearningState();
    setAuthMode('login');
    navigateTo('login');
  });

  /* ------------------------------------------------------------------------
     Module 3: Sample Share Surplus Food Form
     ------------------------------------------------------------------------ */
  const surplusForm = document.getElementById('surplus-form');
  const surplusStatus = document.getElementById('surplus-status');
  const surplusPreviewCard = document.getElementById('surplus-preview-card');
  const surplusPreviewText = document.getElementById('surplus-preview-text');

  if (surplusForm) {
    const typeEl = document.getElementById('surplus-food-type');
    const qtyEl = document.getElementById('surplus-quantity');
    const locEl = document.getElementById('surplus-location');
    const contactEl = document.getElementById('surplus-contact');
    const safetyEl = document.getElementById('surplus-safety-check');

    const typeErr = document.getElementById('surplus-type-error');
    const qtyErr = document.getElementById('surplus-qty-error');
    const locErr = document.getElementById('surplus-loc-error');
    const contactErr = document.getElementById('surplus-contact-error');
    const safetyErr = document.getElementById('surplus-safety-error');

    surplusForm.addEventListener('submit', (event) => {
      event.preventDefault();
      clearStatus(surplusStatus);

      let firstInvalid = null;

      if (!typeEl.value.trim()) {
        setFieldError(typeEl, typeErr, 'Please select a food type.');
        firstInvalid = firstInvalid || typeEl;
      } else {
        setFieldError(typeEl, typeErr, '');
      }

      if (!qtyEl.value.trim()) {
        setFieldError(qtyEl, qtyErr, 'Please enter a sample quantity.');
        firstInvalid = firstInvalid || qtyEl;
      } else {
        setFieldError(qtyEl, qtyErr, '');
      }

      if (!locEl.value.trim()) {
        setFieldError(locEl, locErr, 'Please enter a pickup location.');
        firstInvalid = firstInvalid || locEl;
      } else {
        setFieldError(locEl, locErr, '');
      }

      if (contactEl.value.trim().length < 4) {
        setFieldError(contactEl, contactErr, 'Please enter sample contact details.');
        firstInvalid = firstInvalid || contactEl;
      } else {
        setFieldError(contactEl, contactErr, '');
      }

      if (!safetyEl.checked) {
        setFieldError(
          safetyEl,
          safetyErr,
          'Please acknowledge the food-safety inspection requirement.'
        );
        firstInvalid = firstInvalid || safetyEl;
      } else {
        setFieldError(safetyEl, safetyErr, '');
      }

      if (firstInvalid) {
        showStatus(surplusStatus, 'error', 'Please fill in all required sample fields.');
        firstInvalid.focus();
        return;
      }

      const summary = `${typeEl.value} (${qtyEl.value.trim()}) at ${locEl.value.trim()}. Demo contact: ${contactEl.value.trim()}.`;
      surplusPreviewText.textContent = `${summary} Reminder: A volunteer and community group will inspect food condition under local safety rules before sharing.`;
      surplusPreviewCard.hidden = false;

      showStatus(
        surplusStatus,
        'success',
        'Sample form submitted! No data was stored. Remember: always inspect surplus food carefully according to local food-safety guidance.'
      );
      surplusForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     Module 6: Interactive Role Tips
     ------------------------------------------------------------------------ */
  const roleTips = {
    student: 'Start small: check your school or home lunchbox portions, and help place clean fruit peels into a designated compost bin instead of regular trash.',
    volunteer: 'Bring clean, reusable containers and an insulated bag so rescued produce or bread stays protected during short neighborhood pickups.',
    donor: 'Always check dates, seals, and storage temperatures first, and separate edible items from clean plant scraps meant only for compost.',
    garden: 'Mix mature, earthy-smelling compost into the topsoil around young plantation saplings to help roots retain moisture naturally.'
  };

  const roleButtons = document.querySelectorAll('.chip-btn[data-role]');
  const pledgeOutput = document.getElementById('pledge-output');

  roleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      roleButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tip = roleTips[btn.dataset.role];
      if (pledgeOutput && tip) {
        pledgeOutput.textContent = tip;
      }
    });
  });

  /* ------------------------------------------------------------------------
     Module 8: Knowledge Check Quiz
     ------------------------------------------------------------------------ */
  const QUIZ_ANSWERS = {
    q1: {
      correct: 'b',
      rightMsg: 'Great job! Rescued food must always be inspected for freshness, seals, and safe temperature using local food-safety guidance.',
      wrongMsg: 'Not quite. Never assume food is safe without checking—always inspect freshness, packaging, and temperature under local food-safety rules.'
    },
    q2: {
      correct: 'a',
      rightMsg: 'Correct! Fruit/vegetable peels, coffee grounds, crushed eggshells, and dry leaves break down cleanly into rich compost.',
      wrongMsg: 'Close! Only suitable plant scraps (like fruit/veg peels, coffee grounds, and dry leaves) belong in compost—avoid meat, dairy, oils, and plastics.'
    },
    q3: {
      correct: 'b',
      rightMsg: 'Exactly right! Mature compost enriches soil with gentle nutrients and helps plantations hold moisture for young roots.',
      wrongMsg: 'Good try! Mature compost actually helps plantations by adding organic nutrients and helping soil hold moisture for healthy roots.'
    },
    q4: {
      correct: 'a',
      rightMsg: 'Spot on! Keeping your fridge cold, dating leftovers, and rotating older items forward prevents waste safely.',
      wrongMsg: 'Try again! Safe home habits include refrigerating leftovers promptly, labeling dates, and using older ingredients first.'
    }
  };

  const checkQuizBtn = document.getElementById('check-quiz-btn');
  const resetQuizBtn = document.getElementById('reset-quiz-btn');
  const quizSummary = document.getElementById('quiz-summary');

  function resetQuiz() {
    Object.keys(QUIZ_ANSWERS).forEach((qName) => {
      document.querySelectorAll(`input[name="${qName}"]`).forEach((radio) => {
        radio.checked = false;
      });
      const fb = document.getElementById(`feedback-${qName}`);
      if (fb) {
        fb.className = 'quiz-feedback';
        fb.textContent = '';
      }
    });
    clearStatus(quizSummary);
  }

  if (checkQuizBtn) {
    checkQuizBtn.addEventListener('click', () => {
      let answeredCount = 0;
      let score = 0;

      Object.entries(QUIZ_ANSWERS).forEach(([qName, info]) => {
        const chosen = document.querySelector(`input[name="${qName}"]:checked`);
        const fb = document.getElementById(`feedback-${qName}`);

        if (!chosen) {
          fb.className = 'quiz-feedback is-wrong';
          fb.textContent = 'Please select an answer for this question.';
          return;
        }

        answeredCount += 1;
        if (chosen.value === info.correct) {
          score += 1;
          fb.className = 'quiz-feedback is-correct';
          fb.textContent = info.rightMsg;
        } else {
          fb.className = 'quiz-feedback is-wrong';
          fb.textContent = info.wrongMsg;
        }
      });

      if (answeredCount < 4) {
        showStatus(
          quizSummary,
          'error',
          `You answered ${answeredCount} of 4 questions. Pick an option for every question to see your full score!`
        );
      } else {
        showStatus(
          quizSummary,
          'success',
          `You got ${score} out of 4 right! Feel free to revisit any module or continue to the final Contact & Thank You page.`
        );
      }
    });
  }

  if (resetQuizBtn) {
    resetQuizBtn.addEventListener('click', resetQuiz);
  }

  /* ------------------------------------------------------------------------
     Module 9: Sample Contact Form & Completion Actions
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const contactStatus = document.getElementById('contact-status');

  if (contactForm) {
    const cName = document.getElementById('contact-name');
    const cEmail = document.getElementById('contact-email');
    const cMsg = document.getElementById('contact-message');

    const cNameErr = document.getElementById('contact-name-error');
    const cEmailErr = document.getElementById('contact-email-error');
    const cMsgErr = document.getElementById('contact-message-error');

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      clearStatus(contactStatus);

      let firstInvalid = null;

      if (!cName.value.trim()) {
        setFieldError(cName, cNameErr, 'Please enter your name.');
        firstInvalid = firstInvalid || cName;
      } else {
        setFieldError(cName, cNameErr, '');
      }

      if (!isValidEmail(cEmail.value)) {
        setFieldError(cEmail, cEmailErr, 'Please enter a valid email address.');
        firstInvalid = firstInvalid || cEmail;
      } else {
        setFieldError(cEmail, cEmailErr, '');
      }

      if (cMsg.value.trim().length < 6) {
        setFieldError(cMsg, cMsgErr, 'Please enter a short message.');
        firstInvalid = firstInvalid || cMsg;
      } else {
        setFieldError(cMsg, cMsgErr, '');
      }

      if (firstInvalid) {
        showStatus(contactStatus, 'error', 'Please complete the highlighted fields.');
        firstInvalid.focus();
        return;
      }

      showStatus(
        contactStatus,
        'success',
        `Thank you, ${cName.value.trim()}! Your sample message was validated and previewed (demo only—no personal data was stored).`
      );
      contactForm.reset();
    });
  }

  document.getElementById('review-modules-btn').addEventListener('click', () => {
    navigateTo(MODULES[0].id);
  });

  document.getElementById('start-again-btn').addEventListener('click', () => {
    resetAllLearningState();
    navigateTo('welcome');
  });

  /* ------------------------------------------------------------------------
     Initial Boot
     ------------------------------------------------------------------------ */
  mountModuleNavBars();
  navigateTo('login');
})();

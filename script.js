/**
 * PORTFOLIO JAVASCRIPT - SHREYA SANTOSH PALHADE
 * Static client-side interactivity for GitHub Pages and local preview:
 * - Light / Dark theme toggle persisted in localStorage
 * - Responsive mobile hamburger menu drawer & smooth-scroll navigation
 * - Save as PDF / Print trigger (window.print)
 * - Instant client-side Contact Form validation & confirmation display
 * - Email copy-to-clipboard & Campus 360 architecture modal
 * - Subtle ambient geometric canvas
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initPrintButton();
  initNavigation();
  initContactForm();
  initEmailCopy();
  initCampusModal();
  initAmbientCanvas();
});

/* --------------------------------------------------------------------------
   1. Theme Toggle (Light / Dark saved in localStorage)
   -------------------------------------------------------------------------- */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const htmlRoot = document.documentElement;
  const STORAGE_KEY = 'shreya_portfolio_theme';

  const savedTheme = localStorage.getItem(STORAGE_KEY) || 'light';
  applyTheme(savedTheme, false);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = htmlRoot.getAttribute('data-theme') || 'light';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme, true);
    });
  }

  function applyTheme(theme, notify) {
    htmlRoot.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }

    if (notify) {
      showToast(`Switched to ${theme === 'dark' ? 'Dark' : 'Light'} theme`, 'fa-circle-half-stroke');
    }

    window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
  }
}

/* --------------------------------------------------------------------------
   2. Save as PDF / Print Button
   -------------------------------------------------------------------------- */
function initPrintButton() {
  const printBtn = document.getElementById('print-pdf-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }
}

/* --------------------------------------------------------------------------
   3. Sticky Navigation, Hamburger Menu & Active Section Tracking
   -------------------------------------------------------------------------- */
function initNavigation() {
  const navbarWrapper = document.getElementById('navbar-wrapper');
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener(
    'scroll',
    () => {
      if (window.scrollY > 36) {
        navbarWrapper?.classList.add('scrolled');
      } else {
        navbarWrapper?.classList.remove('scrolled');
      }
    },
    { passive: true }
  );

  function closeMenu() {
    mobileToggle?.classList.remove('active');
    mobileToggle?.setAttribute('aria-expanded', 'false');
    navMenu?.classList.remove('open');
  }

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileToggle.classList.toggle('active');
      navMenu.classList.toggle('open');
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (
        navMenu.classList.contains('open') &&
        !navMenu.contains(event.target) &&
        !mobileToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    {
      root: null,
      rootMargin: '-28% 0px -60% 0px',
      threshold: 0
    }
  );

  sections.forEach((section) => observer.observe(section));
}

/* --------------------------------------------------------------------------
   4. Interactive Contact Form (Name, Email, Message — Instant Confirmation)
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const confirmationBlock = document.getElementById('submission-confirmation');
  const confirmSenderName = document.getElementById('confirm-sender-name');
  const confirmSenderEmail = document.getElementById('confirm-sender-email');
  const confirmPreview = document.getElementById('confirm-message-preview');
  const resetBtn = document.getElementById('reset-form-btn');

  if (!form) return;

  const nameInput = document.getElementById('form-name');
  const emailInput = document.getElementById('form-email');
  const messageInput = document.getElementById('form-message');

  [nameInput, emailInput, messageInput].forEach((input) => {
    if (!input) return;
    input.addEventListener('input', () => {
      input.classList.remove('invalid');
      const err = document.getElementById(`${input.name}-error`);
      if (err) err.classList.remove('visible');
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    let firstInvalid = null;

    if (nameVal.length < 2) {
      markInvalid(nameInput, 'name-error');
      firstInvalid = firstInvalid || nameInput;
    }

    if (!emailRegex.test(emailVal)) {
      markInvalid(emailInput, 'email-error');
      firstInvalid = firstInvalid || emailInput;
    }

    if (messageVal.length < 10) {
      markInvalid(messageInput, 'message-error');
      firstInvalid = firstInvalid || messageInput;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    if (confirmSenderName) confirmSenderName.textContent = nameVal;
    if (confirmSenderEmail) confirmSenderEmail.textContent = emailVal;
    if (confirmPreview) confirmPreview.textContent = `"${messageVal}"`;

    form.hidden = true;
    confirmationBlock.hidden = false;

    showToast('Message confirmed! Thank you for reaching out.', 'fa-circle-check');
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      confirmationBlock.hidden = true;
      form.hidden = false;
      nameInput?.focus();
    });
  }

  function markInvalid(inputElement, errorId) {
    inputElement.classList.add('invalid');
    const err = document.getElementById(errorId);
    if (err) err.classList.add('visible');
  }
}

/* --------------------------------------------------------------------------
   5. Email Copy-to-Clipboard
   -------------------------------------------------------------------------- */
function initEmailCopy() {
  const copyBtn = document.getElementById('copy-email-btn');
  const emailLink = document.getElementById('email-link');

  if (copyBtn && emailLink) {
    copyBtn.addEventListener('click', () => {
      const emailText = emailLink.textContent.trim();
      navigator.clipboard
        .writeText(emailText)
        .then(() => {
          showToast('Email address copied to clipboard!', 'fa-copy');
          copyBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i>';
          setTimeout(() => {
            copyBtn.innerHTML = '<i class="fa-regular fa-copy" aria-hidden="true"></i>';
          }, 2000);
        })
        .catch(() => {
          showToast('Please copy the email address manually.', 'fa-circle-info');
        });
    });
  }
}

/* --------------------------------------------------------------------------
   6. Campus 360 Architecture Modal
   -------------------------------------------------------------------------- */
function initCampusModal() {
  const modal = document.getElementById('campus-modal');
  const openBtn = document.getElementById('open-campus-modal-btn');
  const closeBtn = document.getElementById('modal-close');
  const dismissBtn = document.getElementById('modal-dismiss-btn');

  function openModal() {
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  window.openCampusModal = openModal;

  openBtn?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  dismissBtn?.addEventListener('click', closeModal);

  modal?.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal?.classList.contains('open')) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   7. Toast Notifications
   -------------------------------------------------------------------------- */
function showToast(message, iconClass = 'fa-circle-info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';

  const icon = document.createElement('i');
  icon.className = `fa-solid ${iconClass}`;
  icon.setAttribute('aria-hidden', 'true');

  const text = document.createElement('span');
  text.textContent = message;

  toast.append(icon, text);
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(40px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* --------------------------------------------------------------------------
   8. Ambient Geometric Canvas
   -------------------------------------------------------------------------- */
function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let particles = [];

  function getThemeColors() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      particleColor: isDark ? 'rgba(252, 163, 17, 0.45)' : 'rgba(20, 33, 61, 0.22)',
      lineColor: isDark ? 'rgba(252, 163, 17, 0.09)' : 'rgba(20, 33, 61, 0.06)',
      nodeCount: Math.min(Math.floor(window.innerWidth / 36), 42)
    };
  }

  function createParticles() {
    const { nodeCount } = getThemeColors();
    particles = [];
    for (let i = 0; i < nodeCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1.2
      });
    }
  }

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    createParticles();
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    const { particleColor, lineColor } = getThemeColors();

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);

        if (dist < 130) {
          ctx.beginPath();
          ctx.strokeStyle = lineColor;
          ctx.lineWidth = 1 - dist / 130;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = particleColor;
      ctx.fill();
    }

    requestAnimationFrame(render);
  }

  window.addEventListener('resize', resize);
  resize();
  render();
}

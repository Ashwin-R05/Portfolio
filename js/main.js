(function () {
  'use strict';

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = motionQuery.matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const header = document.getElementById('site-header');
  const heroLayer = document.getElementById('hero');
  const heroInner = document.querySelector('.hero-inner');
  const heroSpacer = document.querySelector('.hero-spacer');
  const headerOffset = header ? header.offsetHeight : 72;

  window.__heroState = { progress: 0 };

  /* Smooth scrolling and scroll-triggered motion */
  let lenis = null;
  const hasGsap = Boolean(window.gsap && window.ScrollTrigger);

  if (!prefersReducedMotion && window.Lenis) {
    lenis = new window.Lenis({
      autoRaf: false,
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
      touchMultiplier: 1.25
    });
  }

  if (hasGsap) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  if (lenis) {
    if (hasGsap) {
      lenis.on('scroll', window.ScrollTrigger.update);
      const updateLenis = (time) => lenis.raf(time * 1000);
      window.gsap.ticker.add(updateLenis);
      window.gsap.ticker.lagSmoothing(0);

      window.addEventListener('pagehide', (event) => {
        if (!event.persisted) {
          window.gsap.ticker.remove(updateLenis);
          lenis.destroy();
        }
      });
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  if (hasGsap && !prefersReducedMotion) {
    const heroIntro = document.querySelectorAll(
      '.hero-eyebrow, .hero-title, .hero-terminal, .hero-chips, .hero-actions'
    );

    window.gsap.fromTo(
      heroIntro,
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.09,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility'
      }
    );

    window.gsap.utils.toArray('[data-reveal]').forEach((element) => {
      window.gsap.fromTo(
        element,
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            once: true
          },
          onComplete: () => {
            window.gsap.set(element, { clearProps: 'transform,opacity,visibility' });
          }
        }
      );
    });

    if (heroLayer && heroInner && heroSpacer) {
      window.gsap.to(heroInner, {
        y: -80,
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSpacer,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            window.__heroState.progress = self.progress;
            heroLayer.classList.toggle('is-hidden', self.progress >= 1);
          },
          onLeave: () => heroLayer.classList.add('is-hidden'),
          onEnterBack: () => heroLayer.classList.remove('is-hidden')
        }
      });
    }

    window.addEventListener('load', () => window.ScrollTrigger.refresh(), { once: true });
  }

  /* Anchor navigation keeps native fallbacks and works with Lenis. */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;

      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      header?.classList.remove('header-hidden');

      if (hash === '#hero') {
        if (lenis) lenis.scrollTo(0, { duration: 1.1 });
        else window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        return;
      }

      if (lenis) {
        lenis.scrollTo(target, { offset: -headerOffset + 1, duration: 1.1 });
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY - headerOffset + 1;
        window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  /* Header direction and active section state. */
  let previousScrollY = window.scrollY;
  let scrollTicking = false;

  function updateOnScroll() {
    const currentScrollY = window.scrollY;
    const delta = currentScrollY - previousScrollY;

    if (header) {
      if (currentScrollY < 120 || delta < -3) {
        header.classList.remove('header-hidden');
      } else if (delta > 3) {
        header.classList.add('header-hidden');
      }
    }

    previousScrollY = currentScrollY;
    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateOnScroll);
    }
  }, { passive: true });

  const navLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          const isActive = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', isActive);
          if (isActive) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });

    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* Typing terminal uses a single timer chain and rests for reduced motion. */
  const typedElement = document.getElementById('typed-text');
  const phrases = [
    'Architecting Zero-Trust Cloud & IAM Guardrails',
    'Post-Quantum Auth Prototyping (Dilithium ML-DSA-44)',
    'BGP Routing Security Research (SDRTA Taxonomy)',
    'Hardening Full-Stack Deployments from Commit to Cloud',
    'DevSecOps · AppSec · Network Vulnerability Mitigation'
  ];

  if (typedElement) {
    if (prefersReducedMotion) {
      typedElement.textContent = phrases[0];
    } else {
      let phraseIndex = 0;
      let characterIndex = 0;
      let deleting = false;

      const typeNext = () => {
        const phrase = phrases[phraseIndex];
        let delay = deleting ? 24 : 48;

        if (!deleting) {
          characterIndex += 1;
          typedElement.textContent = phrase.slice(0, characterIndex);

          if (characterIndex === phrase.length) {
            deleting = true;
            delay = 1800;
          }
        } else {
          characterIndex -= 1;
          typedElement.textContent = phrase.slice(0, characterIndex);

          if (characterIndex === 0) {
            deleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            delay = 350;
          }
        }

        window.setTimeout(typeNext, delay);
      };

      typedElement.textContent = '';
      window.setTimeout(typeNext, 700);
    }
  }

  /* Clipboard feedback with a non-secure-context fallback. */
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('show');
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function legacyCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    return copied;
  }

  async function copyEmail() {
    const email = 'ashwinindira05@gmail.com';

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else if (!legacyCopy(email)) {
        throw new Error('Copy command unavailable');
      }
      showToast(`EMAIL COPIED: ${email}`);
    } catch {
      showToast(`COPY FAILED — EMAIL: ${email}`);
    }
  }

  document.querySelectorAll('[data-copy-email]').forEach((button) => {
    button.addEventListener('click', copyEmail);
  });

  /* Project rail: mouse dragging, touch-native scrolling and bounded wheel movement. */
  const workScroll = document.getElementById('work-scroll');

  if (workScroll) {
    let activePointer = null;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let didDrag = false;
    let suppressClick = false;

    workScroll.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      activePointer = event.pointerId;
      dragStartX = event.clientX;
      dragStartScroll = workScroll.scrollLeft;
      didDrag = false;
    });

    workScroll.addEventListener('pointermove', (event) => {
      if (event.pointerId !== activePointer) return;
      const distance = event.clientX - dragStartX;

      if (!didDrag && Math.abs(distance) > 5) {
        didDrag = true;
        workScroll.classList.add('dragging');
        workScroll.setPointerCapture(activePointer);
      }

      if (didDrag) {
        event.preventDefault();
        workScroll.scrollLeft = dragStartScroll - distance;
      }
    });

    const finishDrag = (event) => {
      if (event.pointerId !== activePointer) return;
      if (workScroll.hasPointerCapture(activePointer)) {
        workScroll.releasePointerCapture(activePointer);
      }
      suppressClick = didDrag;
      activePointer = null;
      didDrag = false;
      workScroll.classList.remove('dragging');
    };

    workScroll.addEventListener('pointerup', finishDrag);
    workScroll.addEventListener('pointercancel', finishDrag);
    workScroll.addEventListener('click', (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }, true);
    workScroll.addEventListener('dragstart', (event) => event.preventDefault());

    workScroll.addEventListener('wheel', (event) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      const maxScroll = workScroll.scrollWidth - workScroll.clientWidth;
      const nextScroll = Math.max(0, Math.min(maxScroll, workScroll.scrollLeft + event.deltaY));

      if (Math.abs(nextScroll - workScroll.scrollLeft) > 0.5) {
        event.preventDefault();
        event.stopPropagation();
        workScroll.scrollLeft = nextScroll;
      }
    }, { passive: false });
  }

  /* Subtle custom cursor on precise pointers only. */
  const cursor = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursor-dot');

  if (cursor && cursorDot && finePointer && !prefersReducedMotion) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;
    let cursorVisible = false;

    cursor.style.opacity = '0';
    cursorDot.style.opacity = '0';

    document.addEventListener('mousemove', (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;

      if (!cursorVisible) {
        cursorVisible = true;
        cursor.style.opacity = '1';
        cursorDot.style.opacity = '1';
      }
    }, { passive: true });

    const animateCursor = () => {
      cursorX += (mouseX - cursorX) * 0.18;
      cursorY += (mouseY - cursorY) * 0.18;
      cursor.style.left = `${cursorX}px`;
      cursor.style.top = `${cursorY}px`;
      requestAnimationFrame(animateCursor);
    };
    requestAnimationFrame(animateCursor);

    document.querySelectorAll('a, button, .project-card, .exp-card').forEach((element) => {
      element.addEventListener('mouseenter', () => cursor.classList.add('hover'));
      element.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });

    document.documentElement.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
      cursorDot.style.opacity = '0';
      cursorVisible = false;
    });
  } else {
    if (cursor) cursor.hidden = true;
    if (cursorDot) cursorDot.hidden = true;
  }
})();

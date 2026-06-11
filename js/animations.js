import { $, $$, throttle } from './utils.js';

class AnimationManager {
  constructor() {
    this.scrollRevealElements = [];
    this.parallaxElements = [];
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    this.setupScrollReveal();
    this.setupParallax();
    this.setupPageTransitions();
    this.setupNavigationScroll();
    this.initialized = true;
  }

  setupScrollReveal() {
    this.scrollRevealElements = $$('.scroll-reveal');
    
    this.scrollRevealElements.forEach(el => {
      el.classList.add('revealing');
    });
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.classList.add('revealed');
              entry.target.classList.remove('revealing');
            }, index * 100);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    this.scrollRevealElements.forEach(el => observer.observe(el));
  }

  setupParallax() {
    this.parallaxElements = $$('.parallax-bg');
    
    if (this.parallaxElements.length === 0) return;

    const handleParallax = throttle(() => {
      const scrollY = window.pageYOffset;
      
      this.parallaxElements.forEach(el => {
        const speed = parseFloat(el.dataset.speed) || 0.5;
        const rect = el.parentElement.getBoundingClientRect();
        const visible = rect.top < window.innerHeight && rect.bottom > 0;
        
        if (visible) {
          const offset = scrollY * speed;
          el.style.transform = `translate3d(0, ${offset}px, 0)`;
        }
      });
    }, 16);

    window.addEventListener('scroll', handleParallax, { passive: true });
  }

  setupPageTransitions() {
    const transitionEl = $('.page-transition');
    if (!transitionEl) return;

    document.body.classList.add('page-ready');

    document.querySelectorAll('a[href^="http"], a[href^="/"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href.startsWith('#') || link.target === '_blank') return;
        
        e.preventDefault();
        transitionEl.classList.add('active');
        
        setTimeout(() => {
          window.location.href = href;
        }, 300);
      });
    });
  }

  setupNavigationScroll() {
    const nav = $('.page-nav');
    if (!nav) return;

    const handleNavScroll = throttle(() => {
      if (window.scrollY > 50) {
        nav.classList.remove('page-nav--transparent');
        nav.classList.add('page-nav--white');
      } else {
        nav.classList.add('page-nav--transparent');
        nav.classList.remove('page-nav--white');
      }
    }, 16);

    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();
  }

  revealHero() {
    const hero = $('.hero');
    if (hero) {
      hero.classList.add('animate-in');
    }
  }

  animateStaggered(container, selector = '.card', delay = 100) {
    const items = $$(selector, container);
    items.forEach((item, index) => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(30px)';
      item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      
      setTimeout(() => {
        item.style.opacity = '1';
        item.style.transform = 'translateY(0)';
      }, index * delay);
    });
  }

  fadeIn(element, duration = 400) {
    element.style.transition = `opacity ${duration}ms ease`;
    element.style.opacity = '0';
    
    requestAnimationFrame(() => {
      element.style.opacity = '1';
    });
  }

  fadeOut(element, duration = 400) {
    element.style.transition = `opacity ${duration}ms ease`;
    element.style.opacity = '1';
    
    requestAnimationFrame(() => {
      element.style.opacity = '0';
    });
  }

  slideIn(element, direction = 'left', duration = 400) {
    const transforms = {
      left: 'translateX(-30px)',
      right: 'translateX(30px)',
      up: 'translateY(30px)',
      down: 'translateY(-30px)'
    };
    
    element.style.transition = `opacity ${duration}ms ease, transform ${duration}ms ease`;
    element.style.opacity = '0';
    element.style.transform = transforms[direction];
    
    requestAnimationFrame(() => {
      element.style.opacity = '1';
      element.style.transform = 'translate(0)';
    });
  }
}

const animations = new AnimationManager();

function initAnimations() {
  animations.init();
  animations.revealHero();
}

function setupLazyLoading() {
  const images = $$('img[loading="lazy"]');
  if (images.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src || img.src;
          observer.unobserve(img);
        }
      });
    },
    { rootMargin: '100px' }
  );

  images.forEach(img => observer.observe(img));
}

function setupMobileNav() {
  const toggle = $('.page-nav__toggle');
  const mobileNav = $('.page-nav__mobile');
  const html = document.documentElement;
  
  if (!toggle || !mobileNav) {
    return;
  }

  let isTouchEvent = false;
  let lastToggleTime = 0;

  const toggleMenu = () => {
    const now = Date.now();
    if (now - lastToggleTime < 300) {
      return;
    }
    lastToggleTime = now;
    
    const isActive = mobileNav.classList.toggle('active');
    toggle.classList.toggle('active');
    
    if (isActive) {
      html.style.overflow = 'hidden';
      html.style.position = 'fixed';
      html.style.width = '100%';
    } else {
      html.style.overflow = '';
      html.style.position = '';
      html.style.width = '';
    }
  };

  const handleTouchStart = (e) => {
    isTouchEvent = true;
    toggleMenu();
  };

  const handleClick = (e) => {
    if (isTouchEvent) {
      isTouchEvent = false;
      return;
    }
    toggleMenu();
  };

  toggle.addEventListener('click', handleClick);
  toggle.addEventListener('touchstart', handleTouchStart, { passive: true });

  $$('.page-nav__mobile-btn', mobileNav).forEach(btn => {
    btn.addEventListener('click', () => {
      const href = btn.getAttribute('data-href');
      if (href) {
        window.location.href = href;
      }
      mobileNav.classList.remove('active');
      toggle.classList.remove('active');
      html.style.overflow = '';
      html.style.position = '';
      html.style.width = '';
    });
    
    btn.addEventListener('touchstart', () => {
      btn.style.transform = 'scale(0.98)';
    }, { passive: true });
    
    btn.addEventListener('touchend', () => {
      btn.style.transform = '';
    }, { passive: true });
  });
}

function setupTouchOptimizations() {
  const touchableElements = $$('a, button, .btn, .card, .tag');
  
  touchableElements.forEach(el => {
    el.style.touchAction = 'manipulation';
    el.style.webkitTapHighlightColor = 'transparent';
  });
}

function setupViewportMeta() {
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport) {
    viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover');
  }
}

function handleOrientationChange() {
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      window.scrollTo(0, 0);
    }, 100);
  });
}

export { initAnimations, setupLazyLoading, setupMobileNav, setupTouchOptimizations, setupViewportMeta, handleOrientationChange, animations };

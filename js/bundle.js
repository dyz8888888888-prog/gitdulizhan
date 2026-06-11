// ==================== UTILITY FUNCTIONS ====================

function $(selector, context = document) {
  return context.querySelector(selector);
}

function $$(selector, context = document) {
  return Array.from(context.querySelectorAll(selector));
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function throttle(func, limit) {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validateRequired(value) {
  return value !== null && value.trim().length > 0;
}

function validateMinLength(value, min) {
  return value && value.length >= min;
}

function showError(input, message) {
  input.classList.add('input--error');
  const errorEl = document.createElement('span');
  errorEl.className = 'input-error-message';
  errorEl.textContent = message;
  
  const existingError = input.parentNode.querySelector('.input-error-message');
  if (existingError) {
    existingError.remove();
  }
  
  input.parentNode.appendChild(errorEl);
}

function clearError(input) {
  input.classList.remove('input--error');
  const errorEl = input.parentNode.querySelector('.input-error-message');
  if (errorEl) {
    errorEl.remove();
  }
}

function formatPrice(price) {
  return price;
}

function getUrlParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

function setUrlParam(param, value) {
  const url = new URL(window.location);
  if (value) {
    url.searchParams.set(param, value);
  } else {
    url.searchParams.delete(param);
  }
  window.history.pushState({}, '', url);
}

function scrollToElement(element, offset = 0) {
  const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
  window.scrollTo({ top, behavior: 'smooth' });
}

function isInViewport(element) {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

function preloadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function revealCards(container, selector = '.card', delay = 100) {
  requestAnimationFrame(() => {
    const cards = $$(selector, container);
    cards.forEach((card) => {
      card.classList.add('revealing');
    });
    cards.forEach((card, index) => {
      setTimeout(() => {
        card.classList.add('revealed');
        card.classList.remove('revealing');
      }, index * delay);
    });
  });
}

function autoResizeElement(element, options = {}) {
  const defaults = {
    maxWidth: null,
    maxHeight: null,
    minWidth: null,
    minHeight: null,
    padding: 0,
    animate: true,
    animationDuration: 300,
    debounceDelay: 150
  };

  const config = { ...defaults, ...options };

  const resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      requestAnimationFrame(() => {
        resizeElement(entry.target);
      });
    }
  });

  const resizeElement = (el) => {
    const contentRect = el.getBoundingClientRect();
    let newWidth = contentRect.width;
    let newHeight = contentRect.height;

    if (config.maxWidth !== null && newWidth > config.maxWidth) {
      newWidth = config.maxWidth;
    }
    if (config.maxHeight !== null && newHeight > config.maxHeight) {
      newHeight = config.maxHeight;
    }
    if (config.minWidth !== null && newWidth < config.minWidth) {
      newWidth = config.minWidth;
    }
    if (config.minHeight !== null && newHeight < config.minHeight) {
      newHeight = config.minHeight;
    }

    const computedStyle = window.getComputedStyle(el);
    const paddingLeft = parseFloat(computedStyle.paddingLeft) || 0;
    const paddingRight = parseFloat(computedStyle.paddingRight) || 0;
    const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
    const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0;

    const contentWidth = newWidth - paddingLeft - paddingRight - config.padding * 2;
    const contentHeight = newHeight - paddingTop - paddingBottom - config.padding * 2;

    if (config.animate) {
      el.style.transition = `width ${config.animationDuration}ms ease, height ${config.animationDuration}ms ease`;
    }

    el.style.width = `${newWidth}px`;
    el.style.height = `${newHeight}px`;

    el.style.setProperty('--content-width', `${contentWidth}px`);
    el.style.setProperty('--content-height', `${contentHeight}px`);
  };

  const debouncedResize = debounce(() => {
    if (element.isConnected) {
      resizeElement(element);
    }
  }, config.debounceDelay);

  if (element) {
    resizeObserver.observe(element);
    window.addEventListener('resize', debouncedResize);
    window.addEventListener('orientationchange', debouncedResize);

    resizeElement(element);
  }

  return {
    destroy: () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', debouncedResize);
      window.removeEventListener('orientationchange', debouncedResize);
    },
    update: () => {
      if (element.isConnected) {
        resizeElement(element);
      }
    }
  };
}

function autoResizeBackgroundImage(element) {
  if (!element) return;

  const getMobileBackgroundSize = (parentWidth, parentHeight, imgWidth, imgHeight) => {
    const imgAspectRatio = imgWidth / imgHeight;
    const parentAspectRatio = parentWidth / parentHeight;
    
    if (parentWidth <= 320) {
      return '85%';
    } else if (parentWidth <= 428) {
      return '90%';
    } else if (parentWidth <= 480) {
      return 'contain';
    } else if (parentWidth <= 768) {
      return 'contain';
    }
    
    if (parentAspectRatio > imgAspectRatio) {
      return 'auto 100%';
    } else {
      return '100% auto';
    }
  };

  const syncWithParent = () => {
    const parent = element.parentElement;
    if (!parent) return;

    const parentRect = parent.getBoundingClientRect();
    const parentWidth = parentRect.width;
    const parentHeight = parentRect.height;

    const img = new Image();
    img.onload = () => {
      const backgroundSize = getMobileBackgroundSize(parentWidth, parentHeight, img.width, img.height);
      element.style.backgroundSize = backgroundSize;
    };
    img.src = '/1.1.png';
  };

  const debouncedSync = debounce(syncWithParent, 100);

  syncWithParent();
  window.addEventListener('resize', debouncedSync);
  window.addEventListener('orientationchange', debouncedSync);

  return {
    destroy: () => {
      window.removeEventListener('resize', debouncedSync);
      window.removeEventListener('orientationchange', debouncedSync);
    }
  };
}

function getImagePixelDimensions(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.width,
        height: img.height,
        aspectRatio: img.width / img.height
      });
    };
    img.onerror = reject;
    img.src = src;
  });
}

async function syncImageHeight(sourceSelector, targetSelector) {
  const sourceElement = document.querySelector(sourceSelector);
  const targetElement = document.querySelector(targetSelector);

  if (!sourceElement || !targetElement) {
    console.warn('Source or target element not found');
    return;
  }

  const computedStyle = window.getComputedStyle(sourceElement);
  const backgroundImage = computedStyle.backgroundImage;
  
  const match = backgroundImage.match(/url\(["']?([^"']+)["']?\)/);
  if (!match) {
    console.warn('No background image found on source element');
    return;
  }

  const imageUrl = match[1];
  
  try {
    const dimensions = await getImagePixelDimensions(imageUrl);
    
    const parentRect = targetElement.parentElement.getBoundingClientRect();
    const parentHeight = parentRect.height;
    
    let targetHeight = dimensions.height;
    
    if (targetHeight > parentHeight) {
      targetHeight = parentHeight;
    }
    
    targetElement.style.height = `${targetHeight}px`;
    targetElement.style.minHeight = `${targetHeight}px`;
    
    console.log(`Image pixel dimensions: ${dimensions.width} x ${dimensions.height}`);
    console.log(`Target element height set to: ${targetHeight}px`);
    
    return {
      originalHeight: dimensions.height,
      appliedHeight: targetHeight,
      aspectRatio: dimensions.aspectRatio
    };
  } catch (error) {
    console.error('Error syncing image height:', error);
    return null;
  }
}

function syncSectionHeightWithDiv(divSelector, sectionSelector, options = {}) {
  const {
    minHeight = 200,
    maxHeight = null,
    debounceDelay = 100,
    syncOnLoad = true,
    syncOnResize = true
  } = options;

  const divElement = document.querySelector(divSelector);
  const sectionElement = document.querySelector(sectionSelector);

  if (!divElement || !sectionElement) {
    console.warn('Div or section element not found');
    return { destroy: () => {} };
  }

  const isElementVisible = (element) => {
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden';
  };

  const isElementLoaded = (element) => {
    return element && element.isConnected;
  };

  const syncHeight = () => {
    if (!isElementLoaded(divElement) || !isElementLoaded(sectionElement)) {
      console.warn('One or both elements are not loaded');
      return;
    }

    if (!isElementVisible(divElement)) {
      console.warn('Div element is not visible');
      return;
    }

    try {
      const divRect = divElement.getBoundingClientRect();
      let divHeight = divRect.height;

      const divComputedStyle = window.getComputedStyle(divElement);
      const divPaddingTop = parseFloat(divComputedStyle.paddingTop) || 0;
      const divPaddingBottom = parseFloat(divComputedStyle.paddingBottom) || 0;

      const sectionComputedStyle = window.getComputedStyle(sectionElement);
      const sectionPaddingTop = parseFloat(sectionComputedStyle.paddingTop) || 0;
      const sectionPaddingBottom = parseFloat(sectionComputedStyle.paddingBottom) || 0;

      let targetHeight = divHeight + divPaddingTop + divPaddingBottom;

      if (maxHeight !== null && targetHeight > maxHeight) {
        targetHeight = maxHeight;
      }

      if (targetHeight < minHeight) {
        targetHeight = minHeight;
      }

      sectionElement.style.minHeight = `${targetHeight}px`;
      sectionElement.style.height = 'auto';

      console.log(`Section height synced with div: ${targetHeight}px`);
      console.log(`Div height: ${divHeight}px`);

      return {
        divHeight: divHeight,
        appliedSectionHeight: targetHeight,
        minHeight: minHeight,
        maxHeight: maxHeight
      };
    } catch (error) {
      console.error('Error syncing section height with div:', error);
      return null;
    }
  };

  const debouncedSyncHeight = debounce(syncHeight, debounceDelay);

  let resizeObserver = null;

  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === divElement) {
          debouncedSyncHeight();
        }
      }
    });

    resizeObserver.observe(divElement);
  } else {
    console.warn('ResizeObserver not supported, falling back to window resize');
    window.addEventListener('resize', debouncedSyncHeight);
  }

  if (syncOnLoad) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        requestAnimationFrame(syncHeight);
      });
    } else {
      requestAnimationFrame(syncHeight);
    }
  }

  if (syncOnResize && !resizeObserver) {
    window.addEventListener('resize', debouncedSyncHeight);
  }

  return {
    sync: syncHeight,
    destroy: () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', debouncedSyncHeight);
    },
    update: () => {
      syncHeight();
    }
  };
}

async function syncSectionHeightWithImage(imageSelector, sectionSelector) {
  const imageElement = document.querySelector(imageSelector);
  const sectionElement = document.querySelector(sectionSelector);

  if (!imageElement || !sectionElement) {
    console.warn('Image or section element not found');
    return;
  }

  const computedStyle = window.getComputedStyle(imageElement);
  const backgroundImage = computedStyle.backgroundImage;
  
  const match = backgroundImage.match(/url\(["']?([^"']+)["']?\)/);
  if (!match) {
    console.warn('No background image found on image element');
    return;
  }

  const imageUrl = match[1];
  
  try {
    const dimensions = await getImagePixelDimensions(imageUrl);
    
    const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
    const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0;
    
    const contentElement = sectionElement.querySelector('.hero__content');
    let contentHeight = 0;
    if (contentElement) {
      const contentRect = contentElement.getBoundingClientRect();
      contentHeight = contentRect.height;
    }
    
    const requiredSectionHeight = Math.max(dimensions.height + paddingTop + paddingBottom, contentHeight);
    
    const windowHeight = window.innerHeight;
    const navHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 80;
    const maxSectionHeight = windowHeight - navHeight - 40;
    
    let finalHeight = Math.min(requiredSectionHeight, maxSectionHeight);
    
    if (window.innerWidth <= 768) {
      finalHeight = Math.max(finalHeight, window.innerHeight * 0.6);
    }
    
    sectionElement.style.minHeight = `${finalHeight}px`;
    
    console.log(`Section height synced with image: ${finalHeight}px`);
    console.log(`Image dimensions: ${dimensions.width} x ${dimensions.height}`);
    console.log(`Content height: ${contentHeight}px`);
    
    return {
      imageHeight: dimensions.height,
      contentHeight: contentHeight,
      appliedSectionHeight: finalHeight,
      aspectRatio: dimensions.aspectRatio
    };
  } catch (error) {
    console.error('Error syncing section height with image:', error);
    return null;
  }
}

function setupSectionHeightSync(childSelector, parentSelector) {
  const childElement = document.querySelector(childSelector);
  const parentElement = document.querySelector(parentSelector);

  if (!childElement || !parentElement) {
    console.warn('Child or parent element not found for height sync');
    return null;
  }

  const updateParentHeight = () => {
    const childRect = childElement.getBoundingClientRect();
    const childHeight = childRect.height;
    
    const parentStyle = window.getComputedStyle(parentElement);
    const parentPaddingTop = parseFloat(parentStyle.paddingTop) || 0;
    const parentPaddingBottom = parseFloat(parentStyle.paddingBottom) || 0;
    
    const contentElement = parentElement.querySelector('.hero__content');
    let contentHeight = 0;
    if (contentElement) {
      const contentRect = contentElement.getBoundingClientRect();
      contentHeight = contentRect.height;
    }
    
    const requiredHeight = Math.max(childHeight, contentHeight);
    const minHeight = Math.max(requiredHeight + parentPaddingTop + parentPaddingBottom, 400);
    
    parentElement.style.minHeight = `${minHeight}px`;
    
    console.log(`Section height updated: ${minHeight}px (child: ${childHeight}px, content: ${contentHeight}px)`);
  };

  let resizeObserver = null;
  
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === childElement) {
          debounce(() => updateParentHeight(), 50)();
        }
      }
    });
    
    resizeObserver.observe(childElement);
    
    const contentElement = parentElement.querySelector('.hero__content');
    if (contentElement) {
      resizeObserver.observe(contentElement);
    }
  } else {
    const debouncedUpdate = debounce(updateParentHeight, 150);
    window.addEventListener('resize', debouncedUpdate);
    
    const mutationObserver = new MutationObserver((mutations) => {
      let shouldUpdate = false;
      for (const mutation of mutations) {
        if (mutation.type === 'childList' || mutation.type === 'attributes') {
          shouldUpdate = true;
          break;
        }
      }
      if (shouldUpdate) {
        debouncedUpdate();
      }
    });
    
    mutationObserver.observe(childElement, {
      childList: true,
      subtree: true,
      attributes: true
    });
    
    return {
      destroy: () => {
        window.removeEventListener('resize', debouncedUpdate);
        mutationObserver.disconnect();
      }
    };
  }

  const handleOrientationChange = debounce(updateParentHeight, 200);
  window.addEventListener('orientationchange', handleOrientationChange);

  updateParentHeight();

  return {
    destroy: () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('orientationchange', handleOrientationChange);
    },
    update: updateParentHeight
  };
}

function syncElementHeights(sourceSelector, targetSelector) {
  const sourceElement = document.querySelector(sourceSelector);
  const targetElement = document.querySelector(targetSelector);

  if (!sourceElement || !targetElement) {
    console.warn('Source or target element not found for height sync');
    return;
  }

  const updateHeight = () => {
    requestAnimationFrame(() => {
      const sourceRect = sourceElement.getBoundingClientRect();
      const sourceHeight = sourceRect.height;
      
      const computedStyle = window.getComputedStyle(sourceElement);
      const marginTop = parseFloat(computedStyle.marginTop) || 0;
      const marginBottom = parseFloat(computedStyle.marginBottom) || 0;
      
      const targetComputed = window.getComputedStyle(targetElement);
      const targetPaddingTop = parseFloat(targetComputed.paddingTop) || 0;
      const targetPaddingBottom = parseFloat(targetComputed.paddingBottom) || 0;
      
      let targetHeight = sourceHeight + marginTop + marginBottom;
      
      targetElement.style.minHeight = `${targetHeight}px`;
      targetElement.style.height = `${targetHeight}px`;
      
      console.log(`Height sync: source=${sourceHeight}px, target=${targetHeight}px`);
    });
  };

  let resizeObserver = null;
  
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === sourceElement) {
          updateHeight();
        }
      }
    });
    resizeObserver.observe(sourceElement);
  }

  const debouncedUpdate = debounce(updateHeight, 50);
  
  window.addEventListener('resize', debouncedUpdate);
  window.addEventListener('orientationchange', debouncedUpdate);

  updateHeight();

  return {
    destroy: () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', debouncedUpdate);
      window.removeEventListener('orientationchange', debouncedUpdate);
    },
    update: updateHeight
  };
}

// ==================== DATA FUNCTIONS ====================

// Product data for the main page
const products = [
  { id: 1, name: 'Floor Grating', tagline: 'Premium drainage solution for car wash facilities', price: '$45.00', image: '1.2.0.png', category: 'flooring' },
  { id: 2, name: 'Floor Grating Pro', tagline: 'Heavy-duty industrial grade flooring system', price: '$65.00', image: '1.2.1.png', category: 'flooring' },
  { id: 3, name: 'Drainage Channel', tagline: 'Efficient water management system', price: '$35.00', image: '2.1.0.png', category: 'drainage' },
  { id: 4, name: 'Channel Grating', tagline: 'Commercial drainage solution', price: '$55.00', image: '2.1.1.png', category: 'drainage' },
  { id: 5, name: 'Cover Plate', tagline: 'Secure and functional access cover', price: '$25.00', image: '2.1.2.png', category: 'accessories' },
  { id: 6, name: 'Channel End Cap', tagline: 'Sealed channel termination', price: '$15.00', image: '2.1.3.png', category: 'accessories' }
];

const categories = [
  { id: 'all', name: 'All Products' },
  { id: 'flooring', name: 'Floor Grating' },
  { id: 'drainage', name: 'Drainage' },
  { id: 'accessories', name: 'Accessories' }
];

function getCategories() {
  return categories;
}

function getProductsByCategory(categoryId) {
  if (categoryId === 'all') {
    return products;
  }
  return products.filter(product => product.category === categoryId);
}

function getProductById(productId) {
  return products.find(product => product.id === productId);
}

function getRelatedProducts(productId, limit = 3) {
  const product = getProductById(productId);
  if (!product) return [];
  
  return products
    .filter(p => p.id !== productId && p.category === product.category)
    .slice(0, limit);
}

// ==================== ANIMATION FUNCTIONS ====================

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
    this.scrollRevealElements = $$( '.scroll-reveal');
    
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
    this.parallaxElements = $$( '.parallax-bg');
    
    if (this.parallaxElements.length === 0) return;

    const handleParallax = () => {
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
    };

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

    const handleNavScroll = () => {
      if (window.scrollY > 50) {
        nav.classList.remove('page-nav--transparent');
        nav.classList.add('page-nav--white');
      } else {
        nav.classList.add('page-nav--transparent');
        nav.classList.remove('page-nav--white');
      }
    };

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
  images.forEach(img => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            img.src = img.dataset.src || img.src;
            observer.unobserve(img);
          }
        });
      },
      { rootMargin: '100px' }
    );
    observer.observe(img);
  });
}

function setupMobileNav() {
  const toggle = $('.page-nav__toggle');
  const mobileNav = $('.page-nav__mobile');
  const html = document.documentElement;
  
  console.log('=== Mobile Nav Setup ===');
  console.log('Toggle button found:', !!toggle);
  console.log('Mobile nav found:', !!mobileNav);
  
  if (!toggle || !mobileNav) {
    console.log('Mobile nav elements not found, exiting');
    return;
  }

  let isTouchEvent = false;
  let lastToggleTime = 0;

  const toggleMenu = () => {
    const now = Date.now();
    if (now - lastToggleTime < 300) {
      console.log('Toggle ignored due to debounce');
      return;
    }
    lastToggleTime = now;
    
    console.log('Toggle menu triggered');
    console.log('mobileNav element:', mobileNav);
    console.log('mobileNav classList before:', mobileNav.classList);
    
    const isActive = mobileNav.classList.toggle('active');
    toggle.classList.toggle('active');
    console.log('Mobile nav active:', isActive);
    console.log('mobileNav classList after:', mobileNav.classList);
    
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
    console.log('Touchstart event received:', e);
    isTouchEvent = true;
    toggleMenu();
  };

  const handleClick = (e) => {
    console.log('Click event received:', e);
    if (isTouchEvent) {
      console.log('Skipping click due to touch event');
      isTouchEvent = false;
      return;
    }
    toggleMenu();
  };

  toggle.addEventListener('click', handleClick);
  console.log('Click event listener added to toggle');
  
  toggle.addEventListener('touchstart', handleTouchStart, { passive: true });
  console.log('Touchstart event listener added to toggle');
  
  console.log('=== Mobile Nav Setup Complete ===');

  $$('.page-nav__mobile-btn', mobileNav).forEach(btn => {
    btn.addEventListener('click', () => {
      const href = btn.getAttribute('data-href');
      if (href) {
        console.log('Navigating to:', href);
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

// ==================== MAIN PAGE INITIALIZATION ====================

/**
 * Initialize navigation bar styles
 */
function renderNavigation() {
  const nav = $('.page-nav');
  if (!nav) return;
  
  const path = window.location.pathname;
  const page = path.split('/').pop() || 'index.html';
  
  // Set appropriate initial navigation style
  if (page === 'index.html' || page === 'autoparts.html' || page === '') {
    nav.classList.add('page-nav--transparent');
  } else {
    // About and Contact pages start with white nav
    nav.classList.add('page-nav--white');
  }
}

/**
 * Generate HTML for a product card
 * @param {Object} product Product data
 * @returns {string} HTML string
 */
function renderProductCard(product) {
  return `
    <a href="contact.html" class="card scroll-reveal">
      <div class="card__image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="card__content">
        <h3 class="card__title">${product.name}</h3>
        <p class="card__description">${product.tagline}</p>
        <div class="card__price">${product.price}</div>
      </div>
    </a>
  `;
}

/**
 * Render the grid of products
 * @param {Array} products List of products
 * @param {HTMLElement} container Container element
 */
function renderProductGrid(products, container) {
  if (!container) return;
  
  container.innerHTML = products.map(renderProductCard).join('');
  revealCards(container);
}

/**
 * Render the category filter bar
 * @param {HTMLElement} container Container element
 * @param {string} activeCategory Current active category
 */
function renderFilterBar(container, activeCategory = 'all') {
  if (!container) return;

  const categories = getCategories();
  
  container.innerHTML = `
    <span class="filter-bar__title">Filter:</span>
    ${categories.map(cat => `
      <button class="tag ${cat.id === activeCategory ? 'tag--active' : ''}" data-category="${cat.id}">
        ${cat.name}
      </button>
    `).join('')}
  `;

  $$('.tag', container).forEach(tag => {
    tag.addEventListener('click', () => {
      const category = tag.dataset.category;
      
      $$('.tag', container).forEach(t => t.classList.remove('tag--active'));
      tag.classList.add('tag--active');
      
      const products = getProductsByCategory(category);
      const grid = $('.product-grid');
      renderProductGrid(products, grid);
      
      const newUrl = category === 'all' ? 'index.html' : `index.html?category=${category}`;
      window.history.pushState({}, '', newUrl);
    });
  });
}

/**
 * Initialize the product listing page
 */
function initProductPage() {
  const productGrid = $('.product-grid');
  const filterBar = $('.filter-bar');
  
  if (!productGrid) return;

  if (filterBar) {
    filterBar.innerHTML = '';
  }

  if (productGrid) {
    productGrid.innerHTML = '';
  }
}

/**
 * Initialize the About Us page
 */
function initAboutPage() {
  setupTimelineAnimation();
  setupValuesAnimation();
}

/**
 * Setup scroll animations for the timeline
 */
function setupTimelineAnimation() {
  const items = $$('.timeline-item');
  
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
        }
      });
    },
    { threshold: 0.2 }
  );

  items.forEach(item => observer.observe(item));
}

/**
 * Setup staggered entry animations for values cards
 */
function setupValuesAnimation() {
  const cards = $$('.value-card');
  
  cards.forEach((card) => {
    card.classList.add('revealing');
  });
  
  cards.forEach((card, index) => {
    setTimeout(() => {
      card.classList.add('revealed');
      card.classList.remove('revealing');
    }, index * 150);
  });
}

/**
 * Global page initialization
 */
function initPage() {
  const path = window.location.pathname;
  const page = path.split('/').pop() || 'index.html';

  // Set document language to English
  document.documentElement.lang = 'en';

  renderNavigation();
  
  initAnimations();
  setupLazyLoading();
  setupMobileNav();
  
  setupViewportMeta();
  setupTouchOptimizations();
  handleOrientationChange();

  initAutoResizeElements();

  switch (page) {
    case 'index.html':
    case '':
      initProductPage();
      break;

    case 'about.html':
      initAboutPage();
      break;
  }
}

function initAutoResizeElements() {
  const bgImage = $('.hero__bg-image');
  if (bgImage) {
    autoResizeBackgroundImage(bgImage);
  }

  const heroBackground = $('.hero__background');
  if (heroBackground && bgImage) {
    syncImageHeight('.hero__bg-image', '.hero__background');
  }

  const heroSection = $('.hero');
  if (heroSection && bgImage) {
    syncSectionHeightWithImage('.hero__bg-image', '.hero');
    setupSectionHeightSync('.hero__bg-image', '.hero');
  }

  if (heroSection && heroBackground) {
    syncElementHeights('.hero__background', '.hero');
  }

  const heroContent = $('.hero__content');
  if (heroSection && heroContent) {
    syncSectionHeightWithDiv('.hero__content', '.hero', {
      minHeight: 300,
      maxHeight: null,
      debounceDelay: 100,
      syncOnLoad: true,
      syncOnResize: true
    });
  }
}

document.addEventListener('DOMContentLoaded', initPage);

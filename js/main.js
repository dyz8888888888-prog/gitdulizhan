import { $, $$, debounce, revealCards, autoResizeBackgroundImage, syncImageHeight, syncSectionHeightWithImage, setupSectionHeightSync, syncElementHeights, syncSectionHeightWithDiv } from './utils.js';
import { initAnimations, setupLazyLoading, setupMobileNav, setupTouchOptimizations, setupViewportMeta, handleOrientationChange } from './animations.js';
import { getCategories, getProductsByCategory, getProductById, getRelatedProducts } from './data.js';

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
 * Render the global footer with English content
 */
function renderFooter() {
  const footer = $('.page-footer');
  if (!footer) return;

  footer.innerHTML = `
    <div class="page-footer__inner">
      <div class="page-footer__socials-container">
        <div class="page-footer__socials">
          <a href="mailto:contact@techlux.com" class="page-footer__social page-footer__social--email" aria-label="Email">
            <svg viewBox="0 0 64 64" width="32" height="32">
              <circle cx="32" cy="32" r="32" fill="#007AFF"/>
              <path d="M16 24l24 16 24-16M16 38l24-8 24 8" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            </svg>
          </a>
          <a href="#" class="page-footer__social page-footer__social--facebook" aria-label="Facebook">
            <svg viewBox="0 0 64 64" width="32" height="32">
              <rect x="4" y="4" width="56" height="56" rx="8" fill="#1877F2"/>
              <path d="M44 20v-4c0-5-3-8-8-8h-8c-5 0-8 3-8 8v4H12v12h8v20h12V32h10l2-12h-12z" fill="#FFFFFF"/>
            </svg>
          </a>
          <a href="#" class="page-footer__social page-footer__social--linkedin" aria-label="LinkedIn">
            <svg viewBox="0 0 64 64" width="32" height="32">
              <circle cx="32" cy="32" r="32" fill="#0A66C2"/>
              <path d="M22 42V24h-6v18h6zm-3-20c-2.8 0-5-2.2-5-5s2.2-5 5-5 5 2.2 5 5-2.2 5-5 5zm29 20V29c0-2.5-.5-5-3.5-5-3 0-3.5 2-3.5 4.5V42h6zm-6-20c-2.8 0-5-2.2-5-5s2.2-5 5-5 5 2.2 5 5-2.2 5-5 5z" fill="#FFFFFF"/>
            </svg>
          </a>
          <a href="#" class="page-footer__social page-footer__social--whatsapp" aria-label="WhatsApp">
            <svg viewBox="0 0 64 64" width="32" height="32">
              <circle cx="32" cy="32" r="32" fill="#25D366"/>
              <path d="M42 24c-.7 0-1.4.2-2 .5l-3 2c-.6.3-1.1.8-1.4 1.4l-2 3c-.3.6-.5 1.3-.5 2v8c0 2.2-1.8 4-4 4H24c-2.2 0-4-1.8-4-4v-8c0-.7.2-1.4.5-2l2-3c.3-.6.8-1.1 1.4-1.4l3-2c.6-.3 1.3-.5 2-.5h4c.7 0 1.4.2 2 .5l5 3.5c.6.4 1 .9 1.2 1.6.2.7.1 1.4-.3 2l-2.5 4c-.2.3-.3.6-.3 1v1c0 .6.4 1 1 1h3c.6 0 1-.4 1-1v-2c0-.7-.3-1.3-.8-1.8l-4.5-3.5c-.5-.4-1.1-.6-1.8-.6h-1c-.6 0-1.1.2-1.6.5l-2 1.5c-.5.3-.9.8-1.1 1.4-.2.6-.1 1.2.3 1.7l1.5 1.5c.4.4 1 .6 1.6.6h1c2.2 0 4-1.8 4-4v-5c0-.7-.2-1.4-.5-2l-2.5-4c-.3-.6-.8-1.1-1.4-1.4l-3.5-2c-.6-.3-1.3-.5-2-.5z" fill="#FFFFFF"/>
            </svg>
          </a>
        </div>
      </div>
    </div>
    <div class="page-footer__bottom">
      <p class="page-footer__copyright">© 2026 TechLux. All Rights Reserved.</p>
    </div>
  `;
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

export { renderNavigation, renderFooter };

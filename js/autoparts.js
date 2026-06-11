import { initAnimations } from './animations.js';

document.addEventListener('DOMContentLoaded', function() {
  initAnimations();
  
  const viewCategoriesBtn = document.querySelector('.hero__actions a[href="index.html"]');
  if (viewCategoriesBtn) {
    viewCategoriesBtn.addEventListener('click', function(e) {
      e.preventDefault();
      
      const productionSection = document.querySelector('.section .section__header');
      if (productionSection) {
        productionSection.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  }
});

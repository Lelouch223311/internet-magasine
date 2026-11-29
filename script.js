document.addEventListener('DOMContentLoaded', () => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  menuButton?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  const productGrid = document.querySelector('#product-grid');
  const filterButtons = document.querySelectorAll('.filter');
  const sortSelect = document.querySelector('#sort-select');
  let activeFilter = 'all';

  function updateCatalog() {
    const cards = [...productGrid.querySelectorAll('.product-card')];
    cards.forEach(card => {
      card.classList.toggle('is-hidden', activeFilter !== 'all' && card.dataset.category !== activeFilter);
    });
    if (sortSelect.value === 'price-up') {
      cards.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
    } else if (sortSelect.value === 'price-down') {
      cards.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
    } else {
      cards.sort((a, b) => Number(a.dataset.originalOrder) - Number(b.dataset.originalOrder));
    }
    cards.forEach(card => productGrid.appendChild(card));
  }

  [...productGrid.querySelectorAll('.product-card')].forEach((card, index) => {
    card.dataset.originalOrder = index;
  });
  filterButtons.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle('active', item === button));
    updateCatalog();
  }));
  sortSelect?.addEventListener('change', updateCatalog);

  // Demo cart count, stored only in this browser session.
  let cartCount = Number(sessionStorage.getItem('noteShopCartCount') || 0);
  const cartCountLabel = document.querySelector('.cart-count');
  function renderCartCount() {
    if (cartCountLabel) cartCountLabel.textContent = String(cartCount);
  }
  renderCartCount();
  document.querySelectorAll('.quick-add').forEach(button => button.addEventListener('click', () => {
    cartCount += 1;
    sessionStorage.setItem('noteShopCartCount', String(cartCount));
    renderCartCount();
    showToast(`${button.dataset.product} добавлен в демо-корзину.`);
  }));
  document.querySelector('.cart-button')?.addEventListener('click', () => {
    showToast(cartCount ? `В демо-корзине товаров: ${cartCount}.` : 'Демо-корзина пока пуста.');
  });

  // Clicking a product request fills the model in the order form.
  document.querySelectorAll('.request-product').forEach(button => button.addEventListener('click', () => {
    const modelSelect = document.querySelector('#request-model');
    modelSelect.value = button.dataset.product;
    document.querySelector('#request').scrollIntoView({ behavior: 'smooth' });
    modelSelect.focus({ preventScroll: true });
  }));

  const requestForm = document.querySelector('#request-form');
  requestForm?.addEventListener('submit', event => {
    event.preventDefault();
    if (!requestForm.reportValidity()) return;
    const formData = new FormData(requestForm);
    const name = String(formData.get('name') || '').trim();
    const model = String(formData.get('model') || '');
    const message = document.querySelector('.form-message');
    message.textContent = `Спасибо, ${name}! Демонстрационная заявка на «${model}» заполнена. Для настоящих заказов подключите обработчик формы.`;
    showToast('Форма проверена — это демонстрационный макет.');
    requestForm.reset();
  });

  document.querySelectorAll('.faq-list details').forEach(detail => {
    detail.addEventListener('toggle', () => {
      if (!detail.open) return;
      document.querySelectorAll('.faq-list details').forEach(other => {
        if (other !== detail) other.open = false;
      });
    });
  });

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  const revealItems = document.querySelectorAll('.section-top, .catalog-heading, .product-card, .benefit-heading, .benefit-grid, .request-layout, .faq-layout, .contact-strip');
  revealItems.forEach(item => item.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.1 });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  let toastTimer;
  function showToast(message) {
    const toast = document.querySelector('.toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
  }
});
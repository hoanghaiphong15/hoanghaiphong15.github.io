'use strict';
const filterButtons = document.querySelectorAll('[data-filter]');
const projectCards = document.querySelectorAll('[data-category]');
const filterResult = document.getElementById('filter-result');
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    let count = 0;
    projectCards.forEach(card => {
      const visible = filter === 'all' || card.dataset.category.split(' ').includes(filter);
      card.hidden = !visible;
      if (visible) count++;
    });
    filterButtons.forEach(item => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    filterResult.textContent = `${count} dự án`;
  });
});

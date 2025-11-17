document.addEventListener('DOMContentLoaded', () => {
  const links = Array.from(document.querySelectorAll('.nav-link'));
  if (!links.length) return;
  const page = document.body.dataset.page || (location.pathname.split('/').pop() || 'index.html');
  links.forEach(l => {
    const path = l.dataset.path || l.getAttribute('href') || '';
    l.classList.toggle('active', path === page);
  });
});
(() => {
  const btn = document.createElement('button');
  btn.className = 'theme-toggle';
  btn.textContent = 'Dark';
  btn.setAttribute('aria-label', 'Toggle dark mode');
  const nav = document.querySelector('.topbar-links');
  if (nav) nav.appendChild(btn);

  const saved = localStorage.getItem('af-theme');
  if (saved === 'dark') document.body.classList.add('dark');

  function updateLabel() {
    btn.textContent = document.body.classList.contains('dark') ? 'Light' : 'Dark';
  }
  updateLabel();

  btn.onclick = () => {
    document.body.classList.toggle('dark');
    localStorage.setItem('af-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
    updateLabel();
  };
})();

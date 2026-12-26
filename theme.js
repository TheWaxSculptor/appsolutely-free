(() => {
  const btn = document.createElement('button');
  btn.className = 'theme-toggle';
  btn.type = 'button';
  btn.textContent = 'Dark';
  btn.setAttribute('aria-label', 'Toggle dark mode');
  const nav = document.querySelector('.topbar');
  const links = document.querySelector('.topbar-links');
  if (nav && links) {
    let actions = nav.querySelector('.topbar-actions');
    if (!actions) {
      actions = document.createElement('div');
      actions.className = 'topbar-actions';
      links.after(actions);
    }
    const coffee = links.querySelector('.coffee-nav-btn');
    const stack = document.getElementById('openStackBtn');
    if (coffee) actions.appendChild(coffee);
    if (stack) actions.appendChild(stack);
    actions.appendChild(btn);
  } else if (links) {
    links.appendChild(btn);
  }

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
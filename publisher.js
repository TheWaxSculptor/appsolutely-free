(() => {
  const menu = document.querySelector('.masthead .sections');
  if (!menu) return;
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
})();

(() => {
  const key = 'af-google-ads';
  const get = name => { try { return localStorage.getItem(name); } catch { return null; } };
  const save = (name,value) => {
    try { localStorage.setItem(name,value); return true; } catch { return false; }
  };
  const menu = document.querySelector('.sections');
  const theme = document.querySelector('[data-theme]');
  function setDark(dark) {
    document.body.classList.toggle('dark',dark);
    theme?.setAttribute('aria-pressed', String(dark));
    if (theme) theme.textContent = dark ? 'Dark mode ✓' : 'Dark mode';
  }
  setDark(get('af-theme') === 'dark');
  theme?.addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark');
    setDark(dark);
    save('af-theme',dark ? 'dark':'light');
  });

  const panel = document.createElement('dialog');
  panel.className = 'choices';
  panel.setAttribute('aria-labelledby','choiceTitle');
  panel.innerHTML = `
    <h2 id="choiceTitle">Privacy choices</h2>
    <p id="adState" role="status"></p>
    <p>Optional Google ads help fund this directory. Google may use cookies and device identifiers to deliver and measure ads. You can change this choice here anytime.</p>
    <div><button value="no">Keep ads off</button><button value="yes">Allow Google ads</button></div>
    <p>My Stack and calculator selections are stored in this browser. Clearing them also removes old report copies here. It won’t retract reports you sent.</p>
    <button id="forget">Clear saved items…</button>
    <p><a href="/privacy/">Privacy policy</a> · <a href="https://policies.google.com/technologies/partner-sites">Google’s data use</a></p>
    <button id="done">Done</button>`;
  document.body.append(panel);
  const state = panel.querySelector('#adState');
  const footer = document.querySelector('footer');
  if (footer) footer.insertAdjacentHTML('beforeend','<button class="btn" data-settings>Privacy choices</button>');
  let choice = get(key);
  function status(saved=true) {
    const allowed = choice === 'yes';
    state.textContent = (allowed ? 'Google ads allowed.' : 'Google ads off.') +
      (saved ? ' Applies to this browser.' : ' Storage unavailable. This choice is temporary.');
    panel.querySelector('[value=no]').textContent = allowed ? 'Turn ads off' : 'Keep ads off';
  }
  document.querySelectorAll('[data-settings]').forEach(btn => btn.onclick = () => {
    if (menu?.open) { menu.open = false; menu.querySelector('summary').focus(); }
    status(get(key) === choice);
    panel.showModal();
  });
  panel.querySelector('#done').onclick = () => panel.close();
  panel.querySelector('#forget').onclick = () => {
    if (!confirm('Delete your saved apps, calculator selections and old report copies in this browser?')) return;
    try {
      for (const name of ['appsolutely_free_stack_v1','appsolutely_user_subs_v1','appsolutely_reports_v1']) localStorage.removeItem(name);
      location.reload();
    } catch { state.textContent = 'Storage unavailable. Close this tab to discard temporary picks.'; }
  };
  function enable() {
    if (location.hostname !== 'appsolutelyfree.com' || location.protocol !== 'https:' || document.getElementById('af-ads')) return;
    const script = document.createElement('script');
    script.id = 'af-ads';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2161345131320461';
    document.head.append(script);
  }
  if (choice === 'yes') enable();
  panel.querySelectorAll('button[value]').forEach(btn => btn.onclick = () => {
    choice = btn.value;
    const saved = save(key,choice);
    status(saved);
    if (choice === 'yes') enable();
    else if (document.getElementById('af-ads')) location.reload();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      choice = get(key);
      if (choice !== 'yes' && document.getElementById('af-ads')) location.reload();
      status();
    }
  });
  document.querySelectorAll('[data-video]').forEach(link => link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.title = link.getAttribute('aria-label');
    frame.allowFullscreen = true;
    frame.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.video;
    link.replaceWith(frame);
    frame.focus();
  });
})();

// Static comparison pages share the homepage's bookmark format.
if (!document.getElementById('appSearch') && document.querySelector('.bookmark-btn')) {
  const key = 'appsolutely_free_stack_v1';
  const notice = document.createElement('div');
  notice.setAttribute('role','status');
  notice.className = 'feedback-note';
  document.body.append(notice);
  let timer;
  function announce(message) {
    notice.textContent = message;
    clearTimeout(timer);
    timer = setTimeout(() => notice.textContent = '', 3500);
  }
  function saved() {
    try {
      const items = JSON.parse(localStorage.getItem(key));
      return Array.isArray(items) ? items : [];
    } catch { return []; }
  }
  function sync() {
    const items = saved();
    for (const btn of document.querySelectorAll('.bookmark-btn')) {
      const active = items.includes(btn.dataset.id);
      btn.classList.toggle('active',active);
      btn.setAttribute('aria-pressed',String(active));
    }
  }
  sync();
  window.addEventListener('storage',sync);
  document.querySelectorAll('.bookmark-btn').forEach(btn => btn.onclick = () => {
    const items = saved(), id = btn.dataset.id, remove = items.includes(id);
    try {
      localStorage.setItem(key,JSON.stringify(remove ? items.filter(item => item !== id) : items.concat(id)));
      sync();
      announce(btn.dataset.name + (remove ? ' removed from My Stack' : ' saved to My Stack on the homepage'));
    } catch { announce('Storage unavailable. Unable to save this pick.'); }
  });
  document.querySelectorAll('.share-btn').forEach(btn => btn.onclick = async () => {
    try { await navigator.clipboard.writeText(btn.dataset.url); announce('Copied link to ' + btn.dataset.name); }
    catch { prompt('Copy this link',btn.dataset.url); }
  });
  const modal = document.querySelector('#reportModal');
  if (modal) {
    let opener;
    document.addEventListener('click', e => {
      const report = e.target.closest('.report-btn');
      if (report) opener = report;
    },true);
    new MutationObserver(() => {
      const hidden = modal.classList.contains('hidden');
      document.querySelectorAll('main,nav,footer,.skip').forEach(el => el.inert = !hidden);
      if (hidden) {
        modal.querySelector('form').reset();
        opener?.focus();
      } else modal.querySelector('#reportReason').focus();
    }).observe(modal,{attributes:true,attributeFilter:['class']});
    modal.addEventListener('keydown',e => {
      if (e.key === 'Escape') modal.querySelector('#closeReportModalBtn').click();
    });
  }
}

// Keep the same comparison entry points on static pages and live search results.
(() => {
  document.querySelector('.masthead .sections > div')?.insertAdjacentHTML('afterbegin','<a href="/compare.html">Compare apps</a>');
  function addLinks(root) {
    for (const button of root.querySelectorAll('.alt-card .report-btn[data-id]')) {
      if (button.parentElement.querySelector('.compare-link')) continue;
      const link = document.createElement('a');
      link.className = 'compare-link';
      link.href = '/compare.html#' + encodeURIComponent(button.dataset.id);
      link.style.cssText = 'display:inline-block;padding:9px 0;font-weight:600;font-size:14px;text-underline-offset:3px';
      link.textContent = 'Compare →';
      link.setAttribute('aria-label','Compare ' + button.dataset.name);
      button.before(link);
      const card = button.closest('.alt-card');
      const empty = card.querySelector('a.shot.no-shot');
      if (empty) {
        const type = card.dataset.opensource === 'true' ? 'Open source' : 'Software';
        const badge = document.createElement('span');
        badge.textContent = type + '  /  ' + (card.querySelector('.alt-meta > span:not(.stars):not(.last-checked)')?.textContent.trim() || 'View project');
        badge.style.cssText = 'font:600 12px/1.4 Arial;letter-spacing:.04em;text-transform:uppercase';
        const title = document.createElement('strong');
        title.textContent = card.dataset.name;
        title.style.cssText = 'font:700 32px/1.05 Arial;letter-spacing:-.05em;overflow-wrap:anywhere';
        empty.replaceChildren(badge,title);
        empty.style.cssText = 'aspect-ratio:auto;display:grid;gap:14px;padding:24px;text-decoration:none;background:#ebeae5;color:#171717;border-top:4px solid #cd3928';
      }
    }
  }
  addLinks(document);
  const area = document.getElementById('resultsArea');
  if (area) new MutationObserver(changes => {
    if (changes.some(change => [...change.addedNodes].some(n => n.nodeType === 1 && !n.matches('.compare-link')))) addLinks(area);
  }).observe(area,{childList:true,subtree:true});
})();

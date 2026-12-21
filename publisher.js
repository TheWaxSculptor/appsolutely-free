(() => {
  const key = 'af-google-ads';
  const footer = document.querySelector('.site-footer');
  if (!footer) return;
  const settings = document.createElement('button');
  settings.className = 'adbutton';
  settings.textContent = 'Ad settings';
  footer.append(settings);
  const panel = document.createElement('aside');
  panel.className = 'adchoice';
  panel.innerHTML = '<span>Allow Google ads to support Appsolutely Free? Google may use cookies and device identifiers to deliver and measure ads. We save your choice on this device. <a href="/privacy/">Privacy</a> · <a href="https://policies.google.com/technologies/partner-sites">How Google uses data</a></span><button>Allow Google ads</button><button>Decline</button>';
  footer.before(panel);
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  panel.hidden = !!choice;
  settings.onclick = () => {panel.hidden = false; panel.querySelector('button').focus()};
  function enable() {
    if(location.hostname !== 'appsolutelyfree.com' || location.protocol !== 'https:' || document.getElementById('af-ads')) return;
    const script = document.createElement('script');
    script.id = 'af-ads';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2161345131320461';
    document.head.append(script);
  }
  if(choice === 'yes') enable();
  panel.querySelectorAll('button').forEach((button,i) => button.onclick = () => {
    choice = i ? 'no' : 'yes';
    try {localStorage.setItem(key,choice)} catch {}
    panel.hidden = true;
    if(!i) enable();
    else if(document.getElementById('af-ads')) location.reload();
  });
})();

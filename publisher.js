(() => {
  const key = 'af-google-ads';
  const AD_CLIENT = 'ca-pub-2161345131320461';

  // Strengthen consent panel — make it more visible
  const panel = document.createElement('aside');
  panel.className = 'adchoice';
  panel.style.cssText = 'position:fixed;bottom:1rem;left:0.75rem;right:0.75rem;width:auto;max-width:520px;margin:0 auto;z-index:1000;background:#fff;border:1px solid #ddd;border-radius:8px;padding:1rem 1.25rem;box-shadow:0 8px 30px rgba(0,0,0,.15);font-size:.9rem;line-height:1.45;box-sizing:border-box;';
  panel.innerHTML = `
    <strong style="display:block;margin-bottom:.35rem;">Support this free site?</strong>
    Allow Google ads to help keep Appsolutely Free running. Google may use cookies to show relevant ads. Your choice is saved on this device.
    <div style="margin-top:.75rem;display:flex;gap:.5rem;flex-wrap:wrap;">
      <button class="btn btn-primary" style="background:#e10600;color:#fff;border:none;padding:.45rem 1rem;border-radius:4px;cursor:pointer;font-weight:600;">Allow Google ads</button>
      <button class="btn btn-ghost" style="background:#f5f5f5;border:1px solid #ddd;padding:.45rem 1rem;border-radius:4px;cursor:pointer;">Decline</button>
      <a href="/privacy/" style="font-size:.8rem;align-self:center;color:#666;">Privacy</a>
    </div>
  `;
  document.body.append(panel);

  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  panel.hidden = !!choice;

  // Settings button in footer if present
  const footer = document.querySelector('.site-footer') || document.querySelector('footer');
  if (footer) {
    const settings = document.createElement('button');
    settings.className = 'btn';
    settings.textContent = 'Privacy choices';
    settings.style.marginLeft = '.5rem';
    settings.onclick = () => { panel.hidden = false; };
    footer.append(settings);
  }

  function injectAdUnits() {
    if (document.getElementById('af-ads-injected')) return;
    const marker = document.createElement('div');
    marker.id = 'af-ads-injected';
    document.body.append(marker);

    const places = [
      document.querySelector('.hero'),
      document.querySelector('#popularGithub'),
      document.querySelector('.alts-grid'),
      document.querySelector('main')
    ].filter(Boolean);

    places.forEach((el, i) => {
      if (i > 2) return; // max 3 units
      const slot = document.createElement('div');
      slot.className = 'ad-slot';
      slot.style.cssText = 'margin:1.5rem auto;text-align:center;max-width:728px;';
      slot.innerHTML = `
        <small style="display:block;color:#888;font-size:.7rem;margin-bottom:.25rem;">Advertisement · helps keep the site free</small>
        <ins class="adsbygoogle"
             style="display:block"
             data-ad-client="${AD_CLIENT}"
             data-ad-slot="auto"
             data-ad-format="auto"
             data-full-width-responsive="true"></ins>
      `;
      el.after(slot);
    });

    // Push ads
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {}
  }

  function injectSupportBlock() {
    if (document.getElementById('support-block')) return;
    const block = document.createElement('section');
    block.id = 'support-block';
    block.className = 'home-section';
    block.style.cssText = 'margin:2rem 0;padding:1.5rem;background:#fafafa;border:1px solid #eee;border-radius:6px;text-align:center;';
    block.innerHTML = `
      <h3 style="margin:0 0 .5rem;font-size:1.25rem;">Support this free directory</h3>
      <p style="margin:0 0 1rem;color:#444;">Appsolutely Free stays independent and free. Your support helps keep the recommendations unbiased.</p>
      <div style="display:flex;gap:.75rem;justify-content:center;flex-wrap:wrap;">
        <a href="https://buymeacoffee.com/yishay" target="_blank" rel="noopener" class="btn btn-primary" style="background:#e10600;color:#fff;text-decoration:none;padding:.6rem 1.2rem;border-radius:4px;font-weight:600;">☕ Buy Yishay a Coffee</a>
        <a href="https://www.digitalocean.com/" target="_blank" rel="noopener sponsored" class="btn btn-ghost" style="text-decoration:none;padding:.6rem 1.2rem;border:1px solid #ddd;border-radius:4px;">Self-hosting options →</a>
      </div>
      <small style="display:block;margin-top:.75rem;color:#888;font-size:.75rem;">Affiliate links help fund the site at no extra cost to you.</small>
    `;
    const hero = document.querySelector('.hero') || document.querySelector('main');
    if (hero) hero.after(block);
  }

  function enable() {
    if (location.hostname !== 'appsolutelyfree.com' || location.protocol !== 'https:' || document.getElementById('af-ads')) return;
    const script = document.createElement('script');
    script.id = 'af-ads';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`;
    document.head.append(script);
    script.onload = () => {
      injectAdUnits();
      injectSupportBlock();
    };
  }

  if (choice === 'yes') enable();
  else injectSupportBlock(); // always show support block

  panel.querySelectorAll('button').forEach((button, i) => {
    button.onclick = () => {
      choice = i ? 'no' : 'yes';
      try { localStorage.setItem(key, choice); } catch {}
      panel.hidden = true;
      if (!i) enable();
      else if (document.getElementById('af-ads')) location.reload();
    };
  });
})();

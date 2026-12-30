// Anonymous visitor statistics with GoatCounter. Nothing loads for visitors who have
// opted out on the privacy page, or whose browser sends a Global Privacy Control signal.
// 'skipgc' is GoatCounter's own opt-out setting.
(() => {
  let optedOut = false;
  try { optedOut = localStorage.getItem('skipgc') === 't'; } catch {}

  const toggle = document.getElementById('stats-toggle');
  if (toggle) {
    const status = document.getElementById('stats-status');
    const show = () => {
      status.textContent = navigator.globalPrivacyControl
        ? 'Your browser asks sites not to track you, so your visits aren’t counted.'
        : optedOut ? 'You’ve opted out on this browser. Your visits aren’t counted.' : 'Your visits are counted anonymously.';
      toggle.textContent = optedOut ? 'Count my visits' : 'Don’t count my visits';
      toggle.hidden = Boolean(navigator.globalPrivacyControl);
    };
    toggle.addEventListener('click', () => {
      try {
        if (optedOut) localStorage.removeItem('skipgc');
        else localStorage.setItem('skipgc', 't');
        optedOut = !optedOut;
        show();
      } catch {
        status.textContent = 'Your browser wouldn’t save that choice. You can block gc.zgo.at instead.';
      }
    });
    show();
  }

  if (optedOut || navigator.globalPrivacyControl) return;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = 'https://herron-newell.goatcounter.com/count';
  document.head.append(script);

  // Events record only that something happened, never what anyone typed
  const count = (path, title) => {
    if (!optedOut) window.goatcounter?.count?.({ path, title, event: true });
  };
  document.querySelectorAll('.service-card').forEach(card => {
    const name = card.querySelector('h3').textContent;
    card.querySelector('details').addEventListener('toggle', e => {
      if (e.target.open) count('service: ' + name, 'Opened ' + name);
    });
  });
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.matches('.article')) {
      const name = link.querySelector('h3').textContent;
      count('article: ' + name, 'Read ' + name);
    } else if (link.protocol === 'mailto:') count('contact: email', 'Clicked email address');
    else if (link.hostname.endsWith('linkedin.com')) count('contact: linkedin', 'Clicked LinkedIn');
  });
  document.addEventListener('enquiry-sent', () => count('contact: form sent', 'Sent the contact form'));
})();

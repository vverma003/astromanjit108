const tabFiles = [
  ['tab-about', 'tabs/about.html'],
  ['tab-services', 'tabs/services.html'],
  ['tab-schedule-session', 'tabs/schedule-session.html']
];

async function loadTabMarkup() {
  await Promise.all(tabFiles.map(async ([containerId, file]) => {
    const response = await fetch(file);
    if (!response.ok) throw new Error(`Unable to load ${file}`);
    document.getElementById(containerId).innerHTML = await response.text();
  }));
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

loadTabMarkup()
  .then(() => Promise.all([
    loadScript('js/tabs.js'),
    loadScript('js/chat.js')
  ]))
  .then(() => loadScript('js/services.js'))
  .then(() => loadScript('js/booking.js'))
  .catch((error) => console.error(error));

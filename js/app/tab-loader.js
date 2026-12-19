const tabFiles = [
  ['tab-about', 'pages/about.html'],
  ['tab-services', 'pages/services.html'],
  ['tab-schedule-session', 'pages/schedule-session.html']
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
    loadScript('js/app/router.js'),
    loadScript('js/components/chat.js')
  ]))
  // REVIEWS LATER: Load a dedicated reviews script here, after tab markup exists,
  // for example: loadScript('js/features/reviews.js').
  .then(() => loadScript('js/features/services.js'))
  .then(() => loadScript('js/components/booking.js'))
  .catch((error) => console.error(error));

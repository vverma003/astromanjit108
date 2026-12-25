const tabHashes = {
  about: '#about_us',
  services: '#services',
  booking: '#schedule_a_session'
};

function activateTab(tabName, updateHash = true) {
  document.querySelector('.hero-section').classList.add('hidden');
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active-panel', panel.id === tabName);
  });
  document.querySelectorAll('.nav-tabs [data-tab]').forEach((tab) => {
    tab.classList.toggle('active-tab', tab.dataset.tab === tabName);
  });
  const mainTop = document.querySelector('main').getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: mainTop - document.querySelector('.site-header').offsetHeight, behavior: 'smooth' });
  if (updateHash && tabHashes[tabName] && window.location.hash !== tabHashes[tabName]) {
    history.pushState({ tab: tabName }, '', tabHashes[tabName]);
  }
  if (tabName === 'booking' && typeof window.refreshBookingAvailability === 'function') {
    window.refreshBookingAvailability();
  }
}

document.querySelectorAll('[data-tab]').forEach((control) => {
  control.addEventListener('click', () => {
    if (control.dataset.tab === 'booking') {
      clearConsultationSelection();
    }
    activateTab(control.dataset.tab);
  });
});

function tabFromHash() {
  const hashes = Object.fromEntries(Object.entries(tabHashes).map(([tab, hash]) => [hash, tab]));
  return hashes[window.location.hash] || null;
}

function openHashTab() {
  const tabName = tabFromHash();
  if (!tabName) return;
  if (tabName === 'booking' && typeof clearConsultationSelection === 'function') {
    clearConsultationSelection();
  }
  activateTab(tabName, false);
}

window.addEventListener('hashchange', openHashTab);
window.addEventListener('popstate', openHashTab);
openHashTab();

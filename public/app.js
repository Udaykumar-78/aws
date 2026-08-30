const state = {
  catalog: null,
  watchlist: new Set()
};

const refs = {
  app: document.getElementById('app'),
  searchInput: document.getElementById('searchInput'),
  categoryStrip: document.getElementById('categoryStrip'),
  hero: document.getElementById('hero'),
  heroTitle: document.getElementById('heroTitle'),
  heroDescription: document.getElementById('heroDescription'),
  heroMeta: document.getElementById('heroMeta'),
  watchlistList: document.getElementById('watchlistList'),
  sections: document.getElementById('sections')
};

async function fetchCatalog() {
  const response = await fetch('/api/catalog');
  if (!response.ok) {
    throw new Error('Catalog request failed');
  }

  const catalog = await response.json();
  state.catalog = catalog;
  state.watchlist = new Set(catalog.watchlist || []);
  return catalog;
}

function renderCategoryPills() {
  if (!state.catalog) {
    return;
  }

  refs.categoryStrip.innerHTML = state.catalog.categories
    .map((category) => `<span class="category-pill">${category}</span>`)
    .join('');
}

function renderHero() {
  const { featured } = state.catalog;
  refs.hero.style.setProperty('--hero-image', `url('${featured.image}')`);
  refs.heroTitle.textContent = featured.title;
  refs.heroDescription.textContent = featured.description;
  refs.heroMeta.innerHTML = `
    <span>${featured.type}</span>
    <span>${featured.year}</span>
    <span>${featured.duration}</span>
    <span>${featured.rating}</span>
  `;
}

function renderSection(section) {
  const filteredItems = section.items.filter((item) => {
    const query = refs.searchInput.value.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return [item.title, item.type, item.tags.join(' ')].join(' ').toLowerCase().includes(query);
  });

  return `
    <div class="section-block">
      <div class="section-header">
        <h2>${section.title}</h2>
        <a href="#">View all</a>
      </div>
      <div class="card-row">
        ${filteredItems.map((item) => `
          <article class="content-card">
            <div class="card-poster" style="background-image:url('${item.image}')"></div>
            <div class="card-actions">
              <button class="watch-button ${state.watchlist.has(item.id) ? 'active' : ''}" data-watch-id="${item.id}">
                ${state.watchlist.has(item.id) ? 'Saved' : 'Save'}
              </button>
            </div>
            <div class="card-details">
              <span class="card-tag">${item.type}</span>
              <div class="card-title">${item.title}</div>
              <div class="card-meta">${item.year} • ${item.duration} • ${item.rating}</div>
            </div>
          </article>
        `).join('') || '<div class="empty-state">No content matches your search.</div>'}
      </div>
    </div>
  `;
}

function renderSections() {
  if (!state.catalog) {
    return;
  }

  refs.sections.innerHTML = state.catalog.sections
    .map((section) => renderSection(section))
    .join('');
}

async function toggleWatchlist(id) {
  const response = await fetch('/api/watchlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  });

  if (!response.ok) {
    return;
  }

  const result = await response.json();
  if (result.inWatchlist) {
    state.watchlist.add(id);
  } else {
    state.watchlist.delete(id);
  }

  renderSections();
  renderWatchlist();
}

function renderWatchlist() {
  const items = state.catalog ? state.catalog.sections.flatMap((section) => section.items).filter((item) => state.watchlist.has(item.id)) : [];

  if (!items.length) {
    refs.watchlistList.innerHTML = '<div class="empty-state">No saved shows yet. Tap Save on any title.</div>';
    return;
  }

  refs.watchlistList.innerHTML = items.map((item) => `
    <div class="content-card" style="min-height: 180px;">
      <div class="card-poster" style="background-image:url('${item.image}')"></div>
      <div class="card-actions">
        <button class="watch-button active" data-watch-id="${item.id}">Saved</button>
      </div>
      <div class="card-details">
        <span class="card-tag">${item.type}</span>
        <div class="card-title">${item.title}</div>
        <div class="card-meta">${item.year}</div>
      </div>
    </div>
  `).join('');
}

function bindEvents() {
  refs.searchInput.addEventListener('input', () => {
    renderSections();
  });

  refs.sections.addEventListener('click', (event) => {
    const button = event.target.closest('[data-watch-id]');
    if (!button) {
      return;
    }

    toggleWatchlist(button.dataset.watchId);
  });

  refs.watchlistList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-watch-id]');
    if (!button) {
      return;
    }

    toggleWatchlist(button.dataset.watchId);
  });
}

async function init() {
  bindEvents();
  await fetchCatalog();
  renderCategoryPills();
  renderHero();
  renderSections();
  renderWatchlist();
}

init();

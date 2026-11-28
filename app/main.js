// DealHound router + filters. Hash routes:
//
//   #/                 all deals, with search + filters + sort
//   #/deal/<id>        one deal, with cross-store comparison
//   #/best             the "Best price" deals, ranked by discount
//   #/stores           deals grouped by store
//   #/about            how each deal was checked
//
// The Deals page also reads its starting filter state from the query string
// (?q=, ?cat=, ?store=, ?min=, ?sort=) so screenshots and shared links can
// open with a filter already applied. window.__shotReady is false while a
// page renders and true once it is on screen, so a screenshot script knows
// when to capture.
import { CATEGORIES, STORES, deals } from './data.js';
import { aboutPage, bestPage, dealGrid, dealPage, dealsPage, discountPct, missingPage, storesPage } from './views.js';

const app = document.getElementById('app');

const VERDICT_RANK = { best: 0, strong: 1, fair: 2, check: 3 };

function readQueryState() {
  const params = new URLSearchParams(location.search);
  return {
    q: params.get('q') ?? '',
    category: params.get('cat') ?? 'All categories',
    store: params.get('store') ?? 'All stores',
    minDisc: Number(params.get('min') ?? 0) || 0,
    sort: params.get('sort') ?? 'discount',
  };
}

function applyFilters(list, state) {
  const q = state.q.trim().toLowerCase();
  let out = list.filter((d) => {
    if (state.category !== 'All categories' && d.category !== state.category) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (discountPct(d) < state.minDisc) return false;
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || a.price - b.price,
    price: (a, b) => a.price - b.price,
    saving: (a, b) => b.was - b.price - (a.was - a.price),
    best: (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountPct(b) - discountPct(a),
  };
  out = [...out].sort(by[state.sort] ?? by.discount);
  return out;
}

function renderDeals(state) {
  app.innerHTML = dealsPage({ categories: CATEGORIES, stores: STORES, state, count: 0, total: deals.length });
  const results = document.getElementById('results');
  const count = document.getElementById('count');
  const redraw = () => {
    const shown = applyFilters(deals, state);
    results.innerHTML = dealGrid(shown);
    count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  };
  const bind = (id, key, parse = (v) => v) => {
    document.getElementById(id).addEventListener('input', (event) => {
      state[key] = parse(event.target.value);
      redraw();
    });
  };
  bind('q', 'q');
  bind('category', 'category');
  bind('store', 'store');
  bind('minDisc', 'minDisc', (v) => Number(v) || 0);
  bind('sort', 'sort');
  redraw();
}

function render() {
  window.__shotReady = false;
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.remove('active'));
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Deal not found'} | DealHound`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else if (hash.startsWith('#/best')) {
    document.querySelector('[data-nav="best"]').classList.add('active');
    document.title = 'Best prices | DealHound';
    const best = deals
      .filter((d) => d.verdict === 'best')
      .sort((a, b) => discountPct(b) - discountPct(a));
    app.innerHTML = bestPage(best);
  } else if (hash.startsWith('#/stores')) {
    document.querySelector('[data-nav="stores"]').classList.add('active');
    document.title = 'Deals by store | DealHound';
    const groups = STORES.map((store) => {
      const list = deals.filter((d) => d.store === store).sort((a, b) => discountPct(b) - discountPct(a));
      return {
        store,
        deals: list,
        min: Math.min(...list.map((d) => d.price)),
        maxPct: Math.max(...list.map((d) => discountPct(d))),
      };
    });
    app.innerHTML = storesPage(groups);
  } else if (hash.startsWith('#/about')) {
    document.querySelector('[data-nav="about"]').classList.add('active');
    document.title = 'About & method | DealHound';
    app.innerHTML = aboutPage(deals.length, deals.filter((d) => d.verdict === 'best').length);
  } else {
    document.querySelector('[data-nav="deals"]').classList.add('active');
    document.title = 'DealHound — Black Friday Deal Finder';
    renderDeals(readQueryState());
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();

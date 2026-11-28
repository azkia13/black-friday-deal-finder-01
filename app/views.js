// DealHound renderers: every page is plain HTML strings built from the deal
// data. All values are escaped before they reach the page.
import { VERDICTS } from './data.js';

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const discountPct = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

const verdictBlock = (d) => {
  const v = VERDICTS[d.verdict];
  return `<p class="verdict verdict-${escape(d.verdict)}"><strong>${escape(v.label)}</strong>${escape(d.verdictNote)}</p>`;
};

export function dealCard(d) {
  const also =
    d.alsoAt && d.alsoAt.length > 0
      ? `<p class="save-line">Also at ${d.alsoAt.map((a) => `${escape(a.store)} ${usd(a.price)}`).join(' \u00b7 ')}</p>`
      : '';
  return `<li class="deal-card">
  <div class="meta-row"><span class="store-badge">${escape(d.store)}</span><span class="cat-badge">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off-badge">${discountPct(d)}% off</span></div>
  <p class="save-line">You save ${usd(saved(d))}</p>
  ${verdictBlock(d)}
  <p class="checked-line">Checked ${escape(d.checkedLabel)} \u2014 ${escape(d.source)}</p>
  ${also}
  <div class="card-actions">
    <a class="btn-store" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} \u2197</a>
    <a class="link-detail" href="#/deal/${encodeURIComponent(d.id)}">Details</a>
  </div>
</li>`;
}

export function dealGrid(list) {
  if (list.length === 0) {
    return '<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>';
  }
  return `<ul class="deal-grid">${list.map(dealCard).join('')}</ul>`;
}

export function dealsPage({ categories, stores, state, count, total }) {
  const catOptions = ['All categories', ...categories]
    .map((c) => `<option value="${escape(c)}"${state.category === c ? ' selected' : ''}>${escape(c)}</option>`)
    .join('');
  const storeOptions = ['All stores', ...stores]
    .map((s) => `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`)
    .join('');
  const discOptions = [
    ['0', 'Any discount'],
    ['25', '25% off or more'],
    ['40', '40% off or more'],
    ['50', '50% off or more'],
  ]
    .map(([v, label]) => `<option value="${v}"${String(state.minDisc) === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  const sortOptions = [
    ['discount', 'Biggest discount'],
    ['price', 'Lowest price'],
    ['saving', 'Biggest saving ($)'],
    ['best', 'Best price first'],
  ]
    .map(([v, label]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  return `<h1>Black Friday deals</h1>
<p class="lede">24 deals checked on the morning of 28 Nov 2026 at Best Buy, Walmart, Amazon and Target. Search, filter and sort \u2014 every card shows the sale price, the usual price, the saving, when it was checked and whether it is really a deal.</p>
<form class="filters" id="filters" action="#/" onsubmit="return false;">
  <label>Search <input type="search" id="q" value="${escape(state.q)}" placeholder="Try \u201cOLED\u201d or \u201cAirPods\u201d" autocomplete="off"></label>
  <label>Category <select id="category">${catOptions}</select></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="minDisc">${discOptions}</select></label>
  <label>Sort by <select id="sort">${sortOptions}</select></label>
  <span class="count" id="count">Showing ${count} of ${total} deals</span>
</form>
<div id="results"></div>`;
}

export function dealPage(d) {
  const also =
    d.alsoAt && d.alsoAt.length > 0
      ? `<div class="also-at"><h2>Same product, other stores</h2><ul>${d.alsoAt
          .map((a) => `<li><strong>${escape(a.store)}</strong> \u2014 ${usd(a.price)}${a.note ? ` (${escape(a.note)})` : ''}</li>`)
          .join('')}</ul><p class="source-note">Other-store prices were reported by the sources named below; the store page is the final word.</p></div>`
      : '';
  return `<p><a class="back-link" href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="meta-row"><span class="store-badge">${escape(d.store)}</span><span class="cat-badge">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off-badge">${discountPct(d)}% off</span></div>
  <p class="save-line">You save ${usd(saved(d))} off the usual price of ${usd(d.was)}.</p>
  ${verdictBlock(d)}
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Checked</dt><dd>${escape(d.checkedLabel)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn-store" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} \u2197</a></p>
  ${also}
</article>`;
}

export function bestPage(list) {
  const rows = list
    .map(
      (d) => `<li><div class="grow"><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
      <br><span class="store-badge">${escape(d.store)}</span></div>
      <span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off-badge">${discountPct(d)}% off</span></li>`,
    )
    .join('');
  return `<h1>Best prices</h1>
<p class="lede">The nine deals we rate \u201cBest price\u201d: the lowest price we could verify for the product, reported by two or more sources, with a discount of 40% or more. Ranked by discount, biggest first.</p>
<ol class="best-list">${rows}</ol>`;
}

export function storesPage(groups) {
  const cards = groups
    .map(
      (g) => `<section class="store-card"><h2>${escape(g.store)}</h2>
      <p>${g.deals.length} deal${g.deals.length === 1 ? '' : 's'} \u00b7 from ${usd(g.min)} \u00b7 up to ${g.maxPct}% off</p>
      <ul>${g.deals
        .map((d) => `<li><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a> \u2014 ${usd(d.price)} (${discountPct(d)}% off)</li>`)
        .join('')}</ul></section>`,
    )
    .join('');
  return `<h1>Deals by store</h1>
<p class="lede">Four stores, 24 deals. Best Buy\u2019s doorbusters end Saturday 28 Nov; Walmart\u2019s and Target\u2019s Black Friday sales end Sunday 29 Nov; Amazon\u2019s runs through Cyber Monday, 30 Nov.</p>
<div class="store-grid">${cards}</div>`;
}

export function aboutPage(total, bestCount) {
  return `<h1>About &amp; method</h1>
<p class="lede">DealHound is a one-page deal finder built for Black Friday 2026. It lists ${total} deals; ${bestCount} of them earn our \u201cBest price\u201d verdict.</p>
<div class="method"><h2>How a deal gets on this page</h2>
<ol>
<li><strong>Read, don\u2019t guess.</strong> Every price was read on the morning of 28 Nov 2026 (WIB) \u2014 either on the store\u2019s own product page or in a deals roundup that names the store and links to the product.</li>
<li><strong>One store per deal.</strong> When several stores list the same price, we pick one and note the others on the deal\u2019s page.</li>
<li><strong>Discounts are arithmetic.</strong> The % off on every card is (usual \u2212 sale) / usual, rounded to a whole number \u2014 it always matches the two prices shown.</li>
<li><strong>Was-prices are the store\u2019s own.</strong> \u201cWas\u201d is the store\u2019s list or comparison price, not a price we invented. Where that list price looks inflated, the verdict says so.</li>
</ol></div>
<div class="method"><h2>What the verdicts mean</h2>
<ul>
<li><strong>Best price</strong> \u2014 the lowest price we could verify for the product, backed by two or more sources, 40%+ off.</li>
<li><strong>Strong deal</strong> \u2014 a solid cut (usually 25\u201339%) on a real selling price.</li>
<li><strong>Fair deal</strong> \u2014 a real discount, but small in dollars or routine for the product.</li>
<li><strong>Check first</strong> \u2014 the was-price may overstate the saving; verify the price history before buying.</li>
</ul></div>
<div class="method"><h2>Sources</h2>
<p>The Shortcut\u2019s Black Friday deals hub (prices checked Friday afternoon, 27 Nov) and its OLED TV roundup; Best Buy, Walmart, Target and Amazon product and search pages read live on 28 Nov; DealNews, ShopHighSpeed, PC Guide, Gizmodo and laptopstats for cross-checks. Each deal card names its source and the time it was checked.</p>
<p>DealHound is independent and not affiliated with any store named here.</p></div>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all 24 deals</a>.</p>`;
}

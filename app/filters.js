// filters.js — search, filter and sort rules for the DealBeacon list.
// All money math lives here so the list, the detail page and the stats bar
// always agree on a deal's discount and saving.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.sale) return 0;
  return Math.round(((deal.was - deal.sale) / deal.was) * 100);
}

export function savingUsd(deal) {
  return Math.round((deal.was - deal.sale) * 100) / 100;
}

// Verdict order for "best deals first": a named record low beats a big cut,
// a big cut beats a routine sale; ties break on discount, then on dollars.
export function verdictRank(deal) {
  if (deal.v === "LOW") return 0;
  if (deal.v === "STRONG") return 1;
  return 2;
}

export function verdictLabel(code) {
  if (code === "LOW") return "ALL-TIME LOW";
  if (code === "STRONG") return "STRONG DEAL";
  return "ROUTINE SALE";
}

export function verdictHint(code) {
  if (code === "LOW") return "The source named this a record or lowest-ever price.";
  if (code === "STRONG") return "25% or more off the usual price.";
  return "A real cut, but under 25% off — check the usual price before buying.";
}

function matchesText(deal, query) {
  if (!query) return true;
  const hay = [deal.name, deal.store, deal.cat, deal.src, verdictLabel(deal.v)]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

function matchesBand(deal, band) {
  const pct = discountPct(deal);
  if (band === "50") return pct >= 50;
  if (band === "25") return pct >= 25 && pct < 50;
  if (band === "under25") return pct < 25;
  return true;
}

export function applyFilters(deals, state) {
  return deals.filter(
    (deal) =>
      matchesText(deal, state.q) &&
      (state.cat === "all" || deal.cat === state.cat) &&
      (state.store === "all" || deal.store === state.store) &&
      (state.verdict === "all" || deal.v === state.verdict) &&
      matchesBand(deal, state.band),
  );
}

export function sortDeals(deals, sort) {
  const rows = deals.slice();
  if (sort === "pct") {
    rows.sort((a, b) => discountPct(b) - discountPct(a) || savingUsd(b) - savingUsd(a));
  } else if (sort === "save") {
    rows.sort((a, b) => savingUsd(b) - savingUsd(a) || discountPct(b) - discountPct(a));
  } else if (sort === "price") {
    rows.sort((a, b) => a.sale - b.sale || discountPct(b) - discountPct(a));
  } else {
    // "best": verdict first, then biggest discount, then biggest saving.
    rows.sort(
      (a, b) =>
        verdictRank(a) - verdictRank(b) ||
        discountPct(b) - discountPct(a) ||
        savingUsd(b) - savingUsd(a),
    );
  }
  return rows;
}

export function distinctValues(deals, field) {
  return [...new Set(deals.map((deal) => deal[field]))].sort();
}

// Store search pages used for "also at" comparison rows and for deals whose
// link is a store search. Brand stores with no public search page get none.
const SEARCH_BASES = {
  Amazon: "https://www.amazon.com/s?k=",
  Walmart: "https://www.walmart.com/search?q=",
  "Best Buy": "https://www.bestbuy.com/site/searchpage.jsp?st=",
  Target: "https://www.target.com/s?searchTerm=",
  "B&H Photo": "https://www.bhphotovideo.com/c/search?Ntt=",
  Newegg: "https://www.newegg.com/p/pl?d=",
  "PlayStation Store": "https://store.playstation.com/en-us/search/",
};

export function storeSearchUrl(store, productName) {
  const base = SEARCH_BASES[store];
  if (!base) return null;
  return base + encodeURIComponent(productName).replace(/%20/g, "+");
}

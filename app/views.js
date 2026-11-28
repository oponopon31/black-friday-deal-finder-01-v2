// views.js — HTML for the DealBeacon list page and deal detail page.
// Every number shown here comes from filters.js, so a card, its detail page
// and the stats bar can never disagree about a price.
import { discountPct, savingUsd, verdictLabel, verdictHint, storeSearchUrl } from "./filters.js";

export function money(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function verdictBadge(deal) {
  return `<span class="badge v-${deal.v.toLowerCase()}">${verdictLabel(deal.v)}</span>`;
}

function linkTag(deal) {
  if (deal.kind === "direct") return `<span class="linkkind direct">Direct product link</span>`;
  if (deal.kind === "store") return `<span class="linkkind store">Store offer page</span>`;
  return `<span class="linkkind search">Store search link</span>`;
}

function bestPriceRow(deal) {
  const rows = [{ store: deal.store, price: deal.sale, here: true }].concat(
    (deal.also || []).map((row) => ({ store: row.store, price: row.price, here: false })),
  );
  const best = Math.min(...rows.map((row) => row.price));
  return rows.map((row) => ({
    store: row.store,
    price: row.price,
    here: row.here,
    best: row.price === best,
  }));
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const save = savingUsd(deal);
  const compared = (deal.also || []).length;
  return `<article class="card">
    <div class="card-top"><span class="cat">${esc(deal.cat)}</span>${verdictBadge(deal)}</div>
    <h3 class="card-name"><a href="#/deal/${deal.id}">${esc(deal.name)}</a></h3>
    <div class="card-store">${esc(deal.store)}${compared ? ` <span class="compared">· compared at ${compared + 1} stores</span>` : ""}</div>
    <div class="card-prices"><span class="sale">${money(deal.sale)}</span><span class="was">${money(deal.was)}</span><span class="pct">−${pct}%</span></div>
    <div class="card-save">You save ${money(save)}</div>
    <div class="card-check">Checked ${esc(deal.at)} · Source: ${esc(deal.src)}</div>
    <div class="card-actions"><a class="btn" href="${esc(deal.link)}" target="_blank" rel="noopener">View deal at ${esc(deal.store)} ↗</a>${linkTag(deal)}</div>
  </article>`;
}

export function renderStats(deals, shown) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const cats = new Set(deals.map((d) => d.cat)).size;
  const lows = deals.filter((d) => d.v === "LOW").length;
  const totalSave = deals.reduce((sum, d) => sum + savingUsd(d), 0);
  return `<strong>${deals.length} deals</strong> · ${stores} stores · ${cats} categories · <strong>${lows} all-time lows</strong> · ${money(totalSave)} total savings if you bought one of each · all prices checked 28 Nov 2026 · showing <strong>${shown}</strong>`;
}

export function renderList(deals, state) {
  if (!deals.length) {
    return `<div class="empty"><h2>No deals match that search</h2><p>Try a different word, or clear a filter — every deal is still listed under “All”.</p><p><a href="#/">Clear search &amp; filters</a></p></div>`;
  }
  return `<div class="grid">${deals.map(dealCard).join("")}</div>`;
}

function compareTable(deal) {
  const rows = bestPriceRow(deal);
  const body = rows
    .map((row) => {
      const url = row.here ? deal.link : storeSearchUrl(row.store, deal.name);
      const linkCell = url
        ? `<a href="${esc(url)}" target="_blank" rel="noopener">${row.here ? "View deal ↗" : "Search " + esc(row.store) + " ↗"}</a>`
        : `<span class="muted">price at ${esc(row.store)}</span>`;
      return `<tr class="${row.best ? "best-row" : ""}"><td>${esc(row.store)}${row.here ? " (this deal)" : ""}</td><td class="num">${money(row.price)}</td><td>${row.best ? "<strong>Best price ✓</strong>" : ""}</td><td>${linkCell}</td></tr>`;
    })
    .join("");
  return `<table class="compare"><thead><tr><th>Store</th><th>Price</th><th></th><th>Link</th></tr></thead><tbody>${body}</tbody></table>`;
}

export function renderDetail(deal) {
  const pct = discountPct(deal);
  const save = savingUsd(deal);
  const compared = (deal.also || []).length;
  return `<div class="detail">
    <p class="back"><a href="#/">← Back to all deals</a></p>
    <div class="detail-head">
      <div>
        <div class="card-top"><span class="cat">${esc(deal.cat)}</span>${verdictBadge(deal)}</div>
        <h2>${esc(deal.name)}</h2>
        <p class="detail-store">Sold at <strong>${esc(deal.store)}</strong></p>
      </div>
      <div class="detail-price">
        <div class="sale big">${money(deal.sale)}</div>
        <div class="was big">${money(deal.was)} usual price</div>
        <div class="pct big">−${pct}% · you save ${money(save)}</div>
      </div>
    </div>
    <div class="detail-grid">
      <section class="panel">
        <h3>Is it really a deal?</h3>
        <p><strong>${verdictLabel(deal.v)}.</strong> ${esc(verdictHint(deal.v))}${deal.note ? ` ${esc(deal.note)}` : ""}</p>
        <p class="muted">The discount is worked out from the two prices above: ${money(deal.was)} − ${money(deal.sale)} = ${money(save)} saved, ${pct}% off.</p>
      </section>
      <section class="panel">
        <h3>Where the price was checked</h3>
        <p>Checked <strong>${esc(deal.at)}</strong><br>Source: <strong>${esc(deal.src)}</strong></p>
        <p class="muted">Every price on this site was read on 28 Nov 2026 from the source named here. Full per-deal log: DEAL-CHECK-LOG.md in the repository.</p>
      </section>
    </div>
    <section class="panel">
      <h3>Compared across stores ${compared ? `(${compared + 1} stores)` : ""}</h3>
      ${compared ? compareTable(deal) : `<p class="muted">No other store in our check list sells this exact product at a Black Friday price today — this is the only price we verified.</p>`}
    </section>
    <div class="detail-actions">
      <a class="btn big-btn" href="${esc(deal.link)}" target="_blank" rel="noopener">View deal at ${esc(deal.store)} ↗</a>
      ${linkTag(deal)}
      <span class="muted">Prices move fast on Black Friday — the store page is the final word.</span>
    </div>
  </div>`;
}

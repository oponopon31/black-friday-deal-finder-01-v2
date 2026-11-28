// main.js — boots DealBeacon: reads the hash route, wires the toolbar and
// renders the list or one deal detail page. No network requests: all data is
// local, in data.js.
import { DEALS, META } from "./data.js";
import { applyFilters, sortDeals, distinctValues } from "./filters.js";
import { renderList, renderDetail, renderStats } from "./views.js";

const view = document.getElementById("view");
const statsBar = document.getElementById("stats");
const searchBox = document.getElementById("q");
const catPick = document.getElementById("cat");
const storePick = document.getElementById("store");
const bandPick = document.getElementById("band");
const verdictPick = document.getElementById("verdict");
const sortPick = document.getElementById("sort");
const resultCount = document.getElementById("result-count");

const DEFAULTS = { q: "", cat: "all", store: "all", band: "all", verdict: "all", sort: "best" };

function fillOptions(select, values, allLabel) {
  select.innerHTML = `<option value="all">${allLabel}</option>` + values.map((v) => `<option value="${v}">${v}</option>`).join("");
}

function readState() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [path, query] = hash.split("?");
  const params = new URLSearchParams(query || "");
  if (path.startsWith("deal/")) {
    return { route: "detail", id: path.slice(5), ...DEFAULTS };
  }
  return {
    route: "list",
    q: params.get("q") || "",
    cat: params.get("cat") || "all",
    store: params.get("store") || "all",
    band: params.get("band") || "all",
    verdict: params.get("verdict") || "all",
    sort: params.get("sort") || "best",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat !== "all") params.set("cat", state.cat);
  if (state.store !== "all") params.set("store", state.store);
  if (state.band !== "all") params.set("band", state.band);
  if (state.verdict !== "all") params.set("verdict", state.verdict);
  if (state.sort !== "best") params.set("sort", state.sort);
  const query = params.toString();
  const next = "#/" + (query ? "?" + query : "");
  if (location.hash !== next) history.replaceState(null, "", next);
}

function currentState() {
  return {
    q: searchBox.value.trim(),
    cat: catPick.value,
    store: storePick.value,
    band: bandPick.value,
    verdict: verdictPick.value,
    sort: sortPick.value,
  };
}

function render() {
  const state = readState();
  if (state.route === "detail") {
    const deal = DEALS.find((d) => d.id === state.id);
    document.getElementById("toolbar").style.display = "none";
    statsBar.innerHTML = renderStats(DEALS, DEALS.length);
    view.innerHTML = deal
      ? renderDetail(deal)
      : `<div class="empty"><h2>That deal is not on the list</h2><p><a href="#/">Back to all deals</a></p></div>`;
    document.title = deal ? `${deal.name} — ${META.siteName}` : META.siteName;
    return;
  }
  document.getElementById("toolbar").style.display = "";
  searchBox.value = state.q;
  catPick.value = state.cat;
  storePick.value = state.store;
  bandPick.value = state.band;
  verdictPick.value = state.verdict;
  sortPick.value = state.sort;
  const filtered = sortDeals(applyFilters(DEALS, state), state.sort);
  statsBar.innerHTML = renderStats(DEALS, filtered.length);
  resultCount.textContent = `${filtered.length} of ${DEALS.length} deals`;
  view.innerHTML = renderList(filtered, state);
  document.title = `${META.siteName} — Black Friday deals checked ${META.checkedDay}`;
}

function onToolbarChange() {
  writeState(currentState());
  render();
}

fillOptions(catPick, distinctValues(DEALS, "cat"), "All categories");
fillOptions(storePick, distinctValues(DEALS, "store"), "All stores");
[searchBox, catPick, storePick, bandPick, verdictPick, sortPick].forEach((el) => {
  el.addEventListener(el === searchBox ? "input" : "change", onToolbarChange);
});
window.addEventListener("hashchange", render);
render();

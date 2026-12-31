// Research records remain available without a subscription.
let section = "Shortlist",
  filingType = "All",
  selectedTicker = "All";
const itemButton = (t, label, action = "detail", cls = "outline small") =>
  btn(action, label, cls, 'data-t="' + esc(t) + '"');
const tags = (labels, kind = "") =>
  labels
    .map((s) => '<span class="tag ' + kind + '">' + esc(s) + "</span>")
    .join("");
const callButton = (t, day, text) =>
  btn(
    "event",
    text,
    "link",
    'data-day="' + esc(day) + '" data-t="' + esc(t) + '"',
  );
const listOf = (items) =>
  "<ul>" + items.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
const activity = (x) => x.reasons.length;
function eligible() {
  return D.rows
    .filter((r) => checks(r) === 5)
    .map((r) => ({ ...r, ...D.intel.signals[r.t] }))
    .sort(
      (a, b) =>
        activity(b) - activity(a) ||
        a.risks.length - b.risks.length ||
        b.t.localeCompare(a.t),
    );
}
function leaders() {
  return eligible()
    .filter((r) => !r.exclusions.length)
    .slice(0, 2);
}
function banner() {
  const picks = leaders();
  return (
    '<section class="panel quick"><a href="#research">' +
    icon("ScanSearch", 21) +
    'Research shortlist</a><div class="inline">' +
    picks
      .map((r) => itemButton(r.t, logo(r.t) + esc(r.t), "detail", "quickCo"))
      .join("") +
    (picks.length ? "" : "No qualifying leads yet") +
    '</div><a href="#research" class="link">Explore evidence ' +
    icon("ArrowRight", 16) +
    "</a>" + ('<a class="discoveryEntry" href="#themes">Discover themes '+icon("ArrowRight",16)+'</a>')+"</section>"
  );
}
function insight(r) {
  const q = r.quarters,
    top = q[0],
    prior = q[1];
  let text = prior
    ? "Revenue went from " +
      money(prior.revenue) +
      " to " +
      money(top.revenue) +
      " between " +
      date(prior.end, true) +
      " and " +
      date(top.end, true) +
      ". "
    : "";
  if (top?.growth != null && prior?.growth != null)
    text +=
      "Year-over-year growth moved from " +
      pct(prior.growth) +
      " to " +
      pct(top.growth) +
      ".";
  return text;
}
function shortlist() {
  const picks = leaders(),
    others = eligible().filter((x) => !picks.some((r) => r.t === x.t));
  return (
    '<div class="researchGrid">' +
    picks
      .map((r) => {
        let q = r.quarters[0],
          topics = D.intel.topics.filter((x) =>
            x.leads.some((l) => l.t === r.t),
          );
        let question =
          q.ocf < 0
            ? "Can repeat orders turn revenue growth into cash before the company has to issue shares?"
            : q.growth > 1
              ? "How much of the surge came from a small starting base, and are orders recurring?"
              : "Are new orders growing faster than costs, and can margins hold?";
        let risk =
          q.ocf < 0
            ? "Operations used " + money(-q.ocf) + " in the latest quarter. "
            : q.ocf == null
              ? "Cash generation is unverified. "
              : "";
        return (
          '<article class="panel pad pick"><div class="split">' +
          itemButton(r.t, company(r.t), "detail", "identity") +
          save(r.t) +
          '</div><div class="inline facts"><div><small>Revenue YoY</small><b class="up">' +
          pct(q.growth, true) +
          "</b></div><div><small>20 sessions</small><b>" +
          pct(r.move, true) +
          "</b></div><div><small>Float</small><b>" +
          (r.float_shares / 1e6).toFixed(2) +
          "M" +
          "</b></div></div><p>" +
          insight(r) +
          "</p><small>Latest quarter · " +
          date(q.end, true) +
          " · " +
          esc(q.source) +
          '</small><div class="inline">' +
          tags(topics.map((x) => x.topic)) +
          "</div><h3>What supports the case</h3>" +
          listOf(r.reasons) +
          '<div class="caution"><b>What could go wrong</b><p>' +
          risk +
          esc(
            r.risks.filter((x) => !/operating cash flow/i.test(x)).join(" · "),
          ) +
          "</p></div><p><b>Next question</b> · " +
          question +
          '</p><div class="split">' +
          itemButton(
            r.t,
            "Read company research " + icon("ArrowRight", 15),
            "detail",
            "link",
          ) +
          btn(
            "archive",
            "Filings",
            "outline small",
            'data-t="' + esc(r.t) + '"',
          ) +
          "</div></article>"
        );
      })
      .join("") +
    "</div>" +
    (!picks.length
      ? '<div class="panel pad">No current stocks clear the research checks. Update research or review the excluded stocks below.</div>'
      : "") +
    '<section class="panel pad"><h2>Why the other matches stayed out</h2>' +
    others
      .map(
        (r) =>
          '<div class="rule split">' +
          itemButton(r.t, esc(r.t), "detail", "link") +
          "<small>" +
          esc(
            r.exclusions.join(" · ") ||
              "Fewer supporting signals or more unresolved risks",
          ) +
          "</small></div>",
      )
      .join("") +
    "<details><summary>How the shortlist works</summary><p>Scout starts with all five checks under your current filters. It requires at least two reported quarters, the latest within 165 days, sales of $1M or more, a price of at least $1, recent price history, and a 20-session move between −35% and +40%. When available, reported growth must exceed 20%, and cash must cover two quarters of current operating burn.</p><p>At least three supporting signals are needed. Each observation in the positive list counts once. The two highest counts come first, with fewer warnings breaking ties. Related signals can overlap. Missing data, share issuance and volatile prices deserve particular attention. </p><p>These are research rules, not a forecast or a tested probability of a breakout. Some names may be falling sharply. Market data can be delayed.</p></details></section>"
  );
}
function filingRow(f) {
  const text = Object.entries(f.signals || {})
    .map(([k, v]) => "<p><b>" + esc(k) + "</b> …" + esc(v) + "…</p>")
    .join("");
  return (
    '<div class="rule"><div class="split"><b>' +
    esc(f.t || "") +
    " " +
    esc(f.form) +
    "</b><small>" +
    date(f.day, true) +
    "</small>" +
    link(f.url, "Open filing") +
    "</div><small>" +
    esc(f.title) +
    "</small>" +
    (text
      ? "<details><summary>Read excerpts</summary>" +
        text +
        link(f.source, "Excerpt source") +
        "</details>"
      : "") +
    "</div>"
  );
}
function filingsPanel() {
  const filters = {
    All: /.*/,
    Financials: /^(10-|20-F|40-F)/,
    Events: /^[68]-K/,
    Financing: /^([SF]-|424)/,
    Ownership: /^(4$|.*13[DG])/,
  };
  let items = D.intel.filings.filter(
    (f) =>
      (selectedTicker === "All" || f.t === selectedTicker) &&
      filters[filingType].test(f.form),
  );
  return (
    '<div class="panel pad"><div class="split"><h2>' +
    items.length +
    ' filing records</h2><select aria-label="Filter by company" id="issuer">' +
    ["All", ...D.intel.tracked.slice().sort()]
      .map(
        (t) =>
          "<option " +
          (t === selectedTicker ? "selected" : "") +
          ">" +
          esc(t) +
          "</option>",
      )
      .join("") +
    '</select></div><p>Up to two years of indexed filings via Yahoo Finance. Open the original documents for details. Registration statements can signal possible dilution. Confirm issuance in the filing.</p><div class="inline">' +
    Object.keys(filters)
      .map((k) =>
        btn(
          "filingFilter",
          k,
          (k === filingType ? "primary" : "outline") + " small",
          'data-k="' + k + '"',
        ),
      )
      .join("") +
    "</div>" +
    (items.map(filingRow).join("") ||
      "<p>No matching records in the current index.</p>") +
    "</div>"
  );
}
function renderResearch() {
  const pages = {
    Shortlist: shortlist,
    "Theme discovery":discoveryPanel, Authors:authorPanel,
    "SEC monitor": filingsPanel,
    Transcripts: ()=>callsPanel()+coverage(),
    Interviews:interviews,
    Bottlenecks: themesPanel,


  };
  let last = section === "Theme discovery" ? null : D.intel.prefs.last;
  main.innerHTML =
    '<div class="heading"><div><h1>Research desk</h1><div class="sub">Research snapshot · December 31, 2026' +
    (last ? " · Checked " + new Date(last * 1000).toLocaleString() : "") +
    '</div></div><div class="actions">' +
    '</div></div><div class="researchTabs inline">' +
    Object.keys(pages)
      .map((k) =>
        btn("section", k, section === k ? "active" : "", 'data-k="' + k + '"'),
      )
      .join("") +
    '</div><div class="desk">' +
    pages[section]() +
    "</div>";
}
function recordPanel(t, doc) {
  const q = doc.quarters,
    signal = D.intel.signals[t],
    buys = doc.buys || [],
    holders = doc.holders || [];
  const events = D.events.filter((x) => x.t === t && x.day >= D.today);
  return (
    "<h3>Research history</h3>" +
    (events.length
      ? "<p>" +
        callButton(
          t,
          events[0].day,
          "Expected earnings · " + date(events[0].day, true),
        ) +
        "</p>"
      : "") +
    (doc.updated
      ? "<small>Last check · " +
        stamp(doc.updated) +
        " · " +
        esc((doc.issues || []).join(" · ")) +
        "</small>"
      : "<p>This snapshot has no detailed history for this company. See the external sources below.</p>") +
    '<div class="inline resources">' +
    (doc.filings?.length
      ? itemButton(t, "All " + doc.filings.length + " filings", "archive")
      : "") +
    "</div>" +
    (signal?.exclusions.length
      ? "<p>Shortlist limits · " + esc(signal.exclusions.join(" · ")) + "</p>"
      : "") +
    (q.length
      ? '<h3>Quarterly results</h3><div class="quarterList">' +
        q
          .map(
            (x) =>
              '<div class="rule"><div class="split"><b>' +
              date(x.end, true) +
              "</b><small>" +
              esc(x.source) +
              "</small></div><small>Sales " +
              money(x.revenue) +
              " · YoY " +
              pct(x.growth, true) +
              " · Gross margin " +
              pct(x.gross_margin) +
              " · Operating cash flow " +
              money(x.ocf) +
              "</small></div>",
          )
          .join("") +
        "</div>"
      : "") +
    (doc.facts?.shares?.length
      ? "<details><summary>Shares outstanding</summary><p>Changes can reflect issuance, splits or class changes.</p>" +
        doc.facts.shares
          .map(
            (x) =>
              "<p>" + date(x.end, true) + " · " + compact(x.shares) + "</p>",
          )
          .join("") +
        "</details>"
      : "") +
    (doc.updated
      ? "<details><summary>Insider and institutional activity</summary><p>Reported purchases in the past 180 days via Yahoo Finance. Verify transactions on Form 4.</p>" +
        (buys
          .map(
            (x) =>
              "<p>" +
              date(x.day, true) +
              " · " +
              esc(x.person) +
              " · " +
              compact(x.shares) +
              " shares</p>",
          )
          .join("") || "<small>No purchases available in this feed.</small>") +
        "<h3>Reported institutional positions</h3>" +
        (holders
          .map(
            (x) =>
              "<p>" +
              esc(x.holder) +
              " · " +
              compact(x.shares) +
              " shares · " +
              pct(x.change, true) +
              " change · " +
              date(x.day, true) +
              "</p>",
          )
          .join("") || "<small>Data unavailable</small>") +
        "</details>"
      : "") +
    (doc.filings?.length
      ? "<details><summary>Latest disclosures</summary>" +
        doc.filings.slice(0, 5).map(filingRow).join("") +
        "</details>"
      : "")
  );
}

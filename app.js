const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog");
const peers = {
  MSFT: "Microsoft",
  NVDA: "NVIDIA",
  AMZN: "Amazon",
  GOOGL: "Alphabet",
  META: "Meta Platforms",
  AVGO: "Broadcom",
  ETN: "Eaton",
  VRT: "Vertiv",
  AAPL: "Apple",
  AMD: "AMD",
  TSM: "TSMC",
  ASML: "ASML",
  INTC: "Intel",
  ORCL: "Oracle",
  TSLA: "Tesla",
};
const logos = new Set(
  "AAPL AMD AMZN ASML AVGO BKV CGC CRML DJT DUOT ENRD GOOGL INTC JLHL MSFT NVDA ORCL PONY QTEX RSKD SHAZ TSLA TSM VRT WVE".split(
    " ",
  ),
);
const icon = (key, size = 18) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
  icons[key]
    .map(
      ([tag, atts]) =>
        "<" +
        tag +
        " " +
        Object.entries(atts)
          .map(([a, v]) => a + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("") +
  "</svg>";
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const money = (v) => (v == null ? "Unknown" : "$" + compact(v));
const compact = (v) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(v);
const pct = (v, sign = false) =>
  v == null
    ? "—"
    : (sign && v > 0 ? "+" : "") +
      (v * 100).toLocaleString("en-US", { maximumFractionDigits: 1 }) +
      "%";
const vol = (v) => (v == null ? "—" : v.toFixed(2) + "×");
const price = (n) => "$" + n.toFixed(n < 1 ? 3 : 2);
const date = (s, year = false) =>
  new Date(s + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(year ? { year: "numeric" } : {}),
  });
const stamp = (s) =>
  new Date(s.replace(" ", "T") + "Z").toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const btn = (a, txt, cls = "", extra = "") =>
  '<button class="' +
  cls +
  '" data-do="' +
  a +
  '" ' +
  extra +
  ">" +
  txt +
  "</button>";
const link = (url, name) =>
  '<a class="link" target="_blank" rel="noopener noreferrer" href="' +
  esc(url) +
  '">' +
  esc(name) +
  " " +
  icon("ExternalLink", 14) +
  "</a>";
let D,
  criteria,
  filter = "all",
  sort = "checks",
  dir = -1,
  period = "up",
  page = 0,
  toastTimer,
  polling = false,
  selection = 0;
const specialTab = () => D &&  (location.hash==="#insiders"?"Insider buys":location.hash==="#sec"?"SEC monitor":location.hash==="#themes"?"Theme discovery":location.hash==="#authors"?"Authors":"");
const view = () => specialTab() ? "research" :
  ["watchlist", "earnings", "research", "biotech"].includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : "overview";
const row = (t) => D.rows.find((r) => r.t === t);
const name = (t) => peers[t] || row(t)?.name || t;
const saved = (t) => D.saved.includes(t);
const save = (t) =>
  btn(
    "save",
    icon("Bookmark", 18),
    "icon save " + (saved(t) ? "on" : ""),
    'data-t="' +
      esc(t) +
      '" aria-label="' +
      (saved(t) ? "Remove " : "Save ") +
      esc(t) +
      '" aria-pressed="' +
      saved(t) +
      '"',
  );
const logo = (t) =>
  '<span class="logo">' +
  (logos.has(t)
    ? '<img src="logos/' + esc(t) + '.png" alt="">'
    : t === "META"
      ? '<strong style="color:#0876fa;font-size:29px">∞</strong>'
      : "<b>" + esc(t.slice(0, 2)) + "</b>") +
  "</span>";
const company = (t) =>
  logo(t) +
  '<span class="co"><b>' +
  esc(t) +
  "</b><small>" +
  esc(name(t)) +
  "</small></span>";
function notify(text) {
  clearTimeout(toastTimer);
  $("#toast").textContent = text;
  $("#toast").classList.add("show");
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 5000);
}
async function api(path="/api/state", data){
 if(data?.action==="save"){
  const list=new Set(D.saved)
  if(data.on)list.add(data.ticker);else list.delete(data.ticker)
  localStorage.setItem('watchlist',JSON.stringify([...list]))
  return {ok:true}
 }
 if(path==="/api/state")return {...snapshot,saved:JSON.parse(localStorage.getItem("watchlist")||"[]")}
 if(path.startsWith("/api/company/")){
 const t=decodeURIComponent(path.slice(13))
 return {doc:D.reports[t]||{quarters:[]},evaluations:[],calls:D.intel.calls.filter(c=>c.t===t).map(c=>({...c,event_date:c.day}))}
 }
 throw Error("Unavailable in this snapshot.")
}
function eventDetail(t,day){
 const call=D.intel.calls.find(c=>c.t===t&&c.day===day)
 const earlier=D.intel.calls.find(c=>c.t===t&&c.day<day)
 show('<div class="identity">'+company(t)+'</div>',
 '<h2>'+date(day,true)+'</h2><p>'+(call?'Company-published earnings transcript':day<D.today?'No issuer transcript linked for this event.':'Expected earnings. Confirm the date with investor relations.')+'</p>'+
 (call?'<div class="inline">'+tags(call.topics)+'</div><p>'+link(call.source,"Open original transcript")+'</p>':'')+
 (earlier?'<h3>Previous call · '+date(earlier.day,true)+'</h3><div class="inline">'+tags(earlier.topics)+'</div><p>'+link(earlier.source,'Read prior transcript')+'</p>':'')+
 '<h3>What to check</h3><p>Compare orders, delivery timelines and margins. Look for quantified results against earlier guidance.</p>'+sources(t)+(row(t)?'<p>'+itemButton(t,"Open stock")+'</p>':""),true)
}
function publicSources(){
 return '<div class="panel pad"><h2>Transcript library</h2><p>Compare topics and read the original call transcripts from issuers and Stock Analysis.</p>'+btn("library","Browse calls","outline")+'</div>'
}
function callsPanel(){
 return '<div class="panel pad"><h2>'+D.intel.calls.length+' call transcripts</h2><p>Review the topics mentioned on each call, then open the transcript for the complete remarks.</p>'+D.intel.calls.map(c=>'<div class="rule split">'+callButton(c.t,c.day,c.t+' · '+date(c.day,true))+'<div class="inline">'+tags(c.topics)+'</div></div>').join('')+'</div>'
}
function themesPanel(){
 return '<div class="panel pad"><h2>Topics across earnings calls</h2><p>Companies below use related terms in their business descriptions. Check the filings for evidence of orders and actual constraints.</p></div>'+D.intel.topics.map(g=>'<section class="panel pad"><h2>'+esc(g.topic)+'</h2><p class="inline">'+g.calls.map(c=>callButton(c.t,c.day,c.t+" · "+date(c.day,true))).join('')+'</p><div class="inline">'+(g.leads.map(t=>itemButton(t,t)).join('')||"No matching descriptions")+'</div></section>').join('')
}
const post = (data) => api("/api", data);
function tests(r) {
  const c = criteria,
    net = r.cash != null && r.debt != null ? r.cash - r.debt : null;
  return [
    [
      "Company size",
      r.cap >= c.min_cap && r.cap <= c.max_cap,
      money(r.cap),
      "Target market value between " +
        money(c.min_cap) +
        " and " +
        money(c.max_cap) +
        ".",
    ],
    [
      "Shares available",
      r.float_shares > 0 && r.float_shares < c.max_float,
      compact(r.float_shares),
      "Target fewer than " +
        compact(c.max_float) +
        " shares available for public trading. Smaller floats can amplify price swings.",
    ],
    [
      "Revenue growth",
      r.growth != null && r.growth > c.min_growth,
      pct(r.growth, true),
      "Target growth for quarterly sales is more than " +
        pct(c.min_growth) +
        " versus a year ago.",
    ],
    [
      "Balance sheet",
      (net != null && net > 0) ||
        (r.de != null && r.de >= 0 && r.de < c.max_de),
      "Cash " + money(r.cash) + " · Debt " + money(r.de),
      "More cash than debt, or debt relative to equity below " +
        c.max_de +
        ". Current debt/equity is " +
        (r.de?.toFixed(2) ?? "unknown") +
        ".",
    ],
    [
      "Trading activity",
      r.high > 0 && r.price >= r.high * (1 - c.max_drawdown) || r.rvol > c.min_rvol,
      vol(r.rvol) + " volume",
      "Within " +
        pct(c.max_drawdown) +
        " of the 52-week high or above " +
        c.min_rvol +
        "× average volume. The high was " +
        price(r.high) +
        ".",
    ],
  ];
}
const checks = (r) => tests(r).filter((x) => x[1]).length;
const change = (r) =>
  r.prices?.length > 1 ? r.price / r.prices.at(-2)[1] - 1 : null;
function chart(r, large = false) {
  let p = (r.prices || []).slice(large ? -130 : -30).map((x) => x[1]);
  if (p.length < 2) return "";
  let hi = Math.max(...p),
    lo = Math.min(...p),
    w = large ? 520 : 86,
    h = large ? 143 : 32,
    col = p.at(-1) >= p[0] ? "#10966b" : "#df645a";
  let d = p
    .map(
      (v, i) =>
        (i ? "L" : "M") +
        ((i * w) / (p.length - 1)).toFixed(2) +
        " " +
        (h - 3 - ((h - 6) * (v - lo)) / (hi - lo || 1)).toFixed(2),
    )
    .join("");
  const id = "grad" + r.t + (large ? "big" : "");
  return (
    '<svg class="' +
    (large ? "plot" : "spark") +
    '" viewBox="0 0 ' +
    w +
    " " +
    h +
    '" role="img" aria-label="Closing prices, last ' +
    p.length +
    ' trading sessions"><defs><linearGradient id="' +
    esc(id) +
    '" x2="0" y2="1"><stop stop-color="' +
    col +
    '" stop-opacity=".18"/><stop offset="100%" stop-color="' +
    col +
    '" stop-opacity="0"/></linearGradient></defs><path fill="url(#' +
    esc(id) +
    ')" d="' +
    d +
    "V" +
    h +
    'H0Z"/><path fill="none" stroke="' +
    col +
    '" stroke-linecap="round" stroke-linejoin="round" stroke-width="' +
    (large ? 2 : 1.65) +
    '" d="' +
    d +
    '"/></svg>'
  );
}
function metrics() {
  return (
    '<div class="metrics">' +
    [
      ["Stocks screened", D.rows.length, "ScanLine", "all"],
      [
        "Full matches",
        D.rows.filter((r) => checks(r) === 5).length,
        "CircleCheck",
        "match",
      ],
      [
        "Near misses",
        D.rows.filter((r) => checks(r) === 4).length,
        "Target",
        "near",
      ],
    ]
      .map(([label, n, ic, f], i) =>
        btn(
          "filter",
          '<canvas aria-hidden="true"></canvas><span>' +
            icon(ic, 19) +
            label +
            "</span><b>" +
            n +
            "</b>",
          "metric m" + i,
          'data-f="' + f + '"',
        ),
      )
      .join("") +
    "</div>"
  );
}
function table() {
  const list = D.rows.filter((r) =>
    view() === "watchlist"
      ? saved(r.t)
      : filter === "match"
        ? checks(r) === 5
        : filter === "near"
          ? checks(r) === 4
          : true,
  );
  const val = (r) => (sort === "checks" ? checks(r) : (r[sort] ?? -Infinity));
  list.sort(
    (a, b) =>
      dir *
        (typeof val(a) === "string"
          ? val(a).localeCompare(val(b))
          : val(a) - val(b)) || a.t.localeCompare(b.t),
  );
  const head = [
    ["Company", "t"],
    ["Price", "price"],
    ["30 days", ""],
    ["Rev. growth", "growth"],
    ["Rel. volume", "rvol"],
    ["Checks", "checks"],
  ];
  const max = Math.max(1, Math.ceil(list.length / 10));
  page = Math.min(page, max - 1);
  return (
    '<section class="panel stocks"><div class="panelhead"><h2>' +
    (view() === "watchlist" ? "Saved stocks" : "Stock screener") +
    "</h2>" +
    (view() === "watchlist"
      ? btn("search", icon("Plus", 16) + " Find stocks", "outline small")
      : '<div class="tabs">' +
        [
          ["All stocks", "all"],
          ["Full matches", "match"],
          ["Near misses", "near"],
        ]
          .map(([l, k]) =>
            btn(
              "filter",
              l,
              filter === k ? "active" : "",
              'data-f="' + k + '"',
            ),
          )
          .join("") +
        "</div>") +
    "</div>" +
    screenGuide(list) +
    (list.length
      ? "<table><thead><tr>" +
        head
          .map(
            ([label, key]) =>
              "<th>" +
              (key
                ? btn(
                    "sort",
                    label +
                      icon(
                        sort === key
                          ? dir === 1
                            ? "ArrowUp"
                            : "ArrowDown"
                          : "ChevronsUpDown",
                        13,
                      ),
                    "",
                    'data-k="' + key + '"',
                  )
                : label) +
              "</th>",
          )
          .join("") +
        "<th></th></tr></thead><tbody>" +
        list
          .slice(page * 10, page * 10 + 10)
          .map((r) => {
            const n = checks(r),
              t = esc(r.t);
            return (
              '<tr data-do="detail" data-t="' +
              t +
              '"><td>' +
              btn("detail", company(r.t), "identity", 'data-t="' + t + '"') +
              "</td><td><b>" +
              price(r.price) +
              '</b><small class="' +
              (change(r) < 0 ? "down" : "up") +
              '">' +
              pct(change(r), true) +
              "</small></td><td>" +
              chart(r) +
              '</td><td class="' +
              (r.growth > 0 ? "up" : "down") +
              ' wide">' +
              pct(r.growth, true) +
              "</td><td>" +
              vol(r.rvol) +
              '</td><td><span class="score s' +
              n +
              '">' +
              (n === 5 ? icon("CircleCheck", 14) : "") +
              n +
              "/5</span>" + checkNote(r) +
              (D.scores[r.t]
                ? "<small>AI " + D.scores[r.t] + "/25</small>"
                : "") +
              "</td><td>" +
              save(t) +
              "</td></tr>"
            );
          })
          .join("") +
        '</tbody></table><div class="paginator"><small>' +
        (page * 10 + 1) +
        "–" +
        Math.min(list.length, page * 10 + 10) +
        " of " +
        list.length +
        " stocks</small>" +
        btn(
          "prev",
          icon("ChevronLeft", 16),
          "outline small",
          'aria-label="Previous" ' + (page ? "" : "disabled"),
        ) +
        btn(
          "next",
          icon("ChevronRight", 16),
          "outline small",
          'aria-label="Next" ' + (page + 1 === max ? "disabled" : ""),
        ) +
        "</div>"
      : '<div class="empty">' +
        icon("Bookmark", 28) +
        "<h3>" +
        (view() === "watchlist"
          ? "Save stocks to follow them"
          : "No stocks in this group") +
        "</h3>" +
        btn("reset", "View all stocks", "outline") +
        "</div>") +
    "</section>"
  );
}
function calendar(full = false) {
  let items = D.events.filter((e) =>
    period === "up" ? e.day >= D.today : e.day < D.today,
  );
  if (period === "past") items.reverse();
  if (!full) items = items.slice(0, 6);
  return (
    '<section class="panel earnings"><div class="panelhead"><h2>' +
    icon("CalendarDays", 20) +
    (full ? "Earnings calendar" : "Earnings radar") +
    "</h2>" +
    (full
      ? ""
      : btn(
          "earnings",
          icon("ArrowUpRight", 19),
          "icon",
          'aria-label="Open earnings calendar"',
        )) +
    '</div><div class="tabs">' +
    [
      ["Upcoming", "up"],
      ["Recent", "past"],
    ]
      .map(([l, k]) =>
        btn("period", l, period === k ? "active" : "", 'data-k="' + k + '"'),
      )
      .join("") +
    '</div><div class="events">' +
    (items
      .map((e) =>
        btn(
          "event",
          '<span class="identity">' +
            company(e.t) +
            "</span>" +
            (full
              ? "<small>" +
                (period === "up"
                  ? "Estimated date"
                  : e.source
                    ? "Transcript available"
                    : "Earnings event") +
                "</small>"
              : "") +
            '<span class="date">' +
            date(e.day, full) +
            "</span>" +
            (full ? icon("ChevronRight", 16) : ""),
          "event",
          'data-day="' + esc(e.day) + '" data-t="' + esc(e.t) + '"',
        ),
      )
      .join("") || '<p class="empty">No dates available yet.</p>') +
    "</div>" +
    (full
      ? '<p class="note">Upcoming dates are estimates. Confirm them on the company’s investor relations page.</p>'
      : btn(
          "earnings",
          "View all earnings " + icon("ArrowRight", 16),
          "foot",
        )) +
    "</section>"
  );
}
function render() {
  let v = view();
  if(specialTab()) section=specialTab();
  $("nav").innerHTML = [
    ["Overview", "LayoutGrid"],
    ["Research", "BookOpen"],
    ["Biotech", "Activity"],
    ["Watchlist", "Bookmark"],
    ["Earnings", "CalendarDays"],
  ]
    .map(
      ([n, ic]) =>
        '<a href="#' +
        n.toLowerCase() +
        '" class="' +
        (v === n.toLowerCase() ? "active" : "") +
        '">' +
        icon(ic, 17) +
        n +
        "</a>",
    )
    .join("");
  if (v === "biotech") return renderBio();
  if (v === "research" && D.intel) return renderResearch();
  const titles = {
    overview: "Market overview",
    watchlist: "Watchlist",
    earnings: "Earnings radar",
  };
  let sub =
    v === "earnings"
      ? "Explore upcoming calls and review recent transcripts."
      : v === "watchlist"
        ? "Companies you’ve saved for a closer look."
        : D.rows.length
          ? "Public snapshot · " + stamp(D.rows[0].at)
          : "Run your first scan to find companies.";
  main.innerHTML =
    '<div class="heading"><div><h1>' +
    titles[v] +
    '</h1><div class="sub">' +
    (v === "overview" ? "<i></i>" : "") +
    esc(sub) +
    '</div></div><div class="actions">' +
    (v === "earnings"
      ? ""
      : btn(
          "criteria",
          icon("SlidersHorizontal", 17) + " Screen criteria",
          "outline",
        )) +
    btn(
      v === "earnings" ? "library" : "openResearch",
      icon("BookOpen", 17) +
        "<span>" +
        (D.job.busy
          ? "Updating…"
          : v === "earnings"
            ? "View calls"
            : "Discover themes") +
        "</span>",
      "primary",
      'id="scan" ' + (D.job.busy ? "disabled" : ""),
    ) +
    "</div></div>" +
    (v === "overview" ? (location.hash==="#overview"||!location.hash?bioHome():"")+outlookPanel()+frontPanel()+metrics() + (D.intel ? banner() : "") : "") +
    '<div class="grid">' +
    (v === "earnings" ? '<section class="panel pad front">'+callCoverage()+"</section>"+calendar(true) + publicSources() : table() + calendar()) +
    "</div>";
  $("main").querySelectorAll("canvas").forEach(landscape);
}
function show(title, body, drawer = false, extra = "") {
  selection++;
  modal.className = drawer ? "drawer" : "";
  modal.innerHTML =
    '<div class="top">' +
    title +
    extra +
    btn("close", icon("X", 20), "icon", 'aria-label="Close"') +
    '</div><div class="pad">' +
    body +
    '<div class="fail" role="alert"></div></div>';
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function sources(t) {
  const sym = encodeURIComponent(t);
  return (
    '<div class="inline">' +
    link(
      "https://www.sec.gov/edgar/browse/?CIK=" + sym + "&owner=include",
      "SEC filings",
    ) +
    link("https://finance.yahoo.com/quote/" + sym + "/", "Yahoo Finance") +
    (/^https:\/\//.test(row(t)?.website)
      ? link(row(t).website, "Company website")
      : "") +
    "</div>"
  );
}
function takeaway(r) {
  const gap = 1 - r.price / r.high;
  const demand =
    r.growth > 0
      ? "Sales rose " + pct(r.growth) + " year over year."
      : "Sales " +
        (r.growth < 0 ? "fell " + pct(-r.growth) : "were flat") +
        " year over year.";
  const activity =
    r.rvol == null
      ? ""
      : r.rvol > criteria.min_rvol
        ? " Trading volume reached " + vol(r.rvol) + " the usual level."
        : " Trading volume was " + vol(r.rvol) + " the 50-day average.";
  const location =
    gap > 0.01
      ? " The stock is " + pct(gap) + " below its 52-week high."
      : " The stock is close to its 52-week high.";
  const question =
    r.growth > 1
      ? "How much of that growth came from recurring orders versus a small comparison quarter or a one-time sale?"
      : gap > 0.45
        ? "Why is the stock so far below its high? Look for share issuance, weaker margins or a change in guidance."
        : r.debt > r.cash && r.cash != null
          ? "Can operating cash flow cover debt payments and new investments?"
          : "Are customers placing repeat orders, and are gross margins improving as sales grow?";
  return (
    '<div class="hint"><b>What stands out</b><p>' +
    demand +
    activity +
    location +
    "</p><b>Worth checking</b><p>" +
    question +
    "</p></div>"
  );
}
async function detail(t) {
  const r = row(t);
  if (!r) return notify("This stock is outside the snapshot.");
  const n = checks(r),
    days = r.prices;
  show(
    '<div class="identity">' + company(t) + "</div>",
    '<div class="split"><h1>' +
      price(r.price) +
      '</h1><span class="' +
      (change(r) < 0 ? "down" : "up") +
      '">' +
      pct(change(r), true) +
      " last session</span></div>" +
      chart(r, true) +
      (days?.length
        ? '<div class="split"><small>' +
          date(days[0][0], true) +
          "</small><small>" +
          date(days.at(-1)[0], true) +
          "</small></div>"
        : "") +
      takeaway(r) +
      ('<p>'+esc(shortInterest(r))+'</p>') +
      '<div id="history"></div>' +
      "<h3>" +
      n +
      " of 5 checks passed</h3>" +
      tests(r)
        .map(
          ([l, yes, v, text]) =>
            '<div class="rule"><div class="split"><b class="' +
            (yes ? "up" : "down") +
            '">' +
            icon(yes ? "CircleCheck" : "CircleAlert", 16) +
            l +
            "</b>" +
            esc(v) +
            "</div><small>" +
            esc(text) +
            "</small></div>",
        )
        .join("") +
      "<h3>Company research</h3>" +
      sources(t) +
      '<details><summary>My notes</summary><label>Questions and findings<textarea id="notes" data-t="' +
      esc(t) +
      '">' +
      esc(localStorage.getItem("notes-" + t)) +
      "</textarea></label><small>Saved automatically in this browser.</small></details> " +
      (r.summary
        ? "<details><summary>" +
          esc(r.industry || "Business overview") +
          "</summary><p>" +
          esc(r.summary) +
          "</p></details>"
        : "") +
      '<div id="analysis">Loading research…</div><p><small>Screened ' +
      stamp(r.at) +
      " · Prices may be delayed.</small></p>",
    true,
    save(t),
  );
  const current = selection;
  const { evaluations, calls, doc } = await api(
    "/api/company/" + encodeURIComponent(t),
  );
  if (current === selection && doc)
    $("#history").innerHTML = recordPanel(t, doc);
  if (current === selection)
    $("#analysis").innerHTML =
      "" +
      calls
        .map((x) =>
          btn(
            "event",
            "Read call · " + esc(x.event_date),
            "outline small",
            'data-t="' + esc(t) + '" data-day="' + esc(x.event_date) + '"',
          ),
        )
        .join("");
}
const fields = [
  ["min_cap", "Minimum size ($M)", 1e6],
  ["max_cap", "Maximum size ($M)", 1e6],
  ["max_float", "Maximum float (M shares)", 1e6],
  ["min_growth", "Minimum growth (%)", 0.01],
  ["max_de", "Maximum debt/equity", 1],
  ["min_rvol", "Relative volume (×)", 1],
  ["max_drawdown", "Distance from high (%)", 0.01],
];
function preferences() {
  show(
    "<h2>Screen criteria</h2>",
    '<p>Adjust how your current stocks are grouped. The public snapshot uses a fixed set of companies. Your changes stay in this browser.</p><form id="prefs"><div class="split">' +
      fields
        .map(
          ([k, l, n]) =>
            "<label>" +
            l +
            '<input required name="' +
            k +
            '" type="number" min="0" ' +
            (k === "max_drawdown" ? 'max="100"' : "") +
            ' step="any" value="' +
            Number((criteria[k] / n).toFixed(6)) +
            '"></label>',
        )
        .join("") +
      '</div><p>For the trading check, either the volume or distance rule can pass. These preferences are saved in this browser.</p><div class="split">' +
      btn("defaults", "Restore defaults") +
      '<button class="primary">Apply criteria</button></div></form>',
  );
}
function search() {
  show(
    "<h2>Find a company</h2>",
    '<form id="lookup"><input type="search" id="query" aria-label="Search company or ticker" placeholder="Company name or ticker" autocomplete="off" maxlength="55"></form><div id="results"></div>',
  );
  const input = $("#query");
  input.oninput = () => {
    const q = input.value.trim().toUpperCase();
    const external=researchNames(q);
    const matches = D.rows
      .filter((r) => (r.t + " " + name(r.t)).toUpperCase().includes(q))
      .sort(
        (a, b) =>
          Number(b.t === q) - Number(a.t === q) || checks(b) - checks(a),
      );
    $("#results").innerHTML = external.map(profileLink).join("")+
      matches
        .slice(0, 7)
        .map((r) =>
          btn(
            "detail",
            '<span class="identity">' +
              company(r.t) +
              "</span><span>" +
              checks(r) +
              "/5</span>",
            "event",
            'data-t="' + esc(r.t) + '"',
          ),
        )
        .join("") +
      (matches.length||external.length?"":"<p>No matching stock in this published snapshot.</p>");
  };
  input.oninput();
  input.focus();
}
function err(e) {
  const m = e.message || "Something went wrong.";
  if (modal.open && $(".fail")) $(".fail").textContent = m;
  else notify(m);
}
document.addEventListener("click", async (e) => {
  const button = e.target.closest("[data-do]");
  if (e.target === modal && e.clientX < modal.getBoundingClientRect().left) {
    modal.close();
    return;
  }
  if (!button) return;
  e.preventDefault();
  const { do: a, t, k, day, f } = button.dataset;
  try {
    switch (a) {
      case "library":section="Transcripts";location.hash="research";render();break
      case "openResearch":section="Theme discovery";location.hash="themes";render();break
      case "voice":await openVoice(k);break
      case "archive":
        modal.close();
        section = "SEC monitor";
        selectedTicker = t;
        filingType = "All";
        location.hash = "research";
        render();
        window.scrollTo(0, 0);
        break;
      case "section":
        history.replaceState(null,"",k==="Insider buys"?"#insiders":k==="SEC monitor"?"#sec":k==="Theme discovery"?"#themes":k==="Authors"?"#authors":"#research");
        section = k;
        selectedTicker = "All";
        render();
        break;
      case "filingFilter":
        filingType = k;
        render();
        break;
      case "close":
        modal.close();
        break;
      case "search":
        search();
        break;
      case "earnings":
        location.hash = "earnings";
        break;
      case "criteria":
        preferences();
        break;
      case "defaults":
        fields.forEach(
          ([k, , n]) =>
            ($("#prefs").elements[k].value = +(D.criteria[k] / n).toFixed(6)),
        );
        break;
      case "help":
        show(
          "<h2>How Scout works</h2>",
          "<p>Select a stock to explore its five screening checks and recorded results. Research highlights up to two companies for further review. Visit Earnings for upcoming dates and past calls.</p><p>This is a dated public snapshot. Filters, notes and watchlists stay in this browser. The public site has no access to the private scanner or provider accounts.</p>"
        );
        break;
      case "save": {
        const on = !saved(t);
        await post({ action: "save", ticker: t, on });
        D.saved = on ? [...D.saved, t] : D.saved.filter((x) => x !== t);
        if (modal.open) button.outerHTML = save(t);
        render();
        notify(on ? "Saved to watchlist" : "Removed from watchlist");
        break;
      }
      case "detail":
        await detail(t);
        break;
      case "event":
        await eventDetail(t, day);
        break;
      case "period":
        period = k;
        render();
        break;
      case "filter":
        filter = f;
        page = 0;
        render();
        break;
      case "sort":
        dir = sort === k ? -dir : k === "t" ? 1 : -1;
        sort = k;
        page = 0;
        render();
        break;
      case "prev":
        page--;
        render();
        break;
      case "next":
        page++;
        render();
        break;
      case "reset":
        filter = "all";
        location.hash = "overview";
        render();
        break;
    }
  } catch (error) {
    err(error);
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "notes")
    localStorage.setItem("notes-" + e.target.dataset.t, e.target.value);
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  if(e.target.id==="tip")return;
  const form = e.target,
    { t, day } = form.dataset,
    data = Object.fromEntries(new FormData(form)),
    submit = e.submitter;
  try {
    if (form.id === "lookup") {
      $("#results button, #results [data-profile]")?.click();
      return;
    }
    if (form.id === "prefs") {
      const next = Object.fromEntries(
        fields.map(([k, , n]) => [k, Number((Number(data[k]) * n).toFixed(8))]),
      );
      if (next.min_cap > next.max_cap)
        throw Error("Minimum size must be smaller than maximum size.");
      criteria = next;
      localStorage.setItem("criteria", JSON.stringify(next));
      modal.close();
      page = 0;
      render();
      return;
    }
  } catch (error) {
    err(error);
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "issuer") {
    selectedTicker = e.target.value;
    render();
  }
});
window.onhashchange = () => {
  if(location.hash==="#research" && ["Authors","Theme discovery","Insider buys"].includes(section))section="Shortlist";
  modal.close();
  filter = "all";
  page = 0;
  render();
  window.scrollTo(0, 0);
};
window.onkeydown = (e) => {
  if (e.key === "/" && !modal.open) {
    e.preventDefault();
    search();
  }
};
$(".search").insertAdjacentHTML("afterbegin", icon("Search", 17));
$(".tools .icon").innerHTML = icon("CircleHelp", 21);
api()
  .then((v) => {
    D = v;
    criteria =
      JSON.parse(localStorage.getItem("criteria") || "null") || D.criteria;
    render();

  })
  .catch((e) => {
    main.innerHTML =
      '<p class="empty">Unable to load your dashboard. Refresh to retry.</p>';
    console.error(e);
  });

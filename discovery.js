function shortInterest(r) {
  if (r?.short_float == null) return "Market short interest unavailable";
  return (
    pct(r.short_float) +
    " of float sold short" +
    (r.short_asof
      ? " · " +
        new Date(r.short_asof * 1000).toLocaleDateString("en-US", {
          timeZone: "UTC",
        })
      : " · Date unavailable")
  );
}
function sourceQuote(x) {
  const open = x.url?.startsWith("https://")
    ? link(x.url, "Source")
    : x.voice
      ? btn("voice", "Read interview", "link", 'data-k="' + x.voice + '"')
      : x.kind === "Call"
        ? callButton(x.by, x.day, "Read call")
        : "";
  return (
    '<div class="sourceQuote"><div class="split"><small>' +
    esc(x.by || x.form) +
    " · " +
    date(x.day, true) +
    "</small>" +
    open +
    "</div><p>" +
    esc(x.quote) +
    "</p></div>"
  );
}
function nextTest(topic) {
  if (topic === "Robotics")
    return "Do paid deployments and revenue per robot rise together, and does each delivery cost less to serve?";
  if (topic === "Drones")
    return "Do funded orders turn into deliveries and cash receipts on schedule?";
  if (topic === "GPU capacity" || topic === "Data centers")
    return "How much contracted capacity is now billing customers, and what did it cost to bring online?";
  return "Do signed orders turn into recurring sales, improving margins and positive cash flow?";
}
function leadCard(p) {
  const r = row(p.ticker),
    g = D.discovery.groups.find((v) => v.topic === p.topic);
  if (!g || !r) return "";
  const a = g.matches.find((v) => v.t === r.t),
    d = D.intel.signals[r.t],
    q = d.quarters[0];
  const proof = a.filing,
    risks = d.risks.concat(d.exclusions);
  const why =
    p.why ||
    (g.examples[0].kind === "News"
      ? "Industry coverage points to an area to investigate. "
      : "A recent management discussion mentions this market. ") + a.product;
  return (
    '<article class="panel pad pick lead"><div class="split">' +
    itemButton(r.t, company(r.t), "detail", "identity") +
    save(r.t) +
    '</div><div class="inline">' +
    tags([
      p.topic,
      proof ? "Filing summary" : "Profile only",
      a.failed.length
        ? "Missed " +
          a.failed.length +
          (a.failed.length === 1 ? " check" : " checks")
        : "All five checks",
    ]) +
    "</div><p>" +
    esc(why) +
    '</p><div class="inline facts"><div><small>Quarter sales</small><b>' +
    money(q?.revenue) +
    "</b></div><div><small>Sales YoY</small><b>" +
    pct(q?.growth, true) +
    "</b></div><div><small>20 sessions</small><b>" +
    pct(d.move, true) +
    "</b></div></div><small>" +
    (q ? date(q.end, true) + " · " + esc(q.source) + " · " : "") +
    esc(shortInterest(r)) +
    "</small><h3>What would confirm it</h3><p>" +
    esc(p.test || nextTest(p.topic)) +
    '</p><div class="caution"><b>Reason to pass</b><p>' +
    esc(
      p.risk ||
        risks.slice(0, 2).join(". ") ||
        "No verified buyer relationship. Check for dilution and order cancellations.",
    ) +
    "</p></div><details><summary>Read the evidence</summary><h3>" +
    (g.examples[0].kind === "News" ? "Industry news" : "Demand signal") +
    "</h3>" +
    sourceQuote(g.examples[0]) +
    (g.examples[0].kind === "News" && g.examples[1]
      ? sourceQuote(g.examples[1])
      : "") +
    (g.prior ? "<h3>Earlier call</h3>" + sourceQuote(g.prior) : "") +
    "<h3>" +
    esc(r.t) +
    " product</h3><p>" +
    esc(a.product) +
    "</p>" +
    (proof ? sourceQuote(proof) : "<p>No direct filing excerpt found.</p>") +
    (a.failed.length
      ? "<p>Missed default checks · " + esc(a.failed.join(", ")) + "</p>"
      : "") +
    (risks.length ? listOf(risks) : "") +
    '</details><div class="split">' +
    itemButton(
      r.t,
      "Open research " + icon("ArrowRight", 15),
      "detail",
      "link",
    ) +
    btn("archive", "Filings", "outline small", 'data-t="' + esc(r.t) + '"') +
    "</div></article>"
  );
}
function topicPanel(g) {
  const source = g.examples[0],
    isNews = source.kind === "News";
  return (
    '<details class="topic"><summary><span><b>' +
    esc(g.topic) +
    "</b><small>" +
    esc(
      [
        g.emerging ? "Discovered phrase" : "",
        g.calls ? g.calls + " call issuer" + (g.calls === 1 ? "" : "s") : "",
        g.press ? g.press + " news publisher" + (g.press === 1 ? "" : "s") : "",
        source.kind === "Interview" ? "Interview" : "",
      ]
        .filter(Boolean)
        .join(" · "),
    ) +
    "</small></span><span>" +
    esc(
      g.matches
        .slice(0, 3)
        .map((a) => a.t)
        .join(" · "),
    ) +
    '</span></summary><div class="researchGrid"><div><h3>' +
    (isNews ? "What’s being reported" : "What changed") +
    "</h3>" +
    g.examples.slice(0, 2).map(sourceQuote).join("") +
    (g.prior
      ? "<h3>Earlier call on this topic</h3>" + sourceQuote(g.prior)
      : "") +
    (g.examples.length > 2
      ? "<details><summary>More sources</summary>" +
        g.examples.slice(2).map(sourceQuote).join("") +
        "</details>"
      : "") +
    "<p><small>" +
    g.week +
    " headlines in the last 7 days · " +
    (g.previous_week === null
      ? "Snapshot only"
      : g.previous_week + " the week before") +
    "</small></p></div><div><h3>Companies to check</h3>" +
    g.matches
      .map(
        (a) =>
          '<div class="rule"><div class="split">' +
          itemButton(a.t, company(a.t), "detail", "identity") +
          save(a.t) +
          "</div><p>" +
          esc(a.product) +
          "</p><small>" +
          (a.failed.length
            ? "Missed · " + esc(a.failed.join(", "))
            : "Passed the default screen") +
          (a.eligible ? "" : " · Exploratory only") +
          "</small>" +
          (a.filing
            ? "<details><summary>Filing summary</summary>" +
              sourceQuote(a.filing) +
              "</details>"
            : "") +
          "</div>",
      )
      .join("") +
    "</div></div></details>"
  );
}
function publicOptics() {
 return '<section class="panel pad discover"><h2>Supply chain watch · optical components</h2><p>Two companies outside the US shortlist illustrate how a shortage can affect suppliers differently.</p><div class="researchGrid">'+
 '<article class="sourceQuote"><b>SIVE.ST · Sivers Semiconductors</b><p>The Stockholm-listed company announced a $5.8 million initial order from WT Microelectronics for 100 mW lasers. Watch for qualification, shipments and recognized revenue in 2027.</p>'+
 link("https://www.sivers-semiconductors.com/press/sivers-semiconductors-announces-5-8m-initial-inp-laser-purchase-order-from-wt-microelectronics/","Dec 22 issuer release")+'</article>'+
 '<article class="sourceQuote"><b>AXTI · AXT</b><p>AXT manufactures indium phosphide substrates. In November it reported that some orders were awaiting export permits. Check shipments and margins before assuming higher demand improves profits.</p>'+
 link("https://cdn.yahoofinance.com/prod/sec-filings/0001051627/000143774926036542/axti20261101_10q.htm","Nov 12 Form 10-Q")+'</article></div></section>';
}

function discoveryPanel(){
 const d=D.discovery;
 return '<section class="panel pad discover"><div class="split"><h2>Two companies to investigate</h2><small>Research snapshot · '+date(d.updated.slice(0,10),true)+'</small></div>'+
 '<p>Scout compared '+d.companies+' company profiles with '+d.calls+' recent calls, one interview and '+d.headlines+' headlines across '+d.feeds+' feeds. These companies have evidence of customer testing or delivery. A shared theme alone cannot confirm a customer relationship.</p>'+
 '<div class="inline">'+tags(["AI-assisted research",d.groups.length+" themes"])+'<a class="link" href="#authors">Explore author positions</a></div></section>'+
 '<div class="researchGrid">'+d.picks.map(leadCard).join("")+'</div>'+
 publicOptics()+
 '<section class="panel pad discover"><h2>Explore all themes</h2><p>Open a theme to compare industry reporting with companies in the screen. Source links lead to the original reports. Publisher counts can include syndicated coverage.</p>'+d.groups.map(topicPanel).join("")+'</section>';
}
function authorRows(query = "", direction = "All") {
  return (
    D.authors
      .filter(
        (a) =>
          (direction === "All" || a.position === direction) &&
          [a.ticker, a.author, a.title, a.publisher]
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase()),
      )
      .map((a) => {
        const r = row(a.ticker),
          filings = D.intel.filings.filter(
            (f) =>
              f.t === a.ticker &&
              f.day > a.day &&
              /^(10-|8-K|6-K|20-F)/.test(f.form),
          );
        const companyLink = r
          ? itemButton(a.ticker, esc(a.ticker), "detail", "link")
          : esc(a.ticker);
        return (
          '<article class="rule author"><div class="split"><div class="inline">' +
          companyLink +
          "<b>" +
          esc(a.author) +
          "</b>" +
          tags([a.position === "None" ? "No position" : a.position]) +
          "</div><small>" +
          esc(a.publisher) +
          " · " +
          date(a.day, true) +
          "</small></div><p>" +
          (a.url ? link(a.url, a.title) : esc(a.title)) +
          "</p>" +
          (a.quote
            ? "<p>" + esc(a.quote) + "</p>"
            : "<small>No explicit direction found.</small>") +
          "<small>" +
          esc(shortInterest(r)) +
          "</small>" +
          (filings.length
            ? "<details><summary>Later filings to check</summary>" +
              filings
                .slice(0, 4)
                .map(
                  (f) =>
                    "<p>" +
                    link(f.url, f.form + " · " + date(f.day, true)) +
                    "</p>",
                )
                .join("") +
              "</details>"
            : '<div class="split"><small>No later filing linked in this edition.</small>' +
              "" +
              "</div>") +
          "</article>"
        );
      })
      .join("") || "<p>No matching disclosures found in this sample.</p>"
  );
}
function authorPanel() {
  const counts = ["Long", "Short", "None", "Unknown"].map(
    (p) =>
      D.authors.filter((a) => a.position === p).length +
      " " +
      (p === "None" ? "no position" : p.toLowerCase()),
  );
  return (
    '<section class="panel pad discover"><h2>Author positions</h2><p>These are dated disclosures from a sample of public research posts. A recommendation alone leaves ownership unknown. Market short interest measures all reported short positions as a share of the float.</p><div class="inline">' +
    tags(counts) +
    "</div>" +
    '<div class="inline filters"><label>Search<input id="authorSearch" placeholder="Writer, ticker or topic"></label><label>Position<select id="direction"><option>All</option><option>Long</option><option>Short</option><option value="None">No position</option><option>Unknown</option></select></label></div><div id="authorList">' +
    authorRows() +
    "</div></section>"
  );
}
document.addEventListener("input", (e) => {
  if (["authorSearch", "direction"].includes(e.target.id))
    $("#authorList").innerHTML = authorRows(
      $("#authorSearch").value,
      $("#direction").value,
    );
});

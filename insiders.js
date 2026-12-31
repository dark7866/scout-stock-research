// SEC data only. The static edition reads the same allowlisted snapshot fields.
function ownershipRows() {
  const existing = D.intel.filings.filter(f=>!/^4(\/A)?$/.test(f.form));
  return existing.concat(D.insiders?.forms || []).sort((a,b)=>b.day.localeCompare(a.day));
}
function purchaseEntry(x) {
  const fmt = n=>Number(n).toLocaleString("en-US",{maximumFractionDigits:5});
  const total = x.value == null ? "Value unavailable" : "$"+Math.round(x.value).toLocaleString("en-US");
  return '<div class="rule purchase"><div class="split"><div class="inline"><b>'+esc(x.t)+'</b>'+
    tags([x.context,x.ownership,x.role].filter(Boolean))+'</div><strong>'+total+'</strong></div>'+
    '<p>'+esc(x.person)+'</p><div class="split"><span>'+fmt(x.shares)+' shares'+
    (x.price == null ? " · price unavailable" : " at $"+fmt(x.price))+' · '+esc(x.security)+'</span>'+
    link(x.url,"SEC Form 4")+'</div><small>Bought '+date(x.day,true)+' · Filed '+date(x.filed,true)+'</small></div>';
}
function purchaseList(ticker, brief=false) {
  const d=D.insiders;
  if (!d) return "<p>SEC ownership records have not loaded.</p>";
  const all=ticker==="All", match=x=>all||x.t===ticker;
  const buys=d.trades.filter(match);
  const forms=d.forms.filter(match), amendments=forms.filter(x=>x.form==="4/A");
  const checks=Object.entries(d.checks).filter(([t])=>all||t===ticker);
  const clusters=d.clusters.filter(t=>all||t===ticker);
  const stampText=checks.map(([,r])=>r.checked).sort().pop();
  const coverage=checks.filter(([,r])=>r.status==="Checked").length;
  const failed=checks.filter(([,r])=>r.status!=="Checked").map(([t,r])=>t+" · "+r.status);
  const empty = !checks.length ? "No SEC check has been recorded for this selection." :
    coverage!==checks.length ? "Coverage is incomplete. No qualifying purchases were found in the records checked." :
    !forms.length ? "No Form 4 records found in the last 180 days." :
    "Forms were filed, but none showed a qualifying purchase in this period.";
  return '<div class="insiderList">'+
    (clusters.length ? '<div class="clusterBox"><b>Multiple buyers in 30 days</b><p>'+esc(clusters.join(" · "))+
      '</p><small>At least two separate reporting owners bought common or ordinary shares at a positive price.</small></div>' : "")+
    (brief?"":'<p>'+buys.length+' purchase entries · '+forms.length+' ownership filings · '+coverage+' of '+checks.length+' issuers checked'+
    (stampText?' · Last check '+stamp(stampText):'')+'</p>')+
    (failed.length ? '<details><summary>Incomplete coverage ('+failed.length+')</summary><p>'+esc(failed.join(" / "))+'</p></details>' : "")+
    (buys.map(purchaseEntry).join("")||'<p>'+empty+'</p>')+
    (amendments.length?'<details class="rule"><summary>Amended filings ('+amendments.length+')</summary><p>Amendments can correct earlier entries. Check these separately before using the original figures.</p>'+amendments.map(filingRow).join("")+'</details>':"")+
    '</div>';
}
function insiderPanel(){
  const names=Object.keys(D.insiders?.checks||{}).sort();
  return '<section class="panel pad discover"><div class="split"><h2>Insider purchases</h2><select aria-label="Filter by company" id="issuer">'+
    ["All",...names].map(t=>'<option '+(selectedTicker===t?"selected":"")+'>'+esc(t)+'</option>').join("")+
    '</select></div><p>Last 180 days · Form 4 purchases can be open-market or private. Values use the reported price and share count. An open-market label requires confirmation in the transaction footnote.</p>'+
    purchaseList(selectedTicker)+
    '<details class="rule"><summary>What counts as an insider buy?</summary><p>Scout checks non-derivative Form 4 transactions coded P and acquired (A). It excludes sales, awards, option exercises and proposed sales. Each line is a transaction, so one insider can appear several times. Joint filers count as one reporting group. Amendments are linked separately. Direct and indirect refer to how the insider holds the security.</p><p>Coverage is limited to the companies checked. Filings can arrive late. A purchase alone cannot establish the buyer’s motives or predict returns.</p></details></section>';
}

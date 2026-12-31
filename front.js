function discovered(){
 const cards=D.opportunities?.cards||[];
 // Connect earlier research only for navigation, after the independent run.
 const previous=cards.filter(x=>x.monitored);
 const named=cards.filter(x=>!x.monitored).map(x=>{
   const old=previous.find(y=>y.chain.at(-1)===x.company);
   return {...x,alias:old?.company,name:x.name||row(x.company)?.name||old?.company||(x.proof.world?x.proof.by:x.chain.at(-1))};
 });
 return [...named,...previous.filter(x=>!named.some(y=>y.alias===x.company)).map(x=>({...x,name:x.chain.at(-1)}))];
}
function researchNames(q){
 if(!q)return [];
 return discovered().filter(x=>!row(x.company)&&[x.company,x.name].filter(Boolean).join(" ").toUpperCase().includes(q));
}
function profileLink(x){
 return '<a class="event" href="#idea-'+encodeURIComponent(x.company)+'" data-profile="yes"><b>'+esc(x.company)+'</b> '+esc(x.name||x.theme)+' · Research</a>';
}
function homeIdeas(){
 const groups=D.discovery?.groups||[],cards=[];
 for(const x of discovered())cards.push(x);
 for(const g of groups){
  const m=g.matches.find(m=>m.eligible && m.filing && !cards.some(x=>x.company===m.t));
  if(!m||!g.examples.length)continue;
  const pick=D.discovery.picks.find(p=>p.ticker===m.t&&p.topic===g.topic);
  const f=m.filing,s=D.intel.signals[m.t];
  cards.push({company:m.t,theme:g.topic,stage:"Filing match",proof:{...f,by:f.form,text:f.quote},
    signal:{...g.examples[0],text:g.examples[0].quote},thesis:pick?.why||f.quote,check:pick?.test||nextTest(g.topic),
    risk:pick?.risk||s.risks[0]||"The filing may describe an early project or a different application.",move:s.move,cluster:D.insiders?.clusters.includes(m.t)});
 }
 return cards;
}
function evidenceTiming(x){
 if(!x.proof?.world)return "";
 const later=x.signal.day>x.proof.day;
 return '<p><b>'+esc(x.proof.by)+' · '+esc(x.proof.day)+'</b> '+esc(x.proof.text.split(" · ")[0])+'</p>'+
 '<p>'+esc(x.signal.by)+' · '+esc(x.signal.day)+'. '+(later?'This report followed the announcement. It cannot show advance warning.':'The report gives industry context. Verify the commercial connection.')+'</p>'+
 (x.stage==="Order"?'<small>An order may not convert to shipments, sales or profit.</small>':'');
}
function feature(x,full=false){
 const n=x.name||row(x.company)?.name||x.company;
 const info=[x.monitored?"Earlier research":x.signal?.id!=null?"AI discovery":"",x.stage,x.cluster?"Insider cluster":"",x.move!=null?pct(x.move,true)+" · 20 sessions":"",x.attention&&x.attention!=="Insufficient data"?"Attention · "+x.attention:""].filter(Boolean);
 return '<article class="leadTile"><small>'+esc(x.theme)+' · '+esc(x.proof.day)+'</small><h3>'+esc(x.company)+'</h3><div class="leadName">'+esc(n)+'</div><div class="inline">'+tags(info)+'</div><p>'+esc(!full&&x.thesis.length>210?x.thesis.slice(0,207)+"…":x.thesis)+'</p>'+
 (x.proof.world?(full?evidenceTiming(x):'<p><b>Company update</b> '+esc(x.change)+'</p>'):"")+
 '<p><b>Next check</b> '+esc(x.check)+'</p>'+
 (full?'<p><b>What could go wrong</b> '+esc(x.risk)+'</p>'+(x.chain?'<p>'+x.chain.map(esc).join(" → ")+'</p>':"")+
 (x.monitored?'<p>Scout was already watching this issuer when AI reviewed the evidence. An order alone does not establish revenue or profit.</p>':"")+
 [x.prior,x.proof,x.signal].filter(Boolean).map(sourceLine).join("")+
 (row(x.company)?itemButton(x.company,"View financials"):""):
 '<a class="link" href="#idea-'+encodeURIComponent(x.company)+'">Evidence and risks →</a>')+'</article>';
}
function highlights(cards){
 const industry=x=>["GPU capacity","Data centers"].includes(x.theme)?"Computing":x.theme;
 cards=cards.filter(x=>!x.monitored);
 return cards.filter((x,i)=>cards.findIndex(y=>industry(y)===industry(x))===i).slice(0,3);
}
function opportunityPanel(){
 const cards=homeIdeas();
 if(!cards.length)return "";
 const focus=location.hash.slice(6);
 const selected=cards.find(x=>encodeURIComponent(x.company)===focus||(x.alias&&encodeURIComponent(x.alias)===focus));
 if(selected)return '<section class="panel pad front"><a class="link" href="#overview">← All themes</a>'+feature(selected,true)+'</section>';
 const distinct=cards.filter(x=>!x.monitored).filter((x,i,a)=>a.findIndex(y=>y.theme===x.theme)===i);
 return '<section class="panel pad front"><div class="split"><h2>Emerging opportunities</h2><a href="#themes" class="link">Research a topic →</a></div><p>Filing matches show a shared topic and need verification. '+discoveryStatus()+'</p><div class="inline sectors">'+['Highlights',...distinct.map(x=>x.theme)].map((t,i)=>'<button class="small '+(i?"outline":"primary")+'" data-sector="'+esc(t)+'">'+esc(t)+'</button>').join("")+'</div><div class="leadTiles">'+(highlights(cards).map(x=>feature(x)).join("")||"<p>No new leads.</p>")+'</div></section>';
}
document.addEventListener("click",e=>{
 const tab=e.target.closest("[data-sector]");
 if(e.target.closest("[data-profile]"))modal.close();
 if(!tab)return;
 const cards=homeIdeas();
 document.querySelectorAll("[data-sector]").forEach(b=>b.className="small "+(b===tab?"primary":"outline"));
 $(".leadTiles").innerHTML=(tab.dataset.sector==="Highlights"?highlights(cards):cards.filter(x=>!x.monitored&&x.theme===tab.dataset.sector)).map(x=>feature(x)).join("");
});

function discoveryStatus(){
 const report=D.opportunities;
 if(D.published)return "This public snapshot shows reviewed research only.";
 if(report?.checked)return "Last AI scan · "+esc(report.checked.slice(0,16))+" UTC · "+report.cards.filter(x=>!x.monitored).length+" leads. "+(report.pending?"A refresh is pending.":"");
 return report?.pending?esc(report.pending)+". AI scan pending. Check AI backups in Discover themes.":"No completed independent AI scan yet.";
}
function screenGuide(list){
 if(!list.length)return "";
 const focus=list.slice().sort((a,b)=>checks(b)-checks(a)||evidenceCount(b)-evidenceCount(a)||(b.growth??-1)-(a.growth??-1)).slice(0,2);
 return '<div class="screenGuide"><b>Where to start</b><p>These five checks measure size, available shares, sales growth, financial health and trading activity. A full match can still lose money. Open a stock for the exact thresholds and sources.</p><small>First in this group by checks passed, then supporting signals, then sales growth. The AI rating is separate.</small><div>'+focus.map(r=>{
 const evidence=screenEvidence(r),fail=tests(r).filter(x=>!x[1]);
 const next=fail.length?fail[0][3]:nextQuestion(r);
 return '<button data-do="detail" data-t="'+esc(r.t)+'"><strong>'+esc(r.t)+' · '+checks(r)+'/5</strong> '+esc(r.industry||"")+'<span>Sales YoY '+pct(r.growth,true)+' · '+vol(r.rvol)+' volume</span><span>'+esc(evidence.join(" · ")||"No linked filing theme or insider cluster")+'</span><span><b>'+ (fail.length?'Recheck '+esc(fail[0][0].toLowerCase()):'Next check')+'</b> '+esc(next)+'</span></button>';
 }).join("")+'</div></div>';
}
function screenEvidence(r){
 const match=(D.discovery?.groups||[]).find(g=>g.matches.some(m=>m.t===r.t&&m.eligible&&m.filing));
 return [match?"Filing overlap · "+match.topic:"",D.insiders?.clusters?.includes(r.t)?"Multiple insider buyers":""].filter(Boolean);
}
function evidenceCount(r){return screenEvidence(r).length;}
function checkNote(r){
 const missed=tests(r).filter(x=>!x[1]).map(x=>x[0]);
 return '<small class="gapNote">'+esc(missed.length?'Recheck '+missed.join(", "):"All checks met")+'</small>';
}

function nextQuestion(r){
 const risks=(D.intel.signals[r.t]?.risks||[]).join(" ");
 if(/small base/.test(risks)||r.growth>3)return "Did sales jump from a low base? Check repeat orders and customer concentration in the latest report.";
 if(/dilution|shares rose/.test(risks))return "Could new shares dilute holders? Compare share counts and check recent offerings.";
 if(/Gross margin fell/.test(risks))return "Gross margin fell. Check whether higher costs or a change in sales mix hurt profits.";
 if(/Negative operating/.test(risks))return "Operations used cash. Compare cash on hand with quarterly spending and debt due.";
 if(/quarter to quarter|accelerat/.test(risks))return "Compare the last three quarters of sales. Is growth speeding up or fading?";
 if(/trading range/.test(risks))return "The price swung widely. Check whether volume stayed high after the initial move.";
 return "Check whether sales are turning into operating cash flow and whether shares outstanding rose.";
}

function callCoverage(){
 const peers="MSFT NVDA AMZN GOOGL META AVGO ETN VRT AAPL AMD TSM ASML INTC ORCL TSLA".split(" ");
 const calls=D.intel.calls.filter(x=>peers.includes(x.t));
 const missing=peers.filter(t=>!calls.some(x=>x.t===t));
 return '<details class="callCoverage"><summary>'+calls.length+' calls from '+(peers.length-missing.length)+' of '+peers.length+' large companies · Browse transcripts</summary>'+
 (missing.length?'<p>Missing transcripts · '+missing.join(", ")+'</p>':'')+
 peers.map(t=>'<div class="rule inline"><b>'+t+'</b>'+calls.filter(x=>x.t===t).map(x=>x.source?.startsWith("https://")?link(x.source,x.day):esc(x.day)).join(" ")+'</div>').join("")+'</details>';
}
function outlookPanel(){
 if(location.hash.startsWith("#idea-")||location.hash==="#sources")return "";
 const r=D.outlook;
 return '<section class="panel pad front outlook"><div class="split"><h2>AI research briefing</h2><small>'+esc(r?r.day+" · "+r.model:"Pending")+'</small></div><p>Selected call excerpts, filings and news. Check the sources before acting. A shared trend alone cannot establish a supplier relationship.</p>'+
 (r?.themes||[]).map((x,i)=>'<details class="rule" '+(i?'':'open')+'><summary>'+esc(x.industry)+'</summary><p>'+esc(x.takeaway)+'</p><p><b>Watch next</b> '+esc(x.check)+'</p><div class="inline">'+x.sources.filter(a=>a.url.startsWith("https://")).map(a=>link(a.url,a.label+" · "+a.day)).join("")+'</div></details>').join("")+callCoverage()+'</section>';
}

function frontPanel(){
 if(location.hash==="#sources")return sourceLibrary();
 return opportunityPanel()+(location.hash.startsWith("#idea-")?"":worldPanel());
}
function worldPanel(){
 const w=D.world;
 if(!w)return "";
 const a=w.audit;
 const leads=discovered().filter(x=>x.proof.world&&!x.monitored);
 return '<section class="panel pad front world"><div class="split"><h2>International research</h2><a class="link" href="#sources">Browse sources →</a></div>'+
 '<div class="inline">'+tags([w.releases.length+" company announcements",w.articles.length+" industry articles",leads.length+" supplier "+(leads.length===1?"lead":"leads")])+'</div>'+
 (a?'<p>On '+esc(a.checked.slice(0,10))+', Scout compared '+a.examined+' records across all sources and sent '+a.submitted+' excerpts to AI. Matching starts with product terms, without a list of target companies.</p>':'')+
 leads.map(x=>'<div class="rule"><a class="link" href="#idea-'+encodeURIComponent(x.company)+'">'+esc(x.company)+' · Review evidence →</a>'+evidenceTiming(x)+'</div>').join("")+
 '<small>These sources include companies outside the US stock screen. Verify the listing, market value and financials separately.</small></section>';
}
function libraryRows(q="",filter="releases"){
 const w=D.world;
 const reviewed=new Set(w.audit?.urls||[]);
 const terms=q.toLowerCase().trim().split(/ +/);
 const rows=(filter==="reviewed"?[...w.releases,...w.articles].filter(x=>reviewed.has(x.url)):w[filter]).filter(x=>terms.every(t=>[x.publisher,x.title,x.issuer].join(" ").toLowerCase().includes(t)));
 return '<p>'+rows.length+' results</p>'+rows.map(x=>'<article class="rule"><small>'+esc(x.day)+' · '+esc(x.publisher)+(x.issuer?' · '+esc(x.issuer):'')+(reviewed.has(x.url)?' · Sent to AI':'')+'</small><div>'+link(x.url,x.title)+'</div></article>').join("");
}
function sourceLibrary(){
 const w=D.world;
 if(!w)return "";
 return '<section class="panel pad front world"><a class="link" href="#overview">← Overview</a><h2>International research</h2><p>Search the last 45 days of collected announcements and industry headlines. Open a title to read the original. Some publishers require a subscription.</p>'+
 '<div class="inline"><select aria-label="Source category" id="libraryType"><option value="releases">Company announcements</option><option value="articles">Industry publications</option><option value="reviewed">Sent to AI in latest scan</option></select><input type="search" id="librarySearch" aria-label="Search sources" placeholder="Company, product or publisher"></div>'+
 '<details><summary>Feed coverage</summary><p>Counts show matches on each last check. Overlapping entries are combined in the library.</p>'+w.feeds.map(x=>'<div class="rule">'+esc(x.feed)+' · '+esc(x.status)+' · '+x.loaded+' · '+esc(x.checked.slice(0,16))+' UTC</div>').join("")+'</details><div id="libraryResults">'+libraryRows()+'</div></section>';
}
document.addEventListener("input",e=>{
 if(["librarySearch","libraryType"].includes(e.target.id))$("#libraryResults").innerHTML=libraryRows($("#librarySearch").value,$("#libraryType").value);
});

function externalSearch(topic){
 const q=encodeURIComponent(topic);
 return '<div class="inline">'+link("https://x.com/search?q="+q+"&f=live","Search X")+link("https://news.google.com/search?q="+q,"More news")+link("https://www.sec.gov/edgar/search/#/q="+q,"Search filings")+'</div>';
}
function sourceLine(x){
 const title=x.title||x.text;
 return '<div class="sourceQuote"><small>'+esc(x.by)+' · '+esc(x.day)+'</small><p>'+esc(title)+'</p>'+(x.url?.startsWith("https://")?link(x.url,"Open source"):"")+'</div>';
}
function tipResults(items){
 return items.map(x=>{
 const r=x.report,n=r?.note||r?.guide||x.guide;
 return '<details class="rule"><summary>'+esc(x.topic)+' · '+esc(x.status)+'</summary>'+
 (x.claim?'<p><b>Submitted claim · unverified</b> '+esc(x.claim)+'</p>':'')+
 (x.url?link(x.url,"Original post")+(r?.post?'<p>'+esc(r.post)+'</p>':'<p>Post text unavailable. Paste the text for a closer review.</p>'):'')+
 (n?'<p><b>'+esc(r.model?'Gemini assessment':'Research note')+'</b> · '+esc(n.finding)+'</p><p>'+n.chain.map(esc).join(' → ')+'</p>'+tags(n.names)+
 '<p><b>Risk</b> '+esc(n.risk)+'</p><p><b>Next check</b> '+esc(n.check)+'</p><small>Names appear in the indexed evidence. Supplier relationships and attributed quotes need verification.</small>'+n.sources.map(i=>sourceLine(r.items[i])).join(''):
 '<p>AI assessment pending or unavailable. Check the sources below.</p>')+
 externalSearch(x.topic)+(r?'<details><summary>All sources ('+r.items.length+')</summary>'+r.items.map(sourceLine).join('')+'</details>':'')+'</details>';
 }).join('');
}
function ideaPanel(){
 const cards=discovered().filter(x=>!x.monitored);
 const signals=(D.discovery?.groups||[]).flatMap(g=>{
  const hit=g.matches.find(m=>m.eligible && m.filing && g.examples.length);
  if(!hit)return [];
  const r=D.rows.find(r=>r.t===hit.t),move=D.intel.signals[hit.t]?.move;
  return [{topic:g.topic,m:hit,g,move,cluster:D.insiders?.clusters.includes(hit.t)}];
 }).sort((a,b)=>Number(b.cluster)-Number(a.cluster)||Number(b.g.emerging)-Number(a.g.emerging)||b.g.press-a.g.press);
 const extra=signals.filter((x,i)=>signals.findIndex(y=>y.m.t===x.m.t)===i).slice(0,6);
 return '<section class="panel pad discover"><h2>Explore a new idea</h2><p>Start with a technology, a news headline or something you saw on X.</p>'+
 '<form id="tip"><label>Research topic<input name="topic" required minlength="3" maxlength="100" placeholder="e.g. humanoid robot gearboxes"></label>'+
 (D.published?'':'<details><summary>Add a post or a claim</summary><label>Public X link (optional)<input type="url" name="url" placeholder="https://x.com/…/status/…"></label><label>Post text or claim<textarea name="claim" maxlength="5000" rows="4"></textarea></label></details>')+
 '<small>'+(D.published?'Search this snapshot and open current news, X and SEC searches. AI research runs in the private app.':'Scout sends the topic to Google News, public post links to X and research text to Gemini. Paste only material you can share. The latest ten topics refresh every six hours while awake.')+'</small><button class="primary" type="submit">'+(D.published?'Find sources':'Research this idea')+'</button></form><div id="topicResult" role="status"></div>'+
 '<div id="tipResults">'+tipResults(D.tips||[])+'</div></section>'+
 worldPanel()+'<section class="panel pad discover"><div class="split"><h2>Emerging ideas</h2><small>'+esc(D.opportunities?.checked?.slice(0,10)||'')+'</small></div><p>Scout connects demand to possible suppliers across sectors. Each path is a hypothesis.</p>'+
 (cards.map(x=>'<article class="rule"><div class="split"><h3>'+esc(x.company)+' · '+esc(x.theme)+'</h3>'+tags([x.stage,'AI discovery'])+'</div><p>'+x.chain.map(esc).join(' → ')+'</p><p>'+esc(x.thesis)+'</p><p><b>What changed</b> '+esc(x.change)+'</p>'+
 '<div class="inline">'+tags(['Attention · '+x.attention,x.publishers==null?'Coverage unavailable':x.publishers+' tracked publishers',x.move==null?'Price history unavailable':pct(x.move,true)+' in 20 sessions',x.cluster?'Multiple insider buyers':x.buys==null?'Insider coverage unavailable':x.buys+' buys in 30 days'])+'</div>'+
 '<p><b>Next check</b> '+esc(x.check)+'</p><p><b>Risk</b> '+esc(x.risk)+' '+x.risks.map(esc).join(' ')+'</p>'+
 '<details><summary>Evidence and previous assessments</summary>'+[x.signal,x.proof,x.prior].filter(Boolean).map(sourceLine).join('')+x.history.map(h=>'<p>'+esc(h.day+' · '+h.stage+' · '+h.check)+'</p>').join('')+'</details></article>').join('')||'')+
 extra.map(({topic,m,g,move,cluster})=>'<details class="rule"><summary>'+esc(topic)+' · '+esc(m.t)+' '+tags([cluster?'Multiple insider buyers':'Filing match',move==null?'Price unavailable':pct(move,true)+' in 20 sessions'])+'</summary><p>'+esc(m.product)+'</p><p>Topic overlap does not establish an order. Compare the industry signal with the filing.</p>'+sourceLine({...g.examples[0],text:g.examples[0].quote})+sourceLine({...m.filing,by:m.filing.form,text:m.filing.quote||m.filing.title||"See filing"})+'<p>'+esc(nextTest(topic))+'</p></details>').join("")+
 '<small>Attention uses 30-day publisher counts and 20-session price movement. Low means at most one publisher and an absolute move below 15%. High means six publishers or a gain of at least 40%. This cannot tell whether a stock is undervalued.</small></section>';
}
document.addEventListener("submit",async e=>{
 if(e.target.id!=="tip")return;
 e.preventDefault();
 const data=Object.fromEntries(new FormData(e.target)),out=$("#topicResult");
 if(D.published){
 const parts=data.topic.toLowerCase().match(/[a-z0-9]{3,}/g)||[];
 const matches=(D.tips||[]).flatMap(t=>t.report.items).filter(x=>parts.some(w=>x.title.toLowerCase().includes(w)));
 out.innerHTML=externalSearch(data.topic)+(matches.slice(0,6).map(sourceLine).join("")||"<p>No snapshot matches. Try the live searches above.</p>");
 return;
 }
});

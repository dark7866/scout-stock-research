// Dated issuer evidence remains searchable when a newer discovery run rotates it out.
const archiveIdeas = [{
 company:"SIVE.ST",name:"Sivers Semiconductors",theme:"Optical links",stage:"Order",verdict:"Issuer release",
 chain:["AI networks","Optical modules","100 mW lasers"],
 thesis:"Sivers announced a $5.8 million initial order from WT Microelectronics for 100 mW lasers used in high-speed optical modules.",
 change:"The company moved from reporting customer evaluations to announcing a distributor order. End-customer volumes remain uncertain.",
 risk:"Module makers could delay qualification or choose another laser.",
 check:"Look for 2027 shipments, repeat orders and reported laser revenue.",
 proof:{by:"Sivers · Nasdaq Stockholm",day:"2026-12-22",text:"Initial purchase order from WT Microelectronics.",url:"https://www.sivers-semiconductors.com/press/sivers-semiconductors-announces-5-8m-initial-inp-laser-purchase-order-from-wt-microelectronics/"},
 prior:{by:"Shareholder letter",day:"2026-11-30",text:"Three module makers were evaluating Sivers’ 100 mW lasers.",url:"https://www.sivers-semiconductors.com/2026/11/30/vickram-vathulyas-letter-to-shareholders-interim-report-q3-2026/"},
 attention:"Insufficient data",risks:[],history:[]
}];
function discovered(){
 const current=D.opportunities?.cards||[];
 return [...current,...archiveIdeas.filter(a=>!current.some(c=>c.company===a.company))];
}
function researchNames(q){
 if(!q)return [];
 return discovered().filter(x=>!row(x.company)&&[x.company,x.name,archiveIdeas.find(a=>a.company===x.company)?.name].filter(Boolean).join(" ").toUpperCase().includes(q));
}
function profileLink(x){
 return '<a class="event" href="#idea-'+encodeURIComponent(x.company)+'" data-profile="yes"><b>'+esc(x.company)+'</b> '+esc(x.name||archiveIdeas.find(a=>a.company===x.company)?.name||x.theme)+' · Research</a>';
}
function homeIdeas(){
 const groups=D.discovery?.groups||[],cards=[];
 for(const idea of discovered()){
  const x=idea.company==="SIVE.ST" && idea.proof.day==="2026-12-22"?archiveIdeas[0]:idea;
  cards.push({...x,attention:idea.attention,move:idea.move,cluster:idea.cluster});
 }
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
function feature(x,full=false){
 const n=x.name||row(x.company)?.name||x.company;
 const info=[x.stage,x.cluster?"Insider cluster":"",x.move!=null?pct(x.move,true)+" · 20 sessions":"",x.attention&&x.attention!=="Insufficient data"?"Attention · "+x.attention:""].filter(Boolean);
 return '<article class="leadTile"><small>'+esc(x.theme)+' · '+esc(x.proof.day)+'</small><h3>'+esc(x.company)+'</h3><div class="leadName">'+esc(n)+'</div><div class="inline">'+tags(info)+'</div><p>'+esc(!full&&x.thesis.length>210?x.thesis.slice(0,207)+"…":x.thesis)+'</p>'+
 '<p><b>Next check</b> '+esc(x.check)+'</p>'+
 (full?'<p><b>What could go wrong</b> '+esc(x.risk)+'</p>'+(x.chain?'<p>'+x.chain.map(esc).join(" → ")+'</p>':"")+
 (x.company==="SIVE.ST"?'<p>Nasdaq Stockholm · SIVE. Outside the US stock screen. A distributor order does not establish revenue or margin.</p>':"")+
 [x.prior,x.proof,x.signal].filter(Boolean).map(sourceLine).join("")+
 (row(x.company)?itemButton(x.company,"View financials"):""):
 '<a class="link" href="#idea-'+encodeURIComponent(x.company)+'">Evidence and risks →</a>')+'</article>';
}
function highlights(cards){
 const industry=x=>["GPU capacity","Data centers"].includes(x.theme)?"Computing":x.theme;
 return cards.filter((x,i)=>cards.findIndex(y=>industry(y)===industry(x))===i).slice(0,3);
}
function frontPanel(){
 const cards=homeIdeas();
 if(!cards.length)return "";
 const focus=location.hash.slice(6);
 const selected=cards.find(x=>encodeURIComponent(x.company)===focus);
 if(selected)return '<section class="panel pad front"><a class="link" href="#overview">← All themes</a>'+feature(selected,true)+'</section>';
 const distinct=cards.filter((x,i)=>cards.findIndex(y=>y.theme===x.theme)===i);
 return '<section class="panel pad front"><div class="split"><h2>Emerging opportunities</h2><a href="#themes" class="link">Research a topic →</a></div><p>Follow changes in orders, capacity and deliveries. These leads can fall outside the screen. Price moves and coverage alone cannot establish mispricing.</p><div class="inline sectors">'+['Highlights',...distinct.map(x=>x.theme)].map((t,i)=>'<button class="small '+(i?"outline":"primary")+'" data-sector="'+esc(t)+'">'+esc(t)+'</button>').join("")+'</div><div class="leadTiles">'+highlights(cards).map(x=>feature(x)).join("")+'</div></section>';
}
document.addEventListener("click",e=>{
 const tab=e.target.closest("[data-sector]");
 if(e.target.closest("[data-profile]"))modal.close();
 if(!tab)return;
 const cards=homeIdeas();
 document.querySelectorAll("[data-sector]").forEach(b=>b.className="small "+(b===tab?"primary":"outline"));
 $(".leadTiles").innerHTML=(tab.dataset.sector==="Highlights"?highlights(cards):cards.filter(x=>x.theme===tab.dataset.sector)).map(x=>feature(x)).join("");
});

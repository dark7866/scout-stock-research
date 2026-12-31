function interviews(){
 const data=D.voices||[]
 return '<section class="panel pad"><div class="split"><h2>Executive interviews</h2>'+(D.published?'':btn('addVoice',icon("Plus",16)+' Add interview','outline small'))+'</div><p>'+data.length+' conversations · Compare leaders’ comments with company descriptions. Shared language is a research lead, not proof of a contract.</p><label>Search speakers, topics and related tickers<input type="search" id="voiceSearch" placeholder="Jensen Huang, power, NVDA…" /></label></section><div id="voiceList" class="researchGrid">'+voiceItems('')+'</div>'
}
function voiceItems(q){
 return D.voices.filter(v=>[v.title,...Object.keys(v.topics),...v.leads.map(l=>l.t)].join(' ').toLowerCase().includes(q.toLowerCase())).map(v=>'<article class="panel pad voice"><small>'+date(v.day,true)+' · '+(v.source?.startsWith("https://lexfridman.com/")?"Lex Fridman Podcast":"Imported")+'</small><h3>'+esc(v.title)+'</h3><div class="inline">'+tags(Object.keys(v.topics))+'</div><p>'+v.leads.length+' related companies</p><div class="split">'+btn("voice","View research","outline small",'data-k="'+v.id+'"')+(v.source?link(v.source,"Original interview"):"")+'</div></article>').join('')||'<p>No matching interviews.</p>'
}
async function openVoice(id){
 const v=D.voices.find(x=>x.id===+id)
 const leads=v.leads.slice().sort((a,b)=>checks(row(b.t))-checks(row(a.t)))
 show("<h2>Interview research</h2>",'<small>'+date(v.day,true)+'</small><h2 class="guest">'+esc(v.title)+'</h2>'+(v.source?link(v.source,'Read at source'):'')+'<h3>Topics mentioned</h3>'+ (Object.entries(v.topics).map(([k,s])=>'<div class="rule"><b>'+esc(k)+'</b>'+(s?'<p>…'+esc(s)+'…</p>':'')+'</div>').join('')||'<p>No theme match in this interview.</p>')+'<h3>Related businesses</h3><p>These descriptions mention the same topic. Verify whether orders, sales or margins confirm a connection.</p>'+leads.map(l=>'<div class="split rule">'+itemButton(l.t,company(l.t),"detail","identity")+'<small>'+esc(l.themes.join(", "))+'</small></div>').join('')+'<div id="interviewText"></div>',true)
}
function coverage(){
 const found=new Set(D.intel.calls.map(c=>c.t))
 return '<section class="panel pad"><h2>Transcript coverage</h2><p>'+D.rows.filter(r=>found.has(r.t)).length+' of '+D.rows.length+' screened stocks have saved calls. Other tracked companies appear in the library above.</p>'+'<label>Find a company<input id="coverageSearch" type="search" placeholder="Ticker or company name"></label><div id="libraryRows">'+coverageRows('')+'</div></section>'
}
function coverageRows(q){
 return D.rows.filter(r=>(r.t+' '+name(r.t)).toLowerCase().includes(q.toLowerCase())).map(r=>{
 const calls=D.intel.calls.filter(c=>c.t===r.t)
 return '<div class="split rule">'+itemButton(r.t,company(r.t),'detail','identity')+(calls.length?callButton(r.t,calls[0].day,'Latest · '+date(calls[0].day,true)):'<small>'+esc(D.published?'No published call':D.coverage?.[r.t]?.status||"Awaiting provider")+'</small>')+'</div>'
 }).join('')||'<p>No matching companies.</p>'
}
document.addEventListener("input",e=>{
 if(e.target.id==="voiceSearch")$("#voiceList").innerHTML=voiceItems(e.target.value)
 if(e.target.id==="coverageSearch")$("#libraryRows").innerHTML=coverageRows(e.target.value)
})

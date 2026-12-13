(function(){
"use strict";
var P=window.SORTDAY_PUZZLES,S=window.SORTDAY_START;
function $(s){return document.querySelector(s)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
var calm=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var TZ="Europe/Berlin",FMT=null;
try{FMT=new Intl.DateTimeFormat("en-GB",{timeZone:TZ,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"})}catch(e){}
function zp(t){var o={};if(FMT){FMT.formatToParts(t).forEach(function(p){if(p.type!=="literal")o[p.type]=+p.value});if(o.hour===24)o.hour=0}else{o={year:t.getFullYear(),month:t.getMonth()+1,day:t.getDate(),hour:t.getHours(),minute:t.getMinutes(),second:t.getSeconds()}}return o}
function dayAt(t){var b=zp(t);return Math.max(1,Math.round((Date.UTC(b.year,b.month-1,b.day)-Date.UTC(S[0],S[1]-1,S[2]))/864e5)+1)}
function nextRoll(t){var b=zp(t),off=Date.UTC(b.year,b.month-1,b.day,b.hour,b.minute,b.second)-Math.floor(t/1000)*1000,m=Date.UTC(b.year,b.month-1,b.day+1)-off,c=zp(new Date(m));if(c.hour!==0){var off2=Date.UTC(c.year,c.month-1,c.day,c.hour,c.minute,c.second)-m;m=Date.UTC(b.year,b.month-1,b.day+1)-off2}return m}
var today=dayAt(new Date());
var pm=/[?&]d=(\d+)/.exec(location.search),PR=pm&&+pm[1]>=1&&+pm[1]<today?+pm[1]:-1;
var day=PR>0?PR:today;
var puz=P[(day-1)%P.length];
var seed=day*9301+49297;function rnd(){seed=(seed*233280+12345)%2147483647;return seed/2147483647}
var correct=puz.it.map(function(x,i){return i});
var order;do{order=correct.slice().sort(function(){return rnd()-.5})}while(order.every(function(v,i){return v===i}));
var KEY="sortday-"+day;
var st=store(KEY)||{order:order,hist:[],done:false};
var stats=store("sortday-stats")||{played:0,wins:0,cur:0,max:0,dist:[0,0,0,0,0],lastWin:0,lastDay:0};
var sel=null,dragged=false,reveal=false;

/* ---------- sound (made in the browser, no files) ---------- */
var muted=!!store("sortday-mute"),ac=null,BIT=document.documentElement.getAttribute("data-sfx")==="8bit";
function ctx(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){ac=null}}if(ac&&ac.state==="suspended")ac.resume();return ac}
function tone(f,d,type,vol,delay,f2){if(muted)return;var a=ctx();if(!a)return;var t=a.currentTime+(delay||0);
  var o=a.createOscillator(),g=a.createGain();o.type=BIT?"square":(type||"sine");if(BIT)vol=(vol||.15)*.45;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.15,t+.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
var SFX={
  pick:function(){tone(660,.07,"triangle",.10)},
  drop:function(){tone(420,.09,"triangle",.12,0,620)},
  swap:function(){tone(380,.07,"triangle",.11);tone(560,.08,"triangle",.11,.06)},
  hit:function(i,k){tone([523,587,659,784,880][k%5],.22,"sine",.16,i*.11)},
  miss:function(i){tone(150,.12,"square",.05,i*.11)},
  win:function(){[523,659,784,1047,1319].forEach(function(f,i){tone(f,.35,"triangle",.14,.6+i*.09)})},
  lose:function(){tone(330,.3,"sawtooth",.06,.6,220);tone(247,.45,"sawtooth",.06,.9,165)}
};
function setSnd(){var b=$("#bSnd");if(!b)return;b.textContent=muted?"🔇":"🔊";b.setAttribute("aria-label",muted?"Turn sound on":"Turn sound off")}
if($("#bSnd")){$("#bSnd").onclick=function(){muted=!muted;store("sortday-mute",muted);setSnd();if(!muted)SFX.pick()};setSnd()}

/* ---------- puzzle header ---------- */
var ICONS=[[/year|founded|invented|launch|release|completed|birth|first flight/i,"📅"],[/depth|deep|dive/i,"🌊"],[/height|tall/i,"📏"],[/speed|fast/i,"⚡"],[/temperature|melting|boiling/i,"🌡️"],[/weight|pregnan/i,"⚖️"],[/sun|orbit|moon|earth/i,"🪐"],[/distance|london/i,"🧭"],[/area|population|neighbour/i,"🌍"],[/lifespan|length of time|heart/i,"⏳"],[/length|thick|wingspan|diameter/i,"📐"],[/density|atomic|volume/i,"🧪"],[/calorie|caffeine/i,"☕"],[/power|voltage/i,"🔋"],[/pressure/i,"🎈"],[/players|passengers|legs|sides|letters/i,"🔢"]];
var ico="🧩";for(var k=0;k<ICONS.length;k++)if(ICONS[k][0].test(puz.q)){ico=ICONS[k][1];break}
$("#task").innerHTML='<span class="ico" aria-hidden="true">'+ico+'</span><span><span id="tq"></span><small>'+'Sortday #'+day+(PR>0?' · past puzzle':'')+'</small></span>';
$("#tq").textContent=puz.q;
var how=puz.q.split(",")[1];if($("#eTop"))$("#eTop").textContent="▲ "+(how?how.trim():"first");

function pic(it){return it[3]?'<span class="pic" aria-hidden="true">'+it[3]+"</span>":""}
function save(){store(KEY,st)}
function draw(){
  var last=st.hist[st.hist.length-1];
  $("#list").innerHTML=st.order.map(function(id,i){var it=puz.it[id],ok=last&&last[i];
    var cls="c"+id+(ok?" ok":"")+(sel===i?" sel":"")+(reveal&&ok?" pop":"")+(reveal&&!ok&&last?" shake":"");
    return '<li class="'+cls+'" data-i="'+i+'" tabindex="0" aria-label="'+esc((i+1)+". "+it[0]+(ok?", right place":"")+(sel===i?", picked":""))+'" style="animation-delay:'+(reveal?i*110:0)+'ms"><span class="n">'+(ok?"✓":i+1)+'</span>'+pic(it)+'<span class="nm">'+esc(it[0])+'</span><span class="mv"><button data-u="'+i+'" aria-label="Move up" '+(i===0?"disabled":"")+'>↑</button><button data-d="'+i+'" aria-label="Move down" '+(i===4?"disabled":"")+'>↓</button></span></li>'}).join("");
  reveal=false;
  $("#go").disabled=st.done;
  $("#tries").innerHTML=st.done?"":'<span class="pips" aria-label="Try '+(st.hist.length+1)+' of 4">'+[0,1,2,3].map(function(i){return'<i class="'+(i<st.hist.length?"used":"")+'"></i>'}).join("")+"</span>";
  $("#hist").innerHTML=st.hist.map(function(h){return"<span>"+h.filter(Boolean).length+"/5</span>"}).join("");
  if(st.done)end();
}
function move(a,b){var x=st.order.splice(a,1)[0];st.order.splice(b,0,x);sel=null;save();draw()}
function swap(a,b){var t=st.order[a];st.order[a]=st.order[b];st.order[b]=t;sel=null;save();draw()}
$("#list").addEventListener("click",function(e){if(st.done)return;if(dragged){dragged=false;return}
  var u=e.target.closest("[data-u]"),d=e.target.closest("[data-d]");
  if(u){SFX.swap();return swap(+u.dataset.u,+u.dataset.u-1)}if(d){SFX.swap();return swap(+d.dataset.d,+d.dataset.d+1)}
  var li=e.target.closest("li");if(!li)return;var i=+li.dataset.i;
  if(sel===null){sel=i;SFX.pick();draw()}else if(sel===i){sel=null;draw()}else{SFX.swap();swap(sel,i)}});

/* ---------- keyboard: arrows move the focused card, Enter or Space picks and swaps ---------- */
function focusCard(i){var el=$('#list li[data-i="'+i+'"]');if(el)el.focus()}
$("#list").addEventListener("keydown",function(e){if(st.done)return;var li=e.target.closest("li");if(!li||e.target.closest("button"))return;var i=+li.dataset.i;
  if((e.key==="ArrowUp"||e.key==="ArrowLeft")&&i>0){e.preventDefault();SFX.swap();swap(i,i-1);focusCard(i-1)}
  else if((e.key==="ArrowDown"||e.key==="ArrowRight")&&i<4){e.preventDefault();SFX.swap();swap(i,i+1);focusCard(i+1)}
  else if(e.key==="Enter"||e.key===" "){e.preventDefault();if(sel===null){sel=i;SFX.pick();draw()}else if(sel===i){sel=null;draw()}else{SFX.swap();swap(sel,i)}focusCard(i)}});

/* ---------- drag to reorder ---------- */
var D=null;
$("#list").addEventListener("pointerdown",function(e){if(st.done||e.button>0||e.target.closest("button"))return;
  var li=e.target.closest("li");if(!li)return;
  var items=[].slice.call($("#list").children),r=li.getBoundingClientRect();
  D={li:li,i:+li.dataset.i,y:e.clientY,on:false,slot:(r.height||64)+10,items:items,to:+li.dataset.i,id:e.pointerId}});
window.addEventListener("pointermove",function(e){if(!D||e.pointerId!==D.id)return;var dy=e.clientY-D.y;
  if(!D.on){if(Math.abs(dy)<7)return;D.on=true;D.items.forEach(function(el){el.classList.remove("pop","shake");el.style.animation="none"});D.li.classList.add("drag");try{D.li.setPointerCapture(D.id)}catch(x){}SFX.pick();sel=null}
  e.preventDefault();
  D.li.style.transform="translateY("+dy+"px)";
  var to=Math.max(0,Math.min(4,D.i+Math.round(dy/D.slot)));
  if(to!==D.to){D.to=to;tone(300+to*60,.04,"triangle",.05)}
  D.items.forEach(function(el,j){if(el===D.li)return;var s=0;if(D.i<j&&j<=to)s=-D.slot;else if(to<=j&&j<D.i)s=D.slot;el.style.transform=s?"translateY("+s+"px)":""})},{passive:false});
function stopDrag(e){if(!D||(e&&e.pointerId!==D.id))return;var d=D;D=null;
  if(!d.on)return;dragged=true;setTimeout(function(){dragged=false},60);
  if(d.to!==d.i){SFX.drop();move(d.i,d.to)}else draw()}
window.addEventListener("pointerup",stopDrag);window.addEventListener("pointercancel",stopDrag);

$("#go").onclick=function(){if(st.done)return;
  var r=st.order.map(function(id,i){return id===i});st.hist.push(r);
  var c=0;r.forEach(function(ok,i){if(ok)SFX.hit(i,c++);else SFX.miss(i)});
  if(r.every(Boolean)||st.hist.length>=4){st.done=true;record();if(r.every(Boolean)){SFX.win();setTimeout(confetti,500)}else SFX.lose()}
  reveal=true;save();
  if(st.done){draw();if(PR<0)setTimeout(function(){open("mStats")},1800)}else draw()};

function record(){
  if(PR>0||stats.lastDay===day)return;
  var won=st.hist[st.hist.length-1].every(Boolean);
  stats.played++;stats.lastDay=day;
  if(won){stats.wins++;stats.dist[st.hist.length-1]++;stats.cur=(stats.lastWin===day-1)?stats.cur+1:1;stats.lastWin=day;stats.max=Math.max(stats.max,stats.cur)}
  else{stats.dist[4]++;stats.cur=0}
  store("sortday-stats",stats);
}
function shareText(){var won=st.hist[st.hist.length-1].every(Boolean);
  return "Sortday #"+day+(PR>0?" (past)":"")+" "+(won?st.hist.length:"X")+"/4\n"+st.hist.map(function(h){return h.map(function(x){return x?"🟦":"⬜"}).join("")}).join("\n")+"\n"+location.host+location.pathname.replace(/index\.html$/,"")}
function end(){var won=st.hist[st.hist.length-1].every(Boolean),txt=shareText();
  var grid=st.hist.map(function(h){return"<div>"+h.map(function(x){return'<b class="'+(x?"y":"")+'"></b>'}).join("")+"</div>"}).join("");
  $("#end").innerHTML='<div class="end"><h2>'+(won?["First try! 🤯","Sharp! 🔥","Nice one! ✨","Just in time! 😅"][st.hist.length-1]:"Not today 🫠")+'</h2><div>'+(won?"Sortday #"+day+" solved in "+st.hist.length+" of 4.":"Here is the right order.")+'</div><div class="grid" aria-label="Your result">'+grid+'</div><pre id="txt"></pre><button class="share" id="cp">'+(navigator.share&&/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)?'Share result':'Copy result')+'</button> <span id="cpn" aria-live="polite"></span><p class="next">'+(PR>0?'<a href="./">Back to today\'s puzzle</a>':'Next puzzle in <b class="cd"></b>')+'</p>'+(today>1?'<button class="share prac" id="prac">Play past puzzles</button>':'')+'</div>';
  $("#txt").textContent=txt;
  if($("#prac"))$("#prac").onclick=function(){open("mArc")};
  if($("#eHint"))$("#eHint").textContent=PR>0?"past puzzle done":"solved, cards are locked";
  $("#cp").onclick=function(){var n=$("#cpn");function fb(){n.textContent="Select the text to copy it";var p=$("#txt");p.style.position="static";p.style.whiteSpace="pre-wrap";p.style.font="inherit";p.style.fontSize="20px"}
    if(navigator.share&&/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)){navigator.share({text:txt}).catch(function(){});return}
    if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){n.textContent="Copied ✓";SFX.pick()},fb);else fb()};
  $("#list").innerHTML=correct.map(function(id,i){var it=puz.it[id];return '<li class="ok c'+id+'" style="cursor:auto"><span class="n">'+(i+1)+'</span>'+pic(it)+'<span class="nm">'+esc(it[0])+'<span class="val">'+esc(it[2])+'</span></span><span></span></li>'}).join("");
  tick();
}
function tick(){var t=new Date(),m=nextRoll(t),s=Math.max(0,Math.floor((m-t)/1000));
  var txt=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(function(x){return(x<10?"0":"")+x}).join(":");
  document.querySelectorAll(".cd").forEach(function(e){e.textContent=txt});
  if(PR<0&&!tick.r&&dayNow()!==day){tick.r=1;setTimeout(function(){location.reload()},s===0?1500:0)}}
function dayNow(){return dayAt(new Date())}
document.addEventListener("visibilitychange",function(){if(!document.hidden)tick()});
window.addEventListener("focus",tick);
setInterval(tick,1000);

/* ---------- confetti ---------- */
function confetti(){var cv=$("#fx");if(calm||!cv||!cv.getContext)return;var c=cv.getContext("2d");if(!c)return;
  var W=cv.width=innerWidth,H=cv.height=innerHeight,cols=(document.documentElement.getAttribute("data-confetti")||"#3157ff,#7b3cff,#ffcf33,#ff6b5a,#14b8a6,#ff5fa8").split(","),ps=[];
  for(var i=0;i<140;i++)ps.push({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,r:Math.random()*6+4,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cols[i%cols.length]});
  var t0=performance.now();(function f(t){var k=(t-t0)/1000;c.clearRect(0,0,W,H);
    ps.forEach(function(p){p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;c.save();c.translate(p.x,p.y);c.rotate(p.a);c.globalAlpha=Math.max(0,1-k/3);c.fillStyle=p.c;c.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);c.restore()});
    if(k<3)requestAnimationFrame(f);else c.clearRect(0,0,W,H)})(t0)}

/* ---------- modals ---------- */
function drawStats(){
  var pct=stats.played?Math.round(100*stats.wins/stats.played):0;
  $("#sNums").innerHTML=[[stats.played,"Played"],[pct,"Win %"],[stats.cur+(stats.cur>1?"🔥":""),"Streak"],[stats.max,"Best streak"]].map(function(x){return"<div><b>"+x[0]+"</b><span>"+x[1]+"</span></div>"}).join("");
  var mx=Math.max.apply(null,stats.dist.concat([1])),meIdx=st.done&&stats.lastDay===day?(st.hist[st.hist.length-1].every(Boolean)?st.hist.length-1:4):-1;
  $("#sBars").innerHTML=stats.dist.map(function(v,i){return'<div class="bar"><span>'+(i<4?i+1:"X")+'</span><i class="'+(i===meIdx?"me":"")+'" style="width:'+Math.max(8,100*v/mx)+'%">'+v+'</i></div>'}).join("");
  $("#sNext").innerHTML=st.done?'Next puzzle in <b class="cd"></b>':"Finish today's puzzle to add it here.";tick();
}
function drawArc(){var h="";
  for(var n=today;n>=1;n--){var q=P[(n-1)%P.length].q,v=store("sortday-"+n),tag;
    if(v&&v.done){var w=v.hist[v.hist.length-1].every(Boolean);tag=w?'<em class="w">'+v.hist.length+'/4</em>':'<em class="l">X/4</em>'}else if(v&&v.hist&&v.hist.length)tag='<em>'+v.hist.length+'/4…</em>';else tag='<em>Play</em>';
    h+='<a class="'+(n===day?"cur":"")+'" href="'+(n===today?"./":"?d="+n)+'"><b>#'+n+'</b><span>'+esc(n===today?"Today":q)+'</span>'+tag+'</a>'}
  $("#aList").innerHTML=h}
function open(id){if(id==="mStats")drawStats();if(id==="mArc")drawArc();$("#"+id).classList.add("open");var b=$("#"+id+" .x");if(b)b.focus()}
function closeAll(){document.querySelectorAll(".modal.open").forEach(function(m){m.classList.remove("open")})}
document.querySelectorAll(".modal").forEach(function(m){m.addEventListener("click",function(e){if(e.target===m||e.target.closest("[data-close]"))closeAll()})});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeAll()});
$("#bHelp").onclick=function(){open("mHelp")};
$("#bStats").onclick=function(){open("mStats")};
if($("#bArc"))$("#bArc").onclick=function(){open("mArc")};
if(!store("sortday-seen")){store("sortday-seen",1);open("mHelp")}
draw();
})();

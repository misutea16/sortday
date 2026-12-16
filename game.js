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
var TRL=window.SORTDAY_LANG==="tr",TRP=TRL&&window.SORTDAY_TR||null;
function L(en,tr){return TRL?tr:en}
function trOf(n){return TRP?TRP[(n-1)%P.length]:null}
var tp=trOf(day);
function nm(id){return tp?tp.n[id]:puz.it[id][0]}
var PI=(day-1)%P.length,SH=window.SORTDAY_SHOW||function(x){return x},SHQ=window.SORTDAY_SHOWQ||function(x){return x};
function dv(id){return SH(tp?tp.d[id]:puz.it[id][2],PI)}
var QT=SHQ(tp?tp.q:puz.q,PI);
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
function setSnd(){var b=$("#bSnd");if(!b)return;b.textContent=muted?"🔇":"🔊";b.setAttribute("aria-label",muted?L("Turn sound on","Sesi aç"):L("Turn sound off","Sesi kapat"))}
if($("#bSnd")){$("#bSnd").onclick=function(){muted=!muted;store("sortday-mute",muted);setSnd();if(!muted)SFX.pick()};setSnd()}

/* ---------- puzzle header ---------- */
var ICONS=[[/year|founded|invented|launch|release|completed|birth|first flight/i,"📅"],[/depth|deep|dive/i,"🌊"],[/height|tall/i,"📏"],[/speed|fast/i,"⚡"],[/temperature|melting|boiling/i,"🌡️"],[/weight|pregnan/i,"⚖️"],[/sun|orbit|moon|earth/i,"🪐"],[/distance|london/i,"🧭"],[/area|population|neighbour/i,"🌍"],[/lifespan|length of time|heart/i,"⏳"],[/length|thick|wingspan|diameter/i,"📐"],[/density|atomic|volume/i,"🧪"],[/calorie|caffeine/i,"☕"],[/power|voltage/i,"🔋"],[/pressure/i,"🎈"],[/players|passengers|legs|sides|letters/i,"🔢"]];
var ico="🧩";for(var k=0;k<ICONS.length;k++)if(ICONS[k][0].test(puz.q)){ico=ICONS[k][1];break}
$("#task").innerHTML='<span class="ico" aria-hidden="true">'+ico+'</span><span><span id="tq"></span><small>'+'Sortday #'+day+(PR>0?L(' · past puzzle',' · geçmiş bulmaca'):'')+'</small></span>';
$("#tq").textContent=QT;
var how=QT.split(",")[1];if($("#eTop"))$("#eTop").textContent="▲ "+(tp&&tp.t?tp.t:how?how.trim():"first");

function pic(it){return it[3]?'<span class="pic" aria-hidden="true">'+it[3]+"</span>":""}
function save(){store(KEY,st)}
function draw(){
  var last=st.hist[st.hist.length-1];
  $("#list").innerHTML=st.order.map(function(id,i){var it=puz.it[id],ok=last&&last[i];
    var cls="c"+id+(ok?" ok":"")+(sel===i?" sel":"")+(reveal&&ok?" pop":"")+(reveal&&!ok&&last?" shake":"");
    return '<li class="'+cls+'" data-i="'+i+'" tabindex="0" aria-label="'+esc((i+1)+". "+nm(id)+(ok?L(", right place",", yeri doğru"):"")+(sel===i?L(", picked",", seçili"):""))+'" style="animation-delay:'+(reveal?i*110:0)+'ms"><span class="n">'+(ok?"✓":i+1)+'</span>'+pic(it)+'<span class="nm">'+esc(nm(id))+'</span><span class="mv"><button data-u="'+i+'" aria-label="'+L("Move up","Yukarı al")+'" '+(i===0?"disabled":"")+'>↑</button><button data-d="'+i+'" aria-label="'+L("Move down","Aşağı al")+'" '+(i===4?"disabled":"")+'>↓</button></span></li>'}).join("");
  reveal=false;
  $("#go").disabled=st.done;
  $("#tries").innerHTML=st.done?"":'<span class="pips" aria-label="'+L("Try "+(st.hist.length+1)+" of 4",(st.hist.length+1)+". deneme (4 hakkın var)")+'">'+[0,1,2,3].map(function(i){return'<i class="'+(i<st.hist.length?"used":"")+'"></i>'}).join("")+"</span>";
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
  store("sortday-stats",stats);drawSide();
}
function shareText(){var won=st.hist[st.hist.length-1].every(Boolean);
  return "Sortday #"+day+(PR>0?L(" (past)"," (geçmiş)"):"")+" "+(won?st.hist.length:"X")+"/4\n"+st.hist.map(function(h){return h.map(function(x){return x?"🟦":"⬜"}).join("")}).join("\n")+"\n"+location.host+location.pathname.replace(/index\.html$/,"")}
function end(){var won=st.hist[st.hist.length-1].every(Boolean),txt=shareText();
  var grid=st.hist.map(function(h){return"<div>"+h.map(function(x){return'<b class="'+(x?"y":"")+'"></b>'}).join("")+"</div>"}).join("");
  $("#end").innerHTML='<div class="end"><h2>'+(won?(TRL?["Tek seferde! 🤯","Harikasın! 🔥","Güzel iş! ✨","Son anda! 😅"]:["First try! 🤯","Sharp! 🔥","Nice one! ✨","Just in time! 😅"])[st.hist.length-1]:L("Not today 🫠","Bugün olmadı 🫠"))+'</h2><div>'+(won?L("Sortday #"+day+" solved in "+st.hist.length+" of 4.","Sortday #"+day+": "+st.hist.length+". denemede bildin."):L("Here is the right order.","Doğru sıralama şöyleydi."))+'</div><div class="grid" aria-label="'+L("Your result","Sonucun")+'">'+grid+'</div><pre id="txt"></pre><button class="share" id="cp">'+(MOB&&navigator.share?L('Share result','Sonucu paylaş'):L('Copy result','Sonucu kopyala'))+'</button> <button class="share pic" id="img">'+(MOB&&navigator.canShare?L('Share picture','Resmi paylaş'):L('Save picture','Resmi kaydet'))+'</button> <span id="cpn" aria-live="polite"></span><p class="next">'+(PR>0?'<a href="./">'+L("Back to today's puzzle","Bugünkü bulmacaya dön")+'</a>':L('Next puzzle in','Yeni bulmaca')+' <b class="cd"></b>'+L('',' sonra'))+'</p>'+(today>1?'<button class="share prac" id="prac">'+L("Play past puzzles","Geçmiş bulmacaları oyna")+'</button>':'')+'</div>';
  $("#txt").textContent=txt;
  if($("#prac"))$("#prac").onclick=function(){open("mArc")};
  if($("#eHint"))$("#eHint").textContent=PR>0?L("past puzzle done","geçmiş bulmaca tamam"):L("solved, cards are locked","bitti, kartlar kilitlendi");
  $("#cp").onclick=function(){var n=$("#cpn");function fb(){n.textContent=L("Select the text to copy it","Kopyalamak için yazıyı seç");var p=$("#txt");p.style.position="static";p.style.whiteSpace="pre-wrap";p.style.font="inherit";p.style.fontSize="20px"}
    if(MOB&&navigator.share){navigator.share({text:txt}).catch(function(){});return}
    if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){n.textContent=L("Copied ✓","Kopyalandı ✓");SFX.pick()},fb);else fb()};
  $("#list").innerHTML=correct.map(function(id,i){var it=puz.it[id];return '<li class="ok c'+id+'" style="cursor:auto"><span class="n">'+(i+1)+'</span>'+pic(it)+'<span class="nm">'+esc(nm(id))+'<span class="val">'+esc(dv(id))+'</span></span><span></span></li>'}).join("");
  $("#img").onclick=shareCard;cardBlob=null;setTimeout(prepCard,0);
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

/* ---------- result picture ---------- */
var MOB=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent),cardBlob=null;
function drawCard(){var cv=document.createElement("canvas");cv.width=cv.height=1080;var c=cv.getContext&&cv.getContext("2d");if(!c)return null;
  var PX='"Press Start 2P", monospace',VT='VT323, monospace',W=1080,won=st.hist[st.hist.length-1].every(Boolean);
  c.fillStyle="#5bc0eb";c.fillRect(0,0,W,W);c.fillStyle="#7bd36b";c.fillRect(0,968,W,14);c.fillStyle="#3fa34d";c.fillRect(0,982,W,98);
  c.fillStyle="#1b1b2f";c.fillRect(0,0,W,170);c.fillStyle="#ffd400";c.fillRect(0,170,W,12);
  c.textAlign="center";c.textBaseline="middle";c.font="64px "+PX;c.fillStyle="#2c4fff";c.fillText("SORTDAY",W/2+6,92);c.fillStyle="#fff";c.fillText("SORTDAY",W/2,86);
  c.fillStyle="#1b1b2f";c.font="44px "+PX;c.fillText("#"+day+"  "+(won?st.hist.length:"X")+"/4",W/2,262);
  c.font="46px "+VT;var words=QT.split(" "),lines=[""],k;for(k=0;k<words.length;k++){var t=(lines[lines.length-1]+" "+words[k]).trim();if(c.measureText(t).width>900&&lines[lines.length-1])lines.push(words[k]);else lines[lines.length-1]=t}
  lines.slice(0,2).forEach(function(l,i){c.fillText(l,W/2,330+i*46)});
  var hl=won?(TRL?["TEK SEFERDE!","HARİKASIN!","GÜZEL İŞ!","SON ANDA!"]:["FIRST TRY!","SHARP!","NICE ONE!","JUST IN TIME!"])[st.hist.length-1]:L("NOT TODAY","BUGÜN OLMADI");
  c.font="34px "+PX;c.fillStyle=won?"#14a76c":"#ff4b3e";c.fillText(hl,W/2+4,lines.length>1?446:420);c.fillStyle="#fff";c.fillText(hl,W/2,lines.length>1?442:416);
  var rows=st.hist.length,S=104,G=24,gw=5*S+4*G,top=480+(400-(rows*S+(rows-1)*G))/2;
  st.hist.forEach(function(h,r){h.forEach(function(x,i){var X=(W-gw)/2+i*(S+G),Y=top+r*(S+G);
    c.fillStyle="#1b1b2f";c.fillRect(X+8,Y+8,S,S);c.fillRect(X,Y,S,S);c.fillStyle=x?"#2c4fff":"#fffbe8";c.fillRect(X+8,Y+8,S-16,S-16)})});
  c.fillStyle="#1b1b2f";c.font="24px "+PX;c.fillText(L("CAN YOU BEAT IT?","SEN DE DENE!"),W/2,930);
  c.fillStyle="#fff";c.font="40px "+VT;c.fillText(location.host+location.pathname.replace(/index\.html$/,""),W/2,1032);
  return cv}
function prepCard(){var go=function(){var cv=drawCard();if(cv&&cv.toBlob)cv.toBlob(function(b){cardBlob=b},"image/png")};
  if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load('44px "Press Start 2P"'),document.fonts.load('46px VT323')]).then(go,go);else go()}
function shareCard(){var n=$("#cpn"),name="sortday-"+day+".png";
  if(!cardBlob){var cv=drawCard();if(!cv){n.textContent=L("Pictures don't work in this browser","Bu tarayıcı resim oluşturamıyor");return}
    try{var a=document.createElement("a");a.href=cv.toDataURL("image/png");a.download=name;document.body.appendChild(a);a.click();a.remove()}catch(e){}return}
  if(MOB&&navigator.canShare&&window.File){var f=new File([cardBlob],name,{type:"image/png"});if(navigator.canShare({files:[f]})){navigator.share({files:[f],text:shareText()}).catch(function(){});return}}
  var u=URL.createObjectURL(cardBlob),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);
  n.textContent=L("Picture saved ✓","Resim kaydedildi ✓");SFX.pick()}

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
  $("#sNums").innerHTML=[[stats.played,L("Played","Oynanan")],[pct,L("Win %","Kazanma %")],[stats.cur+(stats.cur>1?"🔥":""),L("Streak","Seri")],[stats.max,L("Best streak","En uzun seri")]].map(function(x){return"<div><b>"+x[0]+"</b><span>"+x[1]+"</span></div>"}).join("");
  var mx=Math.max.apply(null,stats.dist.concat([1])),meIdx=st.done&&stats.lastDay===day?(st.hist[st.hist.length-1].every(Boolean)?st.hist.length-1:4):-1;
  $("#sBars").innerHTML=stats.dist.map(function(v,i){return'<div class="bar"><span>'+(i<4?i+1:"X")+'</span><i class="'+(i===meIdx?"me":"")+'" style="width:'+Math.max(8,100*v/mx)+'%">'+v+'</i></div>'}).join("");
  $("#sNext").innerHTML=st.done?L('Next puzzle in','Yeni bulmaca')+' <b class="cd"></b>'+L('',' sonra'):L("Finish today's puzzle to add it here.","Bugünkü bulmacayı bitirince burada görünür.");tick();
}
function drawArc(){var h="";
  for(var n=today;n>=1;n--){var q=SHQ(trOf(n)?trOf(n).q:P[(n-1)%P.length].q,(n-1)%P.length),v=store("sortday-"+n),tag;
    if(v&&v.done){var w=v.hist[v.hist.length-1].every(Boolean);tag=w?'<em class="w">'+v.hist.length+'/4</em>':'<em class="l">X/4</em>'}else if(v&&v.hist&&v.hist.length)tag='<em>'+v.hist.length+'/4…</em>';else tag='<em>'+L("Play","Oyna")+'</em>';
    h+='<a class="'+(n===day?"cur":"")+'" href="'+(n===today?"./":"?d="+n)+'"><b>#'+n+'</b><span>'+esc(n===today?L("Today","Bugün"):q)+'</span>'+tag+'</a>'}
  $("#aList").innerHTML=h}
function drawSide(){var e=$("#pNums");if(!e)return;var pct=stats.played?Math.round(100*stats.wins/stats.played):0;
  e.innerHTML=[[stats.played,L("Played","Oynanan")],[pct,L("Win %","Kazanma %")],[stats.cur,L("Streak","Seri")],[stats.max,L("Best","En uzun")]].map(function(x){return"<div><b>"+x[0]+"</b><span>"+x[1]+"</span></div>"}).join("")}
function open(id){if(id==="mStats")drawStats();if(id==="mArc")drawArc();$("#"+id).classList.add("open");var b=$("#"+id+" .x");if(b)b.focus()}
function closeAll(){document.querySelectorAll(".modal.open").forEach(function(m){m.classList.remove("open")})}
document.querySelectorAll(".modal").forEach(function(m){m.addEventListener("click",function(e){if(e.target===m||e.target.closest("[data-close]"))closeAll()})});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeAll()});
$("#bHelp").onclick=function(){open("mHelp")};
$("#bStats").onclick=function(){open("mStats")};
if($("#bArc"))$("#bArc").onclick=function(){open("mArc")};
if($("#pHelp"))$("#pHelp").onclick=function(){open("mHelp")};
if($("#pStats"))$("#pStats").onclick=function(){open("mStats")};
if($("#pArc"))$("#pArc").onclick=function(){open("mArc")};
drawSide();
if(!store("sortday-seen")){store("sortday-seen",1);open("mHelp")}
draw();
})();

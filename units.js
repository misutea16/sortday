/* Sortday units: every metric value also shows its US customary equivalent in
   parentheses, e.g. "1,538 °C (2,800 °F)". Puzzle values stay metric in puzzles.js;
   only the shown text changes, so the hidden order never changes. */
(function(){
  var TR=window.SORTDAY_LANG==="tr";
  /* Puzzles about units themselves read better as they are (0-based index in puzzles.js). */
  var SKIP={119:1,126:1,132:1};

  /* metric unit -> [factor or function, English unit, Turkish unit, (unused) Turkish dative ending] */
  var C={
    "km/h":[0.621371,"mph","mil/sa","’e"],"km/sa":[0.621371,"mph","mil/sa","’e"],
    "kg/m³":[0.062428,"lb/ft³","lb/ft³","’e"],
    "km²":[0.386102,"sq mi","mil²","’ye"],
    "m/s²":[3.28084,"ft/s²","ft/s²","’ye"],
    "m/s":[3.28084,"ft/s","ft/s","’ye"],
    "km":[0.621371,"mi","mil","’e"],
    "cm":[0.393701,"in","inç","’e"],
    "mm":[0.0393701,"in","inç","’e"],
    "m":[3.28084,"ft","ft","’e"],
    "kg":[2.20462,"lb","lb","’ye"],
    "g":[0.035274,"oz","ons","’a"],
    "tonnes":[1.10231,"tons","ABD tonu","’na"],"ton":[1.10231,"tons","ABD tonu","’na"],
    "°C":[function(c){return c*9/5+32},"°F","°F","’ye"],
    "ml":[0.033814,"fl oz","sıvı ons","’a"],
    "litres":[0.264172,"gallons","galon","’a"],"litre":[0.264172,"gallons","galon","’a"],
    "bar":[14.5038,"psi","psi","’ye"]
  };
  var UNITS=Object.keys(C).sort(function(a,b){return b.length-a.length}).map(function(s){return s.replace(/[/]/g,"\\/")}).join("|");
  var NUM=TR?"[−-]?\\d{1,3}(?:\\.\\d{3})+(?:,\\d+)?|[−-]?\\d+(?:,\\d+)?":"[−-]?\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|[−-]?\\d+(?:\\.\\d+)?";
  var MIL=TR?"milyon":"million";
  var RE=new RegExp("(^|[^\\d.,])("+NUM+")( "+MIL+")? ("+UNITS+")(?![A-Za-zçğıöşüÇĞİÖŞÜ/²³])(’[a-zçğıöşü]+)?","g");

  function parse(s){s=s.replace("−","-");return TR?+s.replace(/\./g,"").replace(",","."):+s.replace(/,/g,"")}
  function sig(s){var d=s.replace(/[^\d.,]/g,"");var dec=TR?",":".";var t=d.replace(TR?/\./g:/,/g,"");
    if(t.indexOf(dec)>=0)return t.replace(dec,"").replace(/^0+/,"").length;return t.replace(/^0+/,"").replace(/0+$/,"").length||1}
  function group(intPart){var sep=TR?".":",";return intPart.replace(/\B(?=(\d{3})+(?!\d))/g,sep)}
  function fmt(x,p,f){
    if(x===0)return "0";
    var neg=x<0;x=Math.abs(x);
    var e=Math.floor(Math.log(x)/Math.LN10),dec=Math.max(0,p-e-1),r,v;
    if(x>=100)dec=0;else if(x>=10)dec=Math.min(dec,f?1:0);r=Math.pow(10,dec);
    if(dec>0){v=(Math.round(x*r)/r).toFixed(dec).replace(/0+$/,"").replace(/\.$/,"")}
    else{var q=Math.max(1,Math.pow(10,e-p+1));v=String(Math.round(x/q)*q)}
    var parts=v.split(".");var out=group(parts[0])+(parts[1]?(TR?",":".")+parts[1]:"");
    return (neg?"−":"")+out;
  }
  function big(x,p,f){if(Math.abs(x)>=1e6)return fmt(x/1e6,p)+" "+MIL;return fmt(x,p,f)}

  function conv(str){
    return String(str).replace(RE,function(all,pre,num,mil,unit,suf){
      var c=C[unit];if(!c)return all;
      var v=parse(num)*(mil?1e6:1),g=sig(num),p=g>=3?Math.min(4,g):0,out,f=false;
      if(typeof c[0]==="function"){out=c[0](v);f=true;var id=String(Math.round(Math.abs(out))).length;p=Math.abs(out)<100?id+1:Math.abs(out)<1000?id:Math.max(3,p)}
      else out=v*c[0];
      if(!p)p=Math.abs(out)>=100&&g>=2?3:2;
      return pre+num+(mil||"")+" "+unit+(suf||"")+" ("+big(out,p,f)+" "+(TR?c[2]:c[1])+")";
    });
  }
  function convQ(q){
    if(TR)return q.replace(/100 gramdaki/,"100 gramdaki (3,5 ons)");
    return q.replace(/per 100 g\b/,"per 100 g (3.5 oz)");
  }
  /* idx is the 0-based puzzle index in puzzles.js */
  window.SORTDAY_SHOW=function(str,idx){return SKIP[idx]?str:conv(str)};
  window.SORTDAY_SHOWQ=function(q,idx){return SKIP[idx]?q:convQ(q)};
})();

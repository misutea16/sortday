/* Sortday language: English or Turkish.
   Picks Turkish when the browser is Turkish, remembers the player's own choice,
   and ?lang=en or ?lang=tr forces one. Turkish text sits in data-tr attributes. */
(function(){
  var K="sortday-lang",l=null,m=/[?&]lang=(en|tr)\b/.exec(location.search);
  try{if(m)localStorage.setItem(K,m[1]);l=localStorage.getItem(K)}catch(e){}
  if(m)l=m[1];
  if(l!=="en"&&l!=="tr"){var n=(navigator.languages&&navigator.languages[0])||navigator.language||"";l=/^tr\b/i.test(n)?"tr":"en"}
  window.SORTDAY_LANG=l;
  document.documentElement.lang=l;
  if(l==="tr"){
    var t=document.querySelector('meta[name="tr-title"]');if(t)document.title=t.content;
    var d=document.querySelector('meta[name="tr-description"]'),md=document.querySelector('meta[name="description"]');if(d&&md)md.content=d.content;
    [].forEach.call(document.querySelectorAll("[data-tr]"),function(e){e.innerHTML=e.getAttribute("data-tr")});
    [].forEach.call(document.querySelectorAll("[data-tr-label]"),function(e){e.setAttribute("aria-label",e.getAttribute("data-tr-label"));if(e.title)e.title=e.getAttribute("data-tr-label")});
  }
  var box=document.querySelector(".icons");
  if(!box){var top=document.querySelector("header .top");if(top){box=document.createElement("div");box.className="icons";top.appendChild(box)}}
  if(box){
    var b=document.createElement("button");b.id="bLang";b.className="lang";
    b.textContent=l==="tr"?"EN":"TR";
    b.setAttribute("aria-label",l==="tr"?"Switch to English":"Türkçeye geç");b.title=b.getAttribute("aria-label");
    b.onclick=function(){try{localStorage.setItem(K,l==="tr"?"en":"tr")}catch(e){}
      location.href=location.pathname+location.search.replace(/([?&])lang=(en|tr)&?/,"$1").replace(/[?&]$/,"")+location.hash};
    box.insertBefore(b,box.firstChild);
  }
})();

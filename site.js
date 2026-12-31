(function(){
  var $=function(id){return document.getElementById(id)};

  /* Untertitel: [Start, Ende, Text] in Sekunden. Aus dem Skript statt aus .vtt, damit sie auch beim Öffnen als lokale Datei laufen. */
  var UT={
    ray:[[.4,1.4,"Ich heisse Ray."],[1.4,2.75,"Ich bin der Sheriff."],[2.8,6.7,"Ich trinke nicht, ich schreie nicht und schiesse nur ungern."],[6.9,8.6,"Willkommen in der Stadt."]],
    flint:[[1,2.2,"Howdy."],[3.7,5.8,"Ich bin Flint Amberwood, der Hilfssheriff."],[6.5,8.2,"Das ist Radius."],[8.8,10,"Er steht im Rang über mir."]],
    dot:[[2.5,3.6,"Hi."],[3.9,6.2,"Dot Kowalski, Mechanikerin."],[6.7,8.5,"Wenn es nicht kaputt ist,"],[8.7,10,"gib mir fünf Minuten."]],
    amos:[[.7,1.9,"Guten Abend."],[2.2,3.7,"Amos Pell."],[4,5.9,"Ich schenke die Drinks aus."],[6.2,8,"Ich höre alles."],[8.6,10,"Und erzähle nichts weiter."]],
    augustus:[[.7,2,"Guten Tag."],[2.5,5.4,"Augustus Finch, euer Bürgermeister."],[6.2,8.5,"Das Licht brennt wegen mir."],[9,10,"Gern geschehen."]],
    c9:[[.7,2.2,"Seid gegrüsst."],[2.6,3.75,"Ich bin C-9."],[3.8,5.6,"Ich fege diese Strasse"],[5.9,10,"seit sehr langer Zeit."]],
    tanja:[[2.3,3.9,"Ich bin Tanja."],[4.4,7.7,"Das Hotel und das Diner gehören mir."],[8.4,10,"Nilu glaubt, sie gehören ihr."]]
  };
  function track(v){var t=v.addTextTrack("subtitles","Deutsch","de");t.mode="showing";return t}
  function fill(t,list){
    while(t.cues&&t.cues.length)t.removeCue(t.cues[0]);
    list.forEach(function(c){t.addCue(new VTTCue(c[0],c[1],c[2]))});
  }

  var hero=$("hero-v"),heroB=$("hero-b"),song=$("song-a"),songB=$("song-b"),songStop=$("song-stop"),tv=$("trailer-v"),tb=$("trailer-b"),cv=$("cast-v");
  /* Es läuft immer nur ein Video oder der Song */
  [hero,song,tv,cv].forEach(function(v){v.addEventListener("play",function(){[hero,song,tv,cv].forEach(function(o){if(o!==v)o.pause()})})});

  /* Browser erlauben Ton ohne Klick oft nicht. Dann stumm starten, Knöpfe schalten den Ton ein. */
  function playAuto(v,failed){
    v.play().catch(function(e){
      if(e.name!=="NotAllowedError")return;
      v.muted=true;v.play().catch(failed||function(){});
    });
  }

  /* Hero: läuft beim Betreten einmal. Bei reduzierter Bewegung oder im Datensparmodus nur das Schlussbild. */
  function still(){hero.poster="media/hero.webp"}
  function heroLabel(){heroB.textContent=hero.paused?"Nochmal abspielen":hero.muted?"Ton einschalten":"Ton ausschalten"}
  hero.volume=.8;
  if(matchMedia("(prefers-reduced-motion:reduce)").matches||(navigator.connection&&navigator.connection.saveData))still();
  else playAuto(hero,still);
  function toggleHero(){if(hero.paused){hero.muted=false;hero.currentTime=0;hero.play()}else hero.muted=!hero.muted}
  heroB.addEventListener("click",toggleHero);
  hero.addEventListener("click",toggleHero);
  ["play","pause","ended","volumechange"].forEach(function(n){hero.addEventListener(n,heroLabel)});

  /* Ist der Hero stumm gestartet, schaltet der erste Klick auf eine freie Stelle den Ton ein */
  document.addEventListener("click",function(e){
    if(!e.target.closest("button,a,video,input,textarea")&&!hero.paused&&hero.muted)hero.muted=false;
  });

  /* Song: nur auf Klick. Er läuft beim Scrollen weiter, dann erscheint unten rechts ein Knopf zum Anhalten. */
  var songSeen=true;
  function songUI(){
    songB.textContent=song.paused?"Song abspielen":"Song anhalten";
    songStop.hidden=song.paused||songSeen;
  }
  songB.addEventListener("click",function(){if(song.paused)song.play();else song.pause()});
  songStop.addEventListener("click",function(){song.pause()});
  ["play","pause","ended"].forEach(function(n){song.addEventListener(n,songUI)});
  song.addEventListener("timeupdate",function(){$("song-p").value=song.duration?song.currentTime/song.duration:0});
  new IntersectionObserver(function(e){songSeen=e[e.length-1].isIntersecting;songUI()}).observe($("song"));
  song.volume=.7;

  /* Trailer mit Radius: nur auf Klick */
  function toggleTrailer(){if(tv.paused)tv.play();else tv.pause()}
  tb.addEventListener("click",toggleTrailer);
  tv.addEventListener("click",toggleTrailer);
  tv.addEventListener("play",function(){tb.textContent="Trailer anhalten"});
  tv.addEventListener("pause",function(){tb.textContent="Trailer starten"});
  tv.addEventListener("ended",function(){tv.load()});

  /* Figuren: Datei, Name, Rolle, Text */
  var F=[
    ["ray","Sheriff Ray","Der Sheriff","Trinkt schwarzen Kaffee aus dem Blechbecher, nie Alkohol. Kommt er zur Tür herein, ist der Streit vorbei."],
    ["flint","Flint und Radius","Der Hilfssheriff und der Hund","Flint ist mutig, manchmal zu mutig. Radius ist Rays Hund, und Flint sorgt dafür, dass es ihm an nichts fehlt."],
    ["tanja","Lady Tanja und Nilu","Die Wirtin und die Katze","Tanja gehören das Hotel und das Diner, und sie hütet die Wasserquelle am Stadtrand. Nilu gehört, worauf sie gerade sitzt."],
    ["dot","Dot Kowalski","Die Mechanikerin","Hat die einzige Werkstatt der Stadt und repariert fast alles. Ihre Fliegerbrille trägt sie auch beim Schweissen."],
    ["amos","Amos Pell","Der Barkeeper","Ihm gehört der Saloon. Er hört jedes Gespräch und behält es für sich."],
    ["augustus","Augustus Finch","Der Bürgermeister","Ihm gehört der Reaktor. Geht in der Stadt das Licht an, darf man sich gern bei ihm bedanken."],
    ["c9","C-9","Der Strassenkehrer","Ein Reinigungsroboter aus der Zeit davor. Niemand hat ihm gesagt, dass er aufhören darf."]
  ];
  var ct=track(cv),names=$("names"),cb=$("cast-b");
  function mark(list,i){[].forEach.call(list,function(b,k){b.setAttribute("aria-pressed",k===i)})}
  function pick(i){
    var f=F[i];
    cv.pause();
    cv.poster="media/figur-"+f[0]+".webp";
    cv.src="media/figur-"+f[0]+".mp4";
    cv.setAttribute("aria-label",f[1]);
    fill(ct,UT[f[0]]);
    $("cast-r").textContent=f[2];
    $("cast-t").textContent=f[3];
    mark(names.children,i);
  }
  F.forEach(function(f,i){
    var b=document.createElement("button");
    b.type="button";b.textContent=f[1];
    b.addEventListener("click",function(){pick(i)});
    names.appendChild(b);
  });
  function toggle(){if(cv.paused)cv.play();else cv.pause()}
  function idle(){cb.textContent="Begrüssung abspielen"}
  cb.addEventListener("click",toggle);
  cv.addEventListener("click",toggle);
  cv.addEventListener("play",function(){cb.textContent="Anhalten"});
  cv.addEventListener("pause",idle);
  cv.addEventListener("emptied",idle);
  cv.addEventListener("ended",function(){cv.load()});
  pick(0);

  /* Stadt: Name, Position in Prozent des Bilds, Bild, Text */
  var P=[
    ["Main Street",47.6,93,"main-street","Eine einzige lange Strasse, vom Südeingang bis zur Mine. Hier läuft sich jeder über den Weg."],
    ["Mine",51.8,21.5,"ort-mine","Am Nordende der Main Street, ausserhalb des Zauns. Was darin ist, erzähle ich später."],
    ["Villa",30.9,29.5,"figur-augustus","Hier wohnt und arbeitet Augustus Finch, mit weissen Säulen und Blick auf die Felsen."],
    ["Sheriff",44.6,44,"figur-ray","Rays Büro an der grossen Kreuzung. Das Gefängnis ist gleich angebaut."],
    ["Diner",56.6,45,"figur-tanja","Tanjas Diner mit den roten Hockern. Ihr Hotel steht direkt dahinter."],
    ["Quelle",78.2,45.6,"ort-quelle","Tanjas Haus, ihr Garten und das Wasser der Stadt."],
    ["Saloon",44.4,51.5,"figur-amos","Amos stellt dem Sheriff den Kaffee hin, bevor er fragt."],
    ["Werkstatt",36.5,68.5,"figur-dot","Dots Werkstatt am Südeingang der Stadt, mit dem Schrottplatz gleich daneben."],
    ["Tankstelle",59.7,73,"tankstelle","Atomic Fuel, mit zwei Zapfsäulen aus Chromstahl."]
  ];
  var map=$("map"),pins=[];
  function go(i){
    var p=P[i];
    $("place-i").src="media/"+p[3]+".webp";
    $("place-n").textContent=p[0];
    $("place-t").textContent=p[4];
    mark(pins,i);
  }
  P.forEach(function(p,i){
    var b=document.createElement("button");
    b.type="button";b.className="pin";b.textContent=p[0];
    b.style.left=p[1]+"%";b.style.top=p[2]+"%";
    b.addEventListener("click",function(){go(i)});
    map.appendChild(b);pins.push(b);
  });
  go(0);
  map.parentNode.scrollLeft=(map.offsetWidth-map.parentNode.clientWidth)/2;

  /* Kontakt: geht an den Cloudflare Worker in worker/, der die Nachricht per E-Mail weiterleitet */
  var ENDPOINT="https://raystudio-contact.raystudio.workers.dev",SITEKEY="0x4AAAAAAFJAW0A-D90k0Svo";
  var form=$("cform"),stat=$("cstat"),send=$("c-send"),token="",widget=null;
  var MSG={
    inv:"Bitte fülle Name, gültige E-Mail und eine Nachricht mit mindestens 10 Zeichen aus.",
    cap:"Bitte bestätige zuerst kurz, dass du kein Roboter bist.",
    mail:"Diese E-Mail-Adresse kann ich nicht annehmen. Bitte nimm deine echte Adresse, keine Wegwerf-Adresse.",
    err:"Das hat nicht geklappt. Deine Nachricht steht noch im Feld, versuch es bitte später nochmal.",
    wait:"Wird gesendet",
    ok:"Danke, deine Nachricht ist angekommen. Ich melde mich bei dir."
  };
  function say(k){stat.textContent=MSG[k]}
  /* Turnstile erst laden, wenn jemand ins Formular klickt: wer nur liest, schickt nichts an Cloudflare. */
  form.addEventListener("focusin",function(){
    var s=document.createElement("script");
    s.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async=true;
    s.onload=function(){
      widget=turnstile.render("#c-ts",{sitekey:SITEKEY,theme:"dark",
        callback:function(t){token=t},
        "expired-callback":function(){token=""},
        "error-callback":function(){token=""}});
    };
    document.head.appendChild(s);
  },{once:true});
  form.addEventListener("submit",function(e){
    e.preventDefault();
    if(!form.checkValidity()){say("inv");var bad=form.querySelector(":invalid");if(bad)bad.focus();return}
    if(!token){say("cap");return}
    var f=form.elements;
    send.disabled=true;say("wait");
    fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
      name:f.name.value,email:f.email.value,message:f.message.value,website:f.website.value,token:token,lang:"de"})})
    .then(function(r){return r.json().catch(function(){return{ok:false}})})
    .then(function(r){
      if(r.ok){form.reset();say("ok")}
      else say(r.error==="captcha"?"cap":r.error==="email"?"mail":"err");
    })
    .catch(function(){say("err")})
    .then(function(){send.disabled=false;token="";if(widget!==null)turnstile.reset(widget)});
  });
})();

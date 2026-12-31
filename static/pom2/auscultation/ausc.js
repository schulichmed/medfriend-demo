/* Auscultation trainer, laid out with the block page's own controls: the .tabs strip on top
   (Heart, Lungs, Blood pressure, with counts), then the notes filter bar (a search box and
   underlined sub-tabs: the sound groups with counts, then Quiz; Learn and Practise for blood
   pressure). Learn is a grid of short cards: the sound, its timing strip, where to listen on a
   chest diagram, one line on what it sounds like, and the why behind a tap. Recordings and
   write-ups are in sounds.js. One audio element plays everything. Under Heart, Learn also teaches murmurs
   above the murmur cards: what makes one, grading, the listening areas, and the valve lesions side
   by side. Routes: #/heart, #/heart/murmurs (that part of Learn), #/heart/quiz,
   #/heart/s/<id> (one sound's card), #/lungs, #/lungs/quiz, #/bp, #/bp/practice. Keys: / searches; P (or K) plays and pauses; in a
   quiz 1 to 4 answer and N moves on; in the blood pressure practice S and D mark the readings. */
(function(){
"use strict";
var M=window.MURMURS||[], byId={};
M.forEach(function(m){byId[m.id]=m;});
var $=function(id){return document.getElementById(id);};
var app=$("au-app");
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
var shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;};
var store={get:function(k,d){try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}},
           set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
var score=store.get("mm-score",{right:0,tried:0,streak:0,best:0});
var prog=store.get("au-prog",{});   // sound id -> times named right

/* ---------- drawings ---------- */
var X1=24,X2=150,X3=296,BASE=52;
function bar(x,h,cls){return '<rect class="'+(cls||"snd")+'" x="'+(x-2.5)+'" y="'+(BASE-h)+'" width="5" height="'+h+'" rx="1.5"/>';}
function poly(pts,cls){return '<polygon class="'+(cls||"mur")+'" points="'+pts.map(function(p){return p[0]+","+p[1];}).join(" ")+'"/>';}
function lab(x,t){return '<text x="'+x+'" y="68">'+t+'</text>';}
function svg(label,inner){return '<svg class="strip" viewBox="0 0 320 74" role="img" aria-label="'+esc(label)+'">'+inner+'</svg>';}
function heartStrip(m){
  var ks={};m.shape.forEach(function(s){ks[s.k]=1;});
  var g=[],B=BASE,h=26,L;
  if(ks.irreg){
    [[14,30,52],[78,22,108],[124,34,150],[198,26,226],[246,32,272],[288,20,312]].forEach(function(b){g.push(bar(b[0],b[1]),bar(b[2],20));});
    return svg(m.when,'<text class="ph" x="160" y="12">irregular spacing, S1 varies</text><line class="base" x1="6" y1="'+B+'" x2="314" y2="'+B+'"/>'+g.join(""));
  }
  if(ks.diamond)g.push(poly([[X1+14,B],[X1+70,B-h],[X2-12,B]]));
  if(ks.ejection)g.push(poly([[X1+16,B],[X1+60,B-14],[X2-20,B]]));
  if(ks.flat)g.push(poly([[X1+5,B],[X1+5,B-18],[X2-5,B-18],[X2-5,B]]));
  if(ks.late)g.push(poly([[X1+74,B],[X1+80,B-16],[X2-5,B-20],[X2-5,B]]));
  if(ks.decresc)g.push(poly([[X2+5,B],[X2+5,B-20],[X2+90,B]]));
  if(ks.rumble){var p=[[X2+42,B]],x,t;for(x=X2+42;x<X3-6;x+=6){t=(x-(X2+42))/(X3-6-(X2+42));p.push([x,B-(t<0.5?15-16*t:7+24*(t-0.5))-(((x-(X2+42))/6)%2?3:0)]);}p.push([X3-6,B-24],[X3-6,B]);g.push(poly(p));}
  if(ks.rub){[[X1+40,X1+80],[X2+22,X2+60],[X3-46,X3-12]].forEach(function(r){var s="";for(var x=r[0];x<=r[1];x+=4)s+=x+","+(B-(((x-r[0])/4)%2?20:4))+" ";g.push('<polyline class="rub" points="'+s+'"/>');});}
  g.push(bar(X1,ks.loud1?40:30),bar(X3,ks.loud1?40:30));
  if(ks.split)g.push(bar(X2-5,26),bar(X2+7,22));else g.push(bar(X2,26));
  if(ks.s3)g.push(bar(X2+44,15,"xtra"));
  if(ks.s4)g.push(bar(X3-24,15,"xtra"));
  if(ks.os)g.push(bar(X2+26,18,"xtra"));
  if(ks.click)g.push(bar(X1+70,20,"xtra"));
  L=[lab(X1,"S1"),lab(X2,ks.split?"A2 P2":"S2"),lab(X3,"S1")];
  if(ks.s3)L.push(lab(X2+44,"S3"));if(ks.s4)L.push(lab(X3-24,"S4"));if(ks.os)L.push(lab(X2+30,"OS"));if(ks.click)L.push(lab(X1+70,"click"));
  return svg(m.when,'<text class="ph" x="'+((X1+X2)/2)+'" y="12">systole</text><text class="ph" x="'+((X2+X3)/2)+'" y="12">diastole</text>'+
    '<line class="base" x1="6" y1="'+B+'" x2="314" y2="'+B+'"/>'+g.join("")+L.join(""));
}
function lungStrip(m){
  var k=m.shape[0].k,B=BASE,g=[],x;
  g.push('<polyline class="breath" points="10,'+B+' 120,'+(B-34)+' 310,'+B+'"/>');
  var pop=function(x,h){g.push('<rect class="xtra" x="'+(x-1)+'" y="'+(B-h)+'" width="2" height="'+h+'"/>');};
  if(k==="crk-fine")for(x=78;x<=118;x+=5)pop(x,10+(x%3)*3);
  if(k==="crk-coarse"){for(x=22;x<=70;x+=9)pop(x,14+(x%4)*3);for(x=140;x<=190;x+=13)pop(x,12);}
  var wave=function(a,b,amp,cls){var s="";for(x=a;x<=b;x+=3)s+=x+","+(B-14-Math.sin(x/2.2)*amp)+" ";g.push('<polyline class="'+cls+'" points="'+s+'"/>');};
  if(k==="wheeze"){wave(128,290,5,"tone");wave(70,112,3,"tone faint");}
  if(k==="stridor"){wave(16,114,7,"tone");wave(128,250,4,"tone faint");}
  return svg(m.when,'<text class="ph" x="65" y="12">breathe in</text><text class="ph" x="215" y="12">breathe out</text>'+
    '<line class="base" x1="6" y1="'+B+'" x2="314" y2="'+B+'"/>'+g.join(""));
}
function strip(m){return m.system==="lungs"?lungStrip(m):heartStrip(m);}
// where to listen: the patient's chest, their right on the viewer's left
var SPOT={aortic:[42,31],pulmonic:[58,31],erb:[58,41],tricuspid:[56,52],apex:[69,60],neck:[44,8],
  rup:[35,36],lup:[65,36],rbase:[33,70],lbase:[67,70],rlobe:[33,62]};
function chest(m){
  var lungs=m.system==="lungs";
  var dots=m.spot.map(function(k){var p=SPOT[k];return '<circle class="dot" cx="'+p[0]+'" cy="'+p[1]+'" r="4.5"/>';}).join("");
  return '<svg class="chest" viewBox="0 0 100 100" role="img" aria-label="'+esc(m.here)+'">'+
    '<path class="body" d="M41 0V12Q26 15 16 22L12 100H88L84 22Q74 15 59 12V0"/>'+
    (lungs?'<path class="organ" d="M47 22C36 22 24 34 24 82C33 86 42 84 47 80Z"/><path class="organ" d="M53 22C64 22 76 34 76 82C67 86 58 84 53 80Z"/>'
          :'<path class="organ" d="M50 38C60 36 74 46 70 62C66 70 58 72 52 66C46 62 42 50 50 38Z"/>')+
    '<line class="stern" x1="50" y1="20" x2="50" y2="66"/>'+dots+
    '<text x="8" y="96">R</text><text x="86" y="96">L</text></svg>';
}
function credit(m){
  var c=m.credit;
  if(!c)return '<p class="src">Recording: Dr. Blissett, PoM 2 class.</p>';
  return '<p class="src">Recording: <a href="'+esc(c.src)+'" target="_blank" rel="noopener">'+esc(c.by)+', Wikimedia Commons</a>, <a href="'+esc(c.licurl)+'" target="_blank" rel="noopener">'+esc(c.lic)+'</a>.</p>';
}

/* ---------- one player ---------- */
var au=new Audio();au.preload="auto";
var OGG=!!au.canPlayType&&au.canPlayType('audio/ogg; codecs="vorbis"')!=="";
var cur=null;
function setBtn(b,on){if(!b)return;b.setAttribute("aria-pressed",on?"true":"false");}
function stop(){if(!cur)return;au.pause();setBtn(cur.btn,false);cur=null;}
function play(m,btn,barEl){
  if(cur&&cur.btn===btn){if(au.paused){au.play();setBtn(btn,true);}else{au.pause();setBtn(btn,false);}return;}
  stop();bp.halt();
  cur={m:m,btn:btn,bar:barEl};
  au.src="audio/"+(m.m4a&&!OGG?m.m4a:m.file);
  au.addEventListener("loadedmetadata",function(){try{au.currentTime=m.start||0;}catch(e){}au.play().catch(function(){});},{once:true});
  au.load();setBtn(btn,true);
}
au.addEventListener("ended",function(){if(!cur)return;au.currentTime=cur.m.start||0;au.play().catch(function(){});});
au.addEventListener("timeupdate",function(){
  if(!cur||!cur.bar||!au.duration)return;var s=cur.m.start||0;
  cur.bar.style.width=Math.max(0,Math.min(100,100*(au.currentTime-s)/(au.duration-s)))+"%";
});
au.addEventListener("pause",function(){if(cur)setBtn(cur.btn,false);});
au.addEventListener("play",function(){if(cur)setBtn(cur.btn,true);});
var ICON='<svg viewBox="0 0 20 20" aria-hidden="true"><path class="i-play" d="M6 4l11 6-11 6z"/><path class="i-pause" d="M5 4h4v12H5zM11 4h4v12h-4z"/></svg>';
function playBtn(m,label,big){
  return '<button type="button" class="pb'+(big?" big":"")+'" aria-pressed="false" data-id="'+m.id+'" aria-label="'+esc(label)+'">'+ICON+(big?'<span>Play</span>':'')+'</button>';
}
function wire(root){
  root.querySelectorAll(".pb").forEach(function(b){
    b.addEventListener("click",function(){var c=b.closest("[data-card]");play(byId[b.dataset.id],b,c&&c.querySelector(".track i"));});
  });
}

/* ---------- learn ---------- */
function why(m,open){
  return '<details'+(open?" open":"")+'><summary>Why it sounds like this</summary>'+
    '<p>'+esc(m.why)+'</p>'+(m.means?'':'<p><b>Classic cause.</b> '+esc(m.cause)+'</p>')+
    '<p><b>When.</b> '+esc(m.when)+'. <b>Where.</b> '+esc(m.where)+'.</p>'+
    '<p><b>In this recording.</b> '+esc(m.rec)+'</p>'+credit(m)+'</details>'+steps(m);
}
// the manoeuvres that find it, on the cardiovascular exam page
var EXAM="../../cardio-exam/#t-";
function steps(m){
  if(!m.steps)return "";
  return '<p class="exam-link">How to examine: '+m.steps.map(function(l){return '<a href="'+EXAM+l[1]+'">'+esc(l[0])+'</a>';}).join(", ")+'</p>';
}
/* ---------- murmurs: what they mean, taught above their recordings ---------- */
function to(id,label){return '<a href="#/heart/s/'+id+'">'+label+'</a>';}
function table(cls,head,rows){
  return '<table class="bt '+cls+'"><thead><tr>'+head.map(function(h){return '<th scope="col">'+h+'</th>';}).join("")+'</tr></thead><tbody>'+
    rows.map(function(r){return '<tr>'+r.map(function(c,i){return i?'<td data-h="'+head[i]+'">'+c+'</td>':'<th scope="row">'+c+'</th>';}).join("")+'</tr>';}).join("")+'</tbody></table>';
}
function heard(id,label){return '<span class="hr" data-card>'+playBtn(byId[id],"Play "+byId[id].name)+to(id,label)+'</span>';}
function murmurs(){
  return '<section class="basics" id="au-murmurs"><h2 class="grp">What makes a murmur</h2>'+
    '<p class="lede">Turbulent flow through an abnormal structure, or extra flow through a normal one. A valve that will not open is heard when it should be open. A valve that will not close is heard when it should be closed.</p>'+
    table("t-why",["","Will not open (stenosis)","Will not close (regurgitation)"],[
      ["Systole: aortic and pulmonary open, mitral and tricuspid closed",to("as","Aortic stenosis"),to("mrs3","Mitral")+" or "+to("holo","tricuspid regurgitation")],
      ["Diastole: mitral and tricuspid open, aortic and pulmonary closed",to("ms","Mitral stenosis"),to("ar","Aortic regurgitation")]])+
    '<h2 class="grp">The valve lesions side by side</h2>'+
    table("t-valve",["Lesion","Murmur","Loudest, and where it goes","Heart sounds","On exam"],[
      [heard("as","Aortic stenosis"),"Systolic, crescendo-decrescendo. Later peak = tighter valve.","Right 2nd space, to the carotids","Quiet S2, S4","Weak, late carotid pulse"],
      [heard("ar","Aortic regurgitation"),"Early diastolic, decrescendo","Left sternal border, 3rd space and below","S3, S4","Wide pulse pressure; displaced, enlarged apex"],
      [heard("ms","Mitral stenosis"),"Opening snap, then a low mid-diastolic rumble. Earlier snap = tighter valve.","Apex, with the bell","Loud S1","If severe: parasternal lift, raised JVP"],
      [heard("mrs3","Mitral regurgitation"),"Pansystolic, high-pitched, blowing","Apex, to the axilla. No change on a breath in.","S3","Displaced, enlarged apex"],
      [heard("holo","Tricuspid regurgitation"),"Pansystolic, high-pitched, blowing","Lower left sternal border, to the lower right. Louder on a breath in.","S3 (right-sided)","Raised JVP, parasternal lift"]])+
    '<p class="exam-link">How to examine: <a href="../../cardio-exam/#murmurs">each murmur, step by step</a></p>'+
    '<div class="two"><div><h2 class="grp">Grading a murmur</h2>'+
    table("t-grade",["Grade","What you find"],[["1","Barely audible"],["2","Audible"],["3","Loud"],["4","Loud, with a thrill (a murmur you can feel)"],["5","Heard with the stethoscope tilted off the chest"],["6","Heard with the stethoscope off the chest"]])+
    '<p class="grade-note">Systolic murmurs go to 6. Diastolic murmurs stop at 4.</p><p class="exam-link">How to examine: <a href="'+EXAM+'describing-a-murmur">Describing a murmur</a>, <a href="'+EXAM+'thrills">Thrills</a></p></div>'+
    '<div><h2 class="grp">What each area picks up</h2>'+
    table("t-area",["Area","Think of"],[
      ["Aortic: right 2nd space",to("as","Aortic stenosis")+", flow murmur"],
      ["Pulmonary: left 2nd space","Pulmonary stenosis, flow murmur, "+to("asd","atrial septal defect")],
      ["Left sternal border: 3rd space",to("ar","Aortic regurgitation")+", pulmonary regurgitation, hypertrophic cardiomyopathy"],
      ["Tricuspid: lower left sternal border",to("holo","Tricuspid regurgitation")+", "+to("vsd","ventricular septal defect")+", tricuspid stenosis"],
      ["Mitral: apex, 5th space, midclavicular line",to("mrs3","Mitral regurgitation")+", "+to("ms","mitral stenosis")+", "+to("mvp","mitral valve prolapse")]])+
    '<p class="exam-link">How to examine: <a href="'+EXAM+'listening-areas">Listening areas</a></p></div></div></section>';
}
// what it means and what else you find at the bedside, open on the card
function facts(m){
  var r=(m.means||[]).slice();if(m.exam)r.push(["On exam",m.exam]);
  return r.length?'<dl class="facts">'+r.map(function(f){return '<dt>'+esc(f[0])+'</dt><dd>'+esc(f[1])+'</dd>';}).join("")+'</dl>':"";
}
function card(m,label){
  return '<article class="sc" data-card id="s-'+m.id+'"><div class="sc-hd">'+playBtn(m,label||"Play "+m.name)+'<h3>'+esc(m.name)+'</h3></div>'+
    '<div class="track" aria-hidden="true"><i></i></div>'+strip(m)+
    '<div class="sc-row">'+chest(m)+'<div><p class="k">Listen</p><p>'+esc(m.here)+'</p><p class="k">Sounds like</p><p>'+esc(m.sounds)+'</p></div></div>'+
    facts(m)+why(m)+'</article>';
}
/* ---------- quiz ---------- */
var Q={sys:null,deck:[],pos:0,missed:[],answered:false,right:0};
function paint(){$("mm-right").textContent=score.right;$("mm-tried").textContent=score.tried;$("mm-best").textContent=score.best;}
function choicesFor(m){
  var pool=M.filter(function(x){return x.system===m.system&&x.id!==m.id;}).map(function(x){return x.id;});
  var near=shuffle(m.near.filter(function(id){return pool.indexOf(id)>=0;})).slice(0,3);
  var rest=shuffle(pool.filter(function(id){return near.indexOf(id)<0;}));
  while(near.length<3&&rest.length)near.push(rest.shift());
  return shuffle([m.id].concat(near));
}
function newDeck(s){Q={sys:s,deck:shuffle(M.filter(function(m){return m.system===s;}).map(function(m){return m.id;})),pos:0,missed:[],answered:false,right:0};}
function ask(){
  stop();Q.answered=false;var box=$("au-pane");
  if(Q.pos>=Q.deck.length)return done();
  var m=byId[Q.deck[Q.pos]],ch=choicesFor(m);
  box.innerHTML='<div class="qhd"><span class="qpos">'+(Q.pos+1)+' of '+Q.deck.length+'</span><span class="keys">P plays. 1 to 4 answers. N goes on.</span></div>'+
    '<div class="quiz" data-card><div class="qplay">'+playBtn(m,"Play recording "+(Q.pos+1),true)+'<div class="track" aria-hidden="true"><i></i></div></div>'+
    '<h2 class="qq" id="qq">What is this?</h2><div class="opts" role="group" aria-labelledby="qq">'+ch.map(function(id,i){
      return '<button type="button" class="opt" data-id="'+id+'"><span class="n" aria-hidden="true">'+(i+1)+'</span>'+esc(byId[id].short)+'</button>';
    }).join("")+'</div></div><div id="qfb" aria-live="polite"></div>';
  wire(box);
  box.querySelectorAll(".opt").forEach(function(b){b.addEventListener("click",function(){pick(m,b);});});
}
function pick(m,b){
  if(Q.answered)return;Q.answered=true;
  var ok=b.dataset.id===m.id;
  score.tried++;if(ok){score.right++;score.streak++;Q.right++;prog[m.id]=(prog[m.id]||0)+1;if(score.streak>score.best)score.best=score.streak;}else{score.streak=0;Q.missed.push(m.id);}
  store.set("mm-score",score);store.set("au-prog",prog);paint();
  $("au-pane").querySelectorAll(".opt").forEach(function(o){
    o.disabled=true;if(o.dataset.id===m.id)o.classList.add("ok");else if(o===b)o.classList.add("bad");
  });
  $("qfb").innerHTML='<p class="verdict '+(ok?"ok":"bad")+'">'+(ok?"Right.":"Not quite.")+' It is <b>'+esc(m.name)+'</b>.</p>'+
    '<div class="fbgrid">'+strip(m)+'<div class="sc-row">'+chest(m)+'<div><p class="k">Listen</p><p>'+esc(m.here)+'</p><p class="k">Sounds like</p><p>'+esc(m.sounds)+'</p></div></div></div>'+facts(m)+why(m)+
    '<button type="button" class="btn" id="qnext">'+(Q.pos+1<Q.deck.length?"Next":"See how you did")+'</button>';
  $("qnext").addEventListener("click",function(){Q.pos++;ask();});
  $("qnext").focus({preventScroll:true});
}
function done(){
  var s=Q.sys;
  $("au-pane").innerHTML='<div class="quiz"><h2 class="qq">You named '+Q.right+' of '+Q.deck.length+'.</h2>'+
    (Q.missed.length?'<p>Go back over these:</p><ul class="miss">'+Q.missed.map(function(id){return '<li><a href="#/'+s+'">'+esc(byId[id].name)+'</a></li>';}).join("")+'</ul>':'<p>Every one. Go again in a new order to make sure.</p>')+
    '<button type="button" class="btn" id="qagain">Go again</button></div>';
  $("qagain").addEventListener("click",function(){newDeck(s);ask();});
  $("qagain").focus();
}

/* ---------- blood pressure ---------- */
var PHASES=[
  ["Above systolic","Silent: the cuff holds the artery shut.","The cuff squeezes harder than the artery pushes, even at the peak of each beat, so the artery stays shut. No flow, no sound."],
  ["Phase I","First clear taps. This is the systolic.","Once the cuff falls just below the peak, the top of each beat forces a jet through. The artery snaps open and the jet is turbulent, so you hear a tap. Take the first of two taps in a row."],
  ["Phase II","Softer, swishing. They can vanish for a while.","The artery stays open a little longer each beat and the taps soften. In some people they disappear here (the auscultatory gap). That is why you first pump above the pressure where the radial pulse goes: start inside the gap and you read the systolic far too low."],
  ["Phase III","Crisp and loud again.","More blood gets through each beat, and the taps sharpen."],
  ["Phase IV","Muffled.","The artery is open for most of the beat, so flow is less turbulent and the taps go dull. If the taps never stop, as in pregnancy or other high-flow states, record this as the diastolic."],
  ["Phase V","Silent again. This is the diastolic.","The cuff is now below even the lowest pressure in the beat, so the artery stays open all the time and blood flows smoothly. Smooth flow is silent: the diastolic is where the last tap goes."]];
function bpDiagram(){
  // arterial pressure 120/80 against a cuff falling from 140 to 60; taps where the cuff sits between them
  var W=600,H=190,y=function(p){return 10+(150-p)*1.6;},xs=[],x,i,taps="",wave="",bands="";
  for(x=0;x<=W;x+=2){var t=x/50,ph=t-Math.floor(t),p=80+40*(ph<0.3?Math.sin(ph/0.3*Math.PI/2):Math.max(0,1-(ph-0.3)/0.7));wave+=x+","+y(p).toFixed(1)+" ";}
  var cuff=function(x){return 140-80*x/W;};
  for(i=0;i<12;i++){x=i*50+15;var c=cuff(x);if(c<120&&c>80)taps+='<rect class="tap" x="'+(x-2)+'" y="'+(y(c)-14)+'" width="4" height="12" rx="1"/>';}
  var xS=(140-120)/80*W,xD=(140-80)/80*W;
  [["I",xS,xS+60],["II",xS+60,xS+130],["III",xS+130,xD-55],["IV",xD-55,xD]].forEach(function(b,k){bands+='<rect class="band b'+k+'" x="'+b[1]+'" y="0" width="'+(b[2]-b[1])+'" height="'+(H-14)+'"/><text class="bl" x="'+((b[1]+b[2])/2)+'" y="'+(H-2)+'">'+b[0]+'</text>';});
  return '<svg class="bpdia" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Taps are heard while the falling cuff pressure sits between the diastolic and the systolic">'+bands+
    '<polyline class="art" points="'+wave+'"/><line class="cuffl" x1="0" y1="'+y(140)+'" x2="'+W+'" y2="'+y(60)+'"/>'+taps+
    '<text class="lab" x="'+(xS+4)+'" y="'+(y(120)-18)+'">systolic: first tap</text><text class="lab" x="'+(xD-4)+'" y="'+(y(80)+30)+'" text-anchor="end">diastolic: last tap</text>'+
    '<text class="key k1" x="6" y="'+(y(140)-6)+'">cuff</text><text class="key k2" x="'+(W-6)+'" y="'+(y(120)-4)+'" text-anchor="end">artery</text><text class="bl" x="'+(xD+40)+'" y="'+(H-2)+'">V</text></svg>';
}
function bpLearn(){
  return '<div class="bplearn"><p class="lede">Let the cuff down 2 to 3 mmHg a second over the brachial artery. You hear a tap only while the cuff sits between the two pressures in the artery.</p>'+bpDiagram()+
    '<div class="phases">'+PHASES.map(function(p){return '<details class="ph"><summary><b>'+p[0]+'</b><span>'+p[1]+'</span></summary><p>'+p[2]+'</p></details>';}).join("")+'</div>'+
    '<p class="tip"><b>Cuff size.</b> The bladder should wrap about 80% of the arm. Too small a cuff reads high.</p>'+
    '<p><a class="btn" href="#/bp/practice">Practise by ear</a></p></div>';
}
function dial(){
  var out=[],v,a;
  for(v=0;v<=300;v+=10){a=(-135+270*v/300)*Math.PI/180;var r1=v%20?80:74;
    out.push('<line x1="'+(100+r1*Math.sin(a)).toFixed(1)+'" y1="'+(100-r1*Math.cos(a)).toFixed(1)+'" x2="'+(100+86*Math.sin(a)).toFixed(1)+'" y2="'+(100-86*Math.cos(a)).toFixed(1)+'"/>');
    if(v%40===0)out.push('<text x="'+(100+62*Math.sin(a)).toFixed(1)+'" y="'+(104-62*Math.cos(a)).toFixed(1)+'">'+v+'</text>');}
  return '<svg class="dial" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92"/><g class="tk">'+out.join("")+'</g><line id="bp-needle" class="needle" x1="100" y1="100" x2="100" y2="30"/><circle class="hub" cx="100" cy="100" r="6"/><text class="unit" x="100" y="150">mmHg</text></svg>';
}
var SPEEDS=[["slow","Slow",3],["normal","Normal",6],["fast","Fast",10]];   // mmHg a second
var speed=store.get("au-bp-speed","normal");
function bpPractice(){
  return '<div class="bp"><div class="gauge">'+dial()+'<p class="num"><output id="bp-read">0</output> <span>mmHg</span> <span class="beat" id="bp-dot" aria-hidden="true"></span></p></div>'+
    '<div><h2 class="qq">Find the pressure by ear</h2><p class="muted">A simulated cuff with synthesized taps. Press Systolic (S) at the first tap and Diastolic (D) when they stop. Real practice is 2 to 3 mmHg a second; Normal here is quicker, to get more goes in.</p>'+
    '<div class="speed" role="group" aria-label="Cuff speed">'+SPEEDS.map(function(v){return '<button type="button" class="chip" data-speed="'+v[0]+'" aria-pressed="'+(speed===v[0])+'">'+v[1]+'<span class="n">'+v[2]+' mmHg/s</span></button>';}).join("")+'</div>'+
    '<div class="bpbtns"><button type="button" class="btn" id="bp-go">Start the cuff</button><button type="button" class="btn ghost" id="bp-sys" disabled>Systolic</button><button type="button" class="btn ghost" id="bp-dia" disabled>Diastolic</button></div>'+
    '<div id="bp-out" aria-live="polite"></div></div></div>';
}
var bp=(function(){
  var ctx=null,timer=null,st=null,TICK=50,BEAT=830;   // a tick every 50 ms, a beat about 72 a minute
  function ac(){if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(C)ctx=new C();}return ctx;}
  function tap(gain,muffled){
    var c=ac();if(!c)return;var t=c.currentTime;
    var o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();
    o.type="sine";o.frequency.setValueAtTime(muffled?55:90,t);o.frequency.exponentialRampToValueAtTime(40,t+0.12);
    f.type="lowpass";f.frequency.value=muffled?180:600;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,gain),t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+(muffled?0.22:0.13));
    o.connect(f);f.connect(g);g.connect(c.destination);o.start(t);o.stop(t+0.3);
  }
  function gauge(p){
    var n=$("bp-needle");if(!n)return;var a=(-135+270*Math.max(0,Math.min(300,p))/300)*Math.PI/180;
    n.setAttribute("x2",(100+70*Math.sin(a)).toFixed(1));n.setAttribute("y2",(100-70*Math.cos(a)).toFixed(1));
    $("bp-read").textContent=Math.round(p);
  }
  function beat(){
    var p=st.p,s=st.sys,d=st.dia;
    if(p<=s&&p>=d){
      var f=(s-p)/(s-d),gain,muff=false;
      if(f<0.15)gain=0.55;else if(f<0.4)gain=0.22;else if(f<0.85)gain=0.7;else{gain=0.3;muff=true;}
      tap(gain,muff);var dt=$("bp-dot");dt.classList.add("on");setTimeout(function(){dt.classList.remove("on");},120);
    }
  }
  function tick(){
    if(st.p<st.dia-10||st.p<30){finish();return;}
    st.p-=st.rate*TICK/1000;st.t+=TICK;
    if(st.t>=BEAT){st.t-=BEAT;beat();}
    gauge(st.p);
  }
  function start(){
    stop();halt();var c=ac();if(c&&c.resume)c.resume();
    var s=100+Math.round(Math.random()*70),d=Math.max(50,Math.min(s-30,55+Math.round(Math.random()*40)));
    var rate=SPEEDS.filter(function(v){return v[0]===speed;})[0][2];
    st={sys:s,dia:d,p:Math.min(200,s+20+Math.round(Math.random()*15)),rate:rate,t:0,mark:{}};
    $("bp-out").innerHTML="";$("bp-sys").disabled=false;$("bp-dia").disabled=false;$("bp-go").textContent="Start over";$("bp-sys").focus();
    // inflate in a blink, then let the cuff down
    var top=st.p,t0=Date.now(),me=st;
    (function up(){if(st!==me)return;var k=Math.min(1,(Date.now()-t0)/300);gauge(top*k);if(k<1)requestAnimationFrame(up);else timer=setInterval(tick,TICK);})();
  }
  function mark(k){if(!st||st.mark[k]!=null)return;st.mark[k]=Math.round(st.p);$("bp-"+(k==="s"?"sys":"dia")).disabled=true;
    $("bp-out").innerHTML='<p>'+(k==="s"?"Systolic":"Diastolic")+' marked at '+st.mark[k]+'.</p>';if(k==="d")finish();}
  function grade(v,real,tol){if(v==null)return "not marked";var e=Math.abs(v-real);return v+" ("+(e<=tol?"within "+tol:"off by "+e)+")";}
  function finish(){
    if(!st)return;clearInterval(timer);timer=null;$("bp-sys").disabled=true;$("bp-dia").disabled=true;
    var tol=Math.max(4,Math.ceil(st.rate*BEAT/1000));   // one beat's fall: you cannot hear between taps
    $("bp-out").innerHTML='<p class="verdict"><b>It was '+st.sys+'/'+st.dia+'.</b> You marked systolic '+grade(st.mark.s,st.sys,tol)+', diastolic '+grade(st.mark.d,st.dia,tol)+'.</p>';
    $("bp-go").textContent="Another patient";$("bp-go").focus();st=null;
  }
  function halt(){if(timer){clearInterval(timer);timer=null;}st=null;}
  function init(){
    $("bp-go").addEventListener("click",start);$("bp-sys").addEventListener("click",function(){mark("s");});$("bp-dia").addEventListener("click",function(){mark("d");});
    document.querySelectorAll("[data-speed]").forEach(function(b){b.addEventListener("click",function(){
      speed=b.dataset.speed;store.set("au-bp-speed",speed);
      document.querySelectorAll("[data-speed]").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
    });});
    gauge(0);
  }
  return {init:init,halt:halt,mark:mark,live:function(){return !!st;}};
})();

/* ---------- pages: the block page's controls ----------
   The top row is the block page's .tabs strip (Heart, Lungs, Blood pressure, each with its count),
   and under it the notes filter bar (.notefilter): a search box on the left, and on the right the
   underlined sub-tabs (.nf-weeks chips): the sound groups with their counts, then Quiz. For blood
   pressure the sub-tabs are Learn and Practise. */
var view={sys:"heart",mode:"",grp:"all",q:""};
var SHORT={"Heart sounds":"S1 to S4","Systolic murmurs":"Systolic","Diastolic murmurs":"Diastolic","Other heart sounds":"Rub","Rhythm and vessels":"Rhythm, bruit"};
var TOP=[["heart","Heart"],["lungs","Lungs"],["bp","Blood pressure"]];
var count=function(s,g){return M.filter(function(m){return m.system===s&&(!g||g==="all"||m.group===g);}).length;};
function groupsOf(s){var g=[];M.forEach(function(m){if(m.system===s&&g.indexOf(m.group)<0)g.push(m.group);});return g;}
function match(m){
  if(!view.q)return true;
  var t=(m.name+" "+m.short+" "+m.group+" "+m.here+" "+m.sounds+" "+m.why+" "+m.cause+" "+(m.exam||"")+" "+JSON.stringify(m.means||"")).toLowerCase();
  return view.q.toLowerCase().split(/\s+/).every(function(w){return !w||t.indexOf(w)>=0;});
}
function tabs(){
  $("au-tabs").innerHTML=TOP.map(function(t){var on=view.sys===t[0];
    return '<button type="button" role="tab" id="au-tab-'+t[0]+'" data-sys="'+t[0]+'" aria-selected="'+on+'"'+(on?'':' tabindex="-1"')+' aria-controls="au-app">'+t[1]+
      (t[0]==="bp"?'':' <span class="tc">'+count(t[0])+'</span>')+'</button>';}).join("");
}
function subs(){
  var chip=function(k,label,n,on){return '<button type="button" class="chip" data-k="'+k+'" aria-pressed="'+on+'">'+label+(n!=null?'<span class="n">'+n+'</span>':'')+'</button>';};
  var h;
  if(view.sys==="bp")h=chip("learn","Learn",null,view.mode!=="practice")+chip("practice","Practise",null,view.mode==="practice");
  else{
    var quiz=view.mode==="quiz";
    var gs=groupsOf(view.sys);
    h=chip("all","Learn",count(view.sys),!view.mode&&view.grp==="all")+(gs.length>1?gs.map(function(g){return chip("g:"+g,SHORT[g]||g,count(view.sys,g),!view.mode&&view.grp===g);}).join(""):"")+chip("quiz","Quiz",null,quiz);
  }
  $("au-sub").innerHTML=h;
  $("au-filter").classList.toggle("no-search",view.sys==="bp");
}
function render(){
  stop();bp.halt();tabs();subs();
  var pane=app;
  if(view.sys==="bp"){if(view.mode==="practice"){pane.innerHTML=bpPractice();bp.init();}else pane.innerHTML=bpLearn();return;}
  if(view.mode==="quiz"){pane.innerHTML='<div id="au-pane"></div>';if(Q.sys!==view.sys||Q.pos>=Q.deck.length)newDeck(view.sys);ask();return;}
  pane.innerHTML='<div id="au-pane">'+learn(view.sys)+'</div>';wire(pane);
}
function learn(s){
  var groups=[],seen={};
  M.filter(function(m){return m.system===s&&(view.grp==="all"||m.group===view.grp)&&match(m);}).forEach(function(m){if(!seen[m.group]){seen[m.group]=[];groups.push(m.group);}seen[m.group].push(m);});
  if(!groups.length)return '<p class="none">No sound matches "'+esc(view.q)+'".</p>';
  return groups.map(function(g){
    return (g==="Systolic murmurs"&&view.grp==="all"&&!view.q?murmurs():"")+(view.grp==="all"?'<h2 class="grp">'+esc(g)+' <span>'+seen[g].length+'</span></h2>':'')+'<div class="cards">'+seen[g].map(function(m){return card(m);}).join("")+'</div>';
  }).join("");
}
function go(sys,mode){var h="#/"+sys+(mode?"/"+mode:"");if(location.hash!==h)location.hash=h;else route();}
function route(){
  var h=location.hash.replace(/^#\/?/,"").split("/");
  view.sys=(h[0]==="lungs"||h[0]==="bp")?h[0]:"heart";
  view.mode=h[1]||"";
  var one=null,part=null;
  if(view.mode==="murmurs"||view.mode==="basics"){   // the murmur part of Learn (basics: its old address)
    view.mode="";view.grp="all";view.q=qIn.value="";qClr.hidden=true;part=true;
  }
  if(view.mode==="s"){   // one sound's card: show them all and go to it
    view.mode="";view.grp="all";view.q=qIn.value="";qClr.hidden=true;
    one=byId[h[2]]&&byId[h[2]].system===view.sys?h[2]:null;
  }
  render();
  if(part&&$("au-murmurs"))$("au-murmurs").scrollIntoView();
  var c=one&&$("s-"+one);
  if(c){c.classList.add("on");c.scrollIntoView({block:"center"});c.querySelector(".pb").focus({preventScroll:true});}
}
window.addEventListener("hashchange",route);
$("au-tabs").addEventListener("click",function(e){var b=e.target.closest("[data-sys]");if(b){view.grp="all";go(b.dataset.sys,"");}});
$("au-tabs").addEventListener("keydown",function(e){
  if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;e.preventDefault();
  var i=TOP.map(function(t){return t[0];}).indexOf(view.sys),n=TOP[(i+(e.key==="ArrowRight"?1:2))%3][0];view.grp="all";go(n,"");$("au-tab-"+n).focus();
});
$("au-sub").addEventListener("click",function(e){
  var b=e.target.closest("[data-k]");if(!b)return;var k=b.dataset.k;
  if(view.sys==="bp")return go("bp",k==="practice"?"practice":"");
  if(k==="quiz")return go(view.sys,"quiz");
  view.grp=k==="all"?"all":k.slice(2);
  if(view.mode)go(view.sys,"");else render();
});
var qIn=$("au-q"),qClr=$("au-q-clear");
qIn.addEventListener("input",function(){
  view.q=qIn.value.trim();qClr.hidden=!qIn.value;
  if(view.mode){location.hash="#/"+view.sys;return;}
  $("au-pane").innerHTML=learn(view.sys);wire($("au-pane"));
});
qClr.addEventListener("click",function(){qIn.value="";view.q="";qClr.hidden=true;if(!view.mode&&view.sys!=="bp"){$("au-pane").innerHTML=learn(view.sys);wire($("au-pane"));}qIn.focus();});
document.addEventListener("keydown",function(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  var tg=e.target&&e.target.tagName;if(tg==="INPUT"||tg==="TEXTAREA"||tg==="SELECT")return;
  var k=e.key.toLowerCase();
  if(k==="/"&&view.sys!=="bp"){e.preventDefault();qIn.focus();return;}
  if($("bp-go")){if(bp.live()&&(k==="s"||k==="d")){e.preventDefault();bp.mark(k);}return;}
  var pane=$("au-pane");if(!pane)return;
  var quiz=!!pane.querySelector(".opts");
  if(k==="p"||k==="k"){var b=cur?cur.btn:(quiz?pane.querySelector(".pb"):null);if(b){e.preventDefault();b.click();}}
  else if(quiz&&!Q.answered&&/^[1-4]$/.test(k)){var o=pane.querySelectorAll(".opt")[+k-1];if(o){e.preventDefault();o.click();}}
  else if(quiz&&Q.answered&&k==="n"){var n=$("qnext");if(n){e.preventDefault();n.click();}}
});
$("au-reset").addEventListener("click",function(){score={right:0,tried:0,streak:0,best:0};prog={};store.set("mm-score",score);store.set("au-prog",prog);paint();});
paint();route();
})();

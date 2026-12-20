(function(){
"use strict";
var S = window.SITE || {}, T = window.TRACKS || [];
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- links from config ---------- */
$$("[data-dl-direct]").forEach(function(a){
  if (S.download){ a.href = S.download; a.target = "_blank"; a.rel = "noopener"; }
  else a.href = "#board";
});
if (S.version){ $("#verLine").textContent = "모드팩 " + S.version + " · 메모리 4GB 이상 권장"; $("#verSmall").textContent = S.version; }
if (S.discord){ var d = $("#discordBtn"); d.href = S.discord; d.target = "_blank"; d.rel = "noopener"; d.hidden = false; }
if (S.cards){ var c = $("#cardsLink"); c.href = S.cards; c.target = "_blank"; c.rel = "noopener"; c.hidden = false; }
var old = $("#oldLink"); if (S.oldSite){ old.href = S.oldSite; old.target = "_blank"; old.rel = "noopener"; } else old.hidden = true;
if (S.server){
  $("#srvNone").hidden = true; $("#srvBox").hidden = false; $("#srv").textContent = S.server;
  $("#srvCopy").addEventListener("click", function(){
    var done = function(){ $("#srvMsg").textContent = "복사됨"; setTimeout(function(){ $("#srvMsg").textContent = "복사"; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(S.server).then(done, done); else done();
  });
}

/* ---------- departure board ---------- */
var pad = function(n){ return (n < 10 ? "0" : "") + n; };
var statusBox = $("#statusFlaps");
"탑승 중".split("").forEach(function(ch, i){
  var f = document.createElement("span"); f.className = "flap" + (ch === " " ? " gap" : ""); f.textContent = ch === " " ? "" : ch;
  if (!reduce){ f.style.animationDelay = (0.5 + i * 0.12) + "s"; f.classList.add("go"); }
  statusBox.appendChild(f);
});
function tick(){
  var k = new Date(Date.now() + 9 * 3600e3);
  $("#nowClock").textContent = pad(k.getUTCHours()) + ":" + pad(k.getUTCMinutes()) + " KST";
}
tick(); setInterval(tick, 10000);

/* ---------- regions ---------- */
var R = [
  { name:"푸른들", time:"아침의 지방", sky:"morning",
    desc:"과수원과 풍차, 모험이 시작되는 들판. 루버 덧창을 단 시골 마을이 이어지고, 첫 리그는 들판 한가운데 있어요.",
    meta:[["체육관","8곳 · 1~8번 배지"],["볼거리","사파리존 · 배틀 타워"]],
    shots:[["r1_sprout","새싹마을"],["r1_windmill","풍차 마을"],["r1_orchard","과수원"],["r1_league","푸른들 포켓몬 리그"]] },
  { name:"백암산", time:"해질녘의 지방", sky:"sunset",
    desc:"흰 바위 산맥 위의 산사와 온천. 창호지 문과 팔작지붕의 산마을을 지나 산 위의 리그로 올라가요.",
    meta:[["체육관","8곳 · 9~16번 배지"],["볼거리","산사 · 온천 · 얼음 낚시"]],
    shots:[["r2_temple","산사"],["r2_spring","온천 마을"],["r2_lake","설산 호숫가"],["r2_league","백암산 포켓몬 리그"]] },
  { name:"남해 제도", time:"한낮의 지방", sky:"noon",
    desc:"산호 해변과 섬을 잇는 바다. 격자창과 아치 회랑의 섬마을, 바다 밑 유리 통로까지 이어져요.",
    meta:[["체육관","8곳 · 17~24번 배지"],["볼거리","난파선 · 해저 기지"]],
    shots:[["r3_reef","암초 마을"],["r3_light","등대 섬"],["r3_shrine","바다 사당"],["r3_league","남해 포켓몬 리그"]] },
  { name:"북부 고원", time:"밤의 지방", sky:"night",
    desc:"설원과 연구탑, 마지막 지방. 석조 성채와 목조 회관 사이로 밤이면 창마다 불이 켜져요.",
    meta:[["체육관","8곳 · 25~32번 배지"],["볼거리","폐광 · 미로 숲 · 수비대"]],
    shots:[["r4_glacier","빙하 마을"],["r4_lab","연구탑"],["r4_town","고원 마을"],["r4_league","북부 포켓몬 리그"]] }
];
var routeTabs = $("#routeTabs"), prog = document.createElement("span");
prog.className = "prog"; routeTabs.appendChild(prog);
var rIdx = 0, sIdx = 0, shotImgs = $$("#rshot img"), shotFront = 0;
R.forEach(function(r, i){
  var b = document.createElement("button");
  b.type = "button"; b.className = "stn"; b.setAttribute("role", "tab"); b.id = "stn" + i;
  b.innerHTML = "<i>" + (i + 1) + "</i><b></b><small></small>";
  $("b", b).textContent = r.name; $("small", b).textContent = r.time;
  b.addEventListener("click", function(){ pickRegion(i); });
  b.addEventListener("keydown", function(e){
    var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (n){ e.preventDefault(); var j = (i + n + R.length) % R.length; pickRegion(j); $("#stn" + j).focus(); }
  });
  routeTabs.appendChild(b);
});
function showShot(src, alt){
  var next = shotImgs[1 - shotFront];
  var swap = function(){ next.alt = alt; next.classList.add("on"); shotImgs[shotFront].classList.remove("on"); shotFront = 1 - shotFront; };
  if (next.getAttribute("src") === src) swap();
  else { next.onload = swap; next.src = src; if (next.complete) { next.onload = null; swap(); } }
}
function pickShot(j){
  var r = R[rIdx]; sIdx = j;
  showShot("img/" + r.shots[j][0] + ".jpg", r.name + " · " + r.shots[j][1]);
  $$("#rthumbs button").forEach(function(b, k){ b.setAttribute("aria-pressed", k === j ? "true" : "false"); });
}
function pickRegion(i){
  rIdx = i; var r = R[i];
  $$(".stn").forEach(function(b, k){
    b.setAttribute("aria-selected", k === i ? "true" : "false"); b.tabIndex = k === i ? 0 : -1;
    b.classList.toggle("past", k < i);
  });
  prog.style.width = (75 * i / 3) + "%";
  $("#rinfo").setAttribute("aria-labelledby", "stn" + i);
  $("#rtime").textContent = String(i + 1).padStart(2, "0") + " · " + r.time;
  $("#rname").textContent = r.name;
  $("#rdesc").textContent = r.desc;
  $("#rmeta").innerHTML = r.meta.map(function(m){ return "<div><dt>" + m[0] + "</dt><dd>" + m[1] + "</dd></div>"; }).join("");
  var th = $("#rthumbs"); th.innerHTML = "";
  r.shots.forEach(function(s, j){
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", s[1]);
    b.innerHTML = '<img loading="lazy" alt="" src="img/' + s[0] + '.jpg">';
    b.addEventListener("click", function(){ pickShot(j); stopAuto(); });
    th.appendChild(b);
  });
  pickShot(0);
}
pickRegion(0);
var auto = null;
function startAuto(){ if (reduce || auto) return; auto = setInterval(function(){ pickShot((sIdx + 1) % R[rIdx].shots.length); }, 4500); }
function stopAuto(){ clearInterval(auto); auto = null; }
$$(".stn").forEach(function(b){ b.addEventListener("click", function(){ stopAuto(); startAuto(); }); });

/* ---------- music ---------- */
var audio = $("#audio"), cur = 0, group = "전체", dragging = false;
var groups = ["전체"]; T.forEach(function(t){ if (groups.indexOf(t.group) < 0) groups.push(t.group); });
var fmt = function(s){ s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + pad(s % 60); };
var chips = $("#chips");
groups.forEach(function(g){
  var b = document.createElement("button"); b.type = "button"; b.textContent = g;
  b.setAttribute("aria-pressed", g === group ? "true" : "false");
  b.addEventListener("click", function(){ group = g; $$("button", chips).forEach(function(x){ x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); listTracks(); });
  chips.appendChild(b);
});
function listTracks(){
  var ol = $("#tracks"); ol.innerHTML = "";
  T.forEach(function(t, i){
    if (group !== "전체" && t.group !== group) return;
    var li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.className = i === cur ? "on" : "";
    b.innerHTML = "<span>" + pad(i + 1) + "</span><b></b><em>" + fmt(t.dur) + "</em>";
    $("b", b).textContent = t.title;
    b.addEventListener("click", function(){ load(i, true); });
    li.appendChild(b); ol.appendChild(li);
  });
}
var bars = [];
function drawWave(t){
  var env = (t.env && t.env.length) ? t.env : new Array(64).fill(.4), n = env.length, svg = $("#waveSvg"), out = "";
  svg.setAttribute("viewBox", "0 0 " + (n * 4) + " 72");
  env.forEach(function(v, i){ var h = Math.max(4, Math.min(1, v) * 66); out += '<rect x="' + (i * 4) + '" y="' + ((72 - h) / 2).toFixed(1) + '" width="2.6" height="' + h.toFixed(1) + '" rx="1.3"/>'; });
  svg.innerHTML = out; bars = $$("rect", svg);
}
function paint(){
  var t = T[cur], d = audio.duration || t.dur || 1, p = (audio.currentTime || 0) / d;
  var k = Math.round(p * bars.length);
  bars.forEach(function(b, i){ b.classList.toggle("p", i < k); });
  $("#nowTime").textContent = fmt(audio.currentTime) + " / " + fmt(d);
  $("#wave").setAttribute("aria-valuenow", Math.round(p * 100));
  var cap = ""; (t.caps || []).forEach(function(c){ if ((audio.currentTime || 0) >= c[0]) cap = c[1]; });
  if ($("#cap").textContent !== cap) $("#cap").textContent = cap;
}
function setIcon(){ var on = !audio.paused; $("#ppIcon").setAttribute("d", on ? "M4 2.5h3v11H4zM9 2.5h3v11H9z" : "M4.5 2.5v11l9-5.5z"); $("#pp").setAttribute("aria-label", on ? "일시정지" : "재생"); }
function load(i, play){
  cur = i; var t = T[i];
  audio.src = "audio/" + t.id + ".mp3";
  $("#nowGroup").textContent = t.group; $("#nowTitle").textContent = t.title; $("#nowWhere").textContent = t.where;
  drawWave(t); listTracks(); paint();
  if (play) audio.play().catch(function(){});
}
if (T.length){
  load(0, false);
  $("#pp").addEventListener("click", function(){ if (audio.paused) audio.play().catch(function(){}); else audio.pause(); });
  audio.addEventListener("play", setIcon); audio.addEventListener("pause", setIcon);
  audio.addEventListener("timeupdate", function(){ if (!dragging) paint(); });
  audio.addEventListener("ended", function(){ load((cur + 1) % T.length, true); });
  var wave = $("#wave");
  var seekTo = function(e){
    var r = wave.getBoundingClientRect(), p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    var d = audio.duration || T[cur].dur; if (!audio.src) return;
    audio.currentTime = p * d; paint();
  };
  wave.addEventListener("pointerdown", function(e){ dragging = true; wave.setPointerCapture(e.pointerId); if (audio.paused) audio.play().catch(function(){}); seekTo(e); });
  wave.addEventListener("pointermove", function(e){ if (dragging) seekTo(e); });
  wave.addEventListener("pointerup", function(){ dragging = false; });
  wave.addEventListener("keydown", function(e){
    var d = audio.duration || T[cur].dur;
    if (e.key === "ArrowRight"){ audio.currentTime = Math.min(d, audio.currentTime + 5); paint(); e.preventDefault(); }
    if (e.key === "ArrowLeft"){ audio.currentTime = Math.max(0, audio.currentTime - 5); paint(); e.preventDefault(); }
  });
}

/* ---------- notices ---------- */
var nl = $("#notices");
(S.notices || []).forEach(function(n){
  var li = document.createElement("li");
  li.innerHTML = '<time></time><span class="tag"></span><div><h3></h3><p></p></div>';
  $("time", li).textContent = n.date || ""; $(".tag", li).textContent = n.tag || "공지";
  $("h3", li).textContent = n.title || ""; $("p", li).textContent = n.body || "";
  nl.appendChild(li);
});
if (!nl.children.length) nl.innerHTML = '<li><time>—</time><span class="tag">공지</span><div><h3>아직 공지가 없어요</h3></div></li>';

/* ---------- scroll: bar, rail, sky, reveal ---------- */
var bar = $("#bar"), body = document.body;
var secs = $$("[data-sky]");
var stops = $$(".rail a"), navs = $$(".nav a");
function onScroll(){
  var y = window.scrollY, vh = window.innerHeight;
  bar.classList.toggle("solid", y > 40);
  var max = document.documentElement.scrollHeight - vh;
  $("#railFill").style.height = (max > 0 ? Math.min(100, y / max * 100) : 0) + "%";
  var mid = y + vh * .45, active = secs[0];
  secs.forEach(function(s){ if (s.offsetTop <= mid) active = s; });
  var sky = active.getAttribute("data-sky");
  if (active.id === "regions") sky = R[rIdx].sky === "night" ? "night" : R[rIdx].sky;
  if (body.getAttribute("data-sky") !== sky) body.setAttribute("data-sky", sky);
  var id = active.id === "facts" ? "top" : (active.id || "news");
  var seen = false;
  stops.slice().reverse().forEach(function(a){
    var me = a.getAttribute("data-stop") === id;
    a.classList.toggle("on", me);
    if (me) seen = true;
    a.classList.toggle("past", seen && !me);
  });
  navs.forEach(function(a){ a.classList.toggle("on", a.getAttribute("href") === "#" + id); });
  var v = $("#heroVid"); if (v){ if (y > vh) { if (!v.paused) v.pause(); } else if (v.paused && !reduce) v.play().catch(function(){}); }
}
window.addEventListener("scroll", onScroll, { passive:true });
window.addEventListener("resize", onScroll);
onScroll();
$$(".stn").forEach(function(b){ b.addEventListener("click", onScroll); });
if (reduce){ var hv = $("#heroVid"); if (hv){ hv.removeAttribute("autoplay"); hv.pause(); } }

// region auto-advance only while visible
if ("IntersectionObserver" in window){
  new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) startAuto(); else stopAuto(); }); }, { threshold:.35 }).observe($("#regions"));
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold:.12, rootMargin:"0px 0px -40px 0px" });
  $$(".sec-head, .route, .rstage, .tile, .ticket, .board-info section, .player, .notices li").forEach(function(el, i){
    el.classList.add("rv"); el.style.transitionDelay = (el.classList.contains("tile") || el.classList.contains("ticket") ? (i % 4) * 70 : 0) + "ms"; io.observe(el);
  });
} else startAuto();
})();

(function(){
"use strict";
var S = window.SITE || {}, T = window.TRACKS || [];
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- links from config ---------- */
var ready = !!S.open;
$$("[data-dl-direct]").forEach(function(a){
  if (ready && S.download){ a.href = S.download; a.target = "_blank"; a.rel = "noopener"; }
  else { a.removeAttribute("href"); a.classList.add("off"); a.setAttribute("aria-disabled", "true"); $("span", a).textContent = "오픈 준비 중"; }
});
$("#kicker").textContent = ready ? "정식 오픈 · 운행 중" : "오픈 준비 중 · " + (S.when || "곧");
$("#h1em").textContent = ready ? "출발해요" : "곧 출발해요";
$("#depWhen").textContent = ready ? "지금" : (S.when || "곧");
$("#depNote").textContent = ready ? "모드팩을 받고 Modrinth 앱에서 가져오면 탑승 준비 끝" : "모드팩은 마지막 점검 중이에요. 열리면 여기서 바로 받을 수 있어요";
$("#dlNote").textContent = ready ? "모드팩 파일은 꼭 Modrinth 앱으로 열어 주세요." : "모드팩 다운로드는 오픈 준비 중이에요. " + (S.whenLong || "곧") + "에 열려요.";
$("#boardNow").textContent = ready ? "" : "1번은 지금 해 둘 수 있어요. 2번부터는 오픈하는 날 열려요.";
if (ready && S.version) $("#verSmall").textContent = "버전: " + S.version;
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

/* ---------- first records (config.js records) ---------- */
(function () {
  var r = S.records || {}, of = { gyms: 32, legends: 61 };
  document.querySelectorAll("[data-rec]").forEach(function (b) {
    var k = b.getAttribute("data-rec"), v = r[k];
    if (of[k]) b.textContent = (Number(v) || 0) + " / " + of[k];
    else if (v) b.textContent = v;
  });
})();

/* ---------- departure board ---------- */
var pad = function(n){ return (n < 10 ? "0" : "") + n; };
var statusBox = $("#statusFlaps");
(ready ? "탑승 중" : "준비 중").split("").forEach(function(ch, i){
  var f = document.createElement("span"); f.className = "flap" + (ch === " " ? " gap" : ""); f.textContent = ch === " " ? "" : ch;
  if (!reduce){ f.style.animationDelay = (0.5 + i * 0.12) + "s"; f.classList.add("go"); }
  statusBox.appendChild(f);
});
function tick(){
  var k = new Date(Date.now() + 9 * 3600e3);
  $("#nowClock").textContent = pad(k.getUTCHours()) + ":" + pad(k.getUTCMinutes()) + " KST";
}
tick(); setInterval(tick, 10000);

/* ---------- regions: 열차 창밖 여행 ---------- */
var R = [
  { name:"푸른들", sky:"morning", col:"#5f9a4a",
    head:"아침의 지방에서 첫 배지를", desc:"과수원과 풍차가 있는 들판. 루버 덧창을 단 시골 마을을 지나 첫 리그까지 이어져요.",
    meta:[["체육관","1~8번 배지"],["들를 곳","사파리존, 배틀 타워"]],
    shots:[["r1_sprout","새싹마을"],["r1_wind","풍차 마을"],["r1_hill","언덕 마을"]] },
  { name:"백암산", sky:"sunset", col:"#c0563a",
    head:"흰 바위 산맥을 걸어 올라가요", desc:"창호지 문과 팔작지붕의 산마을, 산사와 온천을 지나 산 위의 리그로 향해요.",
    meta:[["체육관","9~16번 배지"],["들를 곳","산사, 온천, 얼음 낚시"]],
    shots:[["r2_mount","흰 바위 산길"],["r2_temple","산사"],["r2_league","백암산 포켓몬 리그"]] },
  { name:"남해 제도", sky:"noon", col:"#2f8fa8",
    head:"섬과 섬 사이, 바다를 건너요", desc:"산호 해변과 아치 회랑의 섬마을. 바다 밑에는 유리 통로도 있어요.",
    meta:[["체육관","17~24번 배지"],["들를 곳","난파선, 해저 기지"]],
    shots:[["r3_reef","암초 마을"],["r3_shrine","바다 사당"],["r3_light","등대 섬"]] },
  { name:"북부 고원", sky:"night", col:"#5b6bb0",
    head:"마지막 지방은 밤이 길어요", desc:"설원과 연구탑, 석조 성채. 밤이 되면 창마다 불이 켜지고 오로라가 떠요.",
    meta:[["체육관","25~32번 배지"],["들를 곳","폐광, 미로 숲, 수비대"]],
    shots:[["r4_snow","고원 가는 길"],["r4_rtower","연구탑"],["r4_league","북부 포켓몬 리그"]] }
];
var rIdx = 0, jSec = $("#regions"), jViews = $("#jViews"), jTunnel = $("#jTunnel"), jKey = "";
R.forEach(function(r, i){
  r.shots.forEach(function(sh, j){
    var im = document.createElement("img"); im.src = "img/" + sh[0] + ".jpg"; im.alt = r.name + " " + sh[1]; im.decoding = "async"; if (i || j) im.loading = "lazy";
    im.id = "jv" + i + "_" + j; jViews.appendChild(im);
  });
  var b = document.createElement("button"); b.type = "button"; b.textContent = r.name; b.style.setProperty("--c", r.col);
  b.addEventListener("click", function(){ goRegion(i); }); $("#jLine").appendChild(b);
});
function goRegion(i){ moveTo(i + .01, true); }
function journey(p){              // p: 0 ~ 4
  p = Math.max(0, Math.min(R.length - .0001, p));
  var i = Math.floor(p), f = p - i, r = R[i], n = r.shots.length, j = Math.min(n - 1, Math.floor(f * n)), g = f * n - j;
  $$("img", jViews).forEach(function(im){ var on = im.id === "jv" + i + "_" + j; im.classList.toggle("on", on); if (on) im.style.setProperty("--x", ((.5 - g) * 7).toFixed(2) + "%"); });
  // 지방이 바뀌는 곳에서 터널을 지남
  var q = Math.round(p), d = q > 0 && q < R.length ? (p - q) / .11 : 9;
  jTunnel.style.transform = Math.abs(d) < 1 ? "translate3d(" + (-d * 128).toFixed(1) + "%,0,0)" : "translate3d(140%,0,0)";
  $("#jPlace").textContent = r.shots[j][1];
  if (jKey !== i){
    jKey = rIdx = i; jSec.style.setProperty("--c", r.col);
    $("#jName").textContent = r.name; $("#jPrev").textContent = i ? R[i - 1].name : "새싹역"; $("#jNext").textContent = i < 3 ? R[i + 1].name : "종점";
    $("#jHead").textContent = r.head; $("#jDesc").textContent = r.desc;
    $("#jMeta").innerHTML = r.meta.map(function(m){ return "<div><dt>" + m[0] + "</dt><dd>" + m[1] + "</dd></div>"; }).join("");
    $$("#jLine button").forEach(function(b, k){ b.classList.toggle("past", k < i); if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    if (!reduce && $("#jText").animate) $("#jText").animate([{ opacity:0 }, { opacity:1 }], { duration:500, easing:"ease-out" });
    if (typeof onScroll === "function" && secs) onScroll();
  }
}
var secs = null; journey(0);
if (window.gsap && window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !reduce && matchMedia("(pointer:fine)").matches){
    var ln = window.__lenis = new Lenis({ lerp:.11, anchors:{ offset:-64 } });
    ln.on("scroll", ScrollTrigger.update); gsap.ticker.add(function(t){ ln.raf(t * 1000); }); gsap.ticker.lagSmoothing(0);
    document.documentElement.style.scrollBehavior = "auto";
  }
}

/* 지방 사진: 사진 위에서만 휠·밀기·화살표로 넘어가고, 밖에서는 평소처럼 사이트가 스크롤돼요 */
var jp = { v:0 }, jGoal = 0, jWin = $("#jWin"), jHint = $("#jHint"), jMax = R.length - .001, jEndAt = 0;
function moveTo(v, slow){
  jGoal = Math.max(0, Math.min(jMax, v));
  if (window.gsap && !reduce) gsap.to(jp, { v:jGoal, duration:slow ? 1.1 : .55, ease:slow ? "power2.inOut" : "power2.out", overwrite:true, onUpdate:function(){ journey(jp.v); } });
  else { jp.v = jGoal; journey(jp.v); }
}
function used(){ jHint.classList.add("gone"); }
jWin.addEventListener("wheel", function(e){
  if (e.ctrlKey) return;                                   // 확대·축소
  var d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (e.deltaMode === 1) d *= 33; else if (e.deltaMode === 2) d *= 400;
  if (!d) return;
  var b = jWin.getBoundingClientRect(), seen = Math.min(b.bottom, window.innerHeight) - Math.max(b.top, 0);
  if (seen < Math.min(b.height, window.innerHeight) * .75) return;      // 사진이 화면에 다 들어오기 전에는 사이트 스크롤
  var end = d > 0 ? jGoal >= jMax : jGoal <= 0, now = Date.now();
  if (end && now - jEndAt > 350) return;                   // 첫 장·마지막 장에서는 사이트가 이어서 스크롤
  e.preventDefault(); e.stopPropagation(); jEndAt = now;
  if (!end){ used(); moveTo(jGoal + Math.max(-200, Math.min(200, d)) / 600); }
}, { passive:false });
jWin.addEventListener("keydown", function(e){
  var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!k) return;
  e.preventDefault(); used(); moveTo((Math.floor(jGoal * 3 + .001) + k) / 3 + .02);
});
var tx = null, tv0 = 0;
jWin.addEventListener("pointerdown", function(e){ if (e.pointerType !== "mouse" || e.button === 0){ tx = e.clientX; tv0 = jGoal; if (jWin.setPointerCapture) jWin.setPointerCapture(e.pointerId); } });
jWin.addEventListener("pointermove", function(e){ if (tx === null) return; var dx = tx - e.clientX; if (Math.abs(dx) > 6){ used(); moveTo(tv0 + dx / jWin.clientWidth * .7); } });
["pointerup","pointercancel"].forEach(function(n){ jWin.addEventListener(n, function(){ tx = null; }); });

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

/* ---------- trailer ---------- */
var tv = $("#trailerVid"), tb = $("#trailerBtn");
tb.addEventListener("click", function(){ tb.hidden = true; tv.controls = true; if (typeof audio !== "undefined") audio.pause(); tv.play().catch(function(){ tb.hidden = false; }); });
tv.addEventListener("ended", function(){ tv.controls = false; tb.hidden = false; tv.load(); });
$("#ctaPlay").addEventListener("click", function(){ if (!tb.hidden) tb.click(); });

/* ---------- rumors (게임 속 수수께끼 수첩 문장) ---------- */
var RU = [
  ["남해 제도","밤마다 이상한 기차 소리가 들린다. 오래전 폭풍에 사라진 어촌으로 가는 열차라고 한다."],
  ["푸른들","숲에서 분홍빛의 작은 무언가가 하루 종일 따라다녔다. 돌아보면 사라지고 웃음소리만 남았다."],
  ["북부 고원","그믐밤마다 같은 악몽을 꾼다는 마을. 검은 언덕과 붉은 눈이 보인다고 한다."],
  ["백암산","산꼭대기 하얀 석판 한가운데에 피리 모양의 홈이 패어 있다."],
  ["남해 제도","등대지기는 보름밤 모래톱에 떨어지는 초승달 모양 깃털 이야기를 들려준다."],
  ["백암산","세 영웅이 도깨비를 물리쳤다는 탈 축제. 그런데 사당 뒤 숲에는 아직 무언가가 산다고 한다."],
  ["북부 고원","이 성벽은 옛날 두 영웅이 지켰다. 하나는 검을, 하나는 방패를 들고."],
  ["푸른들","별똥별이 떨어진 자리에 이상한 돌이 남는다. 셋이 모이면 서로를 부르듯 운다고 한다."],
  ["남해 제도","부서진 수조와 철창이 남은 깊은 방. 안쪽에서 바깥으로 깨져 있었다."],
  ["북부 고원","왕에게는 눈보라의 말과 그림자의 말이 있었다. 황금 당근을 나눠 먹던 사이였다고 한다."],
  ["백암산","바위 지대 용암 못 가운데 검은 돌섬에서 쇳소리 같은 울음이 들린다."],
  ["남해 제도","해저 기지 깊은 수조실에서 밤마다 누군가 옛 노래를 부른다고 한다."],
  ["푸른들","새싹마을 뒷산에서 초록 불빛이 기어 다닌다. 흩어진 조각들이 다시 모이려는 것 같다고 한다."],
  ["네 지방","옛 왕이 보물 넷을 탐냈다. 욕심이 스며 재앙이 되자, 사람들은 지방마다 말뚝을 박아 묶었다."],
  ["푸른들","배틀 타워 뒤뜰에서 꼬마 곰이 혼자 수련한다. 이긴 사람보다 다시 일어난 사람을 따른다고 한다."],
  ["푸른들","하늘을 다투는 세 형제에게는 넷째가 있었다. 봄을 데려오지만 아무도 부르지 않았다고 한다."],
  ["백암산","축제가 끝난 사당에서 밤마다 보라색 향기가 난다. 그 떡의 주인이 아직 숨어 있다고 한다."]
], ruAt = 0;
function rumors(){
  var own = S.owners || {}, box = $("#rumors"); box.innerHTML = "";
  for (var i = 0; i < 3; i++){
    var r = RU[(ruAt + i) % RU.length], el = document.createElement("article");
    el.innerHTML = "<p></p><footer><span></span><b>주인 없음</b></footer>"; $("p", el).textContent = r[1]; $("span", el).textContent = r[0];
    var o = own[(ruAt + i) % RU.length + 1]; if (o){ $("b", el).textContent = "주인 " + o; el.className = "taken"; }
    if (!reduce) el.style.animationDelay = i * 90 + "ms"; box.appendChild(el);
  }
  ruAt = (ruAt + 3) % RU.length;
}
rumors(); $("#rumMore").addEventListener("click", rumors);

/* ---------- boarding pass ---------- */
var GOAL = ["첫 배지 따기","전설 만나기","도감 채우기","내 집 꾸미기","챔피언 되기","그냥 구경"], TYPE = [["풀","#5a9b4c"],["불꽃","#c9512c"],["물","#3a78b8"],["전기","#c79a1e"],["비밀","#6a5a8c"]];
var pg = 0, pt = 0, cv = $("#pcanvas"), cx = cv.getContext("2d"), bgImg = new Image(), emb = new Image(); bgImg.onload = emb.onload = pass; bgImg.src = "img/pass.jpg"; emb.src = "img/emblem.png";
function opts(id, list, get, set){ var b = $(id); list.forEach(function(v, i){ var e = document.createElement("button"); e.type = "button"; e.textContent = Array.isArray(v) ? v[0] : v; e.setAttribute("aria-pressed", i === get() ? "true" : "false"); e.addEventListener("click", function(){ set(i); $$("button", b).forEach(function(x, k){ x.setAttribute("aria-pressed", k === i ? "true" : "false"); }); pass(); }); b.appendChild(e); }); }
opts("#pgoal", GOAL, function(){ return pg; }, function(i){ pg = i; }); opts("#ptype", TYPE, function(){ return pt; }, function(i){ pt = i; });
function seat(n){ var h = 7; for (var i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) % 9973; return (h % 8 + 1) + "호차 " + (h % 24 + 1) + "ABCD".charAt(h % 4); }
function pass(){
  var W = 1200, H = 640, n = ($("#pname").value || "").trim(), col = TYPE[pt][1], s = '"Hahmlet",serif', m = '"IBM Plex Sans KR",sans-serif';
  cx.clearRect(0, 0, W, H); cx.save(); cx.beginPath(); cx.roundRect(0, 0, W, H, 18); cx.clip();
  cx.fillStyle = "#f4ecde"; cx.fillRect(0, 0, W, H);
  if (bgImg.naturalWidth){ var iw = bgImg.naturalWidth, ih = bgImg.naturalHeight, k = Math.max(W / iw, 300 / ih); cx.drawImage(bgImg, (W - iw * k) / 2, (300 - ih * k) * .55, iw * k, ih * k); cx.fillStyle = "#f4ecde"; cx.fillRect(0, 300, W, H); }
  cx.fillStyle = col; cx.fillRect(0, 300, W, 10);
  var g = cx.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, "rgba(18,14,12,.9)"); g.addColorStop(1, "rgba(18,14,12,0)"); cx.fillStyle = g; cx.fillRect(0, 0, W, 150);
  if (emb.naturalWidth) cx.drawImage(emb, 40, 28, 52, 52);
  cx.fillStyle = "#f4ecde"; cx.textBaseline = "alphabetic"; cx.font = "700 30px " + s; cx.fillText("포켓몬 리그 첫 열차", 108, 65);
  cx.textAlign = "right"; cx.font = "600 24px " + m; cx.fillText(ready ? "운행 중" : (S.when || ""), W - 44, 63); cx.textAlign = "left";
  cx.fillStyle = "#6d5d4f"; cx.font = "500 20px " + m; cx.fillText("트레이너", 48, 362); cx.fillText("행선지", 48, 490); cx.fillText("첫 파트너", 330, 490); cx.fillText("좌석", 560, 490);
  cx.fillStyle = "#231a14"; var fs = 64; do { cx.font = "700 " + fs + "px " + s; fs -= 4; } while (cx.measureText(n || "이름 없는 트레이너").width > 740 && fs > 24); if (!n) cx.fillStyle = "#b3a491"; cx.fillText(n || "이름 없는 트레이너", 48, 430);
  cx.fillStyle = "#231a14"; cx.font = "700 34px " + s; cx.fillText("새싹마을", 48, 534); cx.fillText(TYPE[pt][0] + " 타입", 330, 534); cx.fillText(seat(n || "?"), 560, 534);
  cx.fillStyle = "#6d5d4f"; cx.font = "500 20px " + m; cx.fillText("첫 목표", 48, 596); cx.fillStyle = col; cx.font = "700 24px " + s; cx.fillText(GOAL[pg], 126, 597);
  cx.restore(); cx.save(); cx.globalCompositeOperation = "destination-out"; [310, 640].forEach(function(y){ cx.beginPath(); cx.arc(850, y === 310 ? 305 : 640, 20, 0, 7); cx.fill(); }); cx.restore();
  cx.setLineDash([10, 10]); cx.strokeStyle = "rgba(35,26,20,.35)"; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(850, 334); cx.lineTo(850, 612); cx.stroke(); cx.setLineDash([]);
  cx.save(); cx.translate(1025, 470); cx.rotate(-.14); cx.strokeStyle = cx.fillStyle = "#a3202c"; cx.globalAlpha = .88; cx.lineWidth = 6; cx.beginPath(); cx.arc(0, 0, 104, 0, 7); cx.stroke(); cx.lineWidth = 2; cx.beginPath(); cx.arc(0, 0, 92, 0, 7); cx.stroke();
  cx.textAlign = "center"; cx.font = "700 42px " + s; cx.fillText("첫 탑승", 0, 4); cx.font = "600 22px " + m; cx.fillText("2026. 12", 0, 42); cx.restore();
}
$("#pname").addEventListener("input", pass); pass(); if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 40px "Hahmlet"', "첫 열차"), document.fonts.load('600 20px "IBM Plex Sans KR"', "이름")]).then(pass, pass);
$("#psave").addEventListener("click", function(){ pass(); cv.toBlob(function(b){ var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "포켓몬리그_승차권.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000); }); });

/* ---------- scroll: bar, rail, sky, reveal ---------- */
var bar = $("#bar"), body = document.body;
secs = $$("[data-sky]");
var stops = $$(".rail a"), navs = $$(".nav a");
function onScroll(){
  var y = window.scrollY, vh = window.innerHeight;
  bar.classList.toggle("solid", y > 40);
  var max = document.documentElement.scrollHeight - vh;
  $("#railFill").style.height = (max > 0 ? Math.min(100, y / max * 100) : 0) + "%";
  var mid = y + vh * .45, active = secs[0];
  secs.forEach(function(s){ if (s.offsetTop <= mid) active = s; });
  var sky = active.getAttribute("data-sky");
  body.classList.toggle("in-journey", active.id === "regions");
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
if (reduce){ var hv = $("#heroVid"); if (hv){ hv.removeAttribute("autoplay"); hv.pause(); } }

if ("IntersectionObserver" in window){
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold:.12, rootMargin:"0px 0px -40px 0px" });
  $$(".d-row figure").forEach(function(el, i){
    el.classList.add("rv"); io.observe(el);
  });
}
})();

/* 박사님 : 서버에서 실제로 받은 답 */
(function(){
  var L=[
    ['다음에 뭐해?','배지가 0개면 다음은 푸른들 1번째 체육관, 새싹마을의 한별 관장이란다. 노말 타입에 레벨 12~14이니 격투 타입을 준비하렴. 가는 길에 트레이너를 이겨 레벨을 맞추고 마을 의뢰도 받아 두면 좋아.'],
    ['리자몽 약점이 뭐꼬','불꽃·비행 타입인 리자몽은 바위 타입이 4배로 아프고, 물·전기 타입이 2배로 아프단다. 상대할 때는 바위로 공격하는 포켓몬을 앞세우렴.'],
    ['리자몽이랑 이상해꽃 중에 누가 더 쎄?','같은 레벨이라면 리자몽이 유리하단다. 자기 타입 기술은 리자몽 → 이상해꽃 2배, 이상해꽃 → 리자몽 1배. 능력치 합계는 534 대 525, 스피드는 100 대 80으로 리자몽이 먼저 움직이지. 지닌 기술과 도구에 따라 뒤집힐 수도 있어.'],
    ['직업 뭐가 좋노','하고 싶은 일로 고르면 된단다. 낚시를 좋아하면 낚시꾼, 집을 가꾸면 농부, 광산을 돌면 광부, 알과 진화를 즐기면 브리더, 도감을 채우면 연구원이지.'],
    ['스타팅 ㅊㅊ','정답은 마음이 가는 아이란다. 쉬움을 따지면 둘째 체육관이 풀 타입이라 불꽃 스타팅이 초반에 편하고, 셋째가 물 타입이라 풀 스타팅도 좋지. 물 스타팅은 뒤로 갈수록 무난하단다.'],
    ['인벤세이브 됨?','걱정 말렴. 쓰러져도 가방의 물건은 그대로란다. 적대 몬스터도 나오지 않으니 높은 곳만 조심하면 돼.'],
    ['피카쮸 이로치 확률','색이 다른 피카츄는 보통 야생에서 8,192분의 1이란다. 대량발생에 이 아이가 뜨면 120분의 1로 크게 오르니 소식을 놓치지 말렴.'],
    ['배고파','모험가도 밥은 먹어야지. 진짜 밥부터 챙기고 오렴. 게임 안에서는 모닥불 냄비로 요리를 만들 수 있고, 농부라면 숙련도도 오른단다.']
  ],b=document.getElementById('profList'),q=document.getElementById('profQ'),a=document.getElementById('profA');
  if(!b)return;
  function show(i){q.textContent=L[i][0];a.textContent=L[i][1];[].forEach.call(b.children,function(x,k){x.setAttribute('aria-pressed',k===i)})}
  L.forEach(function(x,i){var e=document.createElement('button');e.type='button';e.textContent=x[0];e.onclick=function(){show(i)};b.appendChild(e)});
  show(0);
})();

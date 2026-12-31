/* extras.js - الإضافات الجديدة (بيتحمّل قبل glass.js):
   1) صفحة العضو: موسمه كله (منحنى، ترتيب عام، قيمة، خواص، كل جولة)   2) فحص تشكيلتك قبل الديدلاين
   3) ماتشات الجولة ولاعيبتك فيها   4) جدول الصعوبة   5) كروت للنشر   6) تغيّر الأسعار
   (الملعب بالكروت في extras.css). كله عرض من بيانات التطبيق نفسها، والأسعار بس محتاجة Stats.gs الجديد. */
(function () {
  "use strict";
  var F = window.__fc; if (!F) return;
  var R = F.R, S = F.S, P = F.P, $ = F.$, $$ = F.$$, esc = F.esc, act = F.act, av = F.av, PL = window.__plus || {};
  var CH = { wildcard: "وايلد كارد", freehit: "فري هيت", "3xc": "تربل كابتن", bboost: "بنش بوست" };
  function prof() { try { var p = JSON.parse(localStorage.getItem("fc5_profile") || "null"); return p && p.team && p.entryId ? p : null; } catch (e) { return null; } }
  function me() { var p = prof(); return p && S.D ? S.D.members.filter(function (x) { return String(x.entryId) === String(p.entryId) && x.team === p.team; })[0] || S.D.members.filter(function (x) { return String(x.entryId) === String(p.entryId); })[0] || null : null; }
  function hist() { return PL.HISTf ? PL.HISTf() : {}; }
  function r1(x) { return Math.round((Number(x) || 0) * 10) / 10; }
  function big(n) { return Number(n).toLocaleString("en-US"); }
  function club(id) { return (S.D.clubs || {})[id] || "?"; }
  function crest(t, s) { return F.crest ? F.crest(t, s) : ""; }
  function head(t, extra) { return '<div class="xh"><b>' + t + "</b>" + (extra || "") + F.cam(t) + "</div>"; }

  /* ---------- 1) موسم العضو ---------- */
  function seasonOf(m) {
    var H = hist(), L = [], miss = [];
    for (var g = 1; g < S.gw; g++) { var a = H && H[g] && H[g][String(m.entryId)]; if (a) L.push({ g: g, net: a[0] - a[1], v: a[2], chip: a[3], rk: a[4] }); else miss.push(g); }
    L.push({ g: S.gw, net: m.d.net, v: m.value, chip: m.chip, rk: m.orank });
    return { L: L, miss: miss };
  }
  function spark(L) {
    if (L.length < 2) return "";
    var W = 320, Hh = 74, v = L.map(function (x) { return x.net; }), mx = Math.max.apply(null, v), mn = Math.min.apply(null, v), sp = mx - mn || 1;
    /* الجولة الأولى يمين زي اتجاه القراية */
    var pt = v.map(function (y, i) { return [W - 8 - i * (W - 16) / (v.length - 1), 10 + (1 - (y - mn) / sp) * (Hh - 22)]; });
    var d = pt.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("");
    return '<svg class="mspk" viewBox="0 0 ' + W + " " + Hh + '" role="img" aria-label="نقاط العضو في كل جولة"><path d="' + d + "L" + pt[pt.length - 1][0].toFixed(1) + " " + Hh + "L" + pt[0][0].toFixed(1) + " " + Hh + 'Z" fill="#00E676" fill-opacity=".14"/><path d="' + d + '" fill="none" stroke="#00E676" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      pt.map(function (p, i) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === pt.length - 1 ? 4.5 : 2.4) + '" fill="#00E676"/>'; }).join("") + "</svg>";
  }
  function heroHtml(m) {
    var H = hist(), Q = seasonOf(m), L = Q.L, tot = L.reduce(function (s, x) { return s + x.net; }, 0), cur = L[L.length - 1], prev = L.length > 1 ? L[L.length - 2] : null;
    var mv = prev && prev.g === S.gw - 1 && Number(prev.rk) && Number(cur.rk) ? prev.rk - cur.rk : 0, rk = 1 + S.D.members.filter(function (x) { return x.d.net > m.d.net; }).length;
    var full = !Q.miss.length, box = function (k, v, s) { return "<div><small>" + k + '</small><b class="n">' + v + "</b>" + (s || "") + "</div>"; };
    var chips = L.filter(function (x) { return x.chip && CH[x.chip]; });
    return '<div class="mhero"><div class="mh1">' + crest(m.team, 46) + "<span><b>" + esc(m.person) + "</b><small>" + esc(m.team) + "، المركز " + rk + " من " + S.D.members.length + '</small></span><div class="mgw"><b class="n">' + m.d.net + "</b><small>الجولة " + S.gw + "</small></div></div>" +
      '<div class="mbx">' + box(!H ? "الموسم" : full ? "إجمالي الموسم" : "مجموع " + L.length + " جولات", H ? big(tot) : "...") +
      box("الترتيب العام", Number(m.orank) ? big(m.orank) : "–", mv ? '<em class="' + (mv > 0 ? "u" : "d") + ' n">' + (mv > 0 ? "▲ " : "▼ ") + big(Math.abs(mv)) + "</em>" : "") +
      box("قيمة الفريق", Number(m.value) ? "£" + r1(m.value) + "m" : "–", Number(m.bank) ? '<em>البنك <span class="n">£' + r1(m.bank) + "m</span></em>" : "") + "</div>" +
      (H && L.length > 1 ? '<div class="mspw"><span>ج' + L[0].g + "</span><span>نقاطه الصافية كل جولة</span><span>ج" + cur.g + "</span></div>" + spark(L) : "") +
      (chips.length ? '<div class="mch">' + chips.map(function (x) { return "<span>" + CH[x.chip] + " <b>ج" + x.g + "</b></span>"; }).join("") + "</div>" : "") + "</div>";
  }
  function gwsHtml(m) {
    if (!hist()) return '<div class="sec">كل الجولات</div><p class="mut">بيحمّل سجل الموسم...</p>';
    var Q = seasonOf(m), mx = Math.max.apply(null, Q.L.map(function (x) { return x.net; }));
    return '<div class="sec">كل الجولات</div><div class="mgs">' + Q.L.slice().reverse().map(function (x) { return '<div class="' + (x.net === mx ? "mx" : "") + '"><small>ج' + x.g + '</small><b class="n">' + x.net + "</b>" + (x.chip && CH[x.chip] ? "<em>" + CH[x.chip] + "</em>" : "") + "</div>"; }).join("") + "</div>" +
      (Q.miss.length ? '<p class="mut xn">' + (Q.miss.length > 6 ? Q.miss.length + " جولة مش متسجلة" : "جولات مش متسجلة: " + Q.miss.join("، ")) + ". افتحها مرة من اختيار الجولة عشان تتحسب.</p>" : "");
  }
  R.memberExtra = function (m) { var w = hist() ? "" : " data-wait"; return { top: '<div data-mh="' + esc(m.uid) + '"' + w + ">" + heroHtml(m) + "</div>", end: '<div data-mg="' + esc(m.uid) + '"' + w + ">" + gwsHtml(m) + "</div>" }; };
  /* السجل بيوصل بعد الصفحة: بنملاه أول ما ييجي */
  setInterval(function () {
    var W = $$("#sheet [data-wait]"); if (!W.length || !hist() || !S.D) return;
    W.forEach(function (e) { var u = e.getAttribute("data-mh") || e.getAttribute("data-mg"), m = S.D.members.filter(function (x) { return x.uid === u; })[0]; e.removeAttribute("data-wait"); if (m) e.innerHTML = e.hasAttribute("data-mh") ? heroHtml(m) : gwsHtml(m); });
  }, 500);

  /* ---------- 2) فحص قبل الديدلاين ---------- */
  var BODY = { knee: "الركبة", ankle: "الكاحل", hamstring: "العضلة الخلفية", thigh: "الفخذ", calf: "السمانة", groin: "الضامّة", back: "الظهر", foot: "القدم", shoulder: "الكتف", hip: "الورك", head: "الراس", muscle: "عضلية", muscular: "عضلية", achilles: "وتر أكيليس", toe: "صباع القدم", wrist: "الرسغ", hand: "الإيد", arm: "الدراع", leg: "الرجل", rib: "الضلوع", face: "الوش", neck: "الرقبة", quad: "الفخذ الأمامية" };
  var MON = { jan: "يناير", feb: "فبراير", mar: "مارس", apr: "أبريل", may: "مايو", jun: "يونيو", jul: "يوليو", aug: "أغسطس", sep: "سبتمبر", oct: "أكتوبر", nov: "نوفمبر", dec: "ديسمبر" };
  function news(p) {
    var t = String(p.news || ""), l = t.toLowerCase(), o = "", x = /([a-z]+)\s+(?:injury|problem|strain|issue)/.exec(l), d = /(?:expected back|until|return(?:ing)?(?: on)?)\s+(\d{1,2})\s+([a-z]{3})/.exec(l);
    if (/suspend/.test(l)) o = "موقوف"; else if (/illness|ill\b/.test(l)) o = "تعبان"; else if (/loan/.test(l)) o = "خرج إعارة"; else if (/lack of match fitness/.test(l)) o = "لسه مش جاهز بدنيًا"; else if (x && BODY[x[1]]) o = "إصابة " + (/^عضلية/.test(BODY[x[1]]) ? "" : "في ") + BODY[x[1]]; else if (/knock/.test(l)) o = "كدمة";
    if (!o) return t; if (d && MON[d[2]]) o += "، راجع حوالي " + d[1] + " " + MON[d[2]]; return o;
  }
  function bad(p) { return p.st !== "a" || (p.ch !== "" && p.ch != null && Number(p.ch) < 100); }
  function badge(p) {
    var c = p.ch === "" || p.ch == null ? null : Number(p.ch);
    if (c != null && c > 0) return '<span class="bdg ' + (c >= 75 ? "y" : c >= 50 ? "o" : "r") + ' n">' + c + "%</span>";
    return '<span class="bdg r">' + ({ s: "موقوف", i: "مصاب", u: "مش متاح", n: "مش متاح", d: "مشكوك" }[p.st] || "0%") + "</span>";
  }
  function flagged(m) { return m.picks.filter(function (a) { return bad(P(a[0])); }).sort(function (a, b) { return (b[3] - a[3]) || ((a[1] > 11) - (b[1] > 11)) || (Number(P(a[0]).ch) || 0) - (Number(P(b[0]).ch) || 0); }); }
  function flagRows(m) {
    return flagged(m).map(function (a) { var p = P(a[0]), w = a[3] ? "الكابتن" : a[4] ? "الفايس" : a[1] > 11 ? "دكة" : ""; return '<div class="row act"' + act("p", a[0]) + ">" + av(a[0], 40) + '<div class="grow"><b>' + esc(p.n) + "</b>" + (w ? ' <span class="xt">' + w + "</span>" : "") + "<small>" + esc(news(p) || p.club) + "</small></div>" + badge(p) + "</div>"; }).join("");
  }
  function checkHtml() {
    var m = me(); if (!m || !S.D.nextGw || S.D.nextGw !== S.gw + 1) return "";
    var L = flagged(m), T = S.D.members.filter(function (x) { return x.team === m.team && x !== m && flagged(x).length; });
    return '<div class="cd xc" data-t="فحص تشكيلتك">' + head("فحص تشكيلتك للجولة " + S.D.nextGw) + '<div class="xb">' +
      (L.length ? flagRows(m) : '<div class="xok"><i>✓</i><span><b>تشكيلتك سليمة</b><small>مفيش مصاب ولا موقوف ولا مشكوك فيه</small></span></div>') +
      '<p class="mut xn">على تشكيلتك في الجولة ' + S.gw + (m.chip === "freehit" ? ". كنت مفعّل فري هيت، فتشكيلتك القديمة هترجع ومش محسوبة هنا." : "، والتبديلات الجديدة مش محسوبة.") + "</p>" +
      (T.length ? '<button type="button" class="xl" data-x="teamchk">باقي تيم ' + esc(m.team) + ": " + (T.length === 1 ? "عضو واحد عنده" : T.length === 2 ? "عضوين عندهم" : T.length + (T.length < 11 ? " أعضاء عندهم" : " عضو عندهم")) + " لاعيبة مشكوك فيهم</button>" : "") + "</div></div>";
  }

  /* ---------- 3) ماتشات الجولة ---------- */
  var ALLM = false;
  function ko(t) { if (!t) return "لسه"; var d = new Date(t); return "<b>" + d.toLocaleTimeString("ar-EG-u-nu-latn", { hour: "numeric", minute: "2-digit" }) + "</b><small>" + d.toLocaleDateString("ar-EG-u-nu-latn", { weekday: "long" }) + "</small>"; }
  function matchesHtml() {
    var fx = S.D.live && S.D.live.fx; if (!fx || !fx.length) return "";
    var m = me(), st = function (f) { return f.fp || f.f ? 2 : f.s ? 0 : 1; }, L = fx.slice().sort(function (a, b) { return st(a) - st(b) || (st(a) === 2 ? b.k - a.k : a.k - b.k) || a.id - b.id; }), vis = ALLM ? L : L.slice(0, 5);
    var lv = L.filter(function (f) { return st(f) === 0; }).length;
    return '<div class="cd xc" data-t="ماتشات الجولة">' + head("ماتشات الجولة " + S.gw, lv ? '<span class="xlv"><i></i>' + lv + " لايف</span>" : "") + '<div class="xb">' + vis.map(function (f) {
      var s = st(f), mine = m ? m.d.picks.filter(function (x) { var t = P(x.id).t; return t === f.h || t === f.a; }) : [];
      return '<div class="mt"><div class="mt1"><b>' + esc(club(f.h)) + '</b><span class="ms2 s' + s + '">' + (s === 1 ? ko(f.k) : '<b class="n">' + (f.as == null ? 0 : f.as) + " - " + (f.hs == null ? 0 : f.hs) + "</b><small>" + (s === 0 ? "الدقيقة " + (f.m || 1) : "انتهت") + "</small>") + "</span><b>" + esc(club(f.a)) + "</b></div>" +
        (mine.length ? '<div class="mt2">' + mine.map(function (x) { return '<button type="button"' + act("p", x.id) + ' class="' + (x.inXI ? "" : "bn1") + '">' + esc(P(x.id).n) + (x.mult >= 2 ? " <u>" + (x.mult === 3 ? "TC" : "C") + "</u>" : "") + (s !== 1 && x.pts != null ? ' <b class="n">' + (x.inXI ? x.pts * Math.max(1, x.mult) : x.pts) + "</b>" : "") + "</button>"; }).join("") + "</div>" : "") + "</div>";
    }).join("") + (L.length > 5 ? '<button type="button" class="xl" data-x="allm">' + (ALLM ? "أقل" : "كل الماتشات (" + L.length + ")") + "</button>" : "") + "</div></div>";
  }
  F.X = { check: checkHtml, matches: matchesHtml };

  /* ---------- 4) جدول الصعوبة ---------- */
  var FX = null, FXG = 0, FXB = false, FXE = false, FMY = false;
  function loadFx() {
    if (FXB || (FXG === S.gw && (FX || FXE))) return; FXB = true; FXE = false; var g = S.gw;
    F.api({ api: "fixtures", gw: g }).then(function (x) { if (!x || x.success === false) throw 0; FX = x; }).catch(function () { FX = null; FXE = true; }).then(function () { FXB = false; FXG = g; if (S.tab === "fdr") F.render(); });
  }
  R.views.fdr = function () {
    if (!S.D) return '<div class="empty">بيحمّل البيانات...</div>';
    if (FXG !== S.gw || (!FX && !FXE)) { loadFx(); return '<div class="empty">بيحمّل الماتشات الجاية...</div>'; }
    if (FXE) return '<div class="empty">تعذّر تحميل الماتشات<br><button class="btn b2" data-x="fxre" style="margin-top:12px">حاول تاني</button></div>';
    var m = me(), my = {}, G = {}; if (m) m.picks.forEach(function (a) { var p = P(a[0]); (my[p.t] = my[p.t] || []).push(p.n); });
    Object.keys(FX).forEach(function (t) { FX[t].forEach(function (f) { G[f[0]] = 1; }); }); G = Object.keys(G).map(Number).sort(function (a, b) { return a - b; });
    if (!G.length) return '<div class="empty">مفيش ماتشات جاية متاحة</div>';
    var L = Object.keys(S.D.clubs && Object.keys(S.D.clubs).length ? S.D.clubs : FX).map(function (t) { var a = FX[t] || []; return { t: t, a: a, d: a.length ? a.reduce(function (s, f) { return s + f[3]; }, 0) / a.length : 9 }; });
    if (FMY && m) L = L.filter(function (x) { return my[x.t]; });
    L.sort(function (a, b) { return a.d - b.d || b.a.length - a.a.length; });
    return (m ? '<div class="sg" style="margin-bottom:12px"><button data-x="fall" class="' + (FMY ? "" : "on") + '">كل الأندية</button><button data-x="fmy" class="' + (FMY ? "on" : "") + '">أندية لاعيبتي</button></div>' : "") +
      '<div class="cd xc" data-t="جدول الصعوبة">' + head("جدول الصعوبة") + '<div class="fdw"><table class="fdt"><thead><tr><th>النادي</th>' + G.map(function (g) { return "<th>ج" + g + "</th>"; }).join("") + "</tr></thead><tbody>" +
      L.map(function (x) { return "<tr><th><b>" + esc(club(x.t)) + "</b>" + (my[x.t] ? "<small>" + my[x.t].map(esc).join("، ") + "</small>" : "") + "</th>" + G.map(function (g) { var q = x.a.filter(function (f) { return f[0] === g; }); return "<td>" + (q.length ? q.map(function (f) { return '<span class="fc f' + f[3] + '"><b>' + esc(club(f[1])) + "</b><small>" + (f[2] ? "أرضه" : "برّه") + "</small></span>"; }).join("") : '<span class="fc f0">مفيش</span>') + "</td>"; }).join("") + "</tr>"; }).join("") +
      '</tbody></table></div><div class="flg"><span>أسهل</span><i class="f1"></i><i class="f2"></i><i class="f3"></i><i class="f4"></i><i class="f5"></i><span>أصعب</span></div></div><p class="mut xn">مترتبة من الأسهل للأصعب بمتوسط الصعوبة الرسمي من موقع الفانتازي.</p>';
  };

  /* ---------- 5) الأسعار ---------- */
  var PT = "up";
  function dlt(v) { v = Number(v) || 0; return v ? '<span class="bdg ' + (v > 0 ? "g" : "r") + ' n">' + (v > 0 ? "+" : "-") + (Math.abs(v) / 10).toFixed(1) + "</span>" : '<span class="bdg z">ثابت</span>'; }
  R.views.prices = function () {
    if (!S.D) return '<div class="empty">بيحمّل البيانات...</div>';
    var ids = Object.keys(S.D.players), has = ids.some(function (i) { return P(i).dc != null; }), m = me(), own = {};
    if (!has) return '<div class="empty">الصفحة دي محتاجة ملف Stats.gs الجديد.<br>بدّله واعمل Deploy، وبعد أول تحديث للاعيبة الأسعار هتظهر هنا.</div>';
    if (PT === "me" && !m) PT = "up";
    S.D.members.forEach(function (x) { x.picks.forEach(function (a) { own[a[0]] = (own[a[0]] || 0) + 1; }); });
    var up = ids.filter(function (i) { return P(i).dc > 0; }), dn = ids.filter(function (i) { return P(i).dc < 0; }), srt = function (s) { return function (a, b) { return s * (P(b).dc - P(a).dc) || (own[b] || 0) - (own[a] || 0); }; };
    var L = PT === "me" ? m.picks.map(function (a) { return a[0]; }).sort(function (a, b) { return Math.abs(P(b).dc || 0) - Math.abs(P(a).dc || 0) || P(b).price - P(a).price; }) : PT === "up" ? up.sort(srt(1)) : dn.sort(srt(-1));
    var tb = function (k, n) { return '<button data-x="pt:' + k + '" class="' + (PT === k ? "on" : "") + '">' + n + "</button>"; }, t = { me: "أسعار تشكيلتي", up: "لاعيبة سعرهم زاد", dn: "لاعيبة سعرهم نقص" }[PT];
    return '<div class="sg" style="margin-bottom:12px">' + tb("up", "زاد (" + up.length + ")") + tb("dn", "نقص (" + dn.length + ")") + (m ? tb("me", "تشكيلتي") : "") + "</div>" +
      '<div class="cd xc" data-t="' + t + '">' + head(t) + '<div class="xb">' + (L.length ? L.map(function (i) { var p = P(i), s = Number(p.ds) || 0; return '<div class="row act"' + act("p", i) + ">" + av(i, 40) + '<div class="grow"><b>' + esc(p.n) + "</b><small>" + esc(p.club) + '، <span class="n">' + p.price.toFixed(1) + "</span>م، " + (own[i] ? "عند " + own[i] + (own[i] > 10 || own[i] < 3 ? " عضو" : " أعضاء") : "مش عند حد") + (s ? '، من أول الموسم <span class="n">' + (s > 0 ? "+" : "-") + (Math.abs(s) / 10).toFixed(1) + "</span>" : "") + "</small></div>" + dlt(p.dc) + "</div>"; }).join("") : '<p class="mut">مفيش تغيير في الجولة دي لحد دلوقتي</p>') +
      '</div></div><p class="mut xn">التغيير الفعلي من بداية الجولة الحالية، للاعيبة الموجودين في تشكيلات البطولة أو تحويلاتها. مش توقعات.</p>';
  };

  /* ---------- 6) كروت للنشر ---------- */
  var K = { k: "star", bg: "a", a: "", z: "" }, BG = { a: "كحلي", b: "أخضر", c: "بنفسجي", d: "نبيتي" };
  function teams() { return F.teamAgg(F.WM()); }
  function sideOf(v) {
    var id = v.slice(2);
    if (v.charAt(0) === "t") { var t = teams().filter(function (x) { return x.team === id; })[0]; return t && { n: t.team, s: t.n + (t.n > 2 && t.n < 11 ? " أعضاء" : " عضو"), v: r1(t.net), c: t.team }; }
    var m = S.D.members.filter(function (x) { return x.uid === id; })[0]; return m && { n: m.person, s: m.team, v: m.d.net, c: m.team, cap: m.d.eff ? P(m.d.eff.id).n : "" };
  }
  function bestXI() {
    var A = Object.keys(S.D.players).map(function (i) { return { id: Number(i), p: P(i).pos, v: Number(F.pPts(i)) || 0 }; }).sort(function (a, b) { return b.v - a.v || P(b.id).sel - P(a.id).sel; }), C = { GKP: 0, DEF: 0, MID: 0, FWD: 0 }, out = [], MN = { GKP: 1, DEF: 3, MID: 2, FWD: 1 }, MX = { GKP: 1, DEF: 5, MID: 5, FWD: 3 };
    var add = function (x) { C[x.p]++; out.push(x); };
    A.forEach(function (x) { if (C[x.p] < MN[x.p]) add(x); });
    A.forEach(function (x) { if (out.length < 11 && out.indexOf(x) < 0 && C[x.p] < MX[x.p]) add(x); });
    return out;
  }
  function face(id, v, c) { return '<span class="gfc' + (c ? " c" : "") + '">' + av(id, 58) + '<b>' + esc(P(id).n) + '</b><em class="n">' + v + "</em></span>"; }
  function gcard() {
    var T = teams(), M = F.WM().slice().sort(function (a, b) { return b.d.net - a.d.net; }), ti = "", b = ""; if (!M.length) return "";
    if (K.k === "star") {
      var m = M[0], tie = M.filter(function (x) { return x.d.net === m.d.net; }).length - 1, top = m.d.xi.slice().sort(function (x, y) { return (y.pts || 0) * y.mult - (x.pts || 0) * x.mult; }).slice(0, 4); ti = "نجم الجولة " + S.gw;
      b = crest(m.team, 92) + "<h3>" + esc(m.person) + "</h3><p>" + esc(m.team) + (tie ? "، ومعاه " + tie + " بنفس النقاط" : "") + '</p><div class="gbig"><b class="n">' + m.d.net + "</b><span>نقطة</span></div>" + '<div class="gfs">' + top.map(function (x) { return face(x.id, (x.pts || 0) * Math.max(1, x.mult), x.mult >= 2); }).join("") + "</div>";
    } else if (K.k === "team") {
      var t = T[0], ms = t.ms.slice().sort(function (x, y) { return y.d.net - x.d.net; }).slice(0, 4); ti = "تيم الجولة " + S.gw;
      b = crest(t.team, 104) + "<h3>" + esc(t.team) + '</h3><div class="gbig"><b class="n">' + r1(t.net) + "</b><span>نقطة</span></div>" + '<div class="gls">' + ms.map(function (x) { return "<div><span>" + esc(x.person) + '</span><b class="n">' + x.d.net + "</b></div>"; }).join("") + "</div>";
    } else if (K.k === "duel") {
      var p = prof(), my = p && T.some(function (x) { return x.team === p.team; }) ? "t:" + p.team : "t:" + T[0].team; if (!K.a || !sideOf(K.a)) K.a = my; if (!K.z || !sideOf(K.z)) K.z = "t:" + ((T.filter(function (x) { return "t:" + x.team !== K.a; })[0] || T[0]).team);
      var A = sideOf(K.a), Z = sideOf(K.z), g = r1(A.v - Z.v), col = function (x, w) { return '<div class="' + (w ? "w" : "") + '">' + crest(x.c, 78) + "<h4>" + esc(x.n) + "</h4><p>" + esc(x.s) + '</p><b class="n">' + x.v + "</b>" + (x.cap ? "<small>الكابتن " + esc(x.cap) + "</small>" : "") + "</div>"; }; ti = "مواجهة الجولة " + S.gw;
      b = '<div class="gvs">' + col(A, g > 0) + "<i>VS</i>" + col(Z, g < 0) + '</div><div class="gres">' + (g ? esc(g > 0 ? A.n : Z.n) + ' متقدم بفرق <b class="n">' + Math.abs(g) + "</b>" : "متعادلين") + "</div>";
    } else {
      ti = "تشكيلة الجولة " + S.gw; if (!S.D.live) return '<div class="empty">تشكيلة الجولة محتاجة اللايف. دوس "حدّث اللايف" وجرّب تاني.</div>';
      var X = bestXI(); b = '<div class="gxi">' + ["GKP", "DEF", "MID", "FWD"].map(function (q) { return "<div>" + X.filter(function (x) { return x.p === q; }).map(function (x) { return face(x.id, x.v); }).join("") + "</div>"; }).join("") + '</div><p>المجموع <b class="n">' + X.reduce(function (s, x) { return s + x.v; }, 0) + "</b> نقطة، من لاعيبة البطولة</p>";
    }
    return '<div class="gcd k-' + K.k + " g-" + K.bg + '" data-t="' + ti + '"><div class="gt1"><img src="logo.png" alt=""><b>' + ti + '</b></div><div class="gb1">' + b + '</div><div class="gt2">Game Of Fantasy</div></div>';
  }
  function opts(v) {
    var o = function (x, n) { return '<option value="' + esc(x) + '"' + (x === v ? " selected" : "") + ">" + esc(n) + "</option>"; };
    return '<optgroup label="تيمات">' + teams().map(function (t) { return o("t:" + t.team, t.team); }).join("") + '</optgroup><optgroup label="أعضاء">' + S.D.members.slice().sort(function (a, b) { return a.person.localeCompare(b.person, "ar"); }).map(function (m) { return o("m:" + m.uid, m.person + " (" + m.team + ")"); }).join("") + "</optgroup>";
  }
  R.views.cards = function () {
    if (!S.D) return '<div class="empty">بيحمّل البيانات...</div>';
    var c = gcard(); if (!c) return '<div class="empty">مفيش أعضاء بالفلاتر دي</div>';
    return '<div class="chips">' + [["star", "نجم الجولة"], ["team", "تيم الجولة"], ["duel", "مواجهة"], ["xi", "تشكيلة الجولة"]].map(function (x) { return '<button data-x="k:' + x[0] + '" class="' + (K.k === x[0] ? "on" : "") + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      (K.k === "duel" ? '<div class="gsl"><select class="sr" data-xs="a" aria-label="الطرف الأول">' + opts(K.a) + '</select><select class="sr" data-xs="z" aria-label="الطرف التاني">' + opts(K.z) + "</select></div>" : "") +
      '<div class="gwr">' + c + '</div><div class="gbg"><span>اللون</span>' + Object.keys(BG).map(function (k) { return '<button type="button" class="g-' + k + (K.bg === k ? " on" : "") + '" data-x="bg:' + k + '" aria-label="' + BG[k] + '"></button>'; }).join("") + '</div><button type="button" class="btn b1 gsv" data-x="save">احفظ أو شارك الصورة</button>';
  };

  R.tabs.push({ id: "fdr", name: "جدول الصعوبة" }, { id: "prices", name: "تغيّر الأسعار" }, { id: "cards", name: "كروت للنشر" });
  var NM = { fdr: "جدول الصعوبة", prices: "تغيّر الأسعار", cards: "كروت للنشر" }, _t = R.title;
  R.title = function (t) { return NM[t] || (_t ? _t(t) : null); };
  var _c = R.click;
  R.click = function (e) {
    var b = e.target.closest && e.target.closest("[data-x]"); if (!b) return _c ? _c(e) : false;
    var x = b.getAttribute("data-x"), q = x.split(":"), y = window.scrollY, re = function () { F.render(); window.scrollTo(0, y); };
    if (x === "allm") { ALLM = !ALLM; re(); }
    else if (x === "fall" || x === "fmy") { FMY = x === "fmy"; re(); }
    else if (x === "fxre") { FXG = 0; FXE = false; F.render(); }
    else if (x === "save") { var g = $("#view .gcd"); if (g) F.capture(g, g.getAttribute("data-t")); else F.toast("مفيش كارت جاهز"); }
    else if (x === "teamchk") { var m = me(); if (m) F.push("فحص تيم " + m.team, S.D.members.filter(function (z) { return z.team === m.team && z !== m && flagged(z).length; }).map(function (z) { return '<div class="cd"><b class="act"' + act("m", z.uid) + ">" + esc(z.person) + "</b>" + flagRows(z) + "</div>"; }).join(""), "teamchk"); }
    else if (q[0] === "k") { K.k = q[1]; re(); } else if (q[0] === "bg") { K.bg = q[1]; re(); } else if (q[0] === "pt") { PT = q[1]; re(); }
    return true;
  };
  var _h = R.change;
  R.change = function (e) { var s = e.target.getAttribute && e.target.getAttribute("data-xs"); if (s) { K[s] = e.target.value; F.render(); return; } if (_h) _h(e); };
})();

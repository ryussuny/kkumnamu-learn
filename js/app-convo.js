/* 영어 회화 화면 — app.js 가 KN.app 으로 내어 준 도구(화면 그리기·시트·저장)를 받아 쓴다.
   아이: 홈 → 영어 회화(초등·중고등·일상생활 3코스)  /  엄마: 부모 화면 → 엄마 영어 회화(엄마들을 위한 회화)
   녹음·저장·전송 없음. 소리는 브라우저 음성(speechSynthesis en-US)이 있을 때만 나온다. */
(function () {
  var KN = window.KN, A = KN.app, acts = A.acts, views = A.views, cur = A.cur, esc = KN.esc, C = KN.convo, store = KN.store;
  var CHILD_COURSES = ['kid', 'teen', 'life'];
  var STAR = ['', '★', '★★', '★★★'];

  function map() { return cur.cvmom ? KN.pe.active().mom : A.P().convo; }   /* 엄마 회화 별은 부모 영어 프로필에 저장 */
  function stars(m, cid, tid) { return C.topicStars(m, cid, tid); }
  function starLine(s) { return C.MODES.map(function (md) { return '<span class="cvm' + (s[md.id] ? ' on' : '') + '" title="' + esc(md.name) + '">' + esc(md.name) + (s[md.id] ? ' ' + STAR[s[md.id]] : '') + '</span>'; }).join(''); }
  function backAct() { return cur.cvmom ? 'pebackl4' : 'convo'; }
  function headExtra() { return cur.cvmom ? '' : A.pills(A.P()); }

  /* ---- 코스 고르기 (아이) ---- */
  views.convo = function () {
    cur.cvmom = false;
    var p = A.P(), m = p.convo, rec = p.grade <= 6 ? 'kid' : 'teen';
    var h = A.top('영어 회화', 'tohome', A.pills(p)) + '<p class="sm">상황별 짧은 대화를 듣고, 고르고, 순서를 맞추고, 소리 내어 따라 말해 봐요. 녹음은 하지 않아요.</p>';
    if (!KN.canSpeak()) h += '<div class="banner same gap">이 기기에서는 영어 소리가 나오지 않아요. 글자를 읽으며 연습해요.</div>';
    h += CHILD_COURSES.map(function (cid) {
      var c = C.course(cid), n = C.courseDone(m, cid);
      return '<button class="card cvcourse' + (cid === rec ? ' rec' : '') + '" data-act="cvcourse" data-c="' + cid + '"><div class="row between"><b>' + esc(c.name) + '</b>' + (cid === rec ? '<span class="chip warm">내 학년 추천</span>' : '') + '</div><div class="sm">' + esc(c.sub) + '</div><div class="sm">끝낸 주제 ' + n + '/' + c.topics.length + '</div></button>';
    }).join('');
    A.render(h);
  };
  acts.cvcourse = function (t) { cur.cvmom = false; A.go('convocourse', t.getAttribute('data-c')); };
  acts.momconvo = function () { cur.cvmom = true; A.go('convocourse', 'mom'); };

  /* ---- 주제 목록 ---- */
  views.convocourse = function (cid) {
    var c = C.course(cid) || C.course('kid'), m = map();
    cur.cvcid = c.id;
    var h = A.top(c.name, backAct(), headExtra()) + '<p class="sm">' + esc(c.sub) + ' · 끝낸 주제 ' + C.courseDone(m, c.id) + '/' + c.topics.length + ' (네 가지 연습을 한 번씩 하면 주제를 끝내요)</p>';
    h += c.topics.map(function (t, i) {
      return '<button class="card cvtopic' + (C.topicDone(m, c.id, t.id) ? ' done' : '') + '" data-act="cvtopic" data-c="' + c.id + '" data-t="' + t.id + '"><div class="row between"><b>' + (i + 1) + '. ' + esc(t.ko) + '</b>' + (C.topicDone(m, c.id, t.id) ? '<span class="chip">끝냄 ★</span>' : '') + '</div><div class="sm">' + esc(t.en) + '</div><div class="cvms">' + starLine(stars(m, c.id, t.id)) + '</div></button>';
    }).join('');
    A.render(h);
  };
  acts.cvtopic = function (t) { A.go('convotopic', { c: t.getAttribute('data-c'), t: t.getAttribute('data-t') }); };

  /* ---- 주제 하나: 대화 + 네 가지 연습 ---- */
  views.convotopic = function (a) {
    var c = C.course(a.c), t = C.topic(a.c, a.t), m = map(), s = stars(m, a.c, a.t);
    cur.cvtopic = a;
    var h = A.top(t.ko, 'cvcourseback', headExtra()) + '<p class="sm">' + esc(t.en) + '</p>';
    if (KN.canSpeak()) h += '<div class="row gap2"><button class="btn small blue grow" data-act="cvall">대화 전체 듣기</button></div>';
    h += '<div class="dlg gap">' + t.lines.map(function (l, i) {
      return '<div class="bub ' + (i % 2 ? 'b' : 'a') + '"><div class="who">' + (i % 2 ? 'B' : 'A') + '</div><div class="tx"><div class="en">' + esc(l[0]) + '</div><div class="ko">' + esc(l[1]) + '</div></div>' + (KN.canSpeak() ? '<button class="sp" data-act="cvsay" data-i="' + i + '" aria-label="듣기">♪</button>' : '') + '</div>';
    }).join('') + '</div>';
    h += '<h3 class="gap2">연습하기</h3><div class="cvgrid">' + C.MODES.map(function (md) {
      return '<button class="btn cvmode" data-act="cvplay" data-m="' + md.id + '"><b>' + esc(md.name) + '</b><span>' + esc(md.desc) + '</span><i>' + (s[md.id] ? STAR[s[md.id]] : '아직') + '</i></button>';
    }).join('') + '</div>';
    A.render(h);
  };
  acts.cvcourseback = function () { A.go('convocourse', cur.cvcid || (cur.cvtopic && cur.cvtopic.c) || 'kid'); };
  acts.cvback = function () { var r = cur.round && cur.round.convo; if (r) { cur.cvmom = !!r.mom; A.go('convotopic', { c: r.cid, t: r.tid }); } else A.go('home'); };
  acts.cvsay = function (t) { var a = cur.cvtopic, l = C.topic(a.c, a.t).lines[+t.getAttribute('data-i')]; if (l) KN.speak(l[0], 'en-US'); };
  /* 대화 전체 듣기: 한 줄씩 끝나면 다음 줄 */
  acts.cvall = function () {
    var a = cur.cvtopic, lines = C.topic(a.c, a.t).lines, i = 0;
    if (!KN.canSpeak()) return;
    var token = cur.cvtoken = (cur.cvtoken || 0) + 1;
    function next() {
      if (token !== cur.cvtoken || i >= lines.length) return;
      try {
        var u = new SpeechSynthesisUtterance(lines[i][0]); u.lang = 'en-US'; u.rate = 0.85; i++;
        u.onend = function () { setTimeout(next, 250); }; u.onerror = function () { };
        window.speechSynthesis.speak(u);
      } catch (e) { /* 음성을 못 쓰면 조용히 멈춘다 */ }
    }
    try { window.speechSynthesis.cancel(); } catch (e) { return; }
    next();
  };
  acts.cvplay = function (t) {
    var a = cur.cvtopic; cur.cvtoken = (cur.cvtoken || 0) + 1;
    try { if (KN.canSpeak()) window.speechSynthesis.cancel(); } catch (e) { /* 무시 */ }
    if (cur.cvmom && !cur.mom) { cur.mom = KN.newProfile('엄마', 9, 'princess'); cur.mom.voice = true; }
    A.startRound(C.build(a.c, a.t, t.getAttribute('data-m'), KN.seed(), { mom: cur.cvmom }));
  };

  /* ---- 엄마 코스 결과 (엄마의 연습은 아이 기록에 섞지 않는다) ---- */
  views.momresult = function (r) {
    var cv = cur.round.convo, st = C.starsOf(r.rate), md = C.mode(cv.mode), t = C.topic(cv.cid, cv.tid);
    A.render('<div class="center gap"><h1>연습 끝!</h1><div class="bigstars">' + [1, 2, 3].map(function (i) { return KN.ui.star(i <= st); }).join('') + '</div><h2>' + Math.round(r.score) + ' / ' + r.total + ' (' + Math.round(r.rate * 100) + '%)</h2><p class="gap">' + esc(t.ko) + ' · ' + esc(md.name) + '</p><p class="sm">이 연습 기록은 부모 영어 프로필에만 저장돼요. 아이 기록에는 들어가지 않아요.</p></div>' +
      '<div class="gap2"><button class="btn big" data-act="cvagain">한 번 더</button></div><div class="gap"><button class="btn soft" data-act="cvback">주제 보기</button></div>');
    if (st >= 3) KN.fx.celebrate();
  };
  acts.cvagain = function () { var r = cur.round.convo; A.startRound(C.build(r.cid, r.tid, r.mode, KN.seed(), { mom: r.mom })); };
})();

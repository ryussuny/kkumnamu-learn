/* 꿈나무 배움터 — 화면 흐름 */
(function () {
  var KN = window.KN, app = document.getElementById('app'), store = KN.store;
  var cur = { pid: null, view: '', round: null, idx: 0, results: [], restAt: 0, pin: '' };
  var acts = {};
  var clock = null;

  /* ---------- 도구 ---------- */
  function P() {
    if (cur.view === 'round' && cur.round && ((cur.round.convo && cur.round.convo.mom) || cur.round.pe) && cur.mom) return cur.mom;   /* 엄마 회화 연습 중에는 임시 프로필(아이 기록에 안 섞임) */
    return cur.pid ? store.profile(cur.pid) : null;
  }
  function save() { store.save(); }
  function esc(s) { return KN.esc(s); }
  function render(html) { app.innerHTML = html; window.scrollTo(0, 0); }
  function toast(msg) {
    var old = document.getElementById('toast'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'toast'; t.id = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.remove(); }, 2000);
  }
  function sheet(html, bind) {
    closeSheet();
    var s = document.createElement('div'); s.className = 'shade'; s.id = 'shade';
    s.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(s);
    s.addEventListener('click', function (e) {
      if (e.target === s && s.getAttribute('data-lock') !== '1') return closeSheet();
      var t = e.target.closest && e.target.closest('[data-sa]'); if (t && sheetActs[t.getAttribute('data-sa')]) sheetActs[t.getAttribute('data-sa')](t, e);
    });
    if (bind) bind(s);
    return s;
  }
  function closeSheet() { var s = document.getElementById('shade'); if (s) s.remove(); }
  var sheetActs = {};
  function confirmSheet(title, body, okLabel, onOk, danger) {
    sheet('<h2>' + esc(title) + '</h2><p class="gap">' + body + '</p><div class="row gap2"><button class="btn soft grow" data-sa="no">취소</button><button class="btn ' + (danger ? 'danger' : 'green') + ' grow" data-sa="yes">' + esc(okLabel) + '</button></div>');
    sheetActs.no = closeSheet;
    sheetActs.yes = function () { closeSheet(); onOk(); };
  }
  function go(view, arg) {
    stopClock();
    closeSheet();
    var tt = document.getElementById('toast'); if (tt) tt.remove();   /* 화면이 바뀌면 안내 글도 지움 */
    if (cur.mu) { cur.mu.destroy(); cur.mu = null; }
    if (cur.sp) { cur.sp.stop(); cur.sp = null; }
    cur.view = view; cur.va = arg;
    app.className = (/^pe/.test(view) || (cur.cvmom && /^(convo|momresult)/.test(view))) ? 'adult' : '';   /* 부모 영어: 어른용 큰 글씨 */
    if (view === 'home' || view === 'profiles' || view === 'parent') cur.cvmom = false;
    (views[view] || views.profiles)(arg);
  }
  function nodeLabel(n) { var u = KN.unit(n.unit); return u.name + (u.tiers > 1 ? ' ' + n.tier + '단계' : ''); }
  function top(title, back, extra) {
    return '<div class="top">' + (back ? '<button class="back" data-act="' + back + '" aria-label="뒤로">‹</button>' : '') + '<h2>' + esc(title) + '</h2>' + (extra || '') + '</div>';
  }
  function pills(p) {
    return '<span class="pill"><i class="star"></i>' + p.stars + '</span><span class="pill"><i class="coin"></i>' + p.coins + '</span>';
  }
  function pgrade(g) { return KN.gradeName(g); }
  function ageNote(p) { return KN.gradeName(p.grade); }

  /* ---------- 시간 (하루 권장 시간) ---------- */
  function startClock() {
    if (clock) return;
    clock = setInterval(function () {
      var p = P(); if (!p || document.hidden || document.getElementById('shade')) return;
      var sec = KN.engine.tick(p, 1);
      var ck = KN.prizes.checkStamp(p); if (ck) stampToast(ck);
      if (sec % 15 === 0) save();
      var lim = (p.limitMin || 30) * 60 + (cur.restExtra || 0);   /* '10분만 더' 를 고르면 그만큼 뒤로 미룸 */
      if (sec >= lim) restSheet(p, sec);
    }, 1000);
  }
  function stopClock() { if (clock) { clearInterval(clock); clock = null; } var p = P(); if (p) save(); }
  function restSheet(p, sec) {
    var min = Math.round(sec / 60);
    sheet('<h2>오늘 ' + min + '분 공부했어요</h2><p class="gap">눈과 몸을 잠깐 쉬게 해 주세요. 물도 한 잔 마시고, 창밖도 바라보고, 몸도 쭉 펴 봐요. 쉬고 나서 다시 만나요.</p>' +
      '<div class="row gap2"><button class="btn soft grow" data-sa="more">10분만 더</button><button class="btn green grow" data-sa="rest">쉬러 갈게요</button></div>');
    sheetActs.more = function () { cur.restExtra = sec + 600 - (p.limitMin || 30) * 60; closeSheet(); };
    sheetActs.rest = function () { cur.restExtra = 0; go('profiles'); };
  }

  /* ---------- 화면들 ---------- */
  var views = {};

  views.start = function () {
    var s = store.get(), np = (s.settings.parents || []).length;   /* 부모 프로필(부모 영어)도 첫 화면에 나온다 */
    if (!s.profiles.length && !np) return go('welcome');
    if (s.profiles.length === 1 && !np) { cur.pid = s.profiles[0].id; s.last = cur.pid; return go('home'); }   /* 아이가 한 명이면 바로 그 아이 홈 */
    go('profiles');
  };

  views.welcome = function () {
    render('<div class="center gap2"><h1>꿈나무 배움터</h1><p class="gap">초등 1학년부터 중학교 3학년까지,<br>숫자 탐험대·영어 모험·말글 놀이터·<br>말씀 보물찾기·반짝 두뇌 게임에<br>음악과 그림 놀이까지 있는 앱이에요.</p>' +
      '<div class="gap2"><button class="btn big" data-act="begin">시작하기</button></div>' +
      '<p class="sm gap2">별명만 써요. 사진·녹음·실명은 받지 않고,<br>기록은 이 기기 안에만 저장돼요.</p></div>');
  };
  acts.begin = function () { go('newprofile', { first: true }); };

  /* PIN 입력 화면 (confirm:true 이면 두 번 입력해 맞는지 확인) */
  function pinScreen(o) {
    var val = '', first = null;
    function draw(msg, shake) {
      render((o.back ? top('', o.back) : '') + '<div class="center gap2"><h2>' + esc(first ? '한 번 더 눌러 주세요' : o.title) + '</h2>' + (o.note && !first ? '<p class="sm">' + esc(o.note) + '</p>' : '') +
        '<div class="pins' + (shake ? ' shake' : '') + '" aria-label="입력한 자릿수">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i < val.length ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        '<p class="sm" style="min-height:24px">' + esc(msg || '') + '</p>' +
        '<div class="keypad gap">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(function (k) { return k === '' ? '<span></span>' : '<button data-act="pk" data-k="' + k + '">' + k + '</button>'; }).join('') + '</div>' +
        (o.check ? '<p class="sm gap2">비밀번호를 잊으셨다면: 이 기기의 앱 데이터를 지우면 처음부터 다시 시작할 수 있어요. 기록도 함께 지워지니 평소에 부모 화면에서 백업을 해 두세요.</p>' : '') + '</div>');
    }
    acts.pk = function (t) {
      var k = t.getAttribute('data-k');
      if (k === '⌫') val = val.slice(0, -1); else if (val.length < 4) val += k;
      if (val.length < 4) return draw();
      if (o.confirm) {
        if (!first) { first = val; val = ''; return draw('같은 번호를 한 번 더 눌러요.'); }
        if (first !== val) { first = null; val = ''; return draw('두 번호가 달라요. 처음부터 다시 해 봐요.', true); }
        return o.ok(val);
      }
      if (o.check(val)) return o.ok(val);
      val = ''; draw('번호가 달라요.', true);
    };
    draw();
  }

  views.profiles = function () {
    cur.pid = null; cur.restAt = 0; cur.restExtra = 0;
    var s = store.get(), ps = s.settings.parents || [];
    var html = '<div class="center gap"><h1>누가 공부할까요?</h1></div>';
    if (!s.profiles.length) html += '<div class="card gap2 center"><p>아직 아이 프로필이 없어요.</p><div class="gap"><button class="btn big" data-act="begin">프로필 만들기</button></div></div>';
    if (s.profiles.length || ps.length) html += '<div class="pgrid gap2">' + s.profiles.map(function (p) {
      return '<button class="pbtn" data-act="pick" data-id="' + p.id + '">' + KN.ui.avatar(p, 'lg') + '<span>' + esc(p.name) + '</span><small>' + pgrade(p.grade) + ' · 레벨 ' + KN.rewards.level(p.xp) + '</small><small>별 ' + p.stars + ' · 코인 ' + p.coins + '</small></button>';
    }).join('') + ps.map(function (p) {   /* 어른 프로필: 캐릭터 대신 동그라미, "어른용" 표시. 눌러서 부모 영어로 (비밀번호 없음) */
      return '<button class="pbtn padult" data-act="pefirst" data-id="' + esc(p.id) + '"><span class="padv" aria-hidden="true">부모</span><span>' + esc(p.name) + '</span><small>어른용 · 부모 영어</small></button>';
    }).join('') + '</div>';
    if (s.profiles.length > 1) html += '<p class="sm center gap2">한 기기를 함께 써도 별·코인·스티커·단계 기록은 친구마다 따로 쌓여요.</p>';
    html += '<div class="gap2 center"><button class="btn soft" data-act="parent">부모 메뉴 (친구 추가·기록 관리)</button></div>';
    render(html);
  };
  acts.pick = function (t) { cur.pid = t.getAttribute('data-id'); store.get().last = cur.pid; go('home'); };
  acts.parent = function () {
    /* 부모 비밀번호는 처음 부모 화면에 들어갈 때 정한다 */
    if (!store.get().pin) return pinScreen({ title: '부모 비밀번호 4자리를 정해 주세요', note: '아이가 기록·설정을 못 바꾸게 비밀번호를 정해요.', confirm: true, back: 'toprofiles', ok: function (pin) { store.get().pin = KN.hash(pin); save(); go('parent'); toast('비밀번호를 정했어요.'); } });
    pinScreen({ title: '부모 비밀번호를 눌러 주세요', back: 'toprofiles', check: function (v) { return KN.hash(v) === store.get().pin; }, ok: function () { go('parent'); } }); };
  acts.toprofiles = function () { go('profiles'); };

  views.home = function () {
    var p = P(); if (!p) return go('profiles');
    var pr = KN.rewards.progress(p.xp), due = KN.engine.dueWrong(p).length;
    var h = '<div class="top"><button class="back" data-act="toprofiles" aria-label="프로필 바꾸기">‹</button><button class="chip pwho" data-act="toprofiles">다른 친구로 바꾸기</button><div class="grow"></div>' + pills(p) + '</div>';
    h += '<div class="row" style="gap:14px">' + KN.ui.avatar(p, 'lg') + '<div class="grow"><h1>' + esc(p.name) + '</h1><div class="sm">' + pgrade(p.grade) + ' · 레벨 ' + pr.lv + ' <button class="chip pwho" data-act="myedit" aria-label="이름·학년·캐릭터 바꾸기">바꾸기</button></div><div class="lvbar gap"><span style="width:' + Math.round(100 * pr.cur / pr.need) + '%"></span></div><div class="sm">다음 레벨까지 ' + (pr.need - pr.cur) + '</div></div></div>';
    h += '<div class="bubble">' + esc(KN.say(p.char, 'hi', p.name, new Date().getDate() + p.rounds.length)) + '</div>';
    var streak = p.streak && p.streak.last === KN.today() ? p.streak.n : (p.streak && p.streak.last && KN.dayDiff(p.streak.last, KN.today()) === 1 ? p.streak.n : 0);
    if (store.recovered) h += '<div class="banner same gap">저장된 기록이 깨져 있어서 새로 시작했어요. 깨진 원본은 이 기기에 따로 남겨 두었어요. 부모님께 알려 주세요.</div>';
    if (store.saveFailed) h += '<div class="banner same gap">이 브라우저에서는 기록을 저장할 수 없어요. (사생활 보호 모드이거나 저장 공간이 가득 찼을 수 있어요) 부모 화면에서 백업 파일을 자주 저장해 주세요.</div>';
    h += '<div class="row gap wrap"><span class="chip warm">' + (streak ? streak + '일째 공부 중' : '오늘 첫 공부를 시작해 봐요') + '</span><span class="chip">오늘 ' + KN.summary.todayMin(p) + '분 / 권장 ' + (p.limitMin || 30) + '분</span></div>';
    var gp = KN.days.progress(p), gw = Math.min(100, Math.round(100 * Math.max(gp.plays / gp.goalPlays, gp.min / gp.goalMin)));
    h += '<div class="card goalc gap"><div class="row between"><div><b>' + KN.days.dateLabel(KN.today()) + '</b><div class="sm" id="goaltx">오늘의 목표 · ' + (gp.plays > gp.goalPlays ? gp.plays + '판 (목표 ' + gp.goalPlays + '판)' : '판 ' + gp.plays + '/' + gp.goalPlays) + ' · ' + gp.min + '분 / ' + gp.goalMin + '분</div></div>' +
      '<div class="stamp' + (gp.done ? ' on' : '') + '" aria-label="' + (gp.done ? '오늘 도장을 받았어요' : '아직 도장이 없어요') + '">' + (gp.done ? '★<small>도장</small>' : '<small>도장 칸</small>') + '</div></div>' +
      '<div class="gbar"><span style="width:' + gw + '%"></span></div><div class="sm">' + (gp.done ? '오늘 목표를 채웠어요! 도장을 받았어요.' : gp.goalPlays + '판을 하거나 ' + gp.goalMin + '분을 채우면 도장을 받아요.') + '</div></div>';
    h += weekCard(p);
    h += giftCard(p);
    KN.prizes.checkPromises(p);
    p.promises.filter(function (x) { return !x.given; }).forEach(function (pr) { h += promiseCard(p, pr); });
    h += '<div class="sgrid gap2">' + KN.subjects.map(function (s, i) {
      var L = KN.ladder(s.id); if (!L.length) return '';
      var n = KN.engine.node(p, s.id), u = KN.unit(n.unit);
      return '<button class="sbtn' + (i === 4 ? ' wide' : '') + '" style="background:' + s.color + ';--c:' + s.dark + '" data-act="subj" data-s="' + s.id + '"><span class="g">' + s.glyph + '</span><div><b>' + s.fun + '</b><br><span>' + (s.id === 'brain' ? '' : KN.gradeRange(u) + ' · ') + esc(u.name) + (u.tiers > 1 ? ' ' + n.tier + '단계' : '') + '</span></div></button>';
    }).join('') + KN.activities.map(function (a) {
      return '<button class="sbtn" style="background:' + a.color + ';--c:' + a.dark + '" data-act="' + a.id + 'room" data-s="' + a.id + '"><span class="g">' + a.glyph + '</span><div><b>' + a.fun + '</b><br><span>' + (a.id === 'music' ? '건반 · 따라 치기 · 내 노래' : '그림판 · 색칠 놀이') + '</span></div></button>';
    }).join('') + '</div>';
    h += '<div class="row gap2 wrap"><button class="btn soft grow" data-act="review">다시 보기 (' + p.wrong.length + (due ? ', 오늘 ' + due : '') + ')</button><button class="btn soft grow" data-act="closet">꾸미기</button><button class="btn soft grow" data-act="badges">배지 ' + p.badges.length + '</button></div>';
    h += '<div class="row gap wrap"><button class="btn soft grow" data-act="convo">영어 회화</button><button class="btn soft grow" data-act="rewards">보상 안내·내역</button></div>';
    h += '<div class="row gap wrap"><button class="btn soft grow" data-act="stickers">스티커 책 ' + p.stickers.length + '/' + KN.stickers.length + '</button><button class="btn soft grow" data-act="archive">기록 보관함</button></div>';
    render(h);
  };
  acts.subj = function (t) { go('subject', t.getAttribute('data-s')); };
  acts.convo = function () { go('convo'); };

  views.subject = function (sid) {
    var p = P(), s = KN.subject(sid), L = KN.ladder(sid), pos = KN.engine.pos(p, sid), here = L[pos];
    cur.subj = sid;
    var h = top(s.fun, 'tohome', pills(p));
    h += '<div class="card" style="--c:' + s.dark + '"><div class="sm">지금 단계</div><h2>' + esc(nodeLabel(here)) + '</h2><div class="sm">' + KN.gradeRange(KN.unit(here.unit)) + '</div><div class="gap"><button class="btn big" style="background:' + s.dark + '" data-act="play" data-i="' + pos + '">이어서 하기</button></div></div>';
    if (sid !== 'brain') {   /* 과목마다 수준을 따로 정한다(다른 과목·기록·별은 그대로) */
      h += '<div class="card gap"><b>' + esc(s.name) + ' 수준 정하기</b><div class="sm">이 과목만 따로 정해요. 다른 과목은 그대로예요. 언제든 다시 바꿀 수 있고 기록·별은 지워지지 않아요.</div><div class="chips gap">' +
        [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (g) { return '<button class="gchip' + (here && KN.unit(here.unit).grade === g ? ' on' : '') + '" data-act="slv" data-g="' + g + '" aria-label="' + esc(s.name) + ' ' + pgrade(g) + ' 수준">' + pgrade(g) + '</button>'; }).join('') + '</div></div>';
    }
    h += sid === 'brain' ? '<p class="sm gap">게임을 연습하면 그 게임이 점점 쉬워질 수 있어요. 85% 이상이면 다음 단계, 40% 이하면 한 단계 쉬운 곳으로 가요. 아무 게임이나 골라서 해도 좋아요.</p>' : '<p class="sm gap">한 판은 10문제예요. 85% 이상 맞히면 다음 단계, 40% 이하면 한 단계 쉬운 곳으로 가요. 아래에서 아무 단원이나 골라 앞 학년 복습이나 다음 학년 도전을 해도 좋아요.</p>';
    var lastG = null;
    var seen = {};
    L.forEach(function (n) {
      var u = KN.unit(n.unit);
      if (!seen[u.id]) {
        seen[u.id] = 1;
        var g = KN.gradeRange(u);
        if (g !== lastG) { h += '<div class="gh">' + g + '</div>'; lastG = g; }
        h += '<div class="unit' + (here.unit === u.id ? ' here' : '') + '" style="--c:' + s.dark + '"><div class="row between"><div class="t">' + esc(u.name) + '</div>' + (u.domain ? '<span class="chip">' + esc(u.domain) + '</span>' : '') + '</div><div class="d">' + esc(u.desc || '') + '</div><div class="tiers">';
        for (var t = 1; t <= u.tiers; t++) {
          var node = L.filter(function (x) { return x.unit === u.id && x.tier === t; })[0], st = p.nodes[KN.nodeKey(node)];
          h += '<button class="tier' + (here.i === node.i ? ' cur' : '') + '" data-act="play" data-i="' + node.i + '">' + (u.tiers > 1 ? t + '단계 ' : '시작 ') + KN.ui.smallStars(st ? st.stars : 0) + '</button>';
        }
        h += '</div></div>';
      }
    });
    render(h);
  };
  acts.tohome = function () { go('home'); };
  acts.slv = function (t) {
    var p = P(), sid = cur.subj, g = Math.round(Number(t.getAttribute('data-g')));
    if (!p || !KN.subject(sid) || sid === 'brain' || !(g >= 1 && g <= 9)) return;
    p.pos[sid] = KN.startIndex(sid, g); save();
    go('subject', sid); toast(KN.subject(sid).name + ' 수준을 ' + pgrade(g) + '(으)로 바꿨어요.');
  };
  acts.play = function (t) {
    var p = P(), L = KN.ladder(cur.subj), node = L[+t.getAttribute('data-i')];
    var round = KN.engine.build(p, node, KN.seed());
    startRound(round);
  };
  acts.review = function () { go('review'); };
  views.review = function () {
    var p = P(), t = KN.today(), due = KN.engine.dueWrong(p).length;
    var h = top('다시 보기', 'tohome', pills(p));
    if (!p.wrong.length) { render(h + '<div class="card center gap"><p>다시 볼 문제가 아직 없어요.<br>틀린 문제가 생기면 여기에 모여요. 1일, 3일, 7일 뒤에 다시 나오고, 세 번 맞히면 목록에서 졸업해요.</p></div>'); return; }
    h += '<div class="card"><b>틀렸던 문제 ' + p.wrong.length + '개</b><div class="sm">오늘 다시 볼 차례: ' + due + '개 · 틀린 문제는 1일, 3일, 7일 간격으로 다시 나와요.</div><div class="gap"><button class="btn big green" data-act="startreview">지금 복습하기 (최대 10문제)</button></div></div>';
    var list = p.wrong.slice().sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
    h += list.slice(0, 40).map(function (w) {
      var u = KN.unit(w.unit), q = w.q;
      var when = w.due <= t ? '오늘 복습' : (KN.dayDiff(t, w.due) + '일 뒤');
      return '<details class="wl"><summary>' + KN.rich(String(q.prompt).split('\n').slice(-1)[0].slice(0, 70)) + '<div class="meta">' + esc(KN.funName(w.subj)) + ' · ' + esc(u ? u.name : '') + ' · ' + when + ' · 상자 ' + w.box + '/3</div></summary><div class="ans"><b>정답: ' + KN.showAns(q.answer) + '</b>' + (q.explain ? '<div class="sm">' + KN.rich(q.explain) + '</div>' : '') + '</div></details>';
    }).join('');
    render(h);
  };
  acts.startreview = function () { var p = P(); startRound(KN.engine.buildReview(p, KN.seed())); };

  /* ---------- 한 판 ---------- */
  function startRound(round) {
    cur.round = round; cur.idx = 0; cur.results = []; cur.view = 'round'; closeSheet();
    var tt = document.getElementById('toast'); if (tt) tt.remove();
    app.className = round.pe || (round.convo && round.convo.mom) ? 'adult' : '';
    if (!(round.convo && round.convo.mom) && !round.pe) startClock();
    showQ();
  }
  function dotsHtml() {
    var r = cur.round, h = '<div class="dots" aria-label="진행">';
    for (var i = 0; i < r.items.length; i++) h += '<i class="' + (i < cur.results.length ? (cur.results[i].score >= 0.85 ? 'ok' : 'no') : (i === cur.idx ? 'now' : '')) + '"></i>';
    return h + '</div>';
  }
  /* 성경 본문 출처 표기(판에 따라 자동으로 바뀜 — bible-verses.js 의 KN.bibleCredit) */
  function creditHtml(sid) {
    return sid === 'bible' && KN.bibleCredit && KN.hasBibleText() ? '<div class="credit">' + esc(KN.bibleCredit) + '</div>' : '';
  }
  function showQ() {
    var p = P(), r = cur.round, it = r.items[cur.idx], q = it.q;
    var sid = q.subj || r.unit.subj, sub = KN.subject(sid) || KN.subject('math');
    var tag = r.node ? nodeLabel(r.node) : r.pe ? KN.pe.tagOf(r, it) : r.convo ? '영어 회화 · ' + KN.convo.mode(r.convo.mode).name : '다시 보기';
    if (it.review === 'mix') tag += ' · 앞 단계 복습';
    else if (it.review) tag += ' · 틀렸던 문제';
    var hearBtn = '';
    if (q.say && KN.canSpeak()) hearBtn = '<button class="btn small blue hear" data-act="hear">' + (q.sayLabel || '소리 듣기') + '</button>';
    else if (p.voice && KN.canSpeak() && !q.say && ['choice', 'num', 'order'].indexOf(q.kind) >= 0) hearBtn = '<button class="btn small soft hear" data-act="hear">문제 읽어 주기</button>';
    render('<div class="qtop"><button class="back" data-act="quit" aria-label="그만하기">×</button>' + dotsHtml() + '<span class="sm">' + (cur.idx + 1) + '/' + r.items.length + '</span></div>' +
      '<div class="qcard" style="--c:' + sub.dark + '"><div class="tag">' + esc(tag) + '</div><div class="prompt" id="prompt">' + KN.rich(q.prompt) + '</div>' + KN.ui.visual(q.visual) + hearBtn + '</div>' + creditHtml(sid) +
      '<div id="ansWrap"></div><div id="fb"></div>');
    var host = document.createElement('div'); host.id = 'ans';
    document.getElementById('ansWrap').appendChild(host);
    var fn = KN.qui[q.kind];
    if (!fn) { host.textContent = '이 문제 형식을 아직 지원하지 않아요: ' + q.kind; return; }
    fn(host, q, { grade: p.grade, color: sub.dark, subj: sid, profile: p }, function (res) { answered(q, res); });
  }
  acts.hear = function () {
    var q = cur.round.items[cur.idx].q;
    if (q.say) KN.speak(q.say.text, q.say.lang || 'en-US'); else KN.speak(KN.speakable(q), 'ko-KR');
  };
  acts.quit = function () {
    confirmSheet('그만할까요?', '지금까지 푼 내용은 기록되지 않아요.', '그만하기', function () {
      if (cur.round && cur.round.pe) return acts.peback();
      if (cur.round && cur.round.convo) return acts.cvback();
      go(cur.round && cur.round.node ? 'subject' : 'home', cur.round && cur.round.node ? cur.round.node.subj : undefined);
    }, true);
  };
  function answered(q, res) {
    cur.results.push(res);
    var ok = res.score >= 0.999;
    var fb = document.getElementById('fb'), last = cur.idx === cur.round.items.length - 1;
    var run = 0; for (var i = cur.results.length - 1; i >= 0 && cur.results[i].score >= 0.999; i--) run++;
    var praise;
    if (ok) praise = (run >= 3 && run % 3 === 0) ? pick(KN.rewards.praiseStreak, cur.idx) : pick(KN.rewards.praiseRight, cur.idx);
    else praise = pick(KN.rewards.praiseWrong, cur.idx);
    if (cur.round.pe) praise = '';   /* 부모 영어는 어른 말투: 칭찬 문구 없이 맞고 틀림만 */
    var body = ok ? '<b>맞았어요!</b>' + esc(praise) + (q.explain ? '<div class="qexplain">' + KN.rich(q.explain) + '</div>' : '')
      : '<b>아쉬워요. 정답은 ' + (q.kind === 'num' || q.kind === 'choice' || q.kind === 'order' ? KN.showAns(q.answer) : esc(q.answerText || '')) + '</b>' + esc(praise) + (q.explain ? '<div class="qexplain">' + KN.rich(q.explain) + '</div>' : '');
    var good = ok;
    if (res.title) { good = res.score >= 0.6; body = '<b>' + esc(res.title) + '</b>' + (res.text ? esc(res.text) : ''); }
    fb.innerHTML = '<div class="fb ' + (good ? 'ok' : 'no') + '" role="status">' + body + '</div><div class="gap"><button class="btn big" data-act="next">' + (last ? '결과 보기' : '다음 문제') + '</button></div>';
    var dots = document.querySelector('.dots'); if (dots) dots.outerHTML = dotsHtml();
    if (fb.scrollIntoView) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function pick(arr, i) { return arr[(i * 7 + cur.results.length) % arr.length]; }
  acts.next = function () {
    if (cur.idx < cur.round.items.length - 1) { cur.idx++; showQ(); return; }
    var cv = cur.round.convo;
    if (cur.round.pe) { var pp = KN.pe.active(), psum = KN.pe.finish(pp, cur.round, cur.results); save(); return go('peresult', psum); }
    if (cv && cv.mom) {            /* 엄마 코스: 아이 기록·보상 없이 설정에만 별을 남긴다 */
      var sc = 0; cur.results.forEach(function (x) { sc += x.score; });
      var rate = cur.results.length ? sc / cur.results.length : 0;
      KN.convo.record(KN.pe.active().mom, cv.cid, cv.tid, cv.mode, KN.convo.starsOf(rate)); save();
      return go('momresult', { rate: rate, score: sc, total: cur.results.length });
    }
    var p = P(), sum = KN.engine.finish(p, cur.round, cur.results);
    if (cv) KN.convo.record(p.convo, cv.cid, cv.tid, cv.mode, sum.stars);
    save(); go('result', sum);
  };

  views.result = function (sum) {
    var p = P(), r = cur.round, node = r.node, h = '';
    var pct = Math.round(sum.rate * 100);
    h += '<div class="center gap"><h1>' + (r.node ? '한 판 끝!' : r.convo ? '회화 연습 끝!' : '다시 보기 끝!') + '</h1><div class="bigstars">' + [1, 2, 3].map(function (i) { return KN.ui.star(i <= sum.stars); }).join('') + '</div>' +
      '<h2>' + Math.round(sum.score) + ' / ' + sum.total + ' 맞혔어요 (' + pct + '%)</h2><p class="gap">' + esc(KN.rewards.praiseEnd(sum.rate)) + '</p><div class="row gap" style="justify-content:center">' + KN.ui.avatar(p, 'sm') + '<div class="bubble" style="margin:0;text-align:left">' + esc(KN.say(p.char, sum.rate >= 0.6 ? 'great' : 'retry', p.name, p.rounds.length)) + '</div></div></div>';
    h += '<div class="stat3"><div><b>+' + sum.coins + '</b><span>코인</span></div><div><b>+' + sum.xp + '</b><span>경험치</span></div><div><b>' + sum.streak + '일</b><span>연속 공부</span></div></div>';
    h += '<p class="sm center gap">코인 = 맞힌 ' + Math.round(sum.score) + '개 + 별 ' + sum.stars + '개×2 · 경험치 = 맞힌 ' + Math.round(sum.score) + '개 + 별 ' + sum.stars + '개×10 · <button class="chip pwho" data-act="rewards">보상 안내 보기</button></p>';
    if (node) {
      var L = KN.ladder(node.subj);
      if (sum.moved > 0) h += '<div class="banner up">다음 단계로 올라갔어요! → ' + esc(nodeLabel(L[sum.newPos])) + '</div>';
      else if (sum.moved < 0) h += '<div class="banner down">한 단계 쉬운 곳에서 다져 봐요 → ' + esc(nodeLabel(L[sum.newPos])) + '</div>';
      else h += '<div class="banner same">이 단계에서 한 번 더 연습해 봐요. 85% 이상 맞히면 다음 단계로 올라가요. 다른 단원은 언제든 골라서 해도 돼요.</div>';
    }
    var cel = sum.stars >= 3 || sum.stamp || sum.levelUp || sum.newBadges.length || sum.stickers.length || sum.promises.length;
    if (cel) h += '<div class="celeb" id="celeb">' + esc(sum.stamp ? '오늘 목표를 채웠어요! 꾸준히 해냈어요.' : sum.stars >= 3 ? '별 3개! 끝까지 집중해서 풀었어요.' : sum.levelUp ? '레벨이 올랐어요! 차근차근 쌓아 온 덕분이에요.' : sum.promises.length ? '약속을 채웠어요! 정말 꾸준했어요.' : '새로 받은 게 있어요! 열심히 한 덕분이에요.') + '</div>';
    sum.stickers.forEach(function (s) { h += '<div class="newstk">' + KN.stickerSvg(s.id, 64) + '<div><b>새 스티커!</b><div>' + esc(s.name) + '</div><div class="sm">스티커 책에 붙였어요.</div></div></div>'; });
    if (sum.stamp) h += '<div class="banner lv">오늘 목표를 채웠어요! 도장을 받았어요 ★</div>';
    if (sum.stamp && sum.giftReady) h += '<div class="banner up">선물 상자를 열 수 있어요! <button class="btn small green" style="margin-left:8px" data-act="giftopen">열어 보기</button></div>';
    sum.promises.forEach(function (pr) { h += '<div class="banner lv">약속을 채웠어요: ' + esc(KN.prizes.promiseText(pr)) + ' <button class="btn small green" style="margin-left:8px" data-act="pshow" data-id="' + pr.id + '">엄마·아빠에게 보여 주기</button></div>'; });
    if (sum.graduated) h += '<div class="banner up">다시 맞힌 문제가 ' + sum.graduated + '개 있어요. 틀렸던 문제를 이겨냈어요!</div>';
    if (sum.levelUp) h += '<div class="banner lv">캐릭터가 레벨 ' + sum.levelUp + ' 이 되었어요! 꾸미기 상점을 확인해 보세요.</div>';
    sum.newBadges.forEach(function (b) { h += '<div class="badge"><div class="bm">★</div><div><b>새 배지: ' + esc(b.name) + '</b><div class="sm">' + esc(b.desc) + '</div></div></div>'; });
    var wrongN = cur.results.filter(function (x, i) { return x.score < 0.999 && !r.items[i].q.noReview; }).length;
    if (wrongN) h += '<p class="sm gap">틀린 문제 ' + wrongN + '개는 내일부터 1일, 3일, 7일 간격으로 다시 나와요.</p>';
    h += '<div class="gap"><button class="btn soft" data-act="sharetoday">엄마·아빠에게 오늘 공부 보내기</button></div>';
    h += '<div class="gap2"><button class="btn big" data-act="again">' + (node ? '한 판 더' : r.convo ? '한 번 더' : '홈으로') + '</button></div><div class="row gap"><button class="btn soft grow" data-act="' + (node ? 'tosubj' : r.convo ? 'cvback' : 'tohome') + '">' + (node ? '단원 보기' : r.convo ? '주제 보기' : '홈') + '</button>' + (node ? '<button class="btn soft grow" data-act="tohome">홈으로</button>' : '') + '</div>';
    render(h);
    if (cel) KN.fx.celebrate();
  };
  acts.again = function () {
    var p = P(), r = cur.round;
    if (r.convo) return startRound(KN.convo.build(r.convo.cid, r.convo.tid, r.convo.mode, KN.seed(), { mom: r.convo.mom }));
    if (!r.node) return go('home');
    var node = KN.engine.node(p, r.node.subj);
    startRound(KN.engine.build(p, node, KN.seed()));
  };
  acts.tosubj = function () { go('subject', cur.round.node.subj); };

  /* ---------- 꾸미기 · 배지 ---------- */
  views.closet = function () {
    var p = P(), R = KN.rewards, lv = R.level(p.xp);
    var h = top('꾸미기', 'tohome', pills(p)) + '<div class="center gap2">' + KN.ui.avatar(p, 'lg') + '<p class="sm gap">레벨 ' + lv + ' · 코인으로 꾸미기를 살 수 있어요.</p></div>';
    function items(list, kind) {
      return '<div class="shop">' + (kind !== 'bg' ? '<button class="item' + (!p.deco[kind] ? ' on' : '') + '" data-act="equip" data-k="' + kind + '" data-id=""><span class="sm">없음</span></button>' : '') + list.map(function (d) {
        var own = p.owned.indexOf(d.id) >= 0, on = p.deco[kind] === d.id, locked = !own && (d.gift || lv < d.lv);
        var vis = kind === 'bg' ? '<span class="sw" style="background:' + d.css + '"></span>' : kind === 'pet' ? '<span class="ps">' + KN.ui.petSvg(d.id) + '</span>' : '<span class="hs">' + KN.ui.hatSvg(d.id).replace('class="hat"', 'width="46" height="30"') + '</span>';
        return '<button class="item' + (on ? ' on' : '') + (locked ? ' lock' : '') + '" data-act="equip" data-k="' + kind + '" data-id="' + d.id + '">' + vis + '<span>' + esc(d.name) + '</span><span class="sm">' + (own ? (on ? '쓰는 중' : '가짐') : (d.gift ? '선물 상자 전용' : locked ? 'Lv ' + d.lv : d.price + ' 코인')) + '</span></button>';
      }).join('') + '</div>';
    }
    h += '<h3 class="gap2">배경</h3><div class="gap">' + items(R.decor.bg, 'bg') + '</div><h3 class="gap2">모자·장식</h3><div class="gap">' + items(R.decor.hat, 'hat') + '</div><h3 class="gap2">펫 친구</h3><div class="gap">' + items(R.decor.pet, 'pet') + '</div>';
    render(h);
  };
  acts.closet = function () { go('closet'); };
  acts.equip = function (t) {
    var p = P(), k = t.getAttribute('data-k'), id = t.getAttribute('data-id');
    if (k !== 'bg' && id === '') { p.deco[k] = null; save(); return go('closet'); }
    if (p.owned.indexOf(id) < 0) {
      var why = KN.rewards.canBuy(p, id); if (why) return toast(why);
      var d = KN.rewards.findDecor(id);
      if (d.price === 0) { p.owned.push(id); p.deco[k] = id; save(); return go('closet'); }   /* 값이 없는 꾸미기는 바로 쓴다 */
      return confirmSheet(d.name + ' 살까요?', '코인 ' + d.price + '개를 써요.', '살래요', function () { KN.rewards.buy(p, id); p.deco[k] = id; save(); go('closet'); });
    }
    p.deco[k] = (k !== 'bg' && p.deco[k] === id) ? null : id; save(); go('closet');
  };
  views.badges = function () {
    var p = P();
    render(top('배지', 'tohome', '<span class="pill">' + p.badges.length + ' / ' + KN.rewards.badges.length + '</span>') + KN.rewards.badges.map(function (b) {
      var on = p.badges.indexOf(b.id) >= 0;
      return '<div class="badge' + (on ? '' : ' off') + '"><div class="bm">' + (on ? '★' : '?') + '</div><div><b>' + esc(b.name) + '</b><div class="sm">' + esc(b.desc) + '</div></div></div>';
    }).join(''));
  };
  acts.badges = function () { go('badges'); };

  /* ---------- 보상 안내·내역: 무엇을 하면 무엇을 받는지, 지금 얼마나 모았는지, 최근 받은 것 (모두 이미 있는 기록에서 계산 — 저장 형식 변화 없음) ---------- */
  function rwBar(label, have, need, note) {
    var pct = need > 0 ? Math.max(0, Math.min(100, Math.round(100 * have / need))) : 0;
    return '<div class="rwrow"><div class="row between"><b>' + esc(label) + '</b><span class="sm">' + have + ' / ' + need + '</span></div><div class="lvbar"><span style="width:' + pct + '%"></span></div><div class="sm">' + esc(note) + '</div></div>';
  }
  KN.rewardLog = function (p) {   /* 최근 받은 것 목록: [{d, k, text}] 최신순 */
    var out = [];
    p.rounds.forEach(function (r) {
      var ok = Math.round(r.rate * r.n), st = r.st || 0, nm = r.unit === 'convo' ? '영어 회화' : r.subj === 'review' ? '다시 보기' : KN.funName(r.subj);
      var t = nm + ' 한 판 · 별 ' + st + '개 · 코인 +' + (ok + st * 2) + ' · 경험치 +' + (st * 10 + ok);
      if (r.nb && r.nb.length) t += ' · 새 배지 ' + r.nb.map(function (id) { var b = KN.rewards.badges.filter(function (x) { return x.id === id; })[0]; return b ? b.name : id; }).join(', ');
      out.push({ d: r.d, o: r.t || 0, k: '판', text: t });
    });
    p.stickers.forEach(function (s) { var x = KN.sticker(s.id); out.push({ d: s.d, o: 0, k: '스티커', text: '스티커 「' + (x ? x.name : s.id) + '」' + ({ star3: ' (별 3개)', stamp: ' (하루 목표 도장)', grad: ' (이겨낸 문제)', gift: ' (선물 상자)' }[s.why] || '') }); });
    p.gifts.forEach(function (g) { out.push({ d: g.d, o: 0, k: '선물', text: '선물 상자에서 ' + g.name }); });
    p.promises.forEach(function (x) { if (x.given) out.push({ d: x.given, o: 0, k: '약속', text: '약속 보상 받음: ' + x.text }); });
    out.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : b.o - a.o; });
    return out;
  };
  views.rewards = function () {
    var p = P(); if (!p) return go('profiles');
    var Z = KN.prizes, pr = KN.rewards.progress(p.xp), gp = KN.days.progress(p);
    var h = top('보상 안내·내역', 'tohome', pills(p));
    h += '<div class="card"><b>지금 모은 것</b>' +
      rwBar('레벨 ' + pr.lv, pr.cur, pr.need, '경험치가 차면 레벨이 올라가요. 레벨이 오르면 꾸미기 상점에서 살 수 있는 것이 늘어나요.') +
      rwBar('오늘 목표', Math.min(gp.plays, gp.goalPlays), gp.goalPlays, '오늘 ' + gp.goalPlays + '판을 하거나 ' + gp.goalMin + '분을 채우면 도장 1개와 스티커 1개를 받아요.' + (gp.done ? ' (오늘 도장을 받았어요)' : '')) +
      rwBar('선물 상자', Z.giftsReady(p) ? Z.GIFT_EVERY : p.rw.stamps % Z.GIFT_EVERY, Z.GIFT_EVERY, Z.giftsReady(p) ? '열 수 있는 선물 상자가 ' + Z.giftsReady(p) + '개 있어요!' : '도장 ' + Z.toGift(p) + '개를 더 모으면 선물 상자를 열어요. (도장 모두 ' + p.rw.stamps + '개)') +
      rwBar('이겨낸 문제', (p.graduated || 0) % Z.GRAD_EVERY, Z.GRAD_EVERY, '틀렸던 문제를 세 번 맞혀 졸업시키는 문제 ' + Z.GRAD_EVERY + '개마다 스티커 1개를 받아요. (모두 ' + (p.graduated || 0) + '개)') +
      rwBar('스티커 책', p.stickers.length, KN.stickers.length, '채워진 스티커는 스티커 책에서 볼 수 있어요.') +
      rwBar('배지', p.badges.length, KN.rewards.badges.length, '조건을 채우면 저절로 받아요. 배지 화면에서 조건을 볼 수 있어요.') + '</div>';
    h += '<div class="card"><b>무엇을 하면 무엇을 받나요?</b><table class="rec rwtab"><tr><th>하면</th><th>받는 것</th></tr>' +
      '<tr><td>한 판에서 맞힌 문제</td><td>문제 1개당 코인 1개 · 경험치 1</td></tr>' +
      '<tr><td>한 판의 별</td><td>90%↑ 별 3개 · 70%↑ 별 2개 · 40%↑ 별 1개<br>별 1개당 코인 2개 · 경험치 10</td></tr>' +
      '<tr><td>별 3개를 받은 판</td><td>스티커 1개</td></tr>' +
      '<tr><td>하루 목표 채우기</td><td>도장 1개 + 스티커 1개</td></tr>' +
      '<tr><td>도장 ' + Z.GIFT_EVERY + '개</td><td>선물 상자 1개 (꾸미기·코인·특별 스티커)</td></tr>' +
      '<tr><td>이겨낸 문제 ' + Z.GRAD_EVERY + '개</td><td>스티커 1개</td></tr>' +
      '<tr><td>경험치 쌓기</td><td>레벨 업 · 꾸미기 상점 열림</td></tr>' +
      '<tr><td>코인 모으기</td><td>꾸미기 상점에서 배경·모자·펫 사기</td></tr>' +
      '<tr><td>여러 가지 달성</td><td>배지 ' + KN.rewards.badges.length + '가지</td></tr>' +
      '<tr><td>부모가 정한 약속 채우기</td><td>부모가 정한 보상 (홈에 진행 카드)</td></tr></table>' +
      '<p class="sm gap">틀려도 벌점은 없어요. 순위표도 없어요. 확률 뽑기도 없고, 선물 상자에서 나오는 순서는 항상 같아요.</p></div>';
    var log = KN.rewardLog(p);
    h += '<div class="card"><b>최근 받은 것</b>' + (log.length ? '<table class="rec rwlog">' + log.slice(0, 30).map(function (x) {
      return '<tr><td>' + esc(x.d.slice(5)) + '</td><td><span class="chip">' + esc(x.k) + '</span></td><td>' + esc(x.text) + '</td></tr>';
    }).join('') + '</table><p class="sm">최근 30건까지 보여요. 판 기록의 코인·경험치는 그 판의 점수로 다시 계산한 값이에요.</p>' : '<p class="sm gap">아직 받은 것이 없어요. 한 판을 해 보세요!</p>') + '</div>';
    h += '<div class="row gap2 wrap gap"><button class="btn soft grow" data-act="stickers">스티커 책</button><button class="btn soft grow" data-act="badges">배지</button><button class="btn soft grow" data-act="closet">꾸미기</button></div>';
    render(h);
  };
  acts.rewards = function () { go('rewards'); };

  /* ---------- 딩동 음악실 · 알록달록 그림방 ---------- */
  function merge(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function actDone(p, kind) { KN.days.addAct(p, kind); var ck = KN.prizes.checkStamp(p); if (ck) stampToast(ck); KN.prizes.checkPromises(p); save(); }
  acts.musicroom = function () { go('music'); };
  views.music = function () {
    var p = P();
    var h = top(KN.funName('music'), 'tohome', pills(p)) + '<p class="sm">건반을 누르면 소리가 나요. 소리는 이 기기에서 만들고, 마이크는 쓰지 않아요.</p>' +
      '<div class="mmenu gap">' + [['free', '자유 연주', '마음대로 건반을 눌러 봐요'], ['echo', '따라 쳐 봐요', '듣고 똑같이 따라 치기'], ['make', '내 노래 만들기', '누른 음을 녹음해 저장해요'], ['mel', '선율 따라 치기', '전래·고전 선율을 쳐 봐요']].map(function (m) {
        return '<button class="mbtn" data-act="mgo" data-m="' + m[0] + '"><b>' + m[1] + '</b><span>' + m[2] + '</span></button>';
      }).join('') + '</div><div class="gap"><button class="btn soft" style="width:100%" data-act="myworks">내 노래 ' + p.songs.length + '곡 듣기</button></div>';
    render(h);
  };
  acts.mgo = function (t) { go('mplay', { mode: t.getAttribute('data-m') }); };
  acts.tomusic = function () { go('music'); };
  views.mplay = function (o) {
    var p = P(), titles = { free: '자유 연주', echo: '따라 쳐 봐요', make: '내 노래 만들기', mel: '선율 따라 치기' };
    render(top(titles[o.mode] || KN.funName('music'), 'tomusic', pills(p)) + '<div id="mhost"></div>');
    startClock();
    cur.mu = KN.musicUI.mount(document.getElementById('mhost'), { mode: o.mode, grade: p.grade, ins: 'piano' }, {
      act: function () { actDone(p, 'music'); },
      saveSong: function (name, ins, seq) { var why = KN.works.songAdd(p, name, ins, seq); if (!why) save(); return why; },
      songsLeft: function () { return KN.works.MAX_SONG - p.songs.length; },
      toast: toast
    });
  };
  acts.drawroom = function () { go('drawroom'); };
  views.drawroom = function () {
    var p = P();
    var h = top(KN.funName('draw'), 'tohome', pills(p)) + '<p class="sm">손가락으로 그려요. 사진이나 카메라는 쓰지 않아요.</p>' +
      '<div class="gap"><button class="btn big" data-act="pgo" data-pic="">자유 그림판</button></div><h3 class="gap2">색칠 놀이</h3><div class="pgrid2 gap">' +
      KN.draw.PICS.map(function (c) { return '<button class="pthumb" data-act="pgo" data-pic="' + c.id + '"><canvas width="160" height="120" data-pic="' + c.id + '"></canvas><span>' + esc(c.name) + '</span></button>'; }).join('') + '</div>' +
      '<div class="gap"><button class="btn soft" style="width:100%" data-act="myworks">내 그림 ' + KN.works.artList(p.id).length + '장 보기</button></div>';
    render(h); KN.drawUI.thumbs(app);
  };
  acts.pgo = function (t) { go('paint', { pic: t.getAttribute('data-pic') || '' }); };
  acts.todraw = function () { go('drawroom'); };
  views.paint = function (o) {
    var p = P(), pic = o.pic ? KN.draw.pic(o.pic) : null;
    render(top(pic ? pic.name + ' 색칠' : '자유 그림판', 'todraw', pills(p)) + '<div id="phost"></div>');
    startClock();
    cur.mu = KN.drawUI.mount(document.getElementById('phost'), { pic: o.pic }, {
      act: function () { actDone(p, 'draw'); },
      save: function (img, name, picId) { return KN.works.artAdd(p.id, { img: img, name: name, pic: picId }); },
      toast: toast,
      confirm: function (t, b, ok, fn) { confirmSheet(t, b, ok, fn, true); }
    });
  };

  /* ---------- 기록 보관함 (달력 · 내 작품) ---------- */
  acts.archive = function () { go('archive', { id: cur.pid, from: 'home' }); };
  acts.myworks = function () { go('archive', { id: cur.pid, from: 'home', tab: 'works' }); };
  acts.arcback = function () { if (cur.arc && cur.arc.from === 'parent') go('manage', cur.arc.id); else go('home'); };
  acts.atab = function (t) { go('archive', merge(cur.arc, { tab: t.getAttribute('data-t') })); };
  function monthShift(ym, k) { var a = ym.split('-'); return KN.today(new Date(+a[0], +a[1] - 1 + k, 1)).slice(0, 7); }
  acts.amonth = function (t) { go('archive', merge(cur.arc, { ym: monthShift(cur.arc.ym || KN.today().slice(0, 7), +t.getAttribute('data-k')) })); };
  function calendarHtml(p, ym) {
    var a = ym.split('-'), y = +a[0], m = +a[1], rows = KN.days.monthGrid(y, m), today = KN.today(), studied = 0, stamps = 0;
    var h = '<div class="calhead"><button class="back" data-act="amonth" data-k="-1" aria-label="이전 달">‹</button><h2>' + y + '년 ' + m + '월</h2><button class="back" data-act="amonth" data-k="1" aria-label="다음 달"' + (ym >= today.slice(0, 7) ? ' disabled' : '') + '>›</button></div>';
    h += '<div class="cal"><div class="cw">' + '일월화수목금토'.split('').map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div>';
    rows.forEach(function (row) {
      h += '<div class="cw">' + row.map(function (d) {
        if (!d) return '<span></span>';
        var r = KN.days.get(p, d), act = KN.days.active(r), st = !!(r && r.goal);
        if (act) studied++;
        if (st) stamps++;
        return '<button class="dcell' + (d === today ? ' today' : '') + (act ? ' act' : '') + (st ? ' stamp' : '') + '" data-act="aday" data-d="' + d + '"' + (d > today ? ' disabled' : '') + '><i>' + (+d.slice(8)) + '</i><b>' + (st ? '★' : act ? '●' : '') + '</b></button>';
      }).join('') + '</div>';
    });
    return h + '</div><p class="sm gap" id="calsum">이 달에 공부한 날 ' + studied + '일 · 도장 ' + stamps + '개<br>★ 하루 목표를 채운 날 · ● 공부한 날<br>날짜를 누르면 그날 기록이 나와요.</p>';
  }
  acts.aday = function (t) {
    var p = store.profile(cur.arc.id), d = t.getAttribute('data-d'), r = KN.days.get(p, d), nm = cur.arc.from === 'parent' ? KN.parentName : KN.funName;
    var h = '<h2>' + KN.days.dateLabel(d) + '</h2>';
    if (!KN.days.active(r)) h += '<p class="gap">이 날은 기록이 없어요.</p>';
    else {
      h += '<div class="sumrow"><span class="k">공부 시간</span><b>' + (r.sec ? KN.days.minutes(r) + '분' : '기록 없음') + '</b></div><div class="sumrow"><span class="k">푼 판</span><b>' + r.plays + '판</b></div>';
      var ids = KN.subjects.map(function (s) { return s.id; }).concat(['review']).filter(function (id) { return r.subj[id]; });
      h += '<div class="chips gap">' + (ids.length ? ids.map(function (id) { return '<span class="chip">' + esc(nm(id)) + ' ' + r.subj[id] + '판' + (id === 'review' ? '' : ' · 정답 ' + KN.days.pct(r.acc[id]) + '%') + '</span>'; }).join(' ') : '<span class="sm">푼 판이 없어요.</span>') + '</div>';
      h += '<div class="sumrow"><span class="k">' + esc(nm('music')) + '</span><b>' + r.music + '번</b></div><div class="sumrow"><span class="k">' + esc(nm('draw')) + '</span><b>' + r.draw + '번</b></div>';
      h += '<div class="sumrow"><span class="k">받은 배지</span><b>' + (r.nb.length ? esc(r.nb.map(KN.summary.badgeName).filter(Boolean).join(', ')) : '없어요') + '</b></div>';
      if (r.stk || r.gift) h += '<div class="sumrow"><span class="k">받은 보상</span><b>' + (r.stk ? '스티커 ' + r.stk + '개' : '') + (r.stk && r.gift ? ' · ' : '') + (r.gift ? '선물 상자 ' + r.gift + '번' : '') + '</b></div>';
      h += '<div class="sumrow"><span class="k">하루 목표</span><b>' + (r.goal ? '★ 도장 받았어요' : '아직 못 채웠어요') + '</b></div>';
    }
    sheet(h + '<div class="gap2"><button class="btn soft" data-sa="x">닫기</button></div>'); sheetActs.x = closeSheet;
  };
  function worksHtml(p, admin) {
    var art = KN.works.artList(p.id).slice().reverse(), md = function (d) { return (+d.slice(5, 7)) + '/' + (+d.slice(8)); };
    var h = '<h3 class="gap">내 그림 (' + art.length + '/' + KN.works.MAX_ART + ')</h3>';
    h += art.length ? '<div class="agrid gap">' + art.map(function (a) {
      return '<div class="aitem"><button class="art" data-act="artview" data-id="' + a.id + '"><img src="' + a.img + '" alt="' + esc(a.name) + '"></button><small>' + md(a.d) + ' ' + esc(a.name) + '</small>' + (admin ? '<button class="btn danger small" data-act="artdel" data-id="' + a.id + '">지우기</button>' : '') + '</div>';
    }).join('') + '</div>' : '<div class="card sm gap">아직 저장한 그림이 없어요. 알록달록 그림방에서 그려 보세요.</div>';
    h += '<h3 class="gap2">내가 만든 노래 (' + p.songs.length + '/' + KN.works.MAX_SONG + ')</h3>';
    h += p.songs.length ? p.songs.slice().reverse().map(function (s) {
      var ins = KN.music.INS.filter(function (x) { return x.id === s.ins; })[0];
      return '<div class="card srow gap"><button class="btn green small" data-act="songplay" data-id="' + s.id + '" aria-label="' + esc(s.name) + ' 듣기">▶</button><div class="grow"><b>' + esc(s.name) + '</b><div class="sm">' + md(s.d) + ' · ' + s.seq.length + '음 · ' + (ins ? ins.name : '') + '</div></div>' + (admin ? '<button class="btn danger small" data-act="songdel" data-id="' + s.id + '">지우기</button>' : '') + '</div>';
    }).join('') : '<div class="card sm gap">아직 만든 노래가 없어요. 딩동 음악실의 "내 노래 만들기"에서 만들어요.</div>';
    return h;
  }
  views.archive = function (o) {
    o = o || {}; var p = store.profile(o.id); if (!p) return go('profiles');
    var admin = o.from === 'parent', ym = o.ym || KN.today().slice(0, 7), tab = o.tab || 'cal';
    cur.arc = o;
    var h = top(admin ? p.name + ' 기록 보관함' : '기록 보관함', 'arcback');
    h += '<div class="tabs"><button class="tabb' + (tab === 'cal' ? ' on' : '') + '" data-act="atab" data-t="cal">달력</button><button class="tabb' + (tab === 'works' ? ' on' : '') + '" data-act="atab" data-t="works">내 작품</button><button class="tabb' + (tab === 'rewards' ? ' on' : '') + '" data-act="atab" data-t="rewards">받은 보상</button></div>';
    render(h + (tab === 'cal' ? calendarHtml(p, ym) : tab === 'works' ? worksHtml(p, admin) : rewardsHtml(p, admin)));
  };
  /* 지금 보는 아이: 보관함이면 cur.arc.id, 관리 화면이면 cur.va(아이 id) */
  function viewPid() { return cur.view === 'archive' ? cur.arc.id : cur.view === 'manage' ? cur.va : cur.pid; }
  acts.artview = function (t) {
    var a = KN.works.artList(viewPid()).filter(function (x) { return x.id === t.getAttribute('data-id'); })[0];
    if (!a) return;
    sheet('<h2>' + esc(a.name) + '</h2><img class="artbig" src="' + a.img + '" alt="' + esc(a.name) + '"><p class="sm">' + KN.days.dateLabel(a.d) + '에 저장했어요.</p><div class="row gap2"><button class="btn green grow" data-sa="dl">이미지로 내려받기</button><button class="btn soft grow" data-sa="x">닫기</button></div>');
    sheetActs.x = closeSheet;
    sheetActs.dl = function () { var l = document.createElement('a'); l.href = a.img; l.download = 'kkumnamu-art-' + a.d + '.jpg'; document.body.appendChild(l); l.click(); l.remove(); toast('이미지로 내려받았어요.'); };
  };
  acts.songplay = function (t) {
    var p = store.profile(viewPid()), s = p.songs.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0];
    if (!s) return;
    if (cur.sp) cur.sp.stop();
    cur.sp = KN.audio.playSeq(s.seq, s.ins); toast('♪ ' + s.name);
  };
  acts.artdel = function (t) {
    var pid = viewPid(), id = t.getAttribute('data-id');
    confirmSheet('이 그림을 지울까요?', '지우면 되돌릴 수 없어요.', '지우기', function () { KN.works.artRemove(pid, id); go(cur.view, cur.va); toast('지웠어요.'); }, true);
  };
  acts.songdel = function (t) {
    var p = store.profile(viewPid()), id = t.getAttribute('data-id');
    confirmSheet('이 노래를 지울까요?', '지우면 되돌릴 수 없어요.', '지우기', function () { KN.works.songRemove(p, id); save(); go(cur.view, cur.va); toast('지웠어요.'); }, true);
  };

  /* ---------- 부모: 관리 화면 (하루 목표 · 최근 30일 · 작품 관리) ---------- */
  acts.manage = function (t) { go('manage', t.getAttribute('data-id')); };
  acts.parc = function () { go('archive', { id: cur.va, from: 'parent' }); };
  function goalNote(p) {
    return p.goal.plays + '판을 하거나 ' + (p.goal.min ? '시간 ' + p.goal.min + '분' : '하루 권장 시간(' + p.limitMin + '분)') + '을 채우면 그날 달력에 도장이 찍혀요.';
  }
  views.manage = function (id) {
    var p = store.profile(id); if (!p) return go('parent');
    var h = top(p.name + ' 관리', 'toparent');
    h += '<div class="card"><b>하루 목표</b><div class="row gap"><span class="grow">판 수</span><button class="btn soft small" data-act="gset" data-k="plays" data-v="-1" aria-label="판 수 줄이기">−</button><b class="gv" id="gpv">' + p.goal.plays + '판</b><button class="btn soft small" data-act="gset" data-k="plays" data-v="1" aria-label="판 수 늘리기">+</button></div>' +
      '<div class="row gap"><span class="grow">시간</span><button class="btn soft small" data-act="gset" data-k="min" data-v="-1" aria-label="시간 줄이기">−</button><b class="gv" id="gmv">' + (p.goal.min ? p.goal.min + '분' : '권장 시간') + '</b><button class="btn soft small" data-act="gset" data-k="min" data-v="1" aria-label="시간 늘리기">+</button></div><p class="sm gap" id="gnote">' + goalNote(p) + '</p></div>';
    h += '<div class="card gap2"><b>약속 보상</b><p class="sm">아이가 목표를 채우면 받을 약속을 정해요. 예) 도장 7개 모으면 → 아이스크림. 약속은 만든 날부터 세어요.</p><div id="prom">' + promiseRows(p) + '</div><div class="gap"><button class="btn green small" data-act="padd">약속 만들기</button></div></div>';
    h += '<h3 class="gap2">최근 30일 기록</h3><div class="card"><table class="rec" id="d30"><tr><th>날짜</th><th>시간</th><th>판 수</th><th>목표</th></tr>' + KN.days.recent(p, 30).map(function (x) {
      var r = x.r, a = KN.days.active(r);
      return '<tr' + (a ? '' : ' class="dim"') + '><td>' + esc(x.d.slice(5).replace('-', '/') + ' ' + KN.days.dateLabel(x.d).slice(-3, -2)) + '</td><td>' + (r && r.sec ? KN.days.minutes(r) + '분' : '-') + '</td><td>' + (r ? r.plays : 0) + '</td><td>' + (r && r.goal ? '★ 달성' : a ? '못 채움' : '-') + '</td></tr>';
    }).join('') + '</table></div><p class="sm">옛 기록(이 기능이 생기기 전)은 판 수만 있고 시간은 "-"로 보여요.</p>';
    h += '<div class="gap"><button class="btn soft" style="width:100%" data-act="parc">기록 보관함 보기 (달력)</button></div>';
    h += '<h2 class="gap2">작품 관리</h2><p class="sm">지우기는 여기서만 할 수 있어요. 아이는 보기만 해요.</p>' + worksHtml(p, true);
    render(h);
  };
  acts.gset = function (t) {
    var p = store.profile(cur.va), k = t.getAttribute('data-k'), v = +t.getAttribute('data-v');
    if (k === 'plays') p.goal.plays = Math.max(1, Math.min(10, p.goal.plays + v));
    else p.goal.min = v > 0 ? Math.min(120, p.goal.min + 5) : (p.goal.min <= 5 ? 0 : p.goal.min - 5);
    save();
    document.getElementById('gpv').textContent = p.goal.plays + '판';
    document.getElementById('gmv').textContent = p.goal.min ? p.goal.min + '분' : '권장 시간';
    document.getElementById('gnote').textContent = goalNote(p);
  };

  /* ---------- 보상: 스티커 책 · 선물 상자 · 약속 ---------- */
  function promiseCard(p, pr) {
    var gp = KN.prizes.progress(p, pr);
    if (pr.reached) return '<div class="pcard reached"><b>약속을 채웠어요!</b><div>' + esc(KN.prizes.promiseText(pr)) + '</div><div class="gbar"><span style="width:100%"></span></div><button class="btn green" style="width:100%" data-act="pshow" data-id="' + pr.id + '">엄마·아빠에게 보여 주세요!</button></div>';
    return '<div class="pcard"><b>우리의 약속</b><div>' + esc(KN.prizes.promiseText(pr)) + '</div><div class="gbar"><span style="width:' + gp.pct + '%"></span></div><div class="sm">' + gp.have + ' / ' + gp.need + ' · ' + gp.left + '개 남았어요</div></div>';
  }
  function giftCard(p) {
    var stp = p.rw.stamps % KN.prizes.GIFT_EVERY, gr = KN.prizes.giftsReady(p), dots = '';
    for (var i = 0; i < KN.prizes.GIFT_EVERY; i++) dots += '<i class="' + (gr || i < stp ? 'on' : '') + '"></i>';
    return '<div class="card giftc gap"><div class="row between"><b>선물 상자</b><span class="sm" id="gifttx">' + (gr ? '열 수 있는 선물 ' + gr + '개!' : '선물까지 도장 ' + KN.prizes.toGift(p) + '개') + '</span></div><div class="sdots" aria-label="도장 ' + (gr ? KN.prizes.GIFT_EVERY : stp) + '개 / ' + KN.prizes.GIFT_EVERY + '개">' + dots + '</div>' +
      (gr ? '<button class="btn green" style="width:100%" data-act="giftopen">선물 상자 열기</button>' : '<div class="sm">하루 목표를 채운 날마다 도장이 하나씩 찍혀요. 연속이 아니어도 괜찮아요.</div>') + '</div>';
  }
  /* 도장을 막 받았을 때 알림(시간·음악·그림으로 채운 경우) */
  function stampToast(ck) { toast('오늘 목표를 채웠어요! 도장을 받았어요 ★' + (ck.sticker ? ' 새 스티커: ' + ck.sticker.name : '')); KN.fx.celebrate(); }

  acts.stickers = function () { go('stickers'); };
  views.stickers = function () {
    var p = P(), own = {};
    p.stickers.forEach(function (s) { own[s.id] = s; });
    var all = KN.stickers, n = p.stickers.length;
    var h = top('스티커 책', 'tohome', pills(p)) + '<p class="sm">모은 스티커 <b id="stkn">' + n + '</b> / ' + all.length + ' · 별 3개 판, 하루 목표 도장, 이겨낸 문제 ' + KN.prizes.GRAD_EVERY + '개마다 하나씩 받아요. 특별 스티커는 선물 상자에서 나와요.</p><div class="stkgrid gap">';
    h += all.map(function (s) {
      return '<button class="stkcell' + (own[s.id] ? '' : ' off') + (s.special ? ' sp' : '') + '" data-act="stkinfo" data-id="' + s.id + '">' + KN.stickerSvg(s.id, 52) + '<span>' + (own[s.id] ? esc(s.name) : '?') + '</span></button>';
    }).join('') + '</div>';
    render(h);
  };
  acts.stkinfo = function (t) {
    var p = P(), s = KN.sticker(t.getAttribute('data-id')), got = p.stickers.filter(function (x) { return x.id === s.id; })[0];
    sheet('<h2>' + (got ? esc(s.name) : '아직 못 받았어요') + '</h2>' + '<div class="stkbig' + (got ? '' : ' off') + '">' + (got ? KN.stickerSvg(s.id, 110) : '<div class="stkcell off" style="box-shadow:none">' + KN.stickerSvg(s.id, 110) + '</div>') + '</div>' +
      '<p class="sm center">' + (got ? KN.days.dateLabel(got.d) + '에 받았어요.' : (s.special ? '선물 상자에서 나와요.' : '다음 스티커를 기다려 봐요.')) + '</p><div class="gap2"><button class="btn soft" data-sa="x">닫기</button></div>');
    sheetActs.x = closeSheet;
  };

  function prizeVisual(rec) {
    if (rec.kind === 'coins') return '<span class="pill" style="font-size:22px"><i class="coin"></i>' + rec.n + '</span>';
    if (rec.kind === 'sticker') return KN.stickerSvg(rec.id, 96);
    if (rec.id.indexOf('hat-') === 0) return KN.ui.hatSvg(rec.id);
    if (rec.id.indexOf('pet-') === 0) return KN.ui.petSvg(rec.id);
    var d = KN.rewards.findDecor(rec.id); return '<span class="swb" style="background:' + (d ? d.css : '#ccc') + '"></span>';
  }
  acts.giftopen = function () { go('gift'); };
  views.gift = function () {
    var p = P(); if (!KN.prizes.giftsReady(p)) return go('home');
    render(top('선물 상자', 'tohome', pills(p)) + '<div class="center"><p class="gap">도장 ' + KN.prizes.GIFT_EVERY + '개를 모았어요! 꾸준히 해낸 선물이에요.</p><div class="giftbox" id="gbox"><div class="lid"></div><div class="body"></div><div class="rib"></div></div><div id="gres"><button class="btn big green" data-act="giftgo">열어 보기</button></div></div>');
  };
  acts.giftgo = function () {
    var p = P(), box = document.getElementById('gbox'), res = document.getElementById('gres');
    if (!box || box.classList.contains('shake') || box.classList.contains('open')) return;
    res.innerHTML = '<p>두근두근…</p>'; box.classList.add('shake');
    setTimeout(function () {
      var rec = KN.prizes.openGift(p); save();
      if (!rec) return go('home');
      box.classList.remove('shake'); box.classList.add('open');
      var more = KN.prizes.giftsReady(p), wear = rec.kind === 'decor';
      res.innerHTML = '<div class="prize" id="prize" data-kind="' + rec.kind + '" data-id="' + esc(rec.id) + '"><div class="pv">' + prizeVisual(rec) + '</div><h2>' + esc(rec.name) + '</h2><p class="sm">' + (rec.kind === 'decor' ? '꾸미기 상점에서 쓸 수 있어요.' : rec.kind === 'sticker' ? '스티커 책에 붙였어요.' : '코인이 늘었어요.') + '</p></div>' +
        '<div class="row gap2 wrap">' + (wear ? '<button class="btn soft grow" data-act="gifteq" data-id="' + esc(rec.id) + '">바로 써 볼래요</button>' : '') + (more ? '<button class="btn green grow" data-act="giftopen">다음 선물 열기</button>' : '<button class="btn green grow" data-act="tohome">홈으로</button>') + '</div>';
      KN.fx.celebrate();
    }, 1000);
  };
  acts.gifteq = function (t) {
    var p = P(), id = t.getAttribute('data-id'), d = KN.rewards.findDecor(id); if (!d || p.owned.indexOf(id) < 0) return;
    var k = id.indexOf('hat-') === 0 ? 'hat' : id.indexOf('pet-') === 0 ? 'pet' : 'bg';
    p.deco[k] = id; save(); go('closet'); toast(d.name + ' 장착했어요.');
  };

  /* 약속을 채웠을 때: 엄마·아빠에게 보여 주는 화면 */
  acts.pshow = function (t) { go('promise', t.getAttribute('data-id')); };
  views.promise = function (id) {
    var p = P(), pr = p.promises.filter(function (x) { return x.id === id; })[0]; if (!pr) return go('home');
    render(top('우리의 약속', 'tohome', pills(p)) + '<div class="center gap2">' + KN.ui.avatar(p, 'lg') + '<h1 class="gap">약속을 지켰어요!</h1><div class="celeb">' + esc(p.name) + ', 끝까지 꾸준히 해냈어요. 정말 멋져요!</div>' +
      '<div class="pcard reached" style="text-align:left"><b>' + esc(KN.prizes.promiseText(pr)) + '</b><div class="sm gap">엄마·아빠에게 보여 주세요! 부모님이 "줬어요"를 누르면 받은 보상에 남아요.</div></div>' +
      '<div class="gap"><button class="btn soft" data-act="pshare" data-id="' + pr.id + '">엄마·아빠에게 알리기</button></div><div class="gap"><button class="btn big" data-act="tohome">홈으로</button></div></div>');
    KN.fx.celebrate();
  };
  acts.pshare = function (t) {
    var p = P(), pr = p.promises.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0]; if (!pr) return;
    shareText('[꿈나무 배움터] ' + p.name + '(' + pgrade(p.grade) + ') 약속을 채웠어요! ' + KN.prizes.promiseText(pr) + '\n' + KN.summary.URL);
  };

  /* 부모: 약속 만들기·수정·지우기·"줬어요" */
  function promiseSheet(p, pr) {
    var st = pr ? { id: pr.id, kind: pr.kind, subj: pr.subj, target: pr.target, text: pr.text } : { id: '', kind: 'stamps', subj: '', target: 7, text: '' };
    function keep() { var i = document.getElementById('ptx'); if (i) st.text = i.value; }
    function step(v, dir) { var s = v < 10 ? 1 : v < 50 ? 5 : 10; return Math.max(1, Math.min(200, v + dir * s)); }
    function draw() {
      sheet('<h2>' + (st.id ? '약속 고치기' : '약속 만들기') + '</h2><div class="pform"><label class="f">조건</label><div class="chips">' + [['stamps', '하루 목표 도장'], ['plays', '판 수'], ['stars', '별 수']].map(function (k) { return '<button class="gchip' + (st.kind === k[0] ? ' on' : '') + '" data-sa="pk" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>' +
        (st.kind !== 'stamps' ? '<label class="f">과목</label><div class="chips"><button class="gchip' + (!st.subj ? ' on' : '') + '" data-sa="ps" data-s="">전체</button>' + KN.subjects.map(function (s) { return '<button class="gchip' + (st.subj === s.id ? ' on' : '') + '" data-sa="ps" data-s="' + s.id + '">' + esc(KN.parentName(s.id)) + '</button>'; }).join('') + '</div>' : '') +
        '<label class="f">개수</label><div class="row"><button class="btn soft small" data-sa="tm" aria-label="줄이기">−</button><b class="grow center" id="ptg">' + st.target + '</b><button class="btn soft small" data-sa="tp" aria-label="늘리기">+</button></div>' +
        '<label class="f" for="ptx">보상 (20글자까지)</label><input class="t" id="ptx" maxlength="20" autocomplete="off" value="' + esc(st.text) + '" placeholder="예: 아이스크림"><p class="sm">약속은 만든 날부터 세어요. 아이 화면에는 별명만 보여요.</p>' +
        '<div class="row gap2"><button class="btn soft grow" data-sa="x">취소</button><button class="btn green grow" data-sa="ok">저장</button></div></div>');
    }
    sheetActs.pk = function (b) { keep(); st.kind = b.getAttribute('data-k'); if (st.kind === 'stamps') st.subj = ''; draw(); };
    sheetActs.ps = function (b) { keep(); st.subj = b.getAttribute('data-s'); draw(); };
    sheetActs.tm = function () { keep(); st.target = step(st.target, -1); draw(); };
    sheetActs.tp = function () { keep(); st.target = step(st.target, 1); draw(); };
    sheetActs.x = closeSheet;
    sheetActs.ok = function () {
      keep(); st.text = st.text.trim();
      if (!st.text) return toast('보상 이름을 써 주세요.');
      if (st.id) {
        var cl = KN.prizes.cleanPromise({ id: st.id, kind: st.kind, subj: st.subj, target: st.target, text: st.text, start: pr.start, reached: null, given: null });
        pr.kind = cl.kind; pr.subj = cl.subj; pr.target = cl.target; pr.text = cl.text; pr.reached = null;
      } else if (!KN.prizes.addPromise(p, st)) return toast('약속은 ' + KN.prizes.MAX_PROMISES + '개까지 만들 수 있어요.');
      KN.prizes.checkPromises(p); save(); closeSheet(); go('manage', p.id); toast('약속을 저장했어요.');
    };
    draw();
  }
  acts.padd = function () { promiseSheet(store.profile(cur.va), null); };
  acts.pedit = function (t) { var p = store.profile(cur.va); promiseSheet(p, p.promises.filter(function (x) { return x.id === t.getAttribute('data-id'); })[0]); };
  acts.pgive = function (t) {
    var p = store.profile(cur.va), id = t.getAttribute('data-id');
    if (KN.prizes.givePromise(p, id)) { save(); go('manage', p.id); toast('받은 보상 목록에 남겼어요.'); }
  };
  acts.pdel = function (t) {
    var p = store.profile(cur.va), id = t.getAttribute('data-id');
    confirmSheet('이 약속을 지울까요?', '지우면 되돌릴 수 없어요.', '지우기', function () { p.promises = p.promises.filter(function (x) { return x.id !== id; }); save(); go('manage', p.id); toast('지웠어요.'); }, true);
  };
  function promiseRows(p) {
    if (!p.promises.length) return '<p class="sm">아직 약속이 없어요.</p>';
    return p.promises.map(function (pr) {
      var gp = KN.prizes.progress(p, pr);
      var stt = pr.given ? KN.days.dateLabel(pr.given) + '에 줬어요' : pr.reached ? '다 채웠어요 (' + KN.days.dateLabel(pr.reached) + ') — 줬으면 눌러 주세요' : gp.have + ' / ' + gp.need + ' (' + KN.days.dateLabel(pr.start) + '부터)';
      return '<div class="prow"><div class="grow"><b>' + esc(KN.prizes.promiseText(pr, true)) + '</b><div class="sm">' + esc(stt) + '</div></div>' + (pr.reached && !pr.given ? '<button class="btn green small" data-act="pgive" data-id="' + pr.id + '">줬어요</button>' : '') + (!pr.given ? '<button class="btn soft small" data-act="pedit" data-id="' + pr.id + '">수정</button>' : '') + '<button class="btn danger small" data-act="pdel" data-id="' + pr.id + '">지우기</button></div>';
    }).join('');
  }
  acts.sndtoggle = function () {
    var s = store.get(); s.settings.sound = s.settings.sound === false; save();
    var b = document.getElementById('sndb'); if (b) b.textContent = s.settings.sound === false ? '축하 소리 꺼짐 (누르면 켜기)' : '축하 소리 켜짐 (누르면 끄기)';
  };
  /* 보관함 '받은 보상' 탭 */
  function rewardsHtml(p, admin) {
    var given = p.promises.filter(function (x) { return x.given; }).sort(function (a, b) { return a.given < b.given ? 1 : -1; });
    var h = '<h3 class="gap">받은 약속 보상 (' + given.length + ')</h3>';
    h += given.length ? given.map(function (pr) { return '<div class="card gap"><b>' + esc(KN.prizes.promiseText(pr, admin)) + '</b><div class="sm">' + KN.days.dateLabel(pr.given) + '에 받았어요</div></div>'; }).join('') : '<div class="card sm gap">아직 받은 약속 보상이 없어요. 도장·판·별을 모아 약속을 채워 봐요.</div>';
    h += '<h3 class="gap2">열어 본 선물 상자 (' + p.gifts.length + ')</h3>';
    h += p.gifts.length ? p.gifts.slice().reverse().map(function (x) { return '<div class="card gap"><b>' + esc(x.name) + '</b><div class="sm">' + KN.days.dateLabel(x.d) + '</div></div>'; }).join('') : '<div class="card sm gap">도장 ' + KN.prizes.GIFT_EVERY + '개를 모으면 선물 상자를 열 수 있어요.</div>';
    h += '<h3 class="gap2">스티커 ' + p.stickers.length + ' / ' + KN.stickers.length + '</h3>';
    h += p.stickers.length ? '<div class="card gap"><div class="chips">' + p.stickers.slice(-8).reverse().map(function (s) { return '<span title="' + esc(KN.sticker(s.id).name) + '">' + KN.stickerSvg(s.id, 36) + '</span>'; }).join('') + '</div><div class="sm gap">최근 받은 스티커 · ' + KN.days.dateLabel(p.stickers[p.stickers.length - 1].d) + '</div></div>' : '<div class="card sm gap">아직 받은 스티커가 없어요.</div>';
    return h;
  }

  /* ---------- 부모 화면 ---------- */
  /* 아이별 한눈 요약 카드: 숫자는 모두 기록(p.rounds·p.today·p.badges)에서 계산 */
  function promiseSum(p) {
    var open = p.promises.filter(function (x) { return !x.given; });
    if (!open.length) return '<div class="sumrow"><span class="k">약속</span><span class="sm">정한 약속이 없어요 (관리에서 만들 수 있어요)</span></div>';
    return open.slice(0, 3).map(function (pr) { var g = KN.prizes.progress(p, pr); return '<div class="sumrow"><span class="k">약속 진행</span><b>' + g.have + '/' + g.need + '</b><span class="sm">' + esc(KN.prizes.condText(pr, true)) + ' → ' + esc(pr.text) + (pr.reached ? ' · 다 채움!' : '') + '</span></div>'; }).join('');
  }
  function summaryCard(p) {
    var S = KN.summary, wk = S.week(p), dy = S.day(p), days = S.last7();
    var dots = '<div class="wk" aria-label="최근 7일 중 공부한 날 ' + wk.days + '일">' + days.map(function (d) {
      return '<span class="wd"><i class="' + (wk.played[d] ? 'on' : '') + '"></i><small>' + S.wday(d) + '</small></span>';
    }).join('') + '</div>';
    var subj = wk.subjects.length ? wk.subjects.map(function (s) { return '<span class="chip">' + esc(KN.parentName(s.id)) + ' ' + s.plays + '판 · 정답 ' + s.pct + '%</span>'; }).join(' ') : '<span class="sm">최근 7일은 아직 푼 판이 없어요.</span>';
    var lb = S.lastBadge(p);
    return '<div class="card sumc"><div class="row">' + KN.ui.avatar(p, 'sm') + '<div class="grow"><b>' + esc(p.name) + '</b><div class="sm">' + pgrade(p.grade) + ' · 레벨 ' + KN.rewards.level(p.xp) + ' · 하루 ' + (p.limitMin || 30) + '분</div></div></div>' +
      '<div class="sumrow"><span class="k">오늘 공부</span><b>' + S.todayMin(p) + '분</b><span class="sm">(' + dy.plays + '판)</span></div>' +
      '<div class="sumrow"><span class="k">이번 주</span><b>' + wk.days + '일</b><span class="sm">공부했어요</span></div>' + dots +
      '<div class="chips gap">' + subj + '</div>' +
      '<div class="sumrow"><span class="k">1년 과정</span><b>' + KN.year.week(p) + '주차</b><span class="sm">끝낸 주 ' + KN.year.doneWeeks(p) + '/52</span><button class="btn small soft" style="margin-left:auto" data-act="ychg" data-id="' + p.id + '">주차 변경</button></div>' +
      '<div class="sumrow"><span class="k">이번 주 받은 스티커</span><b>' + KN.prizes.weekStickers(p) + '개</b><span class="sm">(모두 ' + p.stickers.length + '개)</span></div>' + promiseSum(p) +
      '<div class="sumrow"><span class="k">다시 볼 문제</span><b>' + p.wrong.length + '개</b>' + (lb ? '<span class="k" style="margin-left:auto">최근 배지</span><b>' + esc(lb) + '</b>' : '') + '</div>' +
      '<div class="row gap wrap"><button class="btn small green grow" style="flex-basis:100%" data-act="sendrec" data-id="' + p.id + '">기록 보내기</button><button class="btn small soft grow" data-act="record" data-id="' + p.id + '">기록 보기</button><button class="btn small soft grow" data-act="manage" data-id="' + p.id + '">관리</button><button class="btn small soft grow" data-act="pset" data-id="' + p.id + '">설정</button></div></div>';
  }

  /* ---------- 1년 과정: 이번 주 카드 · 진도표 · 부모 주차 변경 ---------- */
  function planNodeLabel(unit, tier) { var u = KN.unit(unit); return u ? u.name + (u.tiers > 1 ? ' ' + tier + '단계' : '') : unit; }
  function playedToday(p, s) { var r = p.days && p.days[KN.today()]; return !!(r && r.subj && r.subj[s] > 0); }
  function weekCard(p) {
    var Y = KN.year, pr = Y.progress(p), today = Y.today(p), pct = Math.round(100 * pr.played / pr.total), h;
    h = '<div class="card weekc gap" id="weekcard"><div class="row between"><div><b>이번 주 · ' + pr.w + '주차' + (pr.def.ch ? ' ★구간 도전' : '') + '</b><div class="sm">' + esc(pr.def.theme) + '</div></div><span class="chip warm" id="weekct">' + pr.played + '/' + pr.total + '판</span></div>' +
      '<div class="gbar"><span style="width:' + pct + '%"></span></div>';
    if (Y.finished(p)) h += '<div class="banner lv">1년 과정을 모두 지났어요! 부모 화면에서 처음부터 다시 시작할 수 있어요.</div>';
    h += '<div class="sm">오늘의 할 일</div>';
    if (!today.length) h += '<p class="sm">오늘은 쉬는 날이에요. 다시 보기나 음악·그림 놀이를 해 봐요.</p>';
    else h += '<div class="ytasks">' + today.map(function (s) {
      var r = pr.rows.filter(function (x) { return x.subj === s; })[0];
      return '<button class="ytask' + (playedToday(p, s) ? ' on' : '') + '" data-act="yplay" data-s="' + s + '" data-u="' + r.unit + '" data-t="' + r.tier + '"><b>' + esc(KN.funName(s)) + '</b><span>' + esc(planNodeLabel(r.unit, r.tier)) + (playedToday(p, s) ? ' ✓' : '') + '</span></button>';
    }).join('') + '</div>';
    var rv = pr.rows.filter(function (r) { return r.ru !== r.unit || r.rt !== r.tier; });
    if (rv.length) h += '<div class="sm gap">지난주 복습</div><div class="ytasks">' + rv.map(function (r) {
      return '<button class="ytask rv" data-act="yplay" data-s="' + r.subj + '" data-u="' + r.ru + '" data-t="' + r.rt + '"><b>' + esc(KN.funName(r.subj)) + '</b><span>' + esc(planNodeLabel(r.ru, r.rt)) + '</span></button>';
    }).join('') + '</div>';
    var rtx = '코인 ' + (pr.reward.coins || 0) + '개' + (pr.reward.stamp ? ' + 도장 1개' : '');
    if (pr.done && !pr.claimed) h += '<div class="gap"><button class="btn big green" data-act="yclaim">이번 주 보상 받기 (' + rtx + ')</button></div>';
    else if (pr.claimed) h += '<div class="sm gap">이번 주 보상을 받았어요 ★</div>';
    else h += '<div class="sm gap">이번 주 판 수를 다 채우면 보상을 받아요: ' + rtx + '</div>';
    h += '<div class="row gap2 gap"><button class="btn soft small grow" data-act="yearmap">1년 진도표 (' + Y.doneWeeks(p) + '/52주)</button></div></div>';
    return h;
  }
  acts.yplay = function (t) {
    var p = P(), s = t.getAttribute('data-s'), i = KN.year.index(s, t.getAttribute('data-u'), +t.getAttribute('data-t'));
    if (i < 0) return toast('이 단계를 찾지 못했어요.');
    cur.subj = s; startRound(KN.engine.build(p, KN.ladder(s)[i], KN.seed()));
  };
  acts.yclaim = function () {
    var p = P(), r = KN.year.claim(p);
    if (!r) return;
    save();
    toast('이번 주 보상! 코인 ' + r.coins + '개' + (r.stamp ? ' + 도장 1개' + (r.sticker ? ' + 새 스티커 ' + r.sticker.name : '') : ''));
    KN.fx.celebrate(); go('home');
  };
  acts.yearmap = function () { go('yearmap'); };
  views.yearmap = function () {
    var p = P(), Y = KN.year, cw = Y.week(p), mark = { done: '★', cur: '●', past: '○', future: '' };
    var h = top('1년 과정 진도표', 'tohome', pills(p)) + '<p class="sm">' + pgrade(p.grade) + ' 52주 · 4주를 한 구간으로, 구간 끝 주마다 도전(점선 칸). 끝낸 주 ' + Y.doneWeeks(p) + '/52. 칸을 누르면 그 주의 계획을 볼 수 있어요.</p>';
    for (var m = 0; m < 13; m++) {
      h += '<div class="ymonth"><span class="ml">' + (m + 1) + '구간</span>';
      for (var k = 1; k <= 4; k++) {
        var w = m * 4 + k, st = Y.state(p, w), def = Y.def(p, w);
        h += '<button class="ywk st-' + st + (def.ch ? ' ch' : '') + (w === cw ? ' now' : '') + '" data-act="ywk" data-w="' + w + '" aria-label="' + w + '주차' + (def.ch ? ' 구간 도전' : '') + '"><small>' + w + '</small><b>' + (def.ch && st !== 'done' ? '도전' : mark[st]) + '</b></button>';
      }
      h += '</div>';
    }
    h += '<div class="sm gap">★ 끝낸 주 · ● 이번 주 · ○ 못 채운 지난 주(언제든 다시 해도 돼요)</div>';
    render(h);
  };
  acts.ywk = function (t) {
    var p = P(), w = +t.getAttribute('data-w'), pr = KN.year.progress(p, w), rg = KN.year.range(p, w);
    sheet('<h2>' + w + '주차' + (pr.def.ch ? ' · 구간 도전' : '') + '</h2><p class="sm">' + esc(pr.def.theme) + ' · ' + KN.days.dateLabel(rg[0]) + ' ~ ' + KN.days.dateLabel(rg[1]) + '</p>' +
      pr.rows.map(function (r) { return '<div class="sumrow"><span class="k">' + esc(KN.funName(r.subj)) + '</span><b>' + r.have + '/' + r.need + '판</b><span class="sm">' + esc(planNodeLabel(r.unit, r.tier)) + (r.ru !== r.unit || r.rt !== r.tier ? ' · 복습 ' + esc(planNodeLabel(r.ru, r.rt)) : '') + '</span></div>'; }).join('') +
      '<p class="sm gap">보상: 코인 ' + (pr.reward.coins || 0) + '개' + (pr.reward.stamp ? ' + 도장 1개' : '') + (pr.claimed ? ' (받음)' : '') + '</p><div class="gap"><button class="btn soft" data-sa="x">닫기</button></div>');
    sheetActs.x = closeSheet;
  };
  /* 부모: 주차 변경 */
  acts.ychg = function (t) {
    var p = store.profile(t.getAttribute('data-id')), Y = KN.year;
    function draw() {
      var w = Y.week(p);
      sheet('<h2>' + esc(p.name) + ' 학습 주차</h2><p class="sm">1년 과정(52주) 중 지금 몇 주차로 볼지 정해요. 공부 기록은 그대로 두고 계획 위치만 바뀌어요.</p>' +
        '<div class="row gap2 gap"><button class="btn soft small" data-sa="m4">−4</button><button class="btn soft small" data-sa="m1">−1</button><b class="grow center" id="ywv">' + w + '주차</b><button class="btn soft small" data-sa="p1">+1</button><button class="btn soft small" data-sa="p4">+4</button></div>' +
        '<p class="sm center">' + esc(Y.def(p, w).theme) + '</p>' +
        '<div class="row gap2 gap"><button class="btn soft grow" data-sa="rs">처음부터 다시 (1주차)</button><button class="btn green grow" data-sa="x">닫기</button></div>');
    }
    function mv(n) { return function () { Y.setWeek(p, Y.week(p) + n); save(); draw(); }; }
    sheetActs.m4 = mv(-4); sheetActs.m1 = mv(-1); sheetActs.p1 = mv(1); sheetActs.p4 = mv(4);
    sheetActs.rs = function () { Y.restart(p); save(); draw(); };
    sheetActs.x = function () { closeSheet(); go('parent'); };
    draw();
  };

  /* ---------- 기록 보내기 (사용자가 누를 때만. 앱이 몰래 보내지 않는다) ---------- */
  function shareText(text) {
    var done = function () { toast('복사했어요. 붙여 넣어 보내세요.'); };
    var manual = function () {
      sheet('<h2>글을 복사해 보내세요</h2><textarea class="t gap" id="shtx" readonly>' + esc(text) + '</textarea><div class="gap2"><button class="btn soft" data-sa="x">닫기</button></div>');
      sheetActs.x = closeSheet;
      var ta = document.getElementById('shtx'); if (ta) { ta.focus(); ta.select(); }
    };
    if (navigator.share) {
      navigator.share({ title: '꿈나무 배움터', text: text }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
    } else copy();
    function copy() {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, manual); else manual();
    }
  }
  acts.sendrec = function (t) {
    var p = store.profile(t.getAttribute('data-id')), kind = 'today';
    function draw() {
      sheet('<h2>' + esc(p.name) + ' 기록 보내기</h2><div class="row gap"><button class="btn small ' + (kind === 'today' ? 'green' : 'soft') + ' grow" data-sa="k1">오늘</button><button class="btn small ' + (kind === 'week' ? 'green' : 'soft') + ' grow" data-sa="k2">이번 주(7일)</button></div>' +
        '<div class="card gap sharetxt" id="shprev">' + esc(KN.summary.text(p, kind)).split('\n').join('<br>') + '</div>' +
        '<p class="sm gap">별명과 공부 요약만 담겨요. 보내기를 누를 때만 공유창이 열려요.</p>' +
        '<div class="row gap2"><button class="btn soft grow" data-sa="x">닫기</button><button class="btn green grow" data-sa="send">보내기</button></div>');
    }
    sheetActs.k1 = function () { kind = 'today'; draw(); };
    sheetActs.k2 = function () { kind = 'week'; draw(); };
    sheetActs.x = closeSheet;
    sheetActs.send = function () { shareText(KN.summary.text(p, kind)); };
    draw();
  };
  acts.sharetoday = function () { var p = P(); if (p) shareText(KN.summary.text(p, 'today')); };

  views.parent = function () {
    var s = store.get();
    var h = top('부모 화면', 'toprofiles');
    h += s.profiles.map(summaryCard).join('') || '<div class="card center">프로필이 없어요.</div>';
    h += '<div class="gap"><button class="btn big green" data-act="addprofile">프로필 추가</button></div>';
    h += '<h3 class="gap2">백업과 복원</h3><p class="sm">기록은 이 기기에만 있어요. 기기를 바꾸거나 앱 데이터를 지우기 전에 내보내기로 파일을 저장해 두세요.</p>' +
      '<div class="row gap"><button class="btn soft grow" data-act="export">내보내기</button><button class="btn soft grow" data-act="import">가져오기</button></div>';
    h += '<h3 class="gap2">부모 영어</h3><div class="card"><div class="sm">엄마·아빠가 기초 소리와 알파벳부터 일상·육아 회화까지 하루 10분씩 익히는 코스예요. 부모 프로필별로 기록하고, 아이 기록에는 들어가지 않아요. (프로필 ' + (s.settings.parents || []).length + '명)</div><div class="gap"><button class="btn big green" data-act="topareng">부모 영어 시작</button></div></div>';
    h += '<h3 class="gap2">축하 소리</h3><div class="gap"><button class="btn soft" id="sndb" data-act="sndtoggle">' + (s.settings.sound === false ? '축하 소리 꺼짐 (누르면 켜기)' : '축하 소리 켜짐 (누르면 끄기)') + '</button></div>';
    h += '<h3 class="gap2">비밀번호</h3><div class="gap"><button class="btn soft" data-act="changepin">비밀번호 바꾸기</button></div>';
    h += '<h3 class="gap2">안내</h3><div class="card sm">· 아이 실명·사진·음성은 받지 않아요. 별명만 써요.<br>' + (KN.bibleCredit && KN.hasBibleText() ? '· ' + esc(KN.bibleCredit) + '. 본문은 바꾸거나 자르지 않고 그대로 실었어요.<br>' : '') + '· 서버·광고·결제·로그인이 없고, 기록은 이 기기 안에만 저장돼요.<br>· 문제는 학습 연습용이에요. 성적이나 능력의 변화를 약속하지 않아요.<br>· 두뇌 게임은 연습하면 그 게임이 쉬워질 수 있어요.</div>';
    render(h);
  };
  acts.addprofile = function () { go('newprofile', {}); };
  acts.changepin = function () { pinScreen({ title: '새 비밀번호 4자리', confirm: true, back: 'toparent', ok: function (pin) { store.get().pin = KN.hash(pin); save(); go('parent'); toast('비밀번호를 바꿨어요.'); } }); };
  acts.toparent = function () { go('parent'); };

  views.newprofile = function (o) {
    o = o || {};
    var st = { kind: 'child', name: '', grade: 0, ch: '' };
    function kindBtn(k, label) { return '<button class="gchip kchip' + (st.kind === k ? ' on' : '') + '" data-act="nk" data-k="' + k + '" aria-pressed="' + (st.kind === k) + '">' + label + '</button>'; }
    function draw() {
      var h = (o.first ? '<div class="center gap"><h1>프로필 만들기</h1></div>' : top('프로필 추가', 'toparent'));
      h += '<label class="f">누구의 프로필이에요?</label><div class="chips kinds">' + kindBtn('child', '아이') + kindBtn('parent', '엄마·아빠(부모)') + '</div>';
      if (st.kind === 'parent') {   /* 부모: 이름만. 학년·캐릭터 없음 */
        h += '<label class="f" for="nm">이름이나 별명 (10글자까지)</label><input class="t" id="nm" maxlength="10" autocomplete="off" value="' + esc(st.name) + '" placeholder="예: 엄마, 아빠">';
        h += '<p class="sm gap">부모 영어(알파벳부터 일상·육아 회화)를 하루 10분씩 공부하는 프로필이에요. 학년이나 캐릭터는 없어요. 기록은 아이 기록과 따로, 이 기기 안에만 저장돼요.</p>';
        h += '<div class="gap2"><button class="btn big green" data-act="mkp">만들기</button></div>';
        render(h);
        var pin = document.getElementById('nm'); pin.addEventListener('input', function () { st.name = pin.value; });
        return;
      }
      h += '<label class="f" for="nm">별명 (실명 대신, 8글자까지)</label><input class="t" id="nm" maxlength="8" autocomplete="off" value="' + esc(st.name) + '" placeholder="예: 하늘이">';
      h += '<label class="f">학년</label><div class="chips">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (g) { return '<button class="gchip' + (st.grade === g ? ' on' : '') + '" data-act="ng" data-g="' + g + '">' + pgrade(g) + '</button>'; }).join('') + '</div>';
      h += '<label class="f">캐릭터 고르기</label><div class="cgrid">' + KN.chars.map(function (c) { return '<button class="cpick' + (st.ch === c.id ? ' on' : '') + '" data-act="nc" data-c="' + c.id + '">' + KN.ui.avatar({ char: c.id, deco: { bg: 'bg-pink' } }) + '<span>' + esc(c.name) + '</span></button>'; }).join('') + '</div>';
      h += '<div class="gap2"><button class="btn big green" data-act="mk">만들기</button></div>';
      render(h);
      var inp = document.getElementById('nm'); inp.addEventListener('input', function () { st.name = inp.value; });
    }
    acts.nk = function (t) {
      var k = t.getAttribute('data-k'); if (k !== 'child' && k !== 'parent') return;
      var inp = document.getElementById('nm'); if (inp) st.name = inp.value;
      st.kind = k; if (k === 'child') st.name = st.name.slice(0, 8);   /* 아이 별명은 8글자까지 */
      draw();
    };
    acts.mkp = function () {
      var name = (document.getElementById('nm').value || '').trim();
      if (!name) return toast('이름을 써 주세요.');
      var cfg = store.get().settings, PE = KN.pe;
      if (!PE) return toast('부모 영어를 불러오지 못했어요.');
      if (cfg.parents.length >= PE.MAXP) return toast('부모 프로필은 ' + PE.MAXP + '명까지 만들 수 있어요.');
      var p = PE.newParent(name, cfg); if (!p) return toast('이름을 다시 써 주세요.');
      cfg.parents.push(p); cfg.parentLast = p.id; cur.parentId = p.id; cur.peFrom = o.first ? 'profiles' : 'parent';
      save(); go('pehome'); toast(p.name + ' 프로필을 만들었어요.');
    };
    acts.ng = function (t) { st.grade = +t.getAttribute('data-g'); st.name = document.getElementById('nm').value; draw(); };
    acts.nc = function (t) { st.ch = t.getAttribute('data-c'); st.name = document.getElementById('nm').value; draw(); };
    acts.mk = function () {
      st.name = document.getElementById('nm').value.trim();
      if (!st.name) return toast('별명을 써 주세요.');
      if (!st.grade) return toast('학년을 골라 주세요.');
      if (!st.ch) return toast('캐릭터를 골라 주세요.');
      var p = KN.newProfile(st.name, st.grade, st.ch); store.add(p);
      if (o.first) { cur.pid = p.id; store.get().last = p.id; go('home'); } else go('parent');
      toast(st.name + ' 프로필을 만들었어요.');
    };
    draw();
  };

  acts.pset = function (t) {
    var p = store.profile(t.getAttribute('data-id'));
    function draw() {
      sheet('<h2>' + esc(p.name) + ' 설정</h2>' +
        '<label class="f">하루 권장 시간</label><div class="row"><button class="btn soft small" data-sa="lm">−5</button><b class="grow center" id="lim">' + p.limitMin + '분</b><button class="btn soft small" data-sa="lp">+5</button></div><p class="sm">기준: 초1-2 20분 · 초3-4 30분 · 초5-6 40분 · 중학생 50분. 시간이 지나면 쉬자는 안내가 떠요.</p>' +
        '<label class="f">문제 읽어 주기</label><button class="btn soft" data-sa="vo">' + (p.voice ? '켜짐 (누르면 끄기)' : '꺼짐 (누르면 켜기)') + '</button>' +
        '<label class="f">학년</label><div class="chips">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (g) { return '<button class="gchip' + (p.grade === g ? ' on' : '') + '" data-sa="gr" data-g="' + g + '">' + pgrade(g) + '</button>'; }).join('') + '</div>' +
        '<div class="row gap2"><button class="btn danger grow" data-sa="del">프로필 지우기</button><button class="btn soft grow" data-sa="x">닫기</button></div>');
    }
    sheetActs.lm = function () { p.limitMin = Math.max(10, p.limitMin - 5); save(); draw(); };
    sheetActs.lp = function () { p.limitMin = Math.min(120, p.limitMin + 5); save(); draw(); };
    sheetActs.vo = function () { p.voice = !p.voice; save(); draw(); };
    sheetActs.gr = function (b) { KN.setGrade(p, +b.getAttribute('data-g')); save(); draw(); };   /* 기록은 그대로, 단계 위치는 학년별로 기억 */
    sheetActs.x = function () { closeSheet(); go('parent'); };
    sheetActs.del = function () {
      confirmSheet(p.name + ' 프로필을 지울까요?', '공부 기록, 별, 코인, 꾸미기가 모두 사라지고 되돌릴 수 없어요. 먼저 백업을 해 두면 좋아요.', '지우기', function () { store.remove(p.id); go('parent'); toast('지웠어요.'); }, true);
    };
    draw();
  };

  /* 아이 홈에서 비밀번호 없이: 이름·학년·캐릭터 바꾸기. 지우기·내보내기·가져오기·비밀번호·시간·읽어주기는 여기 없다(부모 화면 전용) */
  acts.myedit = function () {
    var p = P(); if (!p || cur.view !== 'home') return;
    var st = { name: p.name, grade: p.grade, ch: KN.charOf(p.char).id };
    function keepName() { var i = document.getElementById('en'); if (i) st.name = i.value; }
    function draw() {
      sheet('<h2>내 정보 바꾸기</h2>' +
        '<label class="f" for="en">별명 (실명 대신, 8글자까지)</label><input class="t" id="en" maxlength="8" autocomplete="off" value="' + esc(st.name) + '">' +
        '<label class="f">학년 (언제든 바꿔도 돼요. 기록은 그대로예요)</label><div class="chips">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (g) { return '<button class="gchip' + (st.grade === g ? ' on' : '') + '" data-sa="meg" data-g="' + g + '">' + pgrade(g) + '</button>'; }).join('') + '</div>' +
        '<label class="f">캐릭터 고르기</label><div class="cgrid">' + KN.chars.map(function (c) { return '<button class="cpick' + (st.ch === c.id ? ' on' : '') + '" data-sa="mec" data-c="' + c.id + '">' + KN.ui.avatar({ char: c.id, deco: { bg: 'bg-pink' } }) + '<span>' + esc(c.name) + '</span></button>'; }).join('') + '</div>' +
        '<div class="row gap2"><button class="btn soft grow" data-sa="mex">닫기</button><button class="btn green grow" data-sa="mes">저장</button></div>');
    }
    sheetActs.meg = function (b) { keepName(); var g = +b.getAttribute('data-g'); if (g >= 1 && g <= 9) st.grade = g; draw(); };
    sheetActs.mec = function (b) { keepName(); var c = b.getAttribute('data-c'); if (KN.chars.some(function (x) { return x.id === c; })) st.ch = c; draw(); };
    sheetActs.mex = closeSheet;
    sheetActs.mes = function () {
      keepName();
      var name = String(st.name == null ? '' : st.name).replace(/[\x00-\x1f<>]/g, '').trim().slice(0, 8);
      if (!name) return toast('별명을 써 주세요.');
      var q = P(); if (!q || q.id !== p.id) return closeSheet();
      q.name = name; q.char = st.ch; KN.setGrade(q, st.grade); save(); closeSheet(); go('home'); toast('바꿨어요.');
    };
    draw();
  };

  acts.record = function (t) { go('record', t.getAttribute('data-id')); };
  views.record = function (id) {
    var p = store.profile(id);
    var h = top(p.name + ' 기록', 'toparent');
    h += '<div class="card"><table class="rec"><tr><th>과목</th><th>지금 단계</th><th>판</th><th>최근 5판</th></tr>' + KN.subjects.map(function (s) {
      var L = KN.ladder(s.id); if (!L.length) return '';
      var pos = p.pos[s.id] == null ? KN.startIndex(s.id, p.grade) : p.pos[s.id], n = L[Math.min(pos, L.length - 1)];
      var rs = p.rounds.filter(function (r) { return r.subj === s.id; }), l5 = rs.slice(-5);
      var avg = l5.length ? Math.round(100 * l5.reduce(function (a, r) { return a + r.rate; }, 0) / l5.length) + '%' : '-';
      return '<tr><td>' + esc(KN.parentName(s.id)) + '</td><td>' + esc(nodeLabel(n)) + '</td><td>' + rs.length + '</td><td>' + avg + '</td></tr>';
    }).join('') + '</table></div>';
    h += '<div class="card"><b>요약</b><div class="sm">레벨 ' + KN.rewards.level(p.xp) + ' · 별 ' + p.stars + ' · 코인 ' + p.coins + ' · 배지 ' + p.badges.length + '개<br>다시 보기 목록 ' + p.wrong.length + '개 (이겨낸 문제 ' + (p.graduated || 0) + '개)<br>오늘 공부 ' + Math.floor(((p.today && p.today.d === KN.today()) ? p.today.sec : 0) / 60) + '분</div></div>';
    h += '<h3 class="gap2">최근 기록</h3><div class="card"><table class="rec">' + p.rounds.slice(-10).reverse().map(function (r) {
      var u = KN.unit(r.unit);
      return '<tr><td>' + esc(r.d.slice(5)) + '</td><td>' + esc(u ? u.name : r.unit === 'convo' ? '영어 회화' : '다시 보기') + (u && u.tiers > 1 ? ' ' + r.tier + '단계' : '') + '</td><td>' + Math.round(r.rate * 100) + '%</td></tr>';
    }).join('') + (p.rounds.length ? '' : '<tr><td>아직 기록이 없어요.</td></tr>') + '</table></div>';
    render(h);
  };

  acts.export = function () {
    var text = store.exportJSON(), name = 'kkumnamu-backup-' + KN.today() + '.json';
    var art = KN.works.artSize(store.get().profiles.map(function (p) { return p.id; })), big = text.length > 200000;
    sheet('<h2>내보내기</h2><p class="sm gap">아래 버튼으로 파일을 저장하세요.' + (big ? '' : ' 저장이 안 되면 글자를 복사해 두어도 돼요.') + '</p>' +
      '<p class="sm gap" id="bkinfo">날짜별 기록과 그림 작품(' + art.count + '장), 내가 만든 노래도 함께 담겨요. 파일 크기 약 ' + Math.max(1, Math.round(text.length / 1024)) + 'KB' + (big ? ' — 그림이 많아 커졌어요. 글자 표시는 생략하고 파일로만 저장해요.' : '. 그림이 많으면 파일이 커져요.') + '</p>' + (big ? '' : '<textarea class="t gap" id="bk" readonly>' + esc(text) + '</textarea>') + '<div class="row gap2"><button class="btn green grow" data-sa="dl">파일로 저장</button><button class="btn soft grow" data-sa="x">닫기</button></div>');
    sheetActs.x = closeSheet;
    sheetActs.dl = function () {
      try {
        var blob = new Blob([text], { type: 'application/json' }), url = URL.createObjectURL(blob);
        var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        toast('저장했어요: ' + name);
      } catch (e) { toast('저장하지 못했어요. 글자를 복사해 두세요.'); }
    };
  };
  acts.import = function () {
    sheet('<h2>가져오기</h2><p class="sm gap">저장해 둔 파일을 고르거나 글자를 붙여 넣어요. 지금 있는 기록은 가져온 내용으로 바뀌어요.</p><input type="file" id="bf" accept=".json,application/json" class="gap"><textarea class="t gap" id="bt" placeholder="여기에 붙여 넣기"></textarea><div class="row gap2"><button class="btn danger grow" data-sa="go">가져오기</button><button class="btn soft grow" data-sa="x">닫기</button></div>');
    sheetActs.x = closeSheet;
    var fileText = '';
    document.getElementById('bf').addEventListener('change', function (e) {
      var f = e.target.files[0]; if (!f) return;
      var rd = new FileReader(); rd.onload = function () { fileText = String(rd.result); document.getElementById('bt').value = fileText; }; rd.readAsText(f);
    });
    sheetActs.go = function () {
      var text = document.getElementById('bt').value || fileText;
      try { store.artLost = false; var n = store.importJSON(text); closeSheet(); go('parent'); toast('프로필 ' + n + '개를 가져왔어요.' + (store.artLost ? ' (저장 공간이 모자라 일부 그림은 못 가져왔어요)' : '')); }
      catch (e) { toast('가져오지 못했어요: ' + (e.message || '파일 형식이 달라요')); }
    };
  };

  /* ---------- 시작 ---------- */
  app.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-act]'); if (!t || !app.contains(t)) return;
    var a = t.getAttribute('data-act'); if (acts[a]) acts[a](t, e);
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { var p = P(); if (p) save(); } });
  window.addEventListener('pagehide', function () { var p = P(); if (p) save(); });
  KN.app = { go: go, cur: cur, acts: acts, views: views, startRound: startRound, render: render, top: top, pills: pills, sheet: sheet, closeSheet: closeSheet, sheetActs: sheetActs, toast: toast, save: save, P: P };

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(function () { /* 오프라인 캐시가 없어도 앱은 동작해요 */ });
  }
  store.load();
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) { /* 지원하지 않는 브라우저 */ }
  go('start');
})();

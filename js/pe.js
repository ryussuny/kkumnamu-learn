/* 부모 영어 — 레슨 문제 만들기 · 진행 기록 · 복습 · 부모 프로필. (자료: js/pe-data.js, 화면: js/app-pe.js)
   레슨 종류(kind)마다 plan(레슨,난수) = 낼 수 있는 문제 목록 [{t,i}], make(레슨,t,i,난수) = 문제 하나, rows(레슨) = 공부 화면 줄.
     letters  레슨.letters = [[글자, 한글이름, 낱말, 낱말뜻, 낱말 한글표기]]      t: name(한글 이름→글자) first(낱말→첫 글자) echo
     sets     레슨.sets = [{f:'차이', w:[[영어,뜻],…]}]                         t: pick(들은 낱말 고르기) echo   i = 묶음*10+낱말
     beats    레슨.words = [[영어,뜻,'마디-나눔',마디 수]]                         t: beats echo
     stress   레슨.words = [[영어,뜻,'마디-나눔',센 마디(0부터)]]                 t: stress echo
     check    레슨.from = [레슨 id…], per = 레슨마다 뽑을 개수                      앞 레슨에서 골고루 뽑는다
   진행: 부모 프로필 p = { id, name, created, mom:{회화 별}, pe:{레슨id:{best,plays,last}}, wrong:[{l,t,i,box,due}], days:{날짜:레슨수} }
   설정(settings.parents)에 저장되며 아이 기록과 섞이지 않는다. 녹음·서버·외부 요청 없음. 소리는 브라우저 음성(speechSynthesis en-US)뿐. */
(function (g) {
  var KN = g.KN = g.KN || {};
  var PE = KN.pe = KN.pe || {};
  var mk = KN.mk;
  var CAP = 24, ECHO_KEEP = 4, GATE = 80, DONE = 70, MAXP = 6;
  PE.CAP = CAP; PE.GATE = GATE; PE.DONE = DONE;
  var NL = String.fromCharCode(10);
  function can() { return !!(KN.canSpeak && KN.canSpeak()); }
  function say(text) { return can() ? { text: text, lang: 'en-US' } : null; }
  function withSay(q, text, label) { var s = say(text); if (s) { q.say = s; q.sayLabel = label || '소리 듣기'; } return q; }
  function fin(q, l, t, i) { q.unit = 'pe'; q.subj = 'eng'; q.tier = 1; q.pe = { l: l, t: t, i: i }; if (t === 'echo') q.noReview = true; return q; }

  /* ---- 찾기 ---- */
  PE.level = function (id) { for (var i = 0; i < PE.levels.length; i++) if (PE.levels[i].id === id) return PE.levels[i]; return null; };
  PE.lesson = function (lid) {
    for (var i = 0; i < PE.levels.length; i++) { var ls = PE.levels[i].lessons; for (var j = 0; j < ls.length; j++) if (ls[j].id === lid) return ls[j]; }
    return null;
  };
  PE.levelOf = function (lid) { for (var i = 0; i < PE.levels.length; i++) if (PE.levels[i].id === lid.split('.')[0]) return PE.levels[i]; return null; };
  PE.checkLesson = function (level) { var ls = level.lessons; return ls[ls.length - 1].kind === 'check' ? ls[ls.length - 1] : null; };

  /* ---- 레슨 종류별 문제 ---- */
  var K = PE.kinds = {};
  var ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  function oneBased(n) { return n + '번째 마디'; }

  K.letters = {
    plan: function (L) { var p = []; L.letters.forEach(function (x, i) { p.push({ t: 'name', i: i }, { t: 'first', i: i }, { t: 'echo', i: i }); }); return p; },
    make: function (L, t, i, r) {
      var x = L.letters[i], A = x[0], others = r.shuffle(ALPHA.filter(function (c) { return c !== A && PE.AZ[c][0] !== PE.AZ[A][0]; })).slice(0, 3), q;
      if (t === 'name') {
        q = mk(r, '한글로 "' + x[1] + '"라고 읽는 알파벳은 어느 것일까요?', A, A + ' ' + A.toLowerCase() + ' = ' + x[1] + '  (' + x[2] + ' ' + x[3] + ')', { wrong: others, v: { t: 'pe-name', l: L.id, i: i } });
      } else if (t === 'first') {
        q = mk(r, '낱말 ' + x[2] + ' (' + x[3] + ') 는 어떤 글자로 시작할까요?', A, x[2] + ' 은(는) ' + A + ' 로 시작해요. ' + A + ' = ' + x[1], { wrong: others, v: { t: 'pe-first', l: L.id, i: i } });
        withSay(q, x[2], '낱말 듣기');
      } else {
        q = mk(r, '소리 내어 따라 말해 봐요.' + NL + A + ' ' + A.toLowerCase() + '  -  ' + x[2] + NL + '(' + x[1] + ' · ' + x[4] + ' · ' + x[3] + ')', A + ' ' + x[2], A + ' ' + x[2] + '  =  ' + x[1] + ', ' + x[3], { kind: 'echo', v: { t: 'pe-echo', l: L.id, i: i } });
        withSay(q, A + '. ' + x[2], '소리 듣기');
      }
      return fin(q, L.id, t, i);
    },
    rows: function (L) { return L.letters.map(function (x) { return { main: x[0] + ' ' + x[0].toLowerCase(), sub: x[1], word: x[2], ko: x[3], hint: x[4], say: x[2] }; }); }
  };

  /* sets 의 i = 묶음*10 + 낱말 번호 */
  function flat(L) { var o = []; L.sets.forEach(function (s, si) { s.w.forEach(function (w, wi) { o.push(si * 10 + wi); }); }); return o; }
  K.sets = {
    plan: function (L) { var p = []; flat(L).forEach(function (i) { p.push({ t: 'pick', i: i }); }); L.sets.forEach(function (s, si) { p.push({ t: 'echo', i: si }); }); return p; },
    make: function (L, t, i, r) {
      var q, s, w, words;
      if (t === 'pick') {
        s = L.sets[Math.floor(i / 10)]; w = s.w[i % 10]; words = s.w.map(function (x) { return x[0]; });
        var diff = s.w.map(function (x) { return x[0] + ' = ' + x[1]; }).join('  /  ');
        if (can()) q = mk(r, '잘 듣고, 들린 낱말을 골라요.' + NL + '(소리 듣기를 눌러요. 다시 들어도 돼요)', w[0], diff + '  [' + s.f + ']', { choices: words, v: { t: 'pe-pick', l: L.id, i: i } });
        else q = mk(r, '뜻에 맞는 낱말을 골라요.' + NL + '뜻: ' + w[1], w[0], diff + '  [' + s.f + ']', { choices: words, v: { t: 'pe-pick', l: L.id, i: i } });
        withSay(q, w[0], '낱말 듣기');
      } else {
        s = L.sets[i]; words = s.w.map(function (x) { return x[0]; });
        q = mk(r, '차이를 느끼며 소리 내어 말해 봐요.' + NL + words.join('  -  ') + NL + '(' + s.w.map(function (x) { return x[1]; }).join(' - ') + ')', words.join(' '), s.w.map(function (x) { return x[0] + ' = ' + x[1]; }).join('  /  '), { kind: 'echo', v: { t: 'pe-echo', l: L.id, i: i } });
        withSay(q, words.join('. ') + '.', '소리 듣기');
      }
      return fin(q, L.id, t, i);
    },
    rows: function (L) {
      var o = [];
      L.sets.forEach(function (s) { o.push({ sep: s.f }); s.w.forEach(function (w) { o.push({ main: w[0], ko: w[1], say: w[0] }); }); });
      return o;
    }
  };

  K.beats = {
    plan: function (L) { var p = []; L.words.forEach(function (w, i) { p.push({ t: 'beats', i: i }); }); L.words.forEach(function (w, i) { if (i % 4 === 0) p.push({ t: 'echo', i: i }); }); return p; },
    make: function (L, t, i, r) {
      var w = L.words[i], q;
      if (t === 'beats') {
        q = mk(r, '낱말을 소리 내어 읽어 보고, 몇 마디로 읽는지 골라요.' + NL + w[0] + '  (' + w[1] + ')', w[3] + '마디', w[0] + ' = ' + w[2] + ' → ' + w[3] + '마디' + (w[3] === 1 ? '. 자음 사이·끝에 "으"를 넣지 않고 한 번에 읽어요.' : ''), { choices: ['1마디', '2마디', '3마디', '4마디'], v: { t: 'pe-beats', l: L.id, i: i } });
        withSay(q, w[0], '낱말 듣기');
      } else {
        q = mk(r, '소리 내어 따라 말해 봐요.' + NL + w[0] + '  (' + w[3] + '마디)' + NL + '(' + w[1] + ')', w[0], w[0] + ' = ' + w[1] + ', ' + w[3] + '마디', { kind: 'echo', v: { t: 'pe-echo', l: L.id, i: i } });
        withSay(q, w[0], '낱말 듣기');
      }
      return fin(q, L.id, t, i);
    },
    rows: function (L) { return L.words.map(function (w) { return { main: w[0], sub: w[2] + ' (' + w[3] + '마디)', ko: w[1], say: w[0] }; }); }
  };

  function stressShow(sylls, k) { return sylls.split('-').map(function (s, j) { return j === k ? s.toUpperCase() : s; }).join('-'); }
  K.stress = {
    plan: function (L) { var p = []; L.words.forEach(function (w, i) { p.push({ t: 'stress', i: i }); }); L.words.forEach(function (w, i) { if (i % 4 === 0) p.push({ t: 'echo', i: i }); }); return p; },
    make: function (L, t, i, r) {
      var w = L.words[i], n = w[2].split('-').length, ch = [], k, q;
      for (k = 1; k <= n; k++) ch.push(oneBased(k));
      if (t === 'stress') {
        q = mk(r, '낱말을 듣고, 가장 세게 읽는 마디를 골라요.' + NL + w[0] + '  (' + w[2] + ')  ' + w[1], oneBased(w[3] + 1), w[0] + ' → ' + stressShow(w[2], w[3]) + ' (' + oneBased(w[3] + 1) + '를 세게)', { choices: ch, v: { t: 'pe-stress', l: L.id, i: i } });
        withSay(q, w[0], '낱말 듣기');
      } else {
        q = mk(r, '세게 읽을 마디를 크게 하며 따라 말해 봐요.' + NL + stressShow(w[2], w[3]) + NL + '(' + w[1] + ')', w[0], w[0] + ' → ' + stressShow(w[2], w[3]), { kind: 'echo', v: { t: 'pe-echo', l: L.id, i: i } });
        withSay(q, w[0], '낱말 듣기');
      }
      return fin(q, L.id, t, i);
    },
    rows: function (L) { return L.words.map(function (w) { return { main: stressShow(w[2], w[3]), sub: w[0], ko: w[1], say: w[0] }; }); }
  };

  /* cards: 레슨.cards = [[영어, 뜻, 같은뜻묶음?]] — 영어가 . ? ! 로 끝나면 표현(문장), 아니면 낱말.
     t: hear(소리→뜻) pick(뜻→영어) order(문장 낱말 순서) echo(문장 따라 말하기)   i = 카드 번호 */
  function isPhrase(c) { return /[.?!]$/.test(c[0]); }
  PE.isPhrase = isPhrase;
  /* 오답 후보: 같은 레슨 먼저, 그다음 같은 단계의 다른 레슨. 낱말은 낱말끼리, 표현은 표현끼리, 같은 뜻 묶음은 제외 */
  function cardWrongs(L, i, key, r) {
    var level = PE.levelOf(L.id), me = L.cards[i], k = key === 'ko' ? 1 : 0, same = [], other = [], seen = {}, out = [];
    seen[KN.norm(me[k])] = 1;
    level.lessons.forEach(function (S) {
      if (S.kind !== 'cards') return;
      S.cards.forEach(function (c, j) {
        if (S === L && j === i) return;
        if (me[2] && c[2] === me[2]) return;
        if (isPhrase(c) !== isPhrase(me)) return;
        (S === L ? same : other).push(c[k]);
      });
    });
    r.shuffle(same).concat(r.shuffle(other)).forEach(function (x) { var n = KN.norm(x); if (out.length < 3 && !seen[n]) { seen[n] = 1; out.push(x); } });
    return out;
  }
  K.cards = {
    plan: function (L) {
      var p = [];
      L.cards.forEach(function (c, i) {
        p.push({ t: i % 2 ? 'pick' : 'hear', i: i });
        if (isPhrase(c)) { if (c[0].split(' ').length >= 3) p.push({ t: 'order', i: i }); p.push({ t: 'echo', i: i }); }
      });
      return p;
    },
    make: function (L, t, i, r) {
      var c = L.cards[i], q, expl = c[0] + '  =  ' + c[1];
      if (t === 'hear') {
        q = mk(r, can() ? '잘 듣고 무슨 뜻인지 골라요.' + NL + '(소리 듣기를 눌러요)' : '영어를 읽고 뜻을 골라요.' + NL + c[0], c[1], expl, { wrong: cardWrongs(L, i, 'ko', r), v: { t: 'pe-hear', l: L.id, i: i } });
        withSay(q, c[0], '소리 듣기');
      } else if (t === 'pick') {
        q = mk(r, '뜻에 맞는 영어를 골라요.' + NL + '뜻: ' + c[1], c[0], expl, { wrong: cardWrongs(L, i, 'en', r), v: { t: 'pe-pick', l: L.id, i: i } });
      } else if (t === 'order') {
        q = mk(r, '낱말을 순서대로 눌러 문장을 만들어요.' + NL + '뜻: ' + c[1], c[0], expl, { kind: 'order', v: { t: 'pe-order', l: L.id, i: i } });
        q.pieces = r.shuffle(c[0].split(' ')); q.joiner = ' ';
        if (q.pieces.join(' ') === c[0]) q.pieces = q.pieces.slice().reverse();
        withSay(q, c[0], '문장 듣기');
      } else {
        q = mk(r, '소리 내어 따라 말해 봐요.' + NL + c[0] + NL + '(' + c[1] + ')', c[0], expl, { kind: 'echo', v: { t: 'pe-echo', l: L.id, i: i } });
        withSay(q, c[0], '문장 듣기');
      }
      return fin(q, L.id, t, i);
    },
    rows: function (L) { return L.cards.map(function (c) { return { main: c[0], ko: c[1], say: c[0] }; }); }
  };

  /* dlg: 대화 한 주제(L.cid 코스의 L.tid)를 기존 영어 회화 문제 틀로 낸다 — t 는 회화의 방식 이름(listen·reply·order·echo), i 는 줄 번호 */
  K.dlg = {
    plan: function (L) {
      var p = [], C = KN.convo, ro = {}, oo = {};
      C.indexes(L.cid, L.tid, 'reply').forEach(function (i) { ro[i] = 1; });
      C.indexes(L.cid, L.tid, 'order').forEach(function (i) { oo[i] = 1; });
      C.topic(L.cid, L.tid).lines.forEach(function (l, i) {
        p.push({ t: 'listen', i: i });
        if (ro[i]) p.push({ t: 'reply', i: i });
        if (oo[i]) p.push({ t: 'order', i: i });
        p.push({ t: 'echo', i: i });
      });
      return p;
    },
    make: function (L, t, i, r) { return fin(KN.convo.make(t, L.cid, L.tid, i, r), L.id, t, i); },
    rows: function (L) {
      return KN.convo.topic(L.cid, L.tid).lines.map(function (l, i) { return { main: (i % 2 ? 'B  ' : 'A  ') + l[0], ko: l[1], say: l[0] }; });
    }
  };

  K.check = {
    plan: function (L, r) {
      var p = [];
      L.from.forEach(function (sid) {
        var S = PE.lesson(sid), pl = K[S.kind].plan(S, r).filter(function (d) { return d.t !== 'echo'; });
        r.shuffle(pl).slice(0, L.per || 2).forEach(function (d) { p.push({ l: sid, t: d.t, i: d.i }); });
      });
      return p;
    },
    rows: function (L) { return []; }
  };

  /* ---- 한 판(레슨) 만들기 ---- */
  PE.make = function (lid, t, i, seed) {
    var L = PE.lesson(lid), r = KN.rng(seed);
    return K[L.kind].make(L, t, i, r);
  };
  /* 낼 문제 목록: 너무 많으면 따라 말하기와 나머지를 씨앗으로 골라 CAP 개로 줄인다 */
  PE.plan = function (L, seed) {
    var r = KN.rng(seed), base = K[L.kind].plan(L, r);
    var list = base.map(function (d) { return d.l ? d : { l: L.id, t: d.t, i: d.i }; });
    if (list.length <= CAP) return orderIt(list, r);
    if (L.kind === 'check') {   /* 확인 레슨: 앞 레슨마다 적어도 한 문제는 꼭 넣고, 남는 자리는 무작위로 */
      var firsts = [], seenL = {}, others = [];
      r.shuffle(list).forEach(function (d) { if (!seenL[d.l]) { seenL[d.l] = 1; firsts.push(d); } else others.push(d); });
      return orderIt(firsts.concat(others).slice(0, CAP), r);
    }
    var echo = list.filter(function (d) { return d.t === 'echo'; }), rest = list.filter(function (d) { return d.t !== 'echo'; });
    var ek = Math.min(ECHO_KEEP, echo.length);
    echo = r.shuffle(echo).slice(0, ek).sort(function (a, b) { return a.i - b.i; });
    var room = CAP - ek, orders = rest.filter(function (d) { return d.t === 'order'; }), core = rest.filter(function (d) { return d.t !== 'order'; });
    if (L.focus === 'order') rest = r.shuffle(orders).slice(0, room).concat(r.shuffle(core).slice(0, Math.max(0, room - orders.length)));   /* 문장 틀 레슨: 순서 맞추기를 먼저 남긴다 */
    else rest = core.length >= room ? r.shuffle(core).slice(0, room) : core.concat(r.shuffle(orders).slice(0, room - core.length));   /* 모자라면 순서 맞추기부터 덜어 낸다 */
    rest = r.shuffle(rest);
    return rest.concat(echo);
  };
  function orderIt(list, r) {
    var echo = list.filter(function (d) { return d.t === 'echo'; }), rest = list.filter(function (d) { return d.t !== 'echo'; });
    return r.shuffle(rest).concat(echo);
  }
  PE.build = function (lid, seed) {
    var L = PE.lesson(lid), plan = PE.plan(L, seed);
    var items = plan.map(function (d, k) {
      var S = PE.lesson(d.l);
      return { q: K[S.kind].make(S, d.t, d.i, KN.rng(seed + 31 * (k + 1) + d.i)), review: null };
    });
    return { unit: { id: 'pe', subj: 'eng', name: '부모 영어', grade: 0, gradeTo: 0 }, node: null, pe: { lid: lid, mode: 'lesson' }, items: items };
  };
  PE.rows = function (L) { return K[L.kind].rows(L); };

  /* ---- 날짜 ---- */
  function addDays(ymd, n) { var d = new Date(ymd + 'T12:00:00'); d.setDate(d.getDate() + n); return KN.today(d); }
  PE.addDays = addDays;

  /* ---- 부모 프로필 ---- */
  var ID = /^[A-Za-z0-9_-]{1,24}$/, DATE = /^\d{4}-\d{2}-\d{2}$/, LID = /^L\d\.\d{2}$/;
  function cleanName(n) { return String(n == null ? '' : n).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 10); }
  PE.cleanOne = function (p) {
    if (!p || typeof p !== 'object' || !ID.test(String(p.id || ''))) return null;
    var o = { id: String(p.id), name: cleanName(p.name) || '부모', created: DATE.test(String(p.created)) ? p.created : KN.today(), mom: KN.convo ? KN.convo.clean(p.mom) : {}, pe: {}, wrong: [], days: {} };
    if (p.pe && typeof p.pe === 'object' && !Array.isArray(p.pe)) Object.keys(p.pe).forEach(function (k) {
      var v = p.pe[k]; if (!LID.test(k) || !PE.lesson(k) || !v || typeof v !== 'object') return;
      o.pe[k] = { best: Math.max(0, Math.min(100, Math.round(Number(v.best)) || 0)), plays: Math.max(0, Math.min(9999, Math.round(Number(v.plays)) || 0)), last: DATE.test(String(v.last)) ? v.last : '' };
    });
    if (Array.isArray(p.wrong)) p.wrong.slice(0, 400).forEach(function (w) {
      if (!w || !LID.test(String(w.l)) || !PE.lesson(w.l) || !K[PE.lesson(w.l).kind]) return;
      var t = String(w.t), i = Math.round(Number(w.i)), box = Math.round(Number(w.box));
      if (!/^[a-z]{3,8}$/.test(t) || !(i >= 0 && i < 1000) || !(box >= 0 && box <= 2) || !DATE.test(String(w.due))) return;
      o.wrong.push({ l: w.l, t: t, i: i, box: box, due: w.due });
    });
    if (p.days && typeof p.days === 'object' && !Array.isArray(p.days)) {
      var ks = Object.keys(p.days).filter(function (k) { return DATE.test(k); }).sort().slice(-400);
      ks.forEach(function (k) { var n = Math.round(Number(p.days[k])); if (n >= 0 && n <= 999) o.days[k] = n; });
    }
    return o;
  };
  PE.cleanParents = function (list) {
    var seen = {}, out = [];
    if (!Array.isArray(list)) return out;
    list.forEach(function (p) { var c = PE.cleanOne(p); if (c && !seen[c.id] && out.length < MAXP) { seen[c.id] = 1; out.push(c); } });
    return out;
  };
  /* 설정 전체를 정리한다. 부모 프로필이 아직 없던 옛 기록이면, 옛 엄마 회화 별(settings.mom)을 첫 부모 프로필로 옮긴다(옛 값은 지우지 않는다) */
  PE.fixSettings = function (s) {
    var had = Array.isArray(s.parents);
    s.parents = PE.cleanParents(s.parents);
    if (!had && s.mom && Object.keys(s.mom).length) {
      var p = PE.cleanOne({ id: 'parent1', name: '엄마', created: KN.today(), mom: s.mom });
      if (p) { s.parents.push(p); s.momMovedTo = p.id; }
    }
    if (typeof s.parentLast !== 'string' || !s.parents.some(function (x) { return x.id === s.parentLast; })) s.parentLast = null;
    return s;
  };
  PE.newParent = function (name, s) {   /* s 를 주면 이미 있는 id 와 겹치지 않을 때까지 다시 만든다 */
    var id, n = 0;
    do { id = 'q' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36) + (n++ ? n : ''); } while (s && s.parents && PE.find(s, id));
    return PE.cleanOne({ id: id, name: name, created: KN.today() });
  };
  PE.MAXP = MAXP;   /* 부모 프로필 최대 수(화면에서도 같은 값을 쓴다) */
  PE.find = function (s, id) { for (var i = 0; i < s.parents.length; i++) if (s.parents[i].id === id) return s.parents[i]; return null; };

  /* ---- 진행 ---- */
  PE.rec = function (p, lid) { return p.pe[lid] || { best: 0, plays: 0, last: '' }; };
  PE.record = function (p, lid, pct) {
    var v = p.pe[lid] || (p.pe[lid] = { best: 0, plays: 0, last: '' });
    v.best = Math.max(v.best, Math.max(0, Math.min(100, Math.round(pct)))); v.plays = Math.min(9999, v.plays + 1); v.last = KN.today();
    p.days[v.last] = Math.min(999, (p.days[v.last] || 0) + 1);
    return v;
  };
  PE.levelStats = function (p, level) {
    var ls = level.lessons, done = 0, i, chk = PE.checkLesson(level);
    for (i = 0; i < ls.length; i++) if (PE.rec(p, ls[i].id).best >= DONE) done++;
    var cb = chk ? PE.rec(p, chk.id).best : 0;
    return { done: done, total: ls.length, check: cb, passed: !!chk && cb >= GATE };
  };
  /* 권하는 단계: 확인 레슨(80%)을 넘기지 못한 첫 단계 */
  PE.recommended = function (p) {
    for (var i = 0; i < PE.levels.length; i++) if (!PE.levelStats(p, PE.levels[i]).passed) return PE.levels[i];
    return PE.levels[PE.levels.length - 1];
  };
  PE.nextLesson = function (p, level) {
    var ls = level.lessons; for (var i = 0; i < ls.length; i++) if (PE.rec(p, ls[i].id).best < DONE) return ls[i];
    return null;
  };

  /* ---- 틀린 문제 복습 (1일 · 3일 · 7일 뒤, 세 번 맞히면 졸업 — 아이 쪽 규칙과 같다) ---- */
  var GAP = [1, 3, 7];
  function wkey(w) { return w.l + '|' + w.t + '|' + w.i; }
  PE.addWrong = function (p, d) {
    var k = wkey(d), today = KN.today(), j;
    for (j = 0; j < p.wrong.length; j++) if (wkey(p.wrong[j]) === k) { p.wrong[j].box = 0; p.wrong[j].due = addDays(today, 1); return; }
    p.wrong.push({ l: d.l, t: d.t, i: d.i, box: 0, due: addDays(today, 1) });
    if (p.wrong.length > 400) p.wrong.shift();
  };
  PE.due = function (p, today) { today = today || KN.today(); return p.wrong.filter(function (w) { return w.due <= today; }); };
  PE.buildReview = function (p, seed, today) {
    var r = KN.rng(seed), list = r.shuffle(PE.due(p, today)).slice(0, 12);
    var items = list.map(function (w, k) {
      var q = K[PE.lesson(w.l).kind].make(PE.lesson(w.l), w.t, w.i, KN.rng(seed + 17 * (k + 1) + w.i));
      return { q: q, review: w };
    });
    return { unit: { id: 'pe', subj: 'eng', name: '부모 영어', grade: 0, gradeTo: 0 }, node: null, pe: { lid: null, mode: 'review' }, items: items };
  };
  /* 한 판이 끝났을 때: 기록을 고치고 요약을 돌려준다 */
  PE.finish = function (p, round, results) {
    var n = results.length, sc = 0, wrong = 0, grad = 0, i;
    results.forEach(function (x) { sc += x.score; });
    var rate = n ? sc / n : 0, pct = Math.round(rate * 100);
    for (i = 0; i < n; i++) {
      var it = round.items[i], q = it.q, ok = results[i].score >= 0.999;
      if (round.pe.mode === 'review' && it.review) {
        var w = it.review, at = p.wrong.indexOf(w);
        if (at < 0) continue;
        if (ok) { if (w.box >= 2) { p.wrong.splice(at, 1); grad++; } else { w.box++; w.due = addDays(KN.today(), GAP[w.box]); } }
        else { w.box = 0; w.due = addDays(KN.today(), 1); wrong++; }
      } else if (!ok && !q.noReview) { PE.addWrong(p, q.pe); wrong++; }
    }
    var gated = false;
    if (round.pe.mode === 'lesson') {
      PE.record(p, round.pe.lid, pct);
      var level = PE.levelOf(round.pe.lid), chk = PE.checkLesson(level);
      gated = !!chk && chk.id === round.pe.lid && pct >= GATE;
    }
    return { rate: rate, pct: pct, score: sc, total: n, wrong: wrong, grad: grad, gated: gated, mode: round.pe.mode, lid: round.pe.lid };
  };

  /* ---- 검토용 목록 (개발 저장소의 docs 폴더에만 생김, 앱 배포 대상 아님) ---- */
  PE.reviewText = function () {
    var out = ['부모 영어 자료 검토 목록 — scripts/check-pe.js 가 만든다. 사람이 영어의 정확함·한국어 뜻·한글 표기(비슷한 소리인지)를 확인하는 용도.', ''];
    PE.levels.forEach(function (lv) {
      out.push('■ ' + lv.id + ' ' + lv.name + ' — ' + lv.en);
      lv.lessons.forEach(function (L) {
        out.push('  [' + L.id + '] ' + L.ko + '  (' + L.kind + ')');
        if (L.tip) out.push('     안내: ' + L.tip);
        if (L.kind === 'letters') L.letters.forEach(function (x) { out.push('     ' + x[0] + ' ' + x[0].toLowerCase() + ' | 이름 ' + x[1] + ' | ' + x[2] + ' = ' + x[3] + ' | 한글표기 ' + x[4]); });
        else if (L.kind === 'sets') L.sets.forEach(function (s) { out.push('     [' + s.f + '] ' + s.w.map(function (w) { return w[0] + ' = ' + w[1]; }).join('  /  ')); });
        else if (L.kind === 'beats' || L.kind === 'stress') L.words.forEach(function (w) { out.push('     ' + w[0] + ' = ' + w[1] + ' | ' + w[2] + ' | ' + (L.kind === 'beats' ? w[3] + '마디' : '센 마디 ' + (w[3] + 1) + '번째')); });
        else if (L.kind === 'check') out.push('     앞 레슨 ' + L.from.length + '개에서 레슨마다 ' + (L.per || 2) + '개 뽑음');
        else if (L.kind === 'cards') L.cards.forEach(function (c) { out.push('     ' + c[0] + ' = ' + c[1]); });
        else if (L.kind === 'dlg') { var t = KN.convo.topic(L.cid, L.tid); out.push('     (' + L.cid + '.' + L.tid + ') ' + t.en); t.lines.forEach(function (l, i) { out.push('       ' + (i % 2 ? 'B' : 'A') + ': ' + l[0] + '  / ' + l[1]); }); }
      });
      out.push('');
    });
    return out.join(NL);
  };
  if (typeof module !== 'undefined') module.exports = KN;
})(typeof window !== 'undefined' ? window : globalThis);

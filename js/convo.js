/* 영어 회화 — 상황 대화(convo-data.js)로 한 판(문제 묶음)을 만든다.
   네 가지 연습: 듣기(들려주는 말의 뜻 고르기) · 말 고르기(알맞은 대답) · 순서 맞추기(낱말을 늘어놓아 문장 만들기) · 따라 말하기(소리 내어 말하기, 녹음·저장 없음).
   진행 기록: 아이는 p.convo['코스.주제.연습'] = 최고 별(0~3), 엄마 코스는 설정(settings.mom)에 같은 모양으로 남는다. */
(function (g) {
  var KN = g.KN = g.KN || {};
  var mk = KN.mk;
  var MODES = [
    { id: 'listen', name: '듣기', desc: '영어를 듣고 뜻을 골라요' },
    { id: 'reply', name: '말 고르기', desc: '알맞은 대답을 골라요' },
    { id: 'order', name: '순서 맞추기', desc: '낱말을 순서대로 눌러 문장을 만들어요' },
    { id: 'echo', name: '따라 말하기', desc: '듣고 소리 내어 따라 말해요' }
  ];
  var KEY = /^[a-z]{2,12}\.[a-z]{2,16}\.[a-z]{3,8}$/;
  function can() { return !!(KN.canSpeak && KN.canSpeak()); }
  function isQ(en) { return /\?$/.test(en); }

  var C = KN.convo;
  C.MODES = MODES;
  C.extra = C.extra || [];   /* 부모 영어(js/pe-data.js)가 쓰는 숨은 코스 — 아이 메뉴·check-convo 의 4코스에는 들어가지 않는다 */
  C.course = function (id) { var i; for (i = 0; i < C.courses.length; i++) if (C.courses[i].id === id) return C.courses[i]; for (i = 0; i < C.extra.length; i++) if (C.extra[i].id === id) return C.extra[i]; return null; };
  C.topic = function (cid, tid) { var c = C.course(cid); if (!c) return null; for (var i = 0; i < c.topics.length; i++) if (c.topics[i].id === tid) return c.topics[i]; return null; };
  C.mode = function (id) { for (var i = 0; i < MODES.length; i++) if (MODES[i].id === id) return MODES[i]; return null; };
  C.line = function (l) { return { en: l[0], ko: l[1], g: !!l[2], t: l[3] || '' }; };
  C.words = function (en) { return en.split(' '); };

  /* 같은 코스의 다른 주제에서 가져온 보기 후보(흔한 인사말은 제외, 같은 모양(질문/평서)끼리) */
  function pool(cid, tid, wantQ) {
    var out = [];
    C.course(cid).topics.forEach(function (t) {
      if (t.id === tid) return;
      t.lines.forEach(function (l) { var x = C.line(l); if (!x.g && isQ(x.en) === wantQ) out.push(x); });
    });
    return out;
  }
  /* 대답으로 시작하는 말(수락·거절·동의·맞장구) — 어떤 예/아니요·제안 질문에도 맞는 대답이 될 수 있어서 그런 질문의 오답 보기로 쓰지 않는다 */
  var YN = /^(Yes|Yeah|No|Nope|Sure|Of course|Okay|OK|Alright|All right|Certainly|Absolutely|Definitely|Right|Almost|Not really|Exactly|Maybe|I think so|Good idea|Great|Perfect|Deal|Sounds|That sounds|That would|Really|Why not|Fine|A little|Not yet|Not at all|I do|I did|I will|I won't|I can|I can't|I know|You're right|That's right|That's true|I'd love|No problem|Here you are|Let me|Let's|I should have|Me too|Thank you|Thanks|Sorry|I'm sorry|Oh)\b/;
  /* 예/아니요로 답할 수 있거나 제안·부탁인 말 — 마지막 문장을 본다("You look tired. Are you okay?" 도 해당) */
  var YNQ = /^(Do|Does|Did|Is|Are|Was|Were|Am|Can|Could|Would|Will|Shall|May|Might|Have|Has|Had|Should|Don't|Can't|Won't|Let's|Please|Why don't|Why not|How about|What about|Then how about|Would you like|Want to|Wanna)\b/;
  function lastSentence(s) { var p = s.split(/[.!?]+\s+/); return p[p.length - 1]; }
  function isYN(en) { return YNQ.test(lastSentence(en)); }
  C.isYN = isYN; C.isResp = function (en) { return YN.test(en); };
  /* 같은 뜻 묶음(줄의 4번째 칸): 기분·아픔을 묻고 답하는 말처럼 어느 쪽이 와도 맞는 말은 서로를 오답·듣기 오답으로 뽑지 않는다 */
  function distract(r, cid, tid, ans, key, ctxEn, ctxTag) {
    var seen = {}, out = [], noYN = (ctxEn && isYN(ctxEn)) || YN.test(ans.en);
    seen[KN.norm(ans[key])] = 1;
    C.topic(cid, tid).lines.forEach(function (l) { seen[KN.norm(l[key === 'en' ? 0 : 1])] = 1; });   /* 같은 대화 안의 말은 보기로 쓰지 않는다 */
    r.shuffle(pool(cid, tid, isQ(ans.en))).forEach(function (x) {
      if (noYN && YN.test(x.en)) return;
      if (x.t && (x.t === ans.t || x.t === ctxTag)) return;
      var k = KN.norm(x[key]); if (out.length < 3 && !seen[k]) { seen[k] = 1; out.push(x[key]); }
    });
    return out;
  }
  function sayOf(en) { return can() ? { text: en, lang: 'en-US' } : null; }
  function withSay(q, en, label) { var s = sayOf(en); if (s) { q.say = s; q.sayLabel = label || '소리 듣기'; } return q; }

  /* ---- 문제 하나씩 ---- */
  function qListen(r, cid, tid, i) {
    var t = C.topic(cid, tid), L = C.line(t.lines[i]);
    var prompt = can() ? '잘 듣고 무슨 뜻인지 골라요.\n(소리 듣기를 눌러요)' : '영어 문장을 읽고 뜻을 골라요.\n' + L.en;
    var q = mk(r, prompt, L.ko, L.en + '  =  ' + L.ko, { wrong: distract(r, cid, tid, L, 'ko'), v: { t: 'cv-listen', cid: cid, tid: tid, i: i } });
    return withSay(q, L.en, '소리 듣기');
  }
  /* 말 고르기: 앞 대화(최대 3줄)를 보여 주고 이어질 말을 고른다. 앞말이 흔한 인사말이고 대답은 주제에 따라 달라지는 줄은 문제로 쓰지 않는다 */
  function replyOk(t, i) { return i >= 1 && !(t.lines[i - 1][2] && !t.lines[i][2]); }
  function qReply(r, cid, tid, i) {
    var t = C.topic(cid, tid), A = C.line(t.lines[i - 1]), B = C.line(t.lines[i]), from = Math.max(0, i - 3), ctx = [], k;
    for (k = from; k < i; k++) ctx.push((k % 2 ? 'B: ' : 'A: ') + t.lines[k][0]);
    var NL = String.fromCharCode(10);
    var q = mk(r, '대화를 읽고, 이어질 알맞은 말을 골라요.' + NL + ctx.join(NL) + NL + (i % 2 ? 'B' : 'A') + ': ( ? )', B.en, '“' + A.en + '” (' + A.ko + ')' + NL + '→ “' + B.en + '” (' + B.ko + ')', { wrong: distract(r, cid, tid, B, 'en', A.en, A.t), v: { t: 'cv-reply', cid: cid, tid: tid, i: i } });
    return withSay(q, A.en, '앞말 듣기');
  }
  function qOrder(r, cid, tid, i) {
    var t = C.topic(cid, tid), L = C.line(t.lines[i]), tk = C.words(L.en);
    var q = mk(r, '낱말을 순서대로 눌러 문장을 만들어요.\n뜻: ' + L.ko, L.en, L.en + '  =  ' + L.ko, { kind: 'order', v: { t: 'cv-order', cid: cid, tid: tid, i: i } });
    q.pieces = r.shuffle(tk); q.joiner = ' ';
    if (q.pieces.join(' ') === L.en) q.pieces = q.pieces.slice().reverse();
    return withSay(q, L.en, '문장 듣기');
  }
  function qEcho(r, cid, tid, i) {
    var t = C.topic(cid, tid), L = C.line(t.lines[i]);
    var q = mk(r, '소리 내어 따라 말해 봐요.\n' + L.en + '\n(' + L.ko + ')', L.en, L.en + '  =  ' + L.ko, { kind: 'echo', v: { t: 'cv-echo', cid: cid, tid: tid, i: i } });
    q.noReview = true;                      /* 말하기는 맞고 틀림이 없어서 틀린 문제 모음에 넣지 않는다 */
    return withSay(q, L.en, '문장 듣기');
  }
  var MAKE = { listen: qListen, reply: qReply, order: qOrder, echo: qEcho };
  C.make = function (mode, cid, tid, i, r) { return MAKE[mode](r, cid, tid, i); };   /* 부모 영어가 한 줄짜리 문제를 만들 때 쓴다 */

  /* 한 판에 쓸 줄 번호들 */
  C.indexes = function (cid, tid, mode, r) {
    var t = C.topic(cid, tid), n = t.lines.length, idx = [], i;
    if (mode === 'reply') { for (i = 1; i < n; i++) if (replyOk(t, i)) idx.push(i); }
    else if (mode === 'order') { for (i = 0; i < n; i++) { var w = C.words(t.lines[i][0]).length; if (w >= 3 && w <= 12) idx.push(i); } }
    else for (i = 0; i < n; i++) idx.push(i);
    return r ? r.shuffle(idx) : idx;
  };
  /* 한 판 만들기 → engine.finish 가 알아듣는 모양 { unit, node:null, convo, items } */
  C.build = function (cid, tid, mode, seed, o) {
    var r = KN.rng(seed), idx = C.indexes(cid, tid, mode, r), items = idx.map(function (i, k) {
      var q = MAKE[mode](KN.rng(seed + 31 * (k + 1) + i), cid, tid, i);
      q.unit = 'convo'; q.subj = 'eng'; q.tier = 1; q.convo = { cid: cid, tid: tid, mode: mode, i: i };
      return { q: q, review: null };
    });
    if (mode !== 'echo') items = r.shuffle(items);
    else items.sort(function (a, b) { return a.q.convo.i - b.q.convo.i; });          /* 따라 말하기는 대화 순서대로 */
    return { unit: { id: 'convo', subj: 'eng', name: '영어 회화', grade: 0, gradeTo: 0 }, node: null, convo: { cid: cid, tid: tid, mode: mode, mom: !!(o && o.mom) }, items: items };
  };

  /* ---- 진행 기록 ---- */
  C.key = function (cid, tid, mode) { return cid + '.' + tid + '.' + mode; };
  C.clean = function (map) {
    var out = {};
    if (!map || typeof map !== 'object' || Array.isArray(map)) return out;
    Object.keys(map).forEach(function (k) {
      if (!KEY.test(k)) return;
      var p = k.split('.'); if (!C.topic(p[0], p[1]) || !C.mode(p[2])) return;
      var v = Math.round(Number(map[k])); if (v >= 0 && v <= 3) out[k] = v;
    });
    return out;
  };
  C.record = function (map, cid, tid, mode, stars) { var k = C.key(cid, tid, mode); map[k] = Math.max(map[k] || 0, Math.max(0, Math.min(3, stars | 0))); return map[k]; };
  C.topicStars = function (map, cid, tid) { var o = {}; MODES.forEach(function (m) { o[m.id] = (map && map[C.key(cid, tid, m.id)]) || 0; }); return o; };
  C.topicDone = function (map, cid, tid) { var s = C.topicStars(map, cid, tid); return MODES.every(function (m) { return s[m.id] >= 1; }); };
  C.courseDone = function (map, cid) { return C.course(cid).topics.filter(function (t) { return C.topicDone(map, cid, t.id); }).length; };
  /* 별 수 (한 판의 정답률 → 별) : engine 과 같은 기준 */
  C.starsOf = function (rate) { return rate >= 0.9 ? 3 : rate >= 0.7 ? 2 : rate >= 0.4 ? 1 : 0; };

  /* 검토용 목록(docs/convo-items-review.txt) */
  C.reviewText = function () {
    var out = ['영어 회화 문장 검토 목록 — scripts/check-convo.js 가 만든다. 사람이 영어의 자연스러움·한국어 뜻·"정답이 하나뿐인가"를 확인하는 용도.', ''];
    C.courses.forEach(function (c) {
      out.push('■ ' + c.name + ' (' + c.topics.length + '주제)');
      c.topics.forEach(function (t, ti) {
        out.push('  [' + (ti + 1) + '] ' + t.ko + ' — ' + t.en);
        t.lines.forEach(function (l, i) { out.push('     ' + (i % 2 ? 'B' : 'A') + ': ' + l[0] + '  / ' + l[1] + (l[2] ? '  (인사말)' : '')); });
      });
      out.push('');
    });
    return out.join('\n');
  };
  if (typeof module !== 'undefined') module.exports = KN;
})(typeof window !== 'undefined' ? window : globalThis);

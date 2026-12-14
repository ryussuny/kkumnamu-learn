/* 부모 영어 화면 — app.js 가 KN.app 으로 내어 준 도구를 받아 쓴다.  진입: 부모 화면(비밀번호 뒤) → 부모 영어
   어른 말투·큰 글씨(app.className = 'adult'), 만화 캐릭터·폭죽·스티커 없음. 녹음·서버·외부 요청 없음.
   화면: pewho(부모 프로필 고르기·추가·지우기) · pehome(단계 목록) · pelevel(레슨 목록) · pelesson(공부+시작) · peresult(끝난 뒤) */
(function () {
  var KN = window.KN, A = KN.app, acts = A.acts, views = A.views, cur = A.cur, esc = KN.esc, PE = KN.pe, store = KN.store;
  var HONEST = '이 앱은 말하는 소리를 들을 수 없어요. 녹음도 하지 않아요. "말했어요" 버튼은 스스로 확인하는 버튼이고, 발음을 채점하지 않아요.';
  var HANGUL = '한글 표기는 비슷한 소리일 뿐 정확한 발음이 아니에요. 소리 듣기 버튼으로 꼭 들어 보세요.';

  function S() { return store.get().settings; }   /* 부모 프로필·마지막 부모는 설정(settings)에 있다 — 맨 위 저장 상태가 아니다 */
  PE.active = function () { return cur.parentId ? PE.find(S(), cur.parentId) : null; };
  PE.tagOf = function (r, it) {
    if (r.pe.mode === 'review') return '부모 영어 · 틀렸던 문제 복습';
    var L = PE.lesson(r.pe.lid); return '부모 영어 · ' + L.id + ' ' + L.ko;
  };
  function me() { var p = PE.active(); if (!p) { A.go('pewho'); return null; } return p; }
  function note(t) { return '<div class="penote">' + esc(t) + '</div>'; }
  function pctText(n) { return n ? n + '%' : '아직'; }

  /* ---- 들어가기 · 부모 프로필 ---- */
  acts.topareng = function () {
    cur.peFrom = 'parent';   /* 비밀번호를 거친 부모 화면에서 들어옴 */
    var s = S(), p = cur.parentId && PE.find(s, cur.parentId);
    if (p) return A.go('pehome');
    if (s.parents.length === 1) { cur.parentId = s.parents[0].id; s.parentLast = cur.parentId; A.save(); return A.go('pehome'); }
    A.go('pewho');
  };
  /* 첫 화면의 부모 프로필 타일에서 들어옴: 비밀번호 없이 부모 영어까지만. 나갈 때는 첫 화면으로 돌아가고 부모 관리 화면(비밀번호)은 지나지 않는다 */
  acts.pefirst = function (t) {
    var p = PE.find(S(), t.getAttribute('data-id')); if (!p) return A.go('profiles');
    cur.peFrom = 'profiles'; cur.parentId = p.id; S().parentLast = p.id; A.save(); A.go('pehome');
  };
  acts.pewho = function () { A.go('pewho'); };   /* 부모 영어 홈의 "프로필 바꾸기" 칩 */
  acts.peexit = function () { A.go(cur.peFrom === 'parent' ? 'parent' : 'profiles'); };
  views.pewho = function () {
    var s = S(), canDel = cur.peFrom === 'parent', h = A.top('부모 영어 · 누가 공부해요?', 'peexit');
    h += '<p class="sm">엄마·아빠가 각자 기록을 따로 가져요. 이름이나 별명만 쓰세요(10글자까지). 기록은 이 기기에만 저장돼요.</p>';
    h += s.parents.map(function (p) {
      return '<div class="card"><div class="row between"><button class="btn big grow" data-act="pepick" data-id="' + esc(p.id) + '">' + esc(p.name) + '</button>' +
        (canDel ? '<button class="btn small danger" data-act="pedel" data-id="' + esc(p.id) + '" aria-label="' + esc(p.name) + ' 지우기">지우기</button>' : '') + '</div></div>';
    }).join('') || '<div class="card center">아직 부모 프로필이 없어요. 아래에서 만들어 주세요.</div>';
    if (!canDel) h += '<p class="sm gap2">프로필 지우기는 부모 메뉴(비밀번호) 안의 부모 영어에서 해요.</p>';
    if (s.parents.length < PE.MAXP) h += '<label class="f" for="pn">새 부모 프로필 이름</label><input class="t" id="pn" maxlength="10" autocomplete="off" placeholder="예: 엄마, 아빠"><div class="gap2"><button class="btn big green" data-act="peadd">만들기</button></div>';
    A.render(h);
  };
  acts.pepick = function (t) { cur.parentId = t.getAttribute('data-id'); S().parentLast = cur.parentId; A.save(); A.go('pehome'); };
  acts.peadd = function () {
    var inp = document.getElementById('pn'), name = inp ? inp.value.trim() : '';
    if (!name) return A.toast('이름을 써 주세요.');
    var p = PE.newParent(name, S()); if (!p) return A.toast('이름을 다시 써 주세요.');
    S().parents.push(p); cur.parentId = p.id; S().parentLast = p.id; A.save(); A.go('pehome'); A.toast(p.name + ' 프로필을 만들었어요.');
  };
  acts.pedel = function (t) {
    var p = PE.find(S(), t.getAttribute('data-id')); if (!p || cur.peFrom !== 'parent') return;   /* 지우기는 비밀번호를 거친 곳에서만 */
    A.sheet('<h2>' + esc(p.name) + ' 프로필을 지울까요?</h2><p class="gap">이 프로필의 부모 영어 기록(레슨 점수, 복습 목록, 엄마 회화 별)이 사라지고 되돌릴 수 없어요. 먼저 부모 화면에서 백업을 해 두면 좋아요.</p><div class="row gap2"><button class="btn soft grow" data-sa="no">취소</button><button class="btn danger grow" data-sa="pdy" data-id="' + esc(p.id) + '">지우기</button></div>');
    A.sheetActs.no = A.closeSheet;
    A.sheetActs.pdy = function (b) {
      var id = b.getAttribute('data-id'), s = S();
      s.parents = s.parents.filter(function (x) { return x.id !== id; });
      if (cur.parentId === id) cur.parentId = null; if (s.parentLast === id) s.parentLast = null;
      A.save(); A.closeSheet(); A.go('pewho');
    };
  };

  /* ---- 단계 목록 ---- */
  views.pehome = function () {
    var p = me(); if (!p) return;
    var rec = PE.recommended(p), due = PE.due(p).length, recIdx = PE.levels.indexOf(rec);
    var h = A.top('부모 영어', 'peexit', '<button class="chip pwho" data-act="pewho" aria-label="프로필 바꾸기">' + esc(p.name) + ' ▾</button>');
    h += '<p class="sm">하루 한 레슨(약 10분)이면 충분해요. 하루 빠져도 괜찮아요. 끝낸 레슨은 70% 이상 맞힌 레슨이에요.</p>' + note(HONEST);
    if (!KN.canSpeak()) h += '<div class="banner same gap">이 기기에서는 영어 소리가 나오지 않아요. 글자를 읽으며 연습해요.</div>';
    if (due) h += '<div class="gap"><button class="btn big" data-act="pereview">틀렸던 문제 복습 (' + due + '개 기다려요)</button></div>';
    h += PE.levels.map(function (lv, k) {
      var st = PE.levelStats(p, lv);
      return '<button class="card pelv' + (lv === rec ? ' rec' : '') + '" data-act="pelevel" data-id="' + lv.id + '"><div class="row between"><b>' + lv.id + ' ' + esc(lv.name) + '</b>' +
        (st.passed ? '<span class="chip">확인 통과</span>' : lv === rec ? '<span class="chip warm">지금 추천</span>' : '') + '</div>' +
        '<div class="sm">' + esc(lv.goal) + '</div><div class="sm">끝낸 레슨 ' + st.done + '/' + st.total + ' · 확인 레슨 ' + pctText(st.check) + '</div>' +
        (k > recIdx ? '<div class="sm soft2">이전 단계 확인 레슨을 80% 넘기면 권해 드려요. 그래도 바로 열 수 있어요.</div>' : '') + '</button>';
    }).join('');
    A.render(h);
  };
  acts.pelevel = function (t) { A.go('pelevel', t.getAttribute('data-id')); };
  acts.pehomeback = function () { A.go('pehome'); };
  acts.pebackl4 = function () { A.go('pelevel', 'L4'); };

  /* ---- 레슨 목록 ---- */
  views.pelevel = function (id) {
    var p = me(); if (!p) return;
    var lv = PE.level(id) || PE.levels[0]; cur.pelv = lv.id;
    var nx = PE.nextLesson(p, lv), st = PE.levelStats(p, lv);
    var h = A.top(lv.id + ' ' + lv.name, 'pehomeback') + '<p class="sm">' + esc(lv.goal) + '</p><p class="sm">끝낸 레슨 ' + st.done + '/' + st.total + ' · 확인 레슨 ' + pctText(st.check) + ' (80% 이상이면 다음 단계를 권해요)</p>';
    if (lv.id === 'L4') h += '<div class="card"><div class="sm">기존 코스 "엄마들을 위한 회화"(12주제)도 여기서 이어서 할 수 있어요. 기록은 이 부모 프로필에 저장돼요.</div><div class="gap"><button class="btn soft" data-act="momconvo">엄마들을 위한 회화 열기</button></div></div>';
    h += lv.lessons.map(function (L, i) {
      var b = PE.rec(p, L.id).best, ok = b >= PE.DONE;
      return '<button class="card pels' + (ok ? ' done' : '') + (nx && nx.id === L.id ? ' next' : '') + '" data-act="pelesson" data-id="' + L.id + '"><div class="row between"><b>' + (i + 1) + '. ' + esc(L.ko) + '</b>' +
        (ok ? '<span class="chip">끝냄 ' + b + '%</span>' : b ? '<span class="chip warm">' + b + '%</span>' : nx && nx.id === L.id ? '<span class="chip warm">다음</span>' : '') + '</div></button>';
    }).join('');
    A.render(h);
  };
  acts.pelesson = function (t) { A.go('pelesson', t.getAttribute('data-id')); };

  /* ---- 공부 화면 ---- */
  views.pelesson = function (lid) {
    var p = me(); if (!p) return;
    var L = PE.lesson(lid); if (!L) return A.go('pehome');
    cur.pel = lid;
    var rows = PE.rows(L), can = KN.canSpeak(), hint = false;
    var h = A.top(L.ko, 'pelvback') + '<p class="sm">' + L.id + ' · 약 10분 · 문제 ' + PE.plan(L, 1).length + '개</p>';
    if (L.tip) h += '<div class="card pettip">' + esc(L.tip) + '</div>';
    if (rows.length) {
      h += '<h3 class="gap2">먼저 눈과 귀로 익혀요</h3><div class="perows">' + rows.map(function (x, i) {
        if (x.sep) return '<div class="pesep">' + esc(x.sep) + '</div>';
        if (x.hint) hint = true;
        return '<div class="perow"><div class="pt"><div class="pm">' + esc(x.main) + '</div>' + (x.sub ? '<div class="pb">' + esc(x.sub) + '</div>' : '') +
          '<div class="pk">' + (x.word ? '<b>' + esc(x.word) + '</b> ' : '') + esc(x.ko || '') + (x.hint ? ' <i>(' + esc(x.hint) + ')</i>' : '') + '</div></div>' +
          (can ? '<button class="sp" data-act="pesay" data-i="' + i + '" aria-label="듣기">♪</button>' : '') + '</div>';
      }).join('') + '</div>';
      if (hint) h += note(HANGUL);
    }
    h += note(HONEST);
    h += '<div class="gap2"><button class="btn big green" data-act="pestart">연습 시작</button></div>';
    A.render(h);
    cur.perows = rows;
  };
  acts.pelvback = function () { A.go('pelevel', cur.pelv || (PE.levelOf(cur.pel) || PE.levels[0]).id); };
  acts.pesay = function (t) { var x = cur.perows && cur.perows[+t.getAttribute('data-i')]; if (x && x.say) KN.speak(x.say, 'en-US'); };
  function ensureTemp() { if (!cur.mom) { cur.mom = KN.newProfile('부모', 9, 'princess'); cur.mom.voice = true; } }
  acts.pestart = function () {
    try { if (KN.canSpeak()) window.speechSynthesis.cancel(); } catch (e) { /* 무시 */ }
    ensureTemp(); A.startRound(PE.build(cur.pel, KN.seed()));
  };
  acts.pereview = function () {
    var p = me(); if (!p) return;
    ensureTemp(); A.startRound(PE.buildReview(p, KN.seed()));
  };
  acts.peback = function () {
    var r = cur.round && cur.round.pe;
    if (r && r.mode === 'lesson') A.go('pelesson', r.lid); else A.go('pehome');
  };

  /* ---- 끝난 뒤 ---- */
  views.peresult = function (sum) {
    var p = me(); if (!p) return;
    var h = '<div class="center gap"><h1>' + (sum.mode === 'review' ? '복습 끝' : '레슨 끝') + '</h1><h2>' + Math.round(sum.score) + ' / ' + sum.total + ' 맞혔어요 (' + sum.pct + '%)</h2></div>';
    if (sum.mode === 'lesson') {
      var L = PE.lesson(sum.lid), best = PE.rec(p, sum.lid).best, lv = PE.levelOf(sum.lid), chk = PE.checkLesson(lv);
      h += '<p class="sm center">' + esc(L.ko) + ' · 최고 점수 ' + best + '%' + (best >= PE.DONE ? ' · 끝낸 레슨이에요' : ' · 70% 이상이면 끝낸 레슨이에요') + '</p>';
      if (chk && chk.id === sum.lid) h += sum.gated ? note('확인 레슨을 통과했어요. 다음 단계를 권해 드려요.') : note('확인 레슨은 80% 이상이면 통과예요. 앞 레슨을 한 번 더 보고 다시 해 봐도 좋아요.');
    } else h += '<p class="sm center">' + (sum.grad ? '이 복습에서 ' + sum.grad + '개가 졸업했어요. 세 번 맞히면 복습 목록에서 빠져요.' : '맞힌 문제는 간격을 넓혀 다시 나와요(1일, 3일, 7일).') + '</p>';
    if (sum.wrong) h += '<p class="sm center">' + (sum.mode === 'review' ? '다시 틀린 ' : '틀린 ') + sum.wrong + '개는 내일부터 1일, 3일, 7일 간격으로 복습 목록에 나와요.</p>';
    cur.perlast = sum;
    var due = PE.due(p).length, nx = sum.mode === 'lesson' ? PE.nextLesson(p, PE.levelOf(sum.lid)) : null;
    h += '<div class="gap2"><button class="btn big" data-act="peagain">한 번 더</button></div>';
    if (nx && sum.mode === 'lesson' && nx.id !== sum.lid) h += '<div class="gap"><button class="btn soft" data-act="pelesson" data-id="' + nx.id + '">다음 레슨: ' + esc(nx.ko) + '</button></div>';
    h += '<div class="row gap"><button class="btn soft grow" data-act="' + (sum.mode === 'lesson' ? 'pelvfromres' : 'pehomeback') + '">' + (sum.mode === 'lesson' ? '레슨 목록' : '부모 영어 처음') + '</button><button class="btn soft grow" data-act="pehomeback">단계 목록</button></div>';
    if (due && sum.mode === 'lesson') h += '<div class="gap"><button class="btn soft" data-act="pereview">틀렸던 문제 복습 (' + due + '개)</button></div>';
    A.render(h);
  };
  acts.pelvfromres = function () { A.go('pelevel', PE.levelOf(cur.perlast.lid).id); };
  acts.peagain = function () {
    var s = cur.perlast; if (!s) return A.go('pehome');
    if (s.mode === 'review') return acts.pereview();
    ensureTemp(); A.startRound(PE.build(s.lid, KN.seed()));
  };
})();

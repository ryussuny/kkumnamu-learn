/* 저장소 — 이 기기의 localStorage 에만 저장. 서버로 보내지 않는다. */
(function (g) {
  var KN = g.KN = g.KN || {};
  var KEY = 'kn.v1';
  var S = null;

  function blank() { return { v: 1, pin: null, profiles: [], settings: { voice: true }, last: null }; }
  KN.newProfile = function (name, grade, ch) {
    return {
      id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),
      name: name, grade: grade, char: ch, created: KN.today(),
      xp: 0, coins: 0, stars: 0,
      streak: { last: null, n: 0 }, badges: [], owned: ['bg-pink'], deco: { bg: 'bg-pink', hat: null },
      pos: {}, posBy: {}, nodes: {}, rounds: [], wrong: [], graduated: 0,
      today: { d: KN.today(), sec: 0 }, limitMin: KN.defaultLimit(grade), voice: grade <= 3,
      days: {}, goal: { plays: 3, min: 0 }, songs: [],
      stickers: [], gifts: [], promises: [], rw: { stamps: 0, gifts: 0, grad: 0 },
      plan: { start: KN.year ? KN.year.monday() : null, claimed: {} }, convo: {}
    };
  };
  /* 학년 바꾸기(어느 방향이든, 언제든). 지금 학년에서의 과목별 "지금 단계"를 posBy 에 적어 두고, 새 학년에서 적어 둔 것이 있으면 되살린다
     (없으면 비워 둬서 engine.pos 가 새 학년의 시작 단계를 고른다). 기록·별·틀린 문제·배지·주차 따위는 건드리지 않는다. 바뀌었으면 true */
  KN.setGrade = function (p, g) {
    g = Math.round(Number(g));
    if (!(g >= 1 && g <= 9) || g === p.grade) return false;
    if (!p.posBy || typeof p.posBy !== 'object' || Array.isArray(p.posBy)) p.posBy = {};
    var keep = {}, cur = p.pos && typeof p.pos === 'object' ? p.pos : {};
    Object.keys(cur).forEach(function (k) { if (typeof cur[k] === 'number' && cur[k] >= 0) keep[k] = cur[k]; });
    p.posBy[p.grade] = keep;
    var back = p.posBy[g]; p.pos = {};
    if (back && typeof back === 'object') Object.keys(back).forEach(function (k) { p.pos[k] = back[k]; });
    p.grade = g;
    return true;
  };
  function cleanPosBy(o) {
    var out = {};
    if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
    Object.keys(o).forEach(function (g) {
      var gi = Number(g), v = o[g];
      if (!(gi >= 1 && gi <= 9) || gi !== Math.round(gi) || !v || typeof v !== 'object' || Array.isArray(v)) return;
      out[gi] = {};
      Object.keys(v).forEach(function (k) { var n = v[k]; if (/^[A-Za-z0-9_-]{1,20}$/.test(k) && typeof n === 'number' && isFinite(n) && n >= 0 && n <= 99999 && n === Math.round(n)) out[gi][k] = n; });
      if (!Object.keys(out[gi]).length) delete out[gi];
    });
    return out;
  }
  /* 연구 권고(초1-2 20분 / 초3-4 30분 / 초5-6 40분 / 중 50분) */
  KN.defaultLimit = function (grade) { return grade <= 2 ? 20 : grade <= 4 ? 30 : grade <= 6 ? 40 : 50; };

  /* 불러온 프로필이 일부 빠져 있거나 이상한 값이어도 앱이 멈추지 않게 기본값으로 채운다 */
  KN.fixProfile = function (p) {
    var g = Math.max(1, Math.min(9, Math.round(Number(p.grade) || 1)));
    var hadRw = !!p.rw && typeof p.rw === 'object' && !Array.isArray(p.rw);
    var hadDays = !!p.days && typeof p.days === 'object' && !Array.isArray(p.days);   /* 옛 기록에는 days 가 없다 */
    var base = KN.newProfile(String(p.name || '친구').slice(0, 8), g, KN.charOf ? KN.charOf(p.char).id : (p.char || 'princess'));
    Object.keys(base).forEach(function (k) {
      var bv = base[k], pv = p[k];
      var okType = Array.isArray(bv) ? Array.isArray(pv) : (bv && typeof bv === 'object') ? (pv && typeof pv === 'object' && !Array.isArray(pv)) : typeof pv === typeof bv;
      if (pv == null || !okType) p[k] = bv;
    });
    p.id = KN.safeId(p.id, base.id);
    p.grade = g; p.name = String(p.name || '친구').slice(0, 8); p.limitMin = Math.max(10, Math.min(120, Math.round(p.limitMin) || base.limitMin));
    p.posBy = cleanPosBy(p.posBy);
    if (!p.deco.bg) p.deco.bg = 'bg-pink';
    if (p.owned.indexOf('bg-pink') < 0) p.owned.push('bg-pink');
    p.goal.plays = Math.max(1, Math.min(10, Math.round(Number(p.goal.plays)) || 3));
    p.goal.min = Math.max(0, Math.min(120, Math.round(Number(p.goal.min)) || 0));
    p.songs = KN.works ? KN.works.cleanSongs(p.songs) : [];
    if (KN.days) p.days = hadDays ? KN.days.clean(p.days) : KN.days.migrate(p);   /* 없으면 rounds·today 로 채운다 */
    if (KN.prizes) KN.prizes.clean(p, hadRw);            /* 스티커·선물·약속·도장 수 */
    p.convo = KN.convo ? KN.convo.clean(p.convo) : {};   /* 영어 회화 진행(별) */
    if (KN.year) KN.year.clean(p);                       /* 1년 과정 주차 */
    if (p.deco.pet && p.owned.indexOf(p.deco.pet) < 0) p.deco.pet = null;
    return p;
  };

  function dedupe(list) { var seen = {}; return list.filter(function (p) { if (seen[p.id]) return false; seen[p.id] = 1; return true; }).slice(0, 12); }

  KN.store = {
    load: function () {
      var raw = KN.ls.get(KEY);
      KN.store.recovered = false;
      try { S = raw ? JSON.parse(raw) : blank(); } catch (e) { S = null; }
      if (!S || typeof S !== 'object' || !Array.isArray(S.profiles)) {
        /* 저장된 기록이 깨졌다: 덮어쓰기 전에 원본을 따로 남겨 두어 나중에 복구할 수 있게 한다 */
        if (raw) { KN.ls.set(KEY + '.broken', raw); KN.store.recovered = true; }
        S = blank();
      }
      if (!S.settings || typeof S.settings !== 'object') S.settings = { voice: true };
      S.settings.mom = KN.convo ? KN.convo.clean(S.settings.mom) : {};
      if (KN.pe) KN.pe.fixSettings(S.settings);   /* 부모 영어 프로필(옛 엄마 회화 별은 첫 프로필로 옮김) */
      S.profiles = dedupe(S.profiles.filter(function (p) { return p && typeof p === 'object' && p.id && p.name; }).map(KN.fixProfile));
      if (typeof S.pin !== 'string') S.pin = null;
      if (S.last != null && !S.profiles.some(function (p) { return p.id === S.last; })) S.last = null;
      return S;
    },
    get: function () { return S || KN.store.load(); },
    saveFailed: false, artLost: false, recovered: false,
    save: function () { KN.store.saveFailed = !KN.ls.set(KEY, JSON.stringify(S)); },
    profile: function (id) { var s = KN.store.get(); for (var i = 0; i < s.profiles.length; i++) if (s.profiles[i].id === id) return s.profiles[i]; return null; },
    add: function (p) { KN.store.get().profiles.push(p); KN.store.save(); },
    remove: function (id) { var s = KN.store.get(); s.profiles = s.profiles.filter(function (p) { return p.id !== id; }); if (s.last === id) s.last = null; if (KN.works) KN.works.artDropAll(id); KN.store.save(); },
    /* 백업: 기록(days 포함) + 그림 작품. 그림이 많으면 파일이 커진다 */
    exportJSON: function () {
      var s = KN.store.get(), o = JSON.parse(JSON.stringify(s));
      var art = KN.works ? KN.works.artDump(s.profiles.map(function (p) { return p.id; })) : {};
      if (Object.keys(art).length) o.art = art;
      return JSON.stringify(o, null, 1);
    },
    importJSON: function (text) {
      var d = JSON.parse(text);
      if (!d || d.v !== 1 || !Array.isArray(d.profiles)) throw new Error('이 앱에서 내보낸 파일이 아니에요.');
      d.profiles.forEach(function (p) { if (!p || !p.id || !p.name || typeof p.grade !== 'number') throw new Error('프로필 정보가 올바르지 않아요.'); });
      d.profiles.forEach(function (p) { if (typeof p.id !== 'string' || !/^[A-Za-z0-9_-]{1,24}$/.test(p.id)) throw new Error('프로필 번호가 올바르지 않아요.'); });
      d.profiles = dedupe(d.profiles.map(KN.fixProfile)); d.last = null; d.pin = typeof d.pin === 'string' ? d.pin : null; d.settings = d.settings && typeof d.settings === 'object' ? d.settings : { voice: true }; d.settings.mom = KN.convo ? KN.convo.clean(d.settings.mom) : {}; if (KN.pe) KN.pe.fixSettings(d.settings);
      var art = d.art && typeof d.art === 'object' ? d.art : {}; delete d.art;
      var old = S ? S.profiles.map(function (p) { return p.id; }) : [];
      S = d; KN.store.save();
      if (KN.works) {
        old.forEach(function (id) { KN.works.artDropAll(id); });
        d.profiles.forEach(function (p) {
          var list = KN.works.cleanArt(art[p.id]);
          if (list.length && !KN.ls.set('kn.art.' + p.id, JSON.stringify(list))) KN.store.artLost = true;
        });
      }
      return d.profiles.length;
    },
    reset: function () { S = blank(); KN.store.save(); }
  };

  if (typeof module !== 'undefined') module.exports = KN;
})(typeof window !== 'undefined' ? window : globalThis);

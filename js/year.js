/* 1년 과정 — 학년별 52주 계획(js/year-plan.js)을 아이의 기록과 이어 준다.
   p.plan = { start: 'YYYY-MM-DD'(1주차 월요일), claimed: { 주차: 1 } }  (프로필 안에 저장 → 백업에 함께 담김)
   이번 주 = start 부터 센다. 부모가 주차를 바꾸면 start 를 옮길 뿐이라 공부 기록(days)은 그대로다. */
(function (g) {
  var KN = g.KN = g.KN || {};
  var DATE = /^\d{4}-\d{2}-\d{2}$/, WEEKS = 52;

  function parse(d) { var a = d.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function fmt(dt) { return KN.today(dt); }
  function addDaysTo(d, n) { var dt = parse(d); dt.setDate(dt.getDate() + n); return fmt(dt); }
  /* 그 날짜가 든 주의 월요일 */
  function monday(d) { var dt = parse(d || KN.today()), wd = (dt.getDay() + 6) % 7; dt.setDate(dt.getDate() - wd); return fmt(dt); }

  var Y = KN.year = {
    WEEKS: WEEKS,
    monday: monday,
    clean: function (p) {
      var pl = p.plan && typeof p.plan === 'object' && !Array.isArray(p.plan) ? p.plan : {};
      var out = { start: DATE.test(String(pl.start)) ? monday(pl.start) : monday(), claimed: {} };
      if (pl.claimed && typeof pl.claimed === 'object') Object.keys(pl.claimed).forEach(function (k) { var w = +k; if (w >= 1 && w <= WEEKS && pl.claimed[k]) out.claimed[w] = 1; });
      p.plan = out; return out;
    },
    /* 이번 주차(1~52). 52주가 지나도 52 에 머문다 */
    week: function (p, d) {
      var diff = KN.dayDiff(p.plan.start, d || KN.today());
      return Math.max(1, Math.min(WEEKS, Math.floor(diff / 7) + 1));
    },
    finished: function (p) { return KN.dayDiff(p.plan.start, KN.today()) >= WEEKS * 7; },
    /* 주차를 w 로 바꾼다(오늘이 w 주차가 되도록 시작일을 옮김) */
    setWeek: function (p, w) { w = Math.max(1, Math.min(WEEKS, Math.round(Number(w)) || 1)); p.plan.start = addDaysTo(monday(), -7 * (w - 1)); return w; },
    restart: function (p) { p.plan.start = monday(); p.plan.claimed = {}; },
    def: function (p, w) { var gr = KN.yearPlan.grades[p.grade] || KN.yearPlan.grades[1]; return gr[Math.max(1, Math.min(WEEKS, w)) - 1]; },
    /* w 주차의 날짜 범위 [월요일, 일요일] */
    range: function (p, w) { var a = addDaysTo(p.plan.start, 7 * (w - 1)); return [a, addDaysTo(a, 6)]; },
    /* 그 주에 과목별로 한 판 수: {math:n,…} */
    plays: function (p, w) {
      var r = Y.range(p, w), out = {}, i, d, rec;
      for (i = 0; i < 7; i++) {
        d = addDaysTo(r[0], i); rec = p.days && p.days[d];
        if (rec && rec.subj) Object.keys(rec.subj).forEach(function (s) { out[s] = (out[s] || 0) + rec.subj[s]; });
      }
      return out;
    },
    /* 단계 사다리 위치(없으면 -1) */
    index: function (subj, unit, tier) { var L = KN.ladder(subj); for (var i = 0; i < L.length; i++) if (L[i].unit === unit && L[i].tier === tier) return i; return -1; },
    /* 이번 주 진행: {w, def, rows:[{subj, unit, tier, need, have, ok, ru, rt}], done, claimed, reward} */
    progress: function (p, w) {
      w = w || Y.week(p);
      var def = Y.def(p, w), have = Y.plays(p, w), rows = KN.yearPlan.subjects.map(function (s) {
        var it = def.i[s], h = have[s] || 0;
        return { subj: s, unit: it[0], tier: it[1], need: it[2], have: h, ok: h >= it[2], ru: it[3], rt: it[4] };
      });
      return { w: w, def: def, rows: rows, done: rows.every(function (r) { return r.ok; }), claimed: !!p.plan.claimed[w], reward: def.reward,
        total: rows.reduce(function (a, r) { return a + r.need; }, 0), played: rows.reduce(function (a, r) { return a + Math.min(r.have, r.need); }, 0) };
    },
    /* 주 보상 받기 → 받은 것 {coins, stamp, sticker} 또는 null(아직/이미) */
    claim: function (p, w) {
      var pr = Y.progress(p, w);
      if (!pr.done || pr.claimed) return null;
      p.plan.claimed[pr.w] = 1;
      var out = { coins: pr.reward.coins || 0, stamp: 0, sticker: null };
      p.coins += out.coins;
      if (pr.reward.stamp && KN.prizes) { out.stamp = pr.reward.stamp; out.sticker = KN.prizes.stamp(p); }
      return out;
    },
    /* 오늘 할 과목들(요일별 틀) */
    today: function (p, d) { d = d || KN.today(); var wd = parse(d).getDay(); return (KN.yearPlan.daily[wd] || []).slice(); },
    /* 끝낸 주 수(보상을 받았거나 목표를 다 채운 주) */
    doneWeeks: function (p) {
      var n = 0, cur = Y.week(p), w;
      for (w = 1; w <= WEEKS; w++) { if (p.plan.claimed[w]) n++; else if (w < cur || (w === cur && Y.finished(p))) { if (Y.progress(p, w).done) n++; } }
      return n;
    },
    /* 주 상태: 'done' | 'cur' | 'past'(못 채운 지난 주) | 'future' */
    state: function (p, w) {
      var cur = Y.week(p);
      if (p.plan.claimed[w]) return 'done';
      if (w === cur && !Y.finished(p)) return Y.progress(p, w).done ? 'done' : 'cur';
      if (w < cur || Y.finished(p)) return Y.progress(p, w).done ? 'done' : 'past';
      return 'future';
    }
  };
  if (typeof module !== 'undefined') module.exports = KN;
})(typeof window !== 'undefined' ? window : globalThis);

/* 領域難點頁：骨架、共識、爭議、十個難點題。資料在 domain-data.js。
   每題的作答文字和「懂了／還沒懂」存在 localStorage（讀不到也能正常顯示）。 */
(function () {
  "use strict";
  const D = window.DOMAIN;
  const $ = (id) => document.getElementById(id);
  const KEY = "ll_domain_v1";
  let me = { text: {}, mark: {}, seen: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object") me = Object.assign(me, s); } catch (e) { /* private window */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) { /* ignore */ } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const hpName = Object.fromEntries(D.hard.map((h, i) => [h.id, (i + 1) + ". " + h.name]));

  $("upd").textContent = "（最後更新 " + D.updated + "）";
  $("chain").innerHTML = D.chain.map((c, i) => (i ? '<span class="a">→</span>' : "") + `<span class="b">${c}</span>`).join("");
  $("skel").innerHTML = D.skeleton.map((s) => `<li><div><b>${s.q}</b><br>${s.why}<br><span class="go">相關難點：${s.hp.map((h) => `<a href="#${h}">${hpName[h]}</a>`).join("、")}</span></div></li>`).join("");
  $("cons").innerHTML = "<tr><th>做法</th><th>說明</th><th>出處</th></tr>" + D.consensus.map((c) => `<tr><td>${c[0]}</td><td>${c[1] || "—"}</td><td>${c[2]}</td></tr>`).join("");
  $("debates").innerHTML = D.debates.map((d, i) => `<section class="dm-card" id="${d.id}">
    <h3>爭議 ${i + 1}：${d.title}</h3>
    <div class="dm-tw"><table class="dm-t"><tr><th>立場</th><th>最硬的理由</th></tr>${d.sides.map((s) => `<tr><td>${s[0]}</td><td>${s[1]}</td></tr>`).join("")}</table></div>
    <p><b>現況：</b>${d.now}</p><p><b>對你的意義：</b>${d.you}</p>
    <div class="dm-links">${d.links.map((l) => `<a href="${l.h}">${l.t}</a>`).join("")}</div>
    <p class="dm-src">出處：${d.src.map((s) => `<a href="${s.h}" target="_blank" rel="noopener">${s.t}</a>`).join("；")}</p></section>`).join("");

  function summary() {
    const ok = D.hard.filter((h) => me.mark[h.id] === "懂了").length, ng = D.hard.filter((h) => me.mark[h.id] === "還沒懂").length;
    $("hardsum").textContent = `你標了「懂了」${ok} 題、「還沒懂」${ng} 題，還沒作答 ${D.hard.length - ok - ng} 題。標籤「課程：完整／部分／零散／缺」是 LadderLab 目前教到的程度。`;
  }
  function card(h, i) {
    const m = me.mark[h.id];
    return `<section class="dm-card" id="${h.id}">
      <div><span class="chip cv-${h.status}">課程：${h.status}</span>${m ? `<span class="chip me-${m}">你：${m}</span>` : ""}</div>
      <h3>難點 ${i + 1}：${h.name}</h3>
      <p class="q">${h.q}</p>
      <textarea data-t="${h.id}" placeholder="先寫你的預測和原因（只存在這個瀏覽器）">${esc(me.text[h.id] || "")}</textarea>
      <div class="dm-row"><button type="button" class="dm-btn pri" data-show="${h.id}">${me.seen[h.id] ? "收起答案" : "看答案要點"}</button></div>
      <div class="dm-ans${me.seen[h.id] ? " show" : ""}" data-a="${h.id}">
        <p><b>常見的誤解：</b>${h.myth}</p>
        <p><b>正確的想法：</b>${h.model}</p>
        <p><b>答案要點：</b>${h.ans}</p>
        <div class="dm-links">回去看：${h.links.map((l) => `<a href="${l.h}">${l.t}</a>`).join("")}</div>
        <div class="dm-row">對照你寫的，你覺得：<button type="button" class="dm-btn" data-mark="${h.id}" data-v="懂了">懂了</button><button type="button" class="dm-btn" data-mark="${h.id}" data-v="還沒懂">還沒懂</button>${m ? `<button type="button" class="dm-btn" data-mark="${h.id}" data-v="">清除</button>` : ""}</div>
      </div></section>`;
  }
  function drawHard() { $("hard").innerHTML = D.hard.map(card).join(""); summary(); }
  $("hard").addEventListener("input", (e) => {
    const t = e.target.closest("textarea[data-t]");
    if (t) { me.text[t.dataset.t] = t.value; save(); }
  });
  $("hard").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.show) {
      const id = b.dataset.show, box = $("hard").querySelector(`[data-a="${id}"]`);
      const ta = $("hard").querySelector(`textarea[data-t="${id}"]`);
      if (!box.classList.contains("show") && ta && !ta.value.trim() && !confirm("還沒寫下你的預測。先寫一兩句再看，記得比較牢。還是要直接看？")) return;
      box.classList.toggle("show");
      me.seen[id] = box.classList.contains("show");
      b.textContent = me.seen[id] ? "收起答案" : "看答案要點";
      save();
    } else if (b.dataset.mark) {
      const id = b.dataset.mark;
      if (b.dataset.v) me.mark[id] = b.dataset.v; else delete me.mark[id];
      save();
      const sec = $(id), i = D.hard.findIndex((h) => h.id === id);
      sec.outerHTML = card(D.hard[i], i);
      summary();
    }
  });
  drawHard();
})();

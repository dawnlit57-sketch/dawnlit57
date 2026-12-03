/* 卯點 Dawnlit 網站內容後台：從 Google 試算表讀取文字和工具清單
   試算表讀不到時，網站會維持頁面上原本寫好的內容。 */

// ====== 後台設定：把「發布到網路」的 CSV 網址貼在這裡 ======
const DAWNLIT_SHEET = {
  text: "",   // 「文字」分頁的 CSV 網址
  tools: ""   // 「工具」分頁的 CSV 網址
};
// =========================================================

(function () {
  const ROOT = document.documentElement.dataset.root || "";   // 首頁是 ""，子頁是 "../"

  const CAT = { "與人連結": "connect", "冥想": "calm", "小遊戲": "game", "視覺實驗": "visual" };
  const THUMB = {
    "說明書": "manual", "星空": "tarot", "塔羅": "tarot", "海": "sea", "樹": "tree",
    "麥田": "fartree", "遠方的樹": "fartree", "泡泡": "bubble", "動態": "motion", "貓罐": "meow"
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function br(s) { return esc(s).replace(/\r?\n/g, "<br>"); }

  // CSV 解析（支援引號、逗號與換行）
  function parseCSV(t) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) {
        if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && t[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  function table(t) {
    const rows = parseCSV(t).filter((r) => r.some((c) => c.trim() !== ""));
    const head = (rows.shift() || []).map((h) => h.trim());
    return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || "").trim()])));
  }
  async function load(url) {
    if (!url) return null;
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return null;
      return table(await res.text());
    } catch (e) { return null; }
  }
  const yes = (v) => /^(y|yes|是|v|✓|1)$/i.test(String(v).trim());

  // ---- 文字 ----
  function applyText(rows) {
    const map = {};
    rows.forEach((r) => { if (r["代號"]) map[r["代號"]] = r["內容"]; });
    document.querySelectorAll("[data-k]").forEach((el) => {
      const k = el.dataset.k;
      if (!(k in map)) return;
      const v = map[k];
      if (v === "") { el.hidden = true; return; }
      el.hidden = false;
      el.innerHTML = br(v);
    });
  }

  // ---- 工具卡片 ----
  function thumb(v) {
    v = (v || "").trim();
    if (THUMB[v]) return { cls: THUMB[v], style: "" };
    if (/\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(v) || /^https?:\/\//.test(v)) {
      const src = /^https?:\/\//.test(v) ? v : ROOT + v.replace(/^\/+/, "");
      return { cls: "img", style: ` style="background-image:url('${esc(src)}')"` };
    }
    return { cls: "manual", style: "" };
  }
  function card(t) {
    const th = thumb(t["縮圖"]);
    const folder = (t["資料夾"] || "").replace(/^\/+|\/+$/g, "");
    const href = /^https?:\/\//.test(folder) ? folder : ROOT + folder + "/";
    const name = t["名稱"];
    return `<article class="card" data-cat="${CAT[t["分類"]] || "other"}">
      <div class="thumb ${th.cls}"${th.style}></div>
      <div class="card-body">
        <span class="tag">${esc(t["分類"])}</span>
        <h3>${esc(name)}</h3>
        <p>${br(t["一句話介紹"])}</p>
        <div class="card-actions"><a class="btn" href="${esc(href)}">${esc(t["按鈕文字"] || "開始")}</a><a class="feedback" href="${ROOT}contact/?about=${encodeURIComponent(name)}#form">回饋與問題回報</a></div>
      </div>
    </article>`;
  }
  function applyTools(rows) {
    const list = rows
      .filter((t) => t["名稱"] && yes(t["上架"]))
      .sort((a, b) => (parseFloat(a["排序"]) || 999) - (parseFloat(b["排序"]) || 999));
    if (!list.length) return;

    const home = document.getElementById("home-grid");
    if (home) {
      const picks = list.filter((t) => yes(t["首頁精選"]));
      if (picks.length) home.innerHTML = picks.map(card).join("");
    }
    const lab = document.getElementById("lab-grid");
    if (lab) {
      lab.innerHTML = list.map(card).join("");
      const active = document.querySelector(".tab.active");
      if (active) active.click();
    }
    const sel = document.querySelector("select[name=\"about\"]");
    if (sel) {
      const keep = sel.value;
      sel.innerHTML = ["一般聯繫", ...list.map((t) => t["名稱"]), "其他"]
        .map((n) => `<option>${esc(n)}</option>`).join("");
      const want = new URLSearchParams(location.search).get("about") || keep;
      [...sel.options].forEach((o) => { if (o.text === want) sel.value = o.text; });
    }
  }

  load(DAWNLIT_SHEET.text).then((r) => { if (r) applyText(r); });
  load(DAWNLIT_SHEET.tools).then((r) => { if (r) applyTools(r); });
})();

// Csak a megosztható bemutatóban fut: a küldések helyett a következő képernyőre visz, vagy elmondja, mi történne.
(() => {
  const { alap, ut } = window.BEMUTATO;
  const szol = (t) => { document.querySelector(".bemutato-uzi")?.remove(); const d = Object.assign(document.createElement("div"), { className: "bemutato-uzi", textContent: t }); d.setAttribute("role", "status"); document.body.append(d); setTimeout(() => d.remove(), 6000); };
  const megy = (u, t) => { if (t) sessionStorage.setItem("bemutato", t); location.href = alap + u; };
  addEventListener("click", (e) => { if (e.target.closest("[data-nem]")) { e.preventDefault(); szol("A bemutatóban ez a link nem él. A kész rendszerben működik."); } }, true);
  addEventListener("submit", (e) => {
    const f = e.target, a = f.getAttribute("action") || "", v = new FormData(f);
    if (!f.checkValidity()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (f.method === "get" && a.endsWith("/ajanlatkeres")) return megy("/ajanlatkeres/?" + new URLSearchParams([...v].filter(([, x]) => x)));
    if (a.endsWith("/ajanlatkeres")) return megy("/munkalap/minta/", "Az igényed elment. Itt egy minta munkalapot látsz, amire már érkezett két ajánlat.");
    if (a.endsWith("/belepes")) return megy(String(v.get("email")).startsWith("admin") ? "/admin/" : "/partner/");
    if (a.endsWith("/kilepes")) return megy("/");
    const l = (ut[location.pathname] || []).find(([r]) => a.includes(r)); if (l) return megy(l[1], l[2]);
    szol("A kész rendszerben ez most megtörténne. A bemutató nem ment el semmit.");
  }, true);
  addEventListener("DOMContentLoaded", () => {
    for (const [k, x] of new URLSearchParams(location.search)) { const s = document.querySelector(`select[name="${CSS.escape(k)}"]`); if (s && [...s.options].some((o) => o.value === x)) { s.value = x; s.dispatchEvent(new Event("change")); } }
    const t = sessionStorage.getItem("bemutato"); if (t) { sessionStorage.removeItem("bemutato"); szol(t); }
  });
})();

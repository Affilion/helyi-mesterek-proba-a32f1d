(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  document.documentElement.classList.add("js");
  const ft = (n) => Math.round(n).toLocaleString("hu-HU").replace(/\s/g, "\u00a0") + "\u00a0Ft";

  const mg = $("[data-menu]");
  if (mg) {
    const all = (n) => { $("#menu").classList.toggle("nyitva", n); mg.setAttribute("aria-expanded", n); };
    mg.onclick = () => all(mg.getAttribute("aria-expanded") !== "true");
    addEventListener("keydown", (e) => { if (e.key === "Escape") { all(false); } });
  }
  $$("form[data-kerdes]").forEach((f) => f.addEventListener("submit", (e) => { if (!confirm(f.dataset.kerdes)) e.preventDefault(); }));
  $("[data-nyomtat]")?.addEventListener("click", () => print());
  // Dupla küldés ellen. A gomb értéke még elmegy, mert a tiltás a küldés után történik.
  addEventListener("submit", (e) => setTimeout(() => { if (!e.defaultPrevented) $$("button", e.target).forEach((b) => (b.disabled = true)); }));
  addEventListener("pageshow", (e) => { if (e.persisted) $$("button:disabled").forEach((b) => (b.disabled = false)); });

  // A vízszintesen görgethető táblák billentyűzettel is elérhetők legyenek.
  const tablak = () => $$(".tabla").forEach((t) => (t.scrollWidth > t.clientWidth ? (t.tabIndex = 0) : t.removeAttribute("tabindex")));
  tablak(); addEventListener("resize", tablak);

  /* fotók kicsinyítése küldés előtt, hogy gyenge térerővel is felmenjen */
  $$("[data-kepek]").forEach((inp) => {
    const ul = document.createElement("ul"); ul.className = "kepsor"; inp.closest(".feltolt").after(ul);
    let sajat = false;
    inp.addEventListener("change", async () => {
      if (sajat) return;
      const dt = new DataTransfer(), l = [...inp.files].slice(0, 6); ul.replaceChildren();
      for (const f of l) {
        let ki = f;
        try {
          const b = await createImageBitmap(f, { imageOrientation: "from-image" }), a = Math.min(1, 1600 / Math.max(b.width, b.height));
          const c = Object.assign(document.createElement("canvas"), { width: b.width * a, height: b.height * a }); c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
          const bl = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.82)); if (bl && bl.size < f.size) ki = new File([bl], "foto.jpg", { type: "image/jpeg" });
        } catch {}
        dt.items.add(ki);
        const li = document.createElement("li"), im = new Image(); im.src = URL.createObjectURL(ki); im.alt = "Kiválasztott fotó"; li.append(im); ul.append(li);
      }
      sajat = true; inp.files = dt.files; sajat = false;
    });
  });

  /* ajánlatkérés lépésekben */
  const lf = $("form[data-lepcsos]");
  if (lf) {
    const sz = $("#szakma", lf), rubr = $$("[data-lepes]", lf); let i = 0;
    const szakma = () => {
      $$(".kerdesek", lf).forEach((k) => { const o = k.dataset.szakma === sz.value; k.hidden = !o; k.disabled = !o; });
      $("[data-gaz]", lf).hidden = sz.value !== "gazszereles";
    };
    sz.addEventListener("change", szakma); szakma();
    const ol = document.createElement("ol"); ol.className = "lepesek"; ol.append(...rubr.map((r) => Object.assign(document.createElement("li"), { textContent: r.dataset.lepes }))); lf.before(ol);
    const mutat = (n, gorget) => {
      i = n; rubr.forEach((r, x) => (r.hidden = x !== n));
      [...ol.children].forEach((l, x) => { l.className = x === n ? "most" : x < n ? "megvan" : ""; x === n ? l.setAttribute("aria-current", "step") : l.removeAttribute("aria-current"); });
      if (gorget) { ol.scrollIntoView({ block: "center" }); const h = $("h2", rubr[n]); h.tabIndex = -1; h.focus({ preventScroll: true }); }
    };
    const jo = (r) => { const rossz = $$("input,select,textarea", r).find((x) => !x.disabled && !x.checkValidity()); if (rossz) rossz.reportValidity(); return !rossz; };
    rubr.forEach((r, x) => {
      const d = x === rubr.length - 1 ? $(".gombsor", r) : Object.assign(document.createElement("div"), { className: "gombsor" });
      if (x < rubr.length - 1) { const b = Object.assign(document.createElement("button"), { type: "button", className: "gomb", textContent: "Tovább" }); b.onclick = () => jo(r) && mutat(x + 1, true); d.append(b); r.append(d); }
      if (x) { const v = Object.assign(document.createElement("button"), { type: "button", className: "szoveggomb", textContent: "Vissza" }); v.onclick = () => mutat(x - 1, true); d.append(v); }
    });
    lf.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.tagName === "INPUT" && i < rubr.length - 1) { e.preventDefault(); $(".gomb", rubr[i]).click(); } });
    lf.addEventListener("submit", (e) => { const r = rubr.findIndex((x) => $$("input,select,textarea", x).some((y) => !y.disabled && !y.checkValidity())); if (r >= 0) { e.preventDefault(); mutat(r, true); jo(rubr[r]); } });
    mutat(0);
  }

  const jutalek = (m, savok) => { let a = 0, o = 0; for (const s of savok) { const t = s.eddig ?? Infinity; if (m > a) o += ((Math.min(m, t) - a) * s.szazalek) / 100; a = t; } return Math.round(o); };
  const k = $("[data-kalk]");
  if (k) {
    const a = JSON.parse(k.dataset.kalk), inp = $("input", k), ki = (n, v) => ($(`[data-ki=${n}]`, k).textContent = v);
    const sz = () => { const m = Math.max(0, Math.min(1e9, Number(inp.value) || 0)), j = jutalek(m, a.savok); ki("j", ft(j)); ki("m", ft(m - j)); ki("v", ft(Math.min(j, (m * a.vissza) / 100))); };
    inp.addEventListener("input", sz); sz();
  }

  /* ajánlatkészítő: ugyanazzal a képlettel mutat, a végleges számítás a szerveren történik */
  const af = $("form[data-ajanlat]");
  if (af) {
    const a = JSON.parse(af.dataset.ajanlat), hely = $("[data-tetelek]", af); let n = 100;
    const sz = () => {
      let m = 0, x = 0;
      $$("[data-tetel]", hely).forEach((t) => { const o = Math.round((Number($("[name=mennyiseg]", t).value) || 0) * (Number($("[name=egysegar]", t).value) || 0)); $("[name=fajta]", t).value === "munka" ? (m += o) : (x += o); });
      const b = m + x + (a.afa === "27" ? Math.round((m + x) * 0.27) : 0), sj = jutalek(m, a.savok), j = a.mod === "ingyen" ? 0 : a.mod === "visszatero" ? Math.min(sj, Math.round((m * a.vissza) / 100)) : sj;
      const ki = { brutto: b, eloleg: Math.min(b, Math.ceil(Math.max((b * a.eloleg) / 100, j + Math.round(j * 0.27)) / 100) * 100), jutalek: j };
      for (const [q, v] of Object.entries(ki)) { const e = $(`[data-ki=${q}]`, af); if (e) e.textContent = ft(v); }
    };
    $("[data-uj-tetel]", af).onclick = () => {
      const t = $("[data-tetel]", hely).cloneNode(true); n++;
      $$("input,select", t).forEach((e) => { const r = e.id; e.id = r[0] + n; $(`label[for="${r}"]`, t).htmlFor = e.id; if (e.name === "leiras" || e.name === "egysegar") e.value = ""; if (e.name === "mennyiseg") e.value = 1; });
      hely.append(t); $("input", t).focus(); sz();
    };
    hely.addEventListener("click", (e) => { const b = e.target.closest("[data-torol]"); if (b && $$("[data-tetel]", hely).length > 1) { b.closest("[data-tetel]").remove(); sz(); } });
    af.addEventListener("input", sz); sz();
  }
})();

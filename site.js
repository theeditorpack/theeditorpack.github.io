/* Interacoes do site. Sem bibliotecas; funciona abrindo o index.html direto. */
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const guarda = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };

  /* medicao: so carrega se houver ID no config.json e a pessoa aceitar */
  const R = window.RASTREIO || {};
  const trackEvent = window.trackEvent = (nome, dados = {}) => {
    window.fbq?.(nome === "comprar" ? "track" : "trackCustom", nome === "comprar" ? "InitiateCheckout" : nome, dados);
    window.gtag?.("event", nome === "comprar" ? "begin_checkout" : nome, dados);
  };
  const script = u => { const s = document.createElement("script"); s.async = true; s.src = u; document.head.append(s); };
  const medir = () => {
    if (R.meta) { const f = window.fbq = function () { f.callMethod ? f.callMethod(...arguments) : f.queue.push(arguments); }; f.push = f; f.loaded = true; f.version = "2.0"; f.queue = []; script("https://connect.facebook.net/en_US/fbevents.js"); f("init", R.meta); f("track", "PageView"); }
    if (R.ga) { window.dataLayer = []; window.gtag = function () { dataLayer.push(arguments); }; gtag("js", new Date()); gtag("config", R.ga); script("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(R.ga)); }
  };
  const aviso = $("#cookies");
  if (aviso) {
    if (guarda("cookies") === "sim") medir(); else if (!guarda("cookies")) aviso.hidden = false;
    aviso.addEventListener("click", e => { const v = e.target.dataset.cookie; if (!v) return; guarda("cookies", v); aviso.hidden = true; if (v === "sim") medir(); });
  }

  /* tema e idioma */
  const html = document.documentElement;
  $$(".tema").forEach(b => b.addEventListener("click", () => { const t = html.dataset.tema === "escuro" ? "claro" : "escuro"; html.dataset.tema = t; guarda("tema", t); }));
  const troca = $(".idioma");
  troca?.addEventListener("click", () => { guarda("idioma", troca.dataset.idioma); troca.search = location.search; });

  /* fora do Brasil (pelo fuso do aparelho) a pagina em portugues mostra e vende a oferta em dolar */
  let fuso = ""; try { fuso = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
  const brasil = /^(America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Araguaina|Santarem|Manaus|Cuiaba|Campo_Grande|Boa_Vista|Porto_Velho|Porto_Acre|Rio_Branco|Eirunepe|Noronha)|Brazil\/.+)$/;
  if (fuso.includes("/") && !/^Etc\//.test(fuso) && !brasil.test(fuso)) {
    $$("[data-fora]").forEach(a => { a.href = a.dataset.fora; });
    $$("[data-preco-fora]").forEach(p => { $("small", p).textContent = "$"; $("span", p).textContent = p.dataset.precoFora; p.classList.add("longo"); $$(".de").forEach(e => e.remove()); });
  }
  const campanha = [...new URLSearchParams(location.search)].filter(([k]) => /^(utm_|src$|sck$|fbclid$|gclid$)/.test(k));
  $$("[data-comprar]").forEach(a => {
    if (campanha.length) { const u = new URL(a.href); campanha.forEach(([k, v]) => u.searchParams.set(k, v)); a.href = u; }
    a.addEventListener("click", () => trackEvent("comprar", { local: a.dataset.comprar }));
  });

  /* cupom: some sozinho depois da data */
  const cupom = () => $$("[data-ate]").forEach(el => {
    const h = Math.floor((Date.parse(el.dataset.ate) - Date.now()) / 36e5);
    el.hidden = h < 0;
    const f = $(".falta", el); if (f) f.textContent = h < 1 ? el.dataset.fim : h < 48 ? el.dataset.horas.replace("{n}", h) : el.dataset.dias.replace("{n}", Math.floor(h / 24));
  });
  cupom(); setInterval(cupom, 6e4);

  /* menu do celular */
  const hamb = $(".hamb"), menu = $("#menu");
  const abreMenu = v => { if ((hamb.getAttribute("aria-expanded") === "true") === v) return; menu.classList.toggle("aberto", v); hamb.setAttribute("aria-expanded", v); const t = hamb.getAttribute("aria-label"); hamb.setAttribute("aria-label", hamb.dataset.fechar); hamb.dataset.fechar = t; };
  hamb.addEventListener("click", () => abreMenu(hamb.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", e => e.target.closest("a") && abreMenu(false));
  addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("aberto")) { abreMenu(false); hamb.focus(); } });
  document.addEventListener("click", e => { if (!e.target.closest(".topo")) abreMenu(false); });

  /* dificulta salvar as amostras */
  addEventListener("contextmenu", e => { if (e.target.closest("video, img, .card")) e.preventDefault(); });
  addEventListener("dragstart", e => { if (e.target.closest?.("video, img")) e.preventDefault(); });
  $$("video").forEach(v => { v.disablePictureInPicture = true; v.disableRemotePlayback = true; });
  const tr = $("#trilho");
  if (!tr) return;

  const fx = (el, nome) => { el.className = ""; void el.offsetWidth; el.className = "fx-" + nome; };
  $$("[data-fx]").forEach(b => b.addEventListener("click", () => fx(b, b.dataset.fx)));

  /* fundos */
  const F = JSON.parse($("#dados-fundos").textContent), M = tr.dataset.midia;
  const ligaCartoes = () => $$(".card", tr).forEach(c => {
    const liga = () => { if ($("video", c)) return; const v = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, src: `${M}fundos/${c.dataset.s}.mp4` }); $("img", c).after(v); v.play().catch(() => {}); };
    const des = () => $("video", c)?.remove();
    c.onpointerenter = e => e.pointerType === "mouse" && liga(); c.onpointerleave = e => e.pointerType === "mouse" && des();
    c.onclick = e => { if ($("video", c) && e.pointerType !== "mouse") des(); else liga(); };
  });
  ligaCartoes();
  $$("[data-aba]").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.aba, f = F[k];
    $$("[data-aba]").forEach(x => x.setAttribute("aria-pressed", x === b));
    giro++; tr.classList.remove("puxa");
    tr.innerHTML = f.itens.map(([s, n]) => `<button type="button" class="card" data-s="${s}"><img src="${M}${f.pasta}/${s}.webp" alt=""><span>${n}</span></button>`).join("");
    tr.scrollTo({ left: 0, behavior: "instant" }); $("#conta").textContent = f.n;
    if (k === "animados") ligaCartoes();
  }));

  /* arrastar com o mouse; no toque o navegador já rola sozinho */
  let ini = null, andou = false, giro = 0;
  tr.addEventListener("dragstart", e => e.preventDefault());
  tr.addEventListener("pointerdown", e => { andou = false; if (e.pointerType === "mouse" && e.button === 0) ini = { x: e.clientX, s: tr.scrollLeft, ux: e.clientX, t: e.timeStamp, v: 0 }; });
  addEventListener("pointermove", e => {
    if (!ini) return;
    const d = e.clientX - ini.x;
    if (!andou && Math.abs(d) < 5) return;
    andou = true; tr.classList.add("puxa"); tr.scrollLeft = ini.s - d;
    const dt = Math.max(1, e.timeStamp - ini.t); ini.v = (e.clientX - ini.ux) / dt; ini.ux = e.clientX; ini.t = e.timeStamp;
  });
  const passo = () => tr.querySelector(".card").offsetWidth + parseFloat(getComputedStyle(tr).columnGap);
  const vai = px => {
    const alvo = Math.min(tr.scrollWidth - tr.clientWidth, Math.max(0, Math.round(px / passo()) * passo()));
    const de = tr.scrollLeft, t0 = performance.now(), vez = ++giro;
    tr.classList.add("puxa");
    const anda = t => {
      if (vez !== giro || ini) return;
      const p = calmo ? 1 : Math.min(1, Math.max(0, (t - t0) / 420)); tr.scrollLeft = de + (alvo - de) * (1 - (1 - p) ** 3);
      p < 1 ? requestAnimationFrame(anda) : tr.classList.remove("puxa");
    };
    requestAnimationFrame(anda);
  };
  const solta = () => { if (!ini) return; const v = ini.v; ini = null; if (andou) vai(tr.scrollLeft - v * 220); };
  $$("[data-anda]").forEach(b => b.onclick = () => vai(tr.scrollLeft + b.dataset.anda * passo() * 2));
  addEventListener("pointerup", solta); addEventListener("pointercancel", solta);
  tr.addEventListener("click", e => { if (andou) { e.preventDefault(); e.stopPropagation(); } }, true);

  /* mini player: toca ao abrir o site e pausa quando a pessoa sai da aba */
  const mini = $("#mini"), mv = $("#m-video"), som = $("#m-som");
  const toca = () => { if (!mini.hidden) mv.play().catch(() => {}); };
  const mudo = v => { mv.muted = v; som.textContent = v ? som.dataset.ligar : som.dataset.desligar; som.setAttribute("aria-pressed", !v); };
  som.addEventListener("click", () => { const liga = mv.muted; mudo(!liga); if (liga) { mv.currentTime = 0; trackEvent("ouvir_video"); } toca(); });
  $("#m-tela").addEventListener("click", () => { mudo(false); toca(); (mv.requestFullscreen || mv.webkitEnterFullscreen)?.call(mv); });
  $("#m-x").addEventListener("click", () => { mv.pause(); mini.hidden = true; });
  document.addEventListener("visibilitychange", () => document.hidden ? mv.pause() : toca());
  if (calmo) { mv.removeAttribute("autoplay"); mv.pause(); mv.controls = true; }
  else $$("[data-auto]").forEach(v => new IntersectionObserver(e => e[0].isIntersecting ? v.play().catch(() => {}) : v.pause()).observe(v));
})();

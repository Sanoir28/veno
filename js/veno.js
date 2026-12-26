/* ==========================================================================
   VENO — JS compartilhado: injeta header/footer, estado de login simulado
   Funciona abrindo direto do disco (file://), sem servidor.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Estado simulado (login, notas) ----------
     Alguns navegadores não guardam localStorage em arquivos abertos do disco (file://), ou guardam
     um por página. Por isso o estado é salvo em três lugares e lido do primeiro que funcionar:
     1) localStorage  2) window.name (sobrevive à troca de página na mesma aba)
     3) parâmetro ?vs= que o protótipo acrescenta aos links internos ao navegar. */
  var CHAVE_LS = "veno.estado", PREFIXO_WN = "VENO:";
  var Estado = (function () {
    var dados = { t: 0, usuario: null, notas: {}, x: {} };
    function valido(o) { return o && typeof o === "object" && typeof o.t === "number"; }
    function ler() {
      var cands = [];
      try { cands.push(JSON.parse(localStorage.getItem(CHAVE_LS))); } catch (e) { }
      try { if (window.name.indexOf(PREFIXO_WN) === 0) cands.push(JSON.parse(window.name.slice(PREFIXO_WN.length))); } catch (e) { }
      try {
        var m = /[?&]vs=([^&#]*)/.exec(location.search);
        if (m) cands.push(JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1]))))));
      } catch (e) { }
      cands.filter(valido).forEach(function (c) {
        if (c.t >= dados.t) {
          var foto = dados.usuario && dados.usuario.foto;
          dados = { t: c.t, usuario: c.usuario || null, notas: c.notas || {}, x: c.x || {} };
          if (dados.usuario && !dados.usuario.foto && foto && c.semFoto) dados.usuario.foto = foto;
        }
      });
      // limpa o ?vs= da barra de endereço
      try {
        if (/[?&]vs=/.test(location.search) && history.replaceState) {
          var q = location.search.replace(/([?&])vs=[^&#]*&?/, "$1").replace(/[?&]$/, "");
          history.replaceState(null, "", location.pathname + q + location.hash);
        }
      } catch (e) { }
    }
    function salvar() {
      dados.t = Date.now();
      var txt = JSON.stringify(dados);
      try { localStorage.setItem(CHAVE_LS, txt); } catch (e) { }
      try { window.name = PREFIXO_WN + txt; } catch (e) { }
    }
    function paraURL() {   // versão compacta, sem a foto (a foto é grande demais para o endereço)
      var u = dados.usuario ? { nome: dados.usuario.nome, email: dados.usuario.email } : null;
      var o = { t: dados.t, usuario: u, notas: dados.notas, x: dados.x, semFoto: !!(dados.usuario && dados.usuario.foto) };
      return encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(o)))));
    }
    ler();
    try { window.name = PREFIXO_WN + JSON.stringify(dados); } catch (e) { }
    // Página reaberta pelo botão Voltar (cache do navegador) ou aba que ficou para trás:
    // se o estado mudou em outra página (ex.: saiu da conta), recarrega para mostrar o estado atual.
    function maisNovoGuardado() { try { var o = JSON.parse(localStorage.getItem(CHAVE_LS)); return valido(o) && o.t > dados.t; } catch (e) { return false; } }
    window.addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && maisNovoGuardado()) location.reload(); });
    return {
      usuario: function () { return dados.usuario; },
      setUsuario: function (u) { dados.usuario = u; salvar(); },
      sair: function () { dados.usuario = null; dados.notas = {}; salvar(); },   // ao sair, as notas dadas deixam de aparecer
      nota: function (k) { return dados.notas[k] || 0; },
      setNota: function (k, v) { dados.notas[k] = v; salvar(); },
      extra: function (k) { return dados.x[k]; },
      setExtra: function (k, v) { dados.x[k] = v; salvar(); },
      paraURL: paraURL,
      ativo: function () { return !!dados.usuario || Object.keys(dados.notas).length > 0 || Object.keys(dados.x).length > 0; }
    };
  })();
  var Store = {
    get: function () { return Estado.usuario(); },
    set: function (u) { Estado.setUsuario(u); },
    clear: function () { Estado.sair(); }
  };

  // Ao clicar num link interno (.html), leva o estado junto no endereço
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a[href]");
    if (!a || ev.defaultPrevented || a.target === "_blank") return;
    var href = a.getAttribute("href");
    if (!/^[\w\-./]+\.html([?#].*)?$/.test(href) || !Estado.ativo()) return;
    var partes = href.split("#"), base = partes[0], hash = partes[1] ? "#" + partes[1] : "";
    a.setAttribute("href", base + (base.indexOf("?") > -1 ? "&" : "?") + "vs=" + Estado.paraURL() + hash);
    setTimeout(function () { a.setAttribute("href", href); }, 0);
  }, true);
  // Formulário de busca também leva o estado
  document.addEventListener("submit", function (ev) {
    var f = ev.target;
    if (!f.getAttribute || !/\.html$/.test(f.getAttribute("action") || "") || !Estado.ativo()) return;
    if (!f.querySelector('input[name="vs"]')) {
      var h = document.createElement("input"); h.type = "hidden"; h.name = "vs"; f.appendChild(h);
    }
    f.querySelector('input[name="vs"]').value = decodeURIComponent(Estado.paraURL());
  }, true);

  /* ---------- Ícones ---------- */
  var ICO = {
    user: '<svg class="ico" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="4.6" r="3.3"/><path d="M1.6 14.2c0-3.3 2.9-5.4 6.4-5.4s6.4 2.1 6.4 5.4c0 .6-.5 1-1 1H2.6c-.5 0-1-.4-1-1z"/></svg>',
    copo: '<svg class="ico" viewBox="0 0 22.22 27.6" fill="currentColor" aria-hidden="true"><path d="M2 1h18.2l-2.4 24.2a2 2 0 0 1-2 1.8H6.4a2 2 0 0 1-2-1.8z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>',
    tt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3h-3v12.2a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .8.1V9.5a5.8 5.8 0 1 0 4.9 5.7V9a7 7 0 0 0 4 1.3V7.2A4.2 4.2 0 0 1 16.5 3z"/></svg>'
  };


  /* ---------- Copos (paths dos SVGs do Figma; cor via currentColor) ---------- */
  var COPO_PATHS = {"vazio": ["M18.28,8.37H3.94c-.26,0-.47-.21-.47-.47s.21-.47.47-.47h14.34c.26,0,.47.21.47.47s-.21.47-.47.47Z", "M15.3,24.88H6.92c-.26,0-.47-.21-.47-.47s.21-.47.47-.47h8.38c.26,0,.47.21.47.47s-.21.47-.47.47Z", "M18.54,27.6H3.68c-.26,0-.48-.19-.51-.45L0,.58c-.02-.15.03-.29.13-.4.1-.11.24-.17.38-.17h21.19c.15,0,.29.06.38.17.1.11.14.26.13.4l-3.17,26.57c-.03.26-.25.45-.51.45ZM4.14,26.57h13.94L21.13,1.03H1.09l3.05,25.54Z", "M15.34,22.53s-.03,0-.05,0c-.26-.03-.45-.26-.42-.52l1.11-10.83c.03-.26.26-.44.52-.42.26.03.45.26.42.52l-1.11,10.83c-.02.24-.23.42-.47.42Z", "M11.11,22.53c-.26,0-.47-.21-.47-.47v-10.83c0-.26.21-.47.47-.47s.47.21.47.47v10.83c0,.26-.21.47-.47.47Z", "M6.88,22.53c-.24,0-.44-.18-.47-.42l-1.11-10.83c-.03-.26.16-.49.42-.52.27-.02.49.16.52.42l1.11,10.83c.03.26-.16.49-.42.52-.02,0-.03,0-.05,0Z"], "metade": ["M18.28,8.37H3.94c-.26,0-.47-.21-.47-.47s.21-.47.47-.47h14.34c.26,0,.47.21.47.47s-.21.47-.47.47Z", "M16.93,11.28l-.12,1.12c-.32-.03-.63-.05-.95-.06l.12-1.16c.03-.26.26-.44.52-.42.26.02.45.26.43.52Z", "M11.57,11.23v1.87c-.16.06-.32.12-.47.19-.15.07-.31.13-.47.19v-2.25c0-.26.21-.47.47-.47s.47.21.47.47Z", "M6.55,14.24c-.32,0-.63-.01-.95-.04l-.3-2.92c-.03-.26.16-.5.42-.52.27-.02.49.16.52.42l.31,3.06Z", "M22.09.17c-.09-.11-.24-.17-.38-.17H.51C.37,0,.23.06.12.17.03.28-.01.43,0,.57l3.17,26.57c.03.26.25.46.51.46h14.85c.26,0,.48-.2.51-.46L22.22.57c.02-.14-.03-.29-.13-.4ZM6.44,24.4c0-.26.21-.47.47-.47h8.38c.26,0,.47.21.47.47s-.21.47-.47.47H6.92c-.26,0-.47-.21-.47-.47ZM19.68,13.09c-.93-.37-1.9-.59-2.88-.69l-1,9.7c-.02.24-.23.43-.47.43-.01,0-.03,0-.05,0-.26-.02-.44-.26-.42-.52l.99-9.66h-.21c-1.38,0-2.76.25-4.07.76v8.95c0,.26-.21.48-.47.48s-.47-.22-.47-.48v-8.57c-1.31.51-2.68.76-4.06.76h-.03l.8,7.76c.03.26-.16.5-.42.52-.02,0-.03,0-.05,0-.24,0-.44-.19-.47-.43l-.81-7.9c-1.02-.09-2.04-.31-3.01-.69L1.1,1.02h20.03l-1.44,12.07Z"], "cheio": ["M21.89,2.92l-.07.63.08-.63h-.01Z", "M22.09.17c-.09-.11-.23-.17-.38-.17H.52C.36,0,.22.06.13.17S-.02.43,0,.58l3.17,26.57c.03.26.25.45.51.45h14.85c.26,0,.48-.19.51-.45L22.22.58c.02-.15-.03-.3-.13-.41ZM5.29,11.27c-.03-.26.16-.49.42-.52.27-.02.49.17.52.42l1.11,10.83c.03.26-.16.49-.42.52h-.05c-.24,0-.44-.18-.47-.42l-1.11-10.83ZM15.29,24.87H6.91c-.26,0-.47-.21-.47-.47s.21-.48.47-.48h8.38c.26,0,.47.22.47.48s-.21.47-.47.47ZM10.64,22.05v-10.83c0-.26.21-.47.47-.47s.48.21.48.47v10.83c0,.26-.22.47-.48.47s-.47-.21-.47-.47ZM15.8,22.1c-.02.24-.23.42-.47.42h-.05c-.26-.03-.44-.26-.42-.52l1.12-10.83c.02-.25.25-.44.51-.42.26.03.45.26.43.52l-1.12,10.83ZM18.28,8.36H3.93c-.26,0-.47-.21-.47-.47s.21-.47.47-.47h14.34c.26,0,.47.21.47.47s-.21.47-.47.47ZM20.93,2.59c-1.44-.42-2.93-.64-4.41-.64-1.83,0-3.68.33-5.42.97s-3.57.97-5.4.97c-1.46,0-2.92-.21-4.33-.62h-.02l-.26-2.24h20.03l-.19,1.56Z"]};

  function copoSVG(estado) {
    return '<svg class="copo-svg" viewBox="0 0 22.22 27.6" fill="currentColor" aria-hidden="true">' +
      COPO_PATHS[estado].map(function (d) { return '<path d="' + d + '"/>'; }).join("") + '</svg>';
  }
  function estadoCopo(valor, i) { return valor >= i ? "cheio" : (valor >= i - 0.5 ? "metade" : "vazio"); }
  function fmtNota(n) { return (Math.round(n * 10) / 10).toFixed(1).replace(".", ","); }

  /* Copos de leitura (nota oficial): VENO.copos(4.5) */
  function copos(valor, tamanho) {
    var h = '<span class="copos" style="--copo-w:' + (tamanho || 28) + 'px" role="img" aria-label="Nota ' + fmtNota(valor) + ' de 5">';
    for (var i = 1; i <= 5; i++) h += '<span class="copo">' + copoSVG(estadoCopo(valor, i)) + '</span>';
    return h + '</span>';
  }

  /* Copos interativos: passa o mouse (meio em meio copo), clica para fixar a nota.
     opts: { chave, onNota(valor), rotulo } — guarda a nota no navegador (localStorage). */
  function avaliador(el, opts) {
    var chave = opts.chave;
    var fixa = 0;
    fixa = Estado.nota(chave);
    var saida = el.querySelector("[data-nota-saida]");

    var h = '<span class="copos copos-input" style="--copo-w:' + (opts.tamanho || 34) + 'px">';
    for (var i = 1; i <= 5; i++) {
      h += '<span class="copo" data-i="' + i + '"><span class="copo-img"></span>' +
        '<button type="button" class="meio meio-e" data-v="' + (i - 0.5) + '" aria-label="Dar nota ' + fmtNota(i - 0.5) + '"></button>' +
        '<button type="button" class="meio meio-d" data-v="' + i + '" aria-label="Dar nota ' + fmtNota(i) + '"></button></span>';
    }
    h += '</span>';
    var caixa = el.querySelector("[data-copos]");
    caixa.innerHTML = h;
    var grupo = caixa.firstChild;

    function pinta(valor, previa) {
      grupo.classList.toggle("previa", !!previa);
      grupo.classList.toggle("fixa", !previa && valor > 0);
      var cs = grupo.querySelectorAll(".copo");
      for (var i = 0; i < cs.length; i++) {
        var est = estadoCopo(valor, i + 1);
        cs[i].querySelector(".copo-img").innerHTML = copoSVG(est);
        cs[i].style.color = est === "vazio" ? "var(--verde)" : "var(--amarelo)";   // copo cheio/metade em amarelo, vazio em verde
      }
      if (saida) saida.textContent = valor > 0 ? fmtNota(valor) : "—";
    }
    pinta(fixa, false);

    grupo.addEventListener("mouseover", function (e) {
      var b = e.target.closest(".meio"); if (b) pinta(parseFloat(b.getAttribute("data-v")), true);
    });
    grupo.addEventListener("mouseleave", function () { pinta(fixa, false); });
    grupo.addEventListener("click", function (e) {
      var b = e.target.closest(".meio"); if (!b) return;
      var v = parseFloat(b.getAttribute("data-v"));
      requireLogin(function () {
        var anterior = fixa;
        fixa = v;
        Estado.setNota(chave, v);
        pinta(fixa, false);
        el.classList.remove("brilho-nota"); void el.offsetWidth; el.classList.add("brilho-nota");
        aviso("Nota " + fmtNota(v) + " registrada");
        if (opts.onNota) opts.onNota(v, anterior);
      }, "Entre para avaliar esta obra");
    });
    return { valor: function () { return fixa; } };
  }


  /* ---------- Player de áudio dos artigos ----------
     Uso: <div class="player" data-player data-src="assets/audio/arquivo.mp3" data-ler=".corpo-texto p" data-titulo="..."></div>
     Toca o MP3 de data-src. Se o arquivo não existir, o navegador lê o texto (voz do sistema). */
  var ICO_PLAY = '<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path d="M5 2.6v12.8c0 .8.9 1.3 1.6.9l10-6.4c.6-.4.6-1.3 0-1.7l-10-6.4C5.9 1.3 5 1.8 5 2.6z"/></svg>';
  var ICO_PAUSE = '<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><rect x="3.5" y="2.5" width="4" height="13" rx="1.2"/><rect x="10.5" y="2.5" width="4" height="13" rx="1.2"/></svg>';
  var VELOCIDADES = [1, 1.25, 1.5, 2, 0.75];
  var playerAtivo = null;

  function mmss(seg) {
    seg = Math.max(0, Math.round(seg || 0));
    return Math.floor(seg / 60) + ":" + ("0" + (seg % 60)).slice(-2);
  }

  function player(el) {
    var N = 72, semente = 0, titulo = el.getAttribute("data-titulo") || "audio";
    for (var k = 0; k < titulo.length; k++) semente = (semente * 31 + titulo.charCodeAt(k)) % 2147483647;
    function aleatorio() { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }
    var barras = "";
    for (var i = 0; i < N; i++) {
      var h = 30 + Math.round((Math.sin(i * 0.55) * 0.5 + 0.5) * 30 + aleatorio() * 40);
      barras += '<i style="height:' + Math.min(100, h) + '%"></i>';
    }
    el.innerHTML =
      '<span class="player-rotulo">Ouça este conteúdo</span>' +
      '<div class="player-linha">' +
        '<button type="button" class="player-play" aria-label="Ouvir">' + ICO_PLAY + '</button>' +
        '<div class="player-onda" role="slider" tabindex="0" aria-label="Posição do áudio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' + barras + '</div>' +
        '<span class="player-tempo" aria-live="off">0:00 <span>/ --:--</span></span>' +
        '<button type="button" class="player-vel" aria-label="Velocidade de reprodução">1.0x</button>' +
      '</div>';

    var btPlay = el.querySelector(".player-play"), onda = el.querySelector(".player-onda"),
        tempo = el.querySelector(".player-tempo"), btVel = el.querySelector(".player-vel"),
        bars = onda.querySelectorAll("i");
    var vel = 1, tocando = false, motor = null;

    function pinta(fracao, atual, total) {
      var n = Math.round(fracao * N);
      for (var i = 0; i < N; i++) bars[i].classList.toggle("tocado", i < n);
      tempo.innerHTML = mmss(atual) + ' <span>/ ' + (total ? mmss(total) : "--:--") + '</span>';
      onda.setAttribute("aria-valuenow", Math.round(fracao * 100));
      onda.setAttribute("aria-valuetext", mmss(atual) + " de " + mmss(total));
    }
    function estado(t) {
      tocando = t;
      btPlay.innerHTML = t ? ICO_PAUSE : ICO_PLAY;
      btPlay.setAttribute("aria-label", t ? "Pausar" : "Ouvir");
      if (t) { if (playerAtivo && playerAtivo !== api) playerAtivo.pausar(); playerAtivo = api; }
    }

    /* Motor 1: arquivo MP3 */
    function motorArquivo(src) {
      var a = new Audio();
      a.preload = "metadata";
      var m = {
        ok: true,
        play: function () { var p = a.play(); if (p && p.catch) p.catch(function () { }); },
        pause: function () { a.pause(); },
        seek: function (f) { if (a.duration) a.currentTime = f * a.duration; },
        rate: function (v) { a.playbackRate = v; },
        total: function () { return a.duration || 0; }
      };
      a.addEventListener("timeupdate", function () { pinta(a.duration ? a.currentTime / a.duration : 0, a.currentTime, a.duration); });
      a.addEventListener("loadedmetadata", function () { pinta(0, 0, a.duration); });
      a.addEventListener("ended", function () { estado(false); pinta(1, a.duration, a.duration); });
      a.addEventListener("error", function () {
        m.ok = false;
        var querTocar = tocando;
        motor = motorVoz(); estado(false); pinta(0, 0, motor.total());
        if (querTocar) { motor.play(); estado(true); }
      });
      a.src = src;
      return m;
    }

    /* Motor 2: voz do navegador (Web Speech API), em frases curtas */
    function motorVoz() {
      var sel = el.getAttribute("data-ler"), partes = [];
      var t = document.querySelector(".materia-titulo");
      if (t) partes.push(t.textContent);
      if (sel) Array.prototype.forEach.call(document.querySelectorAll(sel), function (p) { partes.push(p.textContent); });
      var frases = [];
      partes.join(" \n").replace(/\s+/g, " ").split(/(?<=[.!?:;])\s+/).forEach(function (f) { if (f.trim()) frases.push(f.trim()); });
      var chars = frases.map(function (f) { return f.length; }), totalChars = chars.reduce(function (x, y) { return x + y; }, 0) || 1;
      var CPS = 15;                                          // ~15 caracteres por segundo em 1x
      var idx = 0, inicioFrase = 0, timer = null, synth = window.speechSynthesis;
      var voz = null;
      function escolheVoz() {
        var vs = synth ? synth.getVoices() : [];
        voz = vs.filter(function (v) { return /^pt(-|_)BR/i.test(v.lang); })[0] || vs.filter(function (v) { return /^pt/i.test(v.lang); })[0] || null;
      }
      if (synth) { escolheVoz(); synth.onvoiceschanged = escolheVoz; }
      function antes(i) { var c = 0; for (var j = 0; j < i; j++) c += chars[j]; return c; }
      function total() { return totalChars / CPS / vel; }
      function atual() {
        var dentro = Math.min(chars[idx] || 0, (Date.now() - inicioFrase) / 1000 * CPS * vel);
        return (antes(idx) + (tocando ? dentro : 0)) / CPS / vel;
      }
      function tick() { var a = atual(); pinta(a / total(), a, total()); }
      function falar() {
        if (!synth) return;
        synth.cancel();
        if (idx >= frases.length) { estado(false); clearInterval(timer); idx = 0; pinta(1, total(), total()); return; }
        var u = new SpeechSynthesisUtterance(frases[idx]);
        u.lang = "pt-BR"; u.rate = vel; if (voz) u.voice = voz;
        u.onend = function () { if (!tocando) return; idx++; falar(); };
        inicioFrase = Date.now();
        synth.speak(u);
      }
      return {
        ok: !!synth,
        play: function () { clearInterval(timer); timer = setInterval(tick, 250); falar(); },
        pause: function () { clearInterval(timer); if (synth) synth.cancel(); tick(); },
        seek: function (f) {
          var alvo = f * totalChars, c = 0; idx = 0;
          while (idx < frases.length - 1 && c + chars[idx] < alvo) { c += chars[idx]; idx++; }
          if (tocando) falar(); else pinta(antes(idx) / totalChars, antes(idx) / CPS / vel, total());
        },
        rate: function () { if (tocando) falar(); else tick(); },
        total: total
      };
    }

    var src = el.getAttribute("data-src");
    motor = (src && location.protocol !== "about:") ? motorArquivo(src) : motorVoz();
    if (!src) pinta(0, 0, motor.total());

    var api = { pausar: function () { if (tocando) { estado(false); motor.pause(); } } };

    btPlay.addEventListener("click", function () {
      if (tocando) { estado(false); motor.pause(); }
      else { estado(true); motor.rate(vel); motor.play(); }
    });
    function seekEvento(e) {
      var r = onda.getBoundingClientRect();
      motor.seek(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
    }
    onda.addEventListener("click", seekEvento);
    onda.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      var f = parseFloat(onda.getAttribute("aria-valuenow")) / 100 + (e.key === "ArrowRight" ? .05 : -.05);
      motor.seek(Math.min(1, Math.max(0, f)));
    });
    btVel.addEventListener("click", function () {
      vel = VELOCIDADES[(VELOCIDADES.indexOf(vel) + 1) % VELOCIDADES.length];
      btVel.textContent = (vel % 1 === 0 ? vel.toFixed(1) : String(vel)) + "x";
      motor.rate(vel);
    });
    return api;
  }


  function carregaPerfilDados(cb) {
    if (window.VENO && window.VENO.Perfil) { cb(); return; }
    var sc = document.createElement("script"); sc.src = "js/perfil-dados.js"; sc.onload = cb; document.head.appendChild(sc);
  }
  /* Nome do autor dentro de cards clicáveis: vira link próprio para a busca filtrada pelo autor */
  function autoresNosCards() {
    Array.prototype.forEach.call(document.querySelectorAll("a .autor b, a .byline b"), function (b) {
      if (b.hasAttribute("data-autor")) return;
      var nome = b.textContent.trim();
      b.setAttribute("data-autor", nome); b.setAttribute("role", "link"); b.setAttribute("tabindex", "0");
      b.className = (b.className + " autor-link").trim(); b.title = "Ver textos de " + nome;
      function ir(e) { e.preventDefault(); e.stopPropagation(); location.href = "busca.html?autor=" + encodeURIComponent(nome); }
      b.addEventListener("click", ir);
      b.addEventListener("keydown", function (e) { if (e.key === "Enter") ir(e); });
    });
  }
  document.addEventListener("DOMContentLoaded", autoresNosCards);
  if (document.readyState !== "loading") setTimeout(autoresNosCards, 0);
  window.addEventListener("load", function () { setTimeout(autoresNosCards, 300); });

  /* ---------- Comentários (qualquer página com #form-comentar) ---------- */
  function comentarios() {
    var form = document.getElementById("form-comentar");
    if (!form) return;
    var V = window.VENO;
    // Comentários
    var lista = document.getElementById("lista-comentarios"), vazio = document.getElementById("comentarios-vazio");
    function checaVazio() { vazio.hidden = lista.children.length > 0; }
    checaVazio();
    function esc(t) { return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    var campoCom = document.getElementById("comentario");
    // comentários que o usuário publicou nesta página (guardados no navegador)
    var pagina = location.pathname.split("/").pop() || "index.html";
    var TIPO = { "Crítica": "critica", "Lista": "lista", "Notícia": "noticia" };
    function guardaComentario(id, txt) {
      var tags = document.querySelectorAll(".materia-topo .tag span");
      var M = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"], d = new Date();
      var meus = (Estado.extra("meus-coments") || []).slice();
      meus.unshift({ id: id, tipo: TIPO[tags[0] && tags[0].textContent] || "critica", fmt: (tags[1] && tags[1].textContent) || "Filme", href: pagina,
        titulo: (document.querySelector(".materia-titulo") || {}).textContent || document.title, data: d.getDate() + " de " + M[d.getMonth()] + " de " + d.getFullYear(),
        quando: (lista.querySelector('[data-meu-id="' + id + '"] .quando') || {}).textContent || "", texto: txt });
      Estado.setExtra("meus-coments", meus);
    }
    (function () {
      var u = V.Store.get(); if (!u) return;
      var fora = Estado.extra("excluidos") || [];
      (Estado.extra("meus-coments") || []).filter(function (c) { return c.href === pagina && fora.indexOf(c.id) === -1; }).reverse().forEach(function (c) {
        var a = document.createElement("article"); a.className = "comentario"; a.setAttribute("data-meu-id", c.id);
        a.innerHTML = '<div class="topo"><div class="quem"><span class="avatar">' + esc(u.nome.charAt(0).toUpperCase()) + '</span><span class="nome">' + esc(u.nome) + '</span><span class="quando">' + esc(c.quando || c.data) + '</span></div>' +
          '<button type="button" class="excluir">Excluir meu comentário</button></div><p>' + esc(c.texto) + '</p>';
        lista.insertBefore(a, lista.firstChild);
      });
      checaVazio();
    })();
    // Deslogado: ao tentar escrever, já pede o login (o texto nunca é publicado sem o usuário clicar em publicar)
    function pedeLogin(e) {
      if (V.Store.get()) return;
      if (e) e.preventDefault();
      campoCom.blur();
      V.requireLogin(function () { campoCom.focus(); }, "Entre para comentar");
    }
    campoCom.addEventListener("mousedown", pedeLogin);
    campoCom.addEventListener("focus", function () { if (!V.Store.get() && !modalAtual) pedeLogin(); });
    document.getElementById("form-comentar").addEventListener("submit", function (e) {
      e.preventDefault();
      var campo = campoCom, txt = campo.value.trim();
      if (!V.Store.get()) { V.requireLogin(function () { campo.focus(); }, "Entre para comentar"); return; }
      if (!txt) { campo.focus(); return; }
      (function () {
        var u = V.Store.get() || { nome: "Você" };
        var d = new Date(), meses = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
        var quando = d.getDate() + " " + meses[d.getMonth()] + " " + d.getFullYear() + " às " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
        var a = document.createElement("article");
        a.className = "comentario";
        a.innerHTML = '<div class="topo"><div class="quem"><span class="avatar">' + esc(u.nome.charAt(0).toUpperCase()) + '</span><span class="nome">' + esc(u.nome) + '</span><span class="quando">' + quando + '</span></div>' +
          '<button type="button" class="excluir">Excluir meu comentário</button></div><p>' + esc(txt) + '</p>';
        var meuId = "n" + Date.now();
        a.setAttribute("data-meu-id", meuId);
        lista.insertBefore(a, lista.firstChild);
        guardaComentario(meuId, txt);
        campo.value = "";
        checaVazio();
      })();
    });
    lista.addEventListener("click", function (e) {
      var b = e.target.closest(".excluir"); if (!b) return;
      var c = b.closest(".comentario");
      confirmar({
        titulo: "Excluir comentário?", texto: "Ele será apagado desta publicação e do seu perfil. Esta ação não pode ser desfeita.",
        ok: "Excluir", perigo: true,
        aoConfirmar: function () {
          var mid = c.getAttribute("data-meu-id");
          if (mid !== null) { var fora = (Estado.extra("excluidos") || []).slice(); fora.push(/^n/.test(mid) ? mid : +mid); Estado.setExtra("excluidos", fora); }
          c.parentNode.removeChild(c); checaVazio(); aviso("Comentário apagado");
        }
      });
    });
    // Chegando por um link de comentário (?c=id[&u=usuario]#c-ver), mostra o comentário e rola até ele
    var mc = /[?&]c=(\d+)/.exec(location.search), mu = /[?&]u=([a-z]+)/.exec(location.search);
    if (mc) carregaPerfilDados(function () {
      var P = V.Perfil; if (!P) return;
      var id = +mc[1], c = null;
      var fonte = mu && P.outro(mu[1]) ? P.outro(mu[1]).comentarios() : P.comentarios();
      fonte.forEach(function (x) { if (x.id === id) c = x; });
      if (!c) return;
      var el = null;
      Array.prototype.forEach.call(lista.querySelectorAll(".comentario p"), function (p) {
        if (!el && p.textContent.slice(0, 40) === c.texto.slice(0, 40)) el = p.closest(".comentario");
      });
      if (!el) {
        var dono = mu && P.outro(mu[1]) ? P.outro(mu[1]).nome : ((V.Store.get() || {}).nome || "Você");
        var meu = !(mu && P.outro(mu[1]));
        var dm = /(\d+) de (\w+) de (\d+)/.exec(c.data) || [];
        var quando = dm.length ? dm[1] + " " + dm[2].slice(0, 3) + ". " + dm[3] : c.data;
        el = document.createElement("article"); el.className = "comentario";
        if (meu) el.setAttribute("data-meu-id", c.id);
        el.innerHTML = '<div class="topo"><div class="quem"><span class="avatar">' + esc(dono.charAt(0).toUpperCase()) + '</span><span class="nome">' + esc(dono) + '</span><span class="quando">' + quando + '</span></div>' +
          (meu ? '<button type="button" class="excluir">Excluir meu comentário</button>' : '') + '</div><p>' + c.texto + '</p>';
        lista.appendChild(el); checaVazio();
      }
      el.id = "c-ver";
      setTimeout(function () { el.scrollIntoView({ block: "center" }); }, 80);
    });

  }

  /* ---------- Modais ---------- */
  var modalAtual = null;
  function abrirModal(html, classe) {
    fecharModal();
    var ov = document.createElement("div");
    ov.className = "modal-overlay";
    ov.innerHTML = '<div class="modal ' + (classe || "") + '" role="dialog" aria-modal="true">' +
      '<button type="button" class="modal-fechar" aria-label="Fechar">&times;</button>' + html + '</div>';
    document.body.appendChild(ov);
    modalAtual = ov;
    ov.addEventListener("mousedown", function (e) { if (e.target === ov) fecharModal(); });
    ov.querySelector(".modal-fechar").addEventListener("click", fecharModal);
    var primeiro = ov.querySelector("input, textarea, button.btn");
    if (primeiro) primeiro.focus();
    return ov;
  }
  function fecharModal() {
    if (modalAtual && modalAtual.parentNode) modalAtual.parentNode.removeChild(modalAtual);
    modalAtual = null;
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fecharModal(); });

  /* Janela de confirmação: confirmar({ titulo, texto, ok, cancelar, perigo, aoConfirmar, aoCancelar, extra:{rotulo, acao} }) */
  function confirmar(o) {
    var ov = abrirModal(
      '<h2 class="modal-titulo" style="margin-top:0">' + o.titulo + '</h2>' +
      (o.texto ? '<p class="modal-texto">' + o.texto + '</p>' : '') +
      '<div class="acoes-modal acoes-confirmar">' +
        (o.extra ? '<button type="button" class="btn btn-branco" data-extra>' + o.extra.rotulo + '</button>' : '') +
        '<button type="button" class="btn btn-branco" data-nao>' + (o.cancelar || "Cancelar") + '</button>' +
        '<button type="button" class="btn ' + (o.perigo ? "btn-perigo" : "btn-verde") + '" data-sim>' + (o.ok || "Confirmar") + '</button>' +
      '</div>', "modal-confirmar");
    ov.querySelector("[data-sim]").focus();
    ov.addEventListener("click", function (e) {
      if (e.target.closest("[data-sim]")) { fecharModal(); if (o.aoConfirmar) o.aoConfirmar(); }
      else if (e.target.closest("[data-nao]")) { fecharModal(); if (o.aoCancelar) o.aoCancelar(); }
      else if (e.target.closest("[data-extra]")) { fecharModal(); o.extra.acao(); }
    });
    return ov;
  }
  /* Aviso rápido no pé da tela, some sozinho depois de 5 s */
  var avisoTimer = null;
  function aviso(texto) {
    var el = document.getElementById("veno-aviso");
    if (!el) { el = document.createElement("div"); el.id = "veno-aviso"; el.className = "aviso-rapido"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = texto;
    el.classList.remove("some"); void el.offsetWidth; el.classList.add("mostra");
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(function () { el.classList.add("some"); el.classList.remove("mostra"); }, 5000);
  }
  /* Erro de formulário: mensagem + contorno vermelho no campo */
  function erroCampo(form, campo, msg) {
    var erro = form.querySelector(".erro-form");
    Array.prototype.forEach.call(form.querySelectorAll(".campo-erro"), function (c) { c.classList.remove("campo-erro"); });
    if (erro) { erro.textContent = msg; erro.hidden = false; }
    if (campo) {
      campo.classList.add("campo-erro"); campo.setAttribute("aria-invalid", "true"); campo.focus();
      campo.addEventListener("input", function limpa() { campo.classList.remove("campo-erro"); campo.removeAttribute("aria-invalid"); campo.removeEventListener("input", limpa); });
    }
    return false;
  }

  var aposLogin = null;
  function requireLogin(fn, mensagem) {
    if (Store.get()) { fn(); return; }
    aposLogin = fn;
    modalLogin("entrar", mensagem);
  }

  function modalLogin(aba, mensagem) {
    var cad = aba === "cadastrar";
    var ov = abrirModal(
      '<img class="modal-logo" src="assets/svg/veno-logo-verde.svg" alt="VENO">' +
      (mensagem ? '<p class="modal-aviso">' + mensagem + '</p>' : '') +
      '<div class="abas" role="tablist">' +
        '<button type="button" role="tab" class="aba' + (cad ? '' : ' ativa') + '" data-aba="entrar">Entrar</button>' +
        '<button type="button" role="tab" class="aba' + (cad ? ' ativa' : '') + '" data-aba="cadastrar">Cadastrar</button>' +
      '</div>' +
      '<form class="form-modal" novalidate>' +
        (cad ? '<label>Nome<input name="nome" type="text" placeholder="Como quer ser chamado" required></label>' : '') +
        '<label>E-mail<input name="email" type="email" placeholder="voce@email.com" required></label>' +
        '<label>Senha<input name="senha" type="password" placeholder="••••••••" required></label>' +
        (cad ? '' : '<a href="#" class="esqueci">Esqueci minha senha</a>') +
        '<p class="erro-form" role="alert" hidden></p>' +
        '<button type="submit" class="btn btn-verde btn-bloco">' + (cad ? 'Criar conta' : 'Entrar') + '</button>' +
      '</form>' +
      '<p class="modal-rodape">' + (cad ? 'Já tem conta? <a href="#" data-aba="entrar">Entrar</a>' : 'Ainda não tem conta? <a href="#" data-aba="cadastrar">Cadastrar</a>') + '</p>' +
      '<div class="social-login"><span>ou ' + (cad ? 'cadastre-se' : 'entre') + ' com</span>' +
        '<button type="button" class="btn-google" data-google aria-label="' + (cad ? 'Cadastrar' : 'Entrar') + ' com Google">' +
          '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.2-8.5 2.2-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>' +
        '</button></div>',
      "modal-login");
    ov.addEventListener("click", function (e) {
      var a = e.target.closest("[data-aba]");
      if (a) { e.preventDefault(); modalLogin(a.getAttribute("data-aba"), mensagem); }
    });
    ov.querySelector("[data-google]").addEventListener("click", function () {
      var u = { nome: "Usuário Google", email: "usuario@gmail.com" };
      Store.set(u); fecharModal(); renderTopo(); aviso("Conectado");
      document.dispatchEvent(new CustomEvent("veno:login", { detail: u }));
      if (aposLogin) { var fn = aposLogin; aposLogin = null; fn(); }
    });
    ov.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target, email = f.email.value.trim(), senha = f.senha.value, nome = f.nome ? f.nome.value.trim() : "";
      var erro = f.querySelector(".erro-form");
      if (cad && !nome) return erroCampo(f, f.nome, "Informe seu nome.");
      if (!/^\S+@\S+\.\S+$/.test(email)) return erroCampo(f, f.email, "Digite um e-mail válido.");
      if (senha.length < 1) return erroCampo(f, f.senha, "Digite sua senha.");
      var u = { nome: nome || (email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); })), email: email };
      Store.set(u);
      fecharModal();
      renderTopo();
      aviso("Conectado");
      document.dispatchEvent(new CustomEvent("veno:login", { detail: u }));
      if (aposLogin) { var fn = aposLogin; aposLogin = null; fn(); }
    });
  }

  function modalExtensao() {
    abrirModal(
      '<span class="tag lista lg"><span>Extensão</span><span>VENO</span></span>' +
      '<h2 class="modal-titulo">Descubra onde assistir, no seu streaming</h2>' +
      '<p class="modal-texto">A extensão VENO para Chrome e Edge mostra em quais plataformas esta obra está disponível, destaca as que <b>você já assina</b> e recomenda produções nacionais a partir do que você costuma assistir.</p>' +
      '<ul class="modal-lista">' +
        '<li>Onde assistir, na hora, em qualquer página</li>' +
        '<li>Recomendações do cinema brasileiro feitas para o seu gosto</li>' +
        '<li>Funciona só com as plataformas que você assina</li>' +
      '</ul>' +
      '<button type="button" class="btn btn-verde btn-bloco" data-fechar>Entendi</button>' +
      '<p class="modal-rodape">A extensão faz parte do projeto VENO e está em desenvolvimento.</p>',
      "modal-ext");
    modalAtual.addEventListener("click", function (e) { if (e.target.closest("[data-fechar]")) fecharModal(); });
  }


  /* ---------- Avatar (foto ou inicial) ---------- */
  function esc(t) { return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function avatarConteudo(u) {
    return u && u.foto ? '<img src="' + u.foto + '" alt="">' : esc(((u && u.nome) || "V").charAt(0).toUpperCase());
  }

  /* ---------- Modal: Editar perfil ---------- */
  function modalEditarPerfil(foco) {
    var u = Store.get();
    if (!u) { modalLogin("entrar", "Entre para editar seu perfil"); return; }
    var foto = u.foto || "";
    var olho = '<button type="button" class="mostrar" data-mostrar>Mostrar</button>';
    var ov = abrirModal(
      '<h2 class="modal-titulo" style="margin-top:0">Editar perfil</h2>' +
      '<p class="modal-texto">Atualize suas informações públicas e seus dados de acesso.</p>' +
      '<form class="form-modal form-perfil" novalidate>' +
        '<div class="foto-campo"><span class="avatar-grande" data-prev>' + avatarConteudo(u) + '</span>' +
          '<div><span class="rot-campo">Foto de perfil</span><div class="acoes-foto">' +
            '<label class="btn btn-verde btn-pequeno">Alterar imagem<input type="file" accept="image/*" hidden data-arquivo></label>' +
            '<button type="button" class="btn btn-branco btn-pequeno" data-remover>Remover</button></div></div></div>' +
        '<label>Nome de exibição<input name="nome" type="text" value="' + esc(u.nome) + '"><small>É o nome que aparece nas suas avaliações e comentários.</small></label>' +
        '<label>E-mail<input name="email" type="email" value="' + esc(u.email) + '"></label>' +
        '<div class="bloco-senha"><span class="rot-campo">Alterar senha</span>' +
          '<label>Senha atual<span class="campo-senha"><input name="atual" type="password" placeholder="••••••••">' + olho + '</span></label>' +
          '<label>Nova senha<span class="campo-senha"><input name="nova" type="password" placeholder="Mínimo de 8 caracteres">' + olho + '</span></label>' +
        '</div>' +
        '<p class="erro-form" role="alert" hidden></p>' +
        '<div class="acoes-modal"><button type="button" class="btn btn-branco" data-cancelar>Cancelar</button><button type="submit" class="btn btn-verde">Salvar alterações</button></div>' +
      '</form>', "modal-perfil");
    var f = ov.querySelector("form"), prev = ov.querySelector("[data-prev]");
    function mostraPrev() { prev.innerHTML = avatarConteudo({ nome: f.nome.value || u.nome, foto: foto }); }
    if (foco === "nome") { f.nome.focus(); f.nome.select(); }
    ov.querySelector("[data-arquivo]").addEventListener("change", function (e) {
      var arq = e.target.files && e.target.files[0]; if (!arq) return;
      var img = new Image(), url = URL.createObjectURL(arq);
      img.onload = function () {       // reduz a foto para 240px antes de guardar
        var c = document.createElement("canvas"), t = 240, k = Math.max(t / img.width, t / img.height);
        c.width = t; c.height = t;
        c.getContext("2d").drawImage(img, (t - img.width * k) / 2, (t - img.height * k) / 2, img.width * k, img.height * k);
        foto = c.toDataURL("image/jpeg", .85); URL.revokeObjectURL(url); mostraPrev();
      };
      img.src = url;
    });
    ov.querySelector("[data-remover]").addEventListener("click", function () { foto = ""; mostraPrev(); });
    f.nome.addEventListener("input", mostraPrev);
    ov.addEventListener("click", function (e) {
      if (e.target.closest("[data-cancelar]")) fecharModal();
      var m = e.target.closest("[data-mostrar]");
      if (m) { var i = m.previousElementSibling; i.type = i.type === "password" ? "text" : "password"; m.textContent = i.type === "password" ? "Mostrar" : "Ocultar"; }
    });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var erro = f.querySelector(".erro-form"), nome = f.nome.value.trim(), email = f.email.value.trim();
      if (!nome) return erroCampo(f, f.nome, "Informe um nome de exibição.");
      if (!/^\S+@\S+\.\S+$/.test(email)) return erroCampo(f, f.email, "Digite um e-mail válido.");
      if (f.nova.value && !f.atual.value) return erroCampo(f, f.atual, "Para trocar a senha, informe a senha atual.");
      if (f.nova.value && f.nova.value.length < 8) return erroCampo(f, f.nova, "A nova senha precisa ter pelo menos 8 caracteres.");
      var novo = { nome: nome, email: email, foto: foto };
      Store.set(novo);
      fecharModal(); renderTopo();
      document.dispatchEvent(new CustomEvent("veno:perfil", { detail: novo }));
    });
  }

  function modalCookies() {
    abrirModal(
      '<h2 class="modal-titulo">Preferências de cookies</h2>' +
      '<p class="modal-texto">Usamos cookies para lembrar suas preferências e entender como o portal é usado. Você pode ajustar isso quando quiser.</p>' +
      '<button type="button" class="btn btn-verde btn-bloco" data-fechar>Aceitar e continuar</button>',
      "modal-ext");
    modalAtual.addEventListener("click", function (e) { if (e.target.closest("[data-fechar]")) fecharModal(); });
  }

  /* ---------- Header ---------- */
  function headerHTML(section) {
    var u = Store.get();
    var acoes = u
      ? '<a class="perfil-link" href="perfil.html"><span class="avatar-btn" aria-hidden="true">' + avatarConteudo(u) + '</span><span class="perfil-rotulo">Meu perfil</span></a>'
      : '<button class="btn btn-contorno-amarelo" type="button" data-acao="entrar">Entrar</button>' +
        '<button class="btn btn-amarelo" type="button" data-acao="cadastrar">' + ICO.user + 'Cadastrar</button>';

    function link(href, rotulo, id) {
      return '<a href="' + href + '"' + (section === id ? ' aria-current="page"' : '') + '>' + rotulo + '</a>';
    }

    return '' +
      '<header class="site-header">' +
        '<div class="container header-row1">' +
          '<a class="header-logo" href="index.html" aria-label="VENO — página inicial"><img src="assets/svg/veno-logo-amarelo.svg" alt="VENO"></a>' +
          '<form class="header-search" action="busca.html" role="search">' +
            '<label class="sr-only" for="q">Buscar</label>' +
            '<input id="q" name="q" type="search" placeholder="Buscar obras, diretores ou autores..." autocomplete="off">' +
            '<button type="submit">Buscar</button>' +
          '</form>' +
          '<div class="header-actions">' + acoes + '</div>' +
        '</div>' +
        '<nav class="container header-nav" aria-label="Categorias editoriais">' +
          link("criticas.html", "Críticas", "criticas") +
          '<span class="sep" aria-hidden="true">|</span>' +
          link("listas.html", "Listas", "listas") +
          '<span class="sep" aria-hidden="true">|</span>' +
          link("noticias.html", "Notícias", "noticias") +
        '</nav>' +
      '</header>';
  }

  /* ---------- Faixa EM ALTA ---------- */
  var GENEROS_FAIXA = ["Drama", "Suspense", "Terror", "Ficção científica", "Crime", "Comédia", "Histórico"];
  function emAltaHTML() {
    var itens = GENEROS_FAIXA.map(function (t, i) {
      return (i ? '<span class="dot" aria-hidden="true"></span>' : '') +
        '<a class="tema" href="busca.html?genero=' + encodeURIComponent(t) + '">' + t + '</a>';
    }).join("");
    return '<div class="em-alta"><div class="container em-alta-inner"><span class="em-alta-badge">Gêneros</span>' + itens + '</div></div>';
  }

  /* ---------- Footer ---------- */
  function footerHTML() {
    return '' +
      '<footer class="site-footer">' +
        '<div class="container footer-grid">' +
          '<div><img class="logo" src="assets/svg/veno-logo-amarelo.svg" alt="VENO">' +
            '<p>Portal editorial de crítica, curadoria e jornalismo dedicado à valorização de filmes, séries e documentários brasileiros.</p></div>' +
          '<div><h4>Institucional</h4><ul>' +
            '<li><a href="sobre.html">Sobre o Veno</a></li>' +
            '<li><a href="sobre.html#equipe">Equipe Editorial</a></li>' +
            '<li><a href="sobre.html#politica">Política de Críticas</a></li>' +
            '<li><a href="#">Seja Colaborador</a></li></ul></div>' +
          '<div><h4>Legal e Privacidade</h4><ul>' +
            '<li><a href="#">Termos de Uso</a></li>' +
            '<li><a href="#">Política de Privacidade</a></li>' +
            '<li><a href="#" data-acao="cookies">Preferências de Cookies</a></li></ul></div>' +
          '<div><h4>Comercial e Contato</h4><ul>' +
            '<li><a href="#">Anuncie (Mídia Kit)</a></li>' +
            '<li><a href="sobre.html#contato">Fale com a Redação</a></li></ul>' +
            '<div class="social">' +
              '<a href="#" aria-label="Instagram">' + ICO.ig + '</a>' +
              '<a href="#" aria-label="YouTube">' + ICO.yt + '</a>' +
              '<a href="#" aria-label="TikTok">' + ICO.tt + '</a>' +
            '</div></div>' +
        '</div>' +
        '<div class="container footer-copy">© 2026 VENO — Portal de Crítica e Curadoria do Audiovisual Brasileiro.</div>' +
      '</footer>';
  }

  function renderTopo() {
    var topo = document.getElementById("veno-topo");
    if (!topo) return;
    var section = document.body.getAttribute("data-section") || "";
    var temEmAlta = document.body.hasAttribute("data-em-alta");
    topo.innerHTML = headerHTML(section) + (temEmAlta ? emAltaHTML() : "");
    var m = /[?&]q=([^&]*)/.exec(location.search), campo = document.getElementById("q");
    if (m && campo) { try { campo.value = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) { } }
    if (window.VENO.ligarSugestoes) window.VENO.ligarSugestoes(campo);
  }

  /* ---------- Montagem ---------- */
  function montar() {
    var body = document.body;
    var section = body.getAttribute("data-section") || "";
    var temEmAlta = body.hasAttribute("data-em-alta");
    var cms = body.hasAttribute("data-cms");   // páginas do CMS: sem cabeçalho/rodapé/coluna do portal

    if (!cms) {
    var topo = document.createElement("div");
    topo.id = "veno-topo";
    topo.innerHTML = headerHTML(section) + (temEmAlta ? emAltaHTML() : "");
    body.insertBefore(topo, body.firstChild);

    var rodape = document.createElement("div");
    rodape.id = "veno-rodape";
    rodape.innerHTML = footerHTML();
    body.appendChild(rodape);

    // Coluna central: envolve tudo (menos os <script>) e cria o fundo de calçada
    var coluna = document.createElement("div");
    coluna.className = "coluna";
    var filhos = Array.prototype.slice.call(body.childNodes);
    filhos.forEach(function (n) {
      if (n.nodeType === 1 && n.tagName === "SCRIPT") return;
      coluna.appendChild(n);
    });
    body.insertBefore(coluna, body.firstChild);
    var fundo = document.createElement("div");
    fundo.className = "fundo-calcada";
    fundo.setAttribute("aria-hidden", "true");
    fundo.innerHTML = '<div class="onda-lado onda-esq"></div><div class="onda-lado onda-dir"></div>';
    body.insertBefore(fundo, body.firstChild);
    }

    comentarios();

    // Players de áudio dos artigos
    Array.prototype.forEach.call(document.querySelectorAll("[data-player]"), player);

    // Preenche a busca com ?q=
    var m = /[?&]q=([^&]*)/.exec(location.search);
    var campo = document.getElementById("q");
    if (m && campo) { try { campo.value = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) { } }

    // Links mortos (#) não devem rolar a página ao topo
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest('a[href="#"]');
      if (a) ev.preventDefault();

      var btn = ev.target.closest && ev.target.closest("[data-acao]");
      if (btn && window.VENO && typeof window.VENO.acao === "function") {
        ev.preventDefault();
        window.VENO.acao(btn.getAttribute("data-acao"), btn);
      }
    });
  }

  window.VENO = window.VENO || {};
  window.VENO.Store = Store;
  window.VENO.Estado = Estado;
  window.VENO.ICO = ICO;
  window.VENO.player = player;
  window.VENO.copos = copos;
  window.VENO.avatarConteudo = avatarConteudo;
  window.VENO.esc = esc;
  window.VENO.copoSVG = copoSVG;
  window.VENO.fmtNota = fmtNota;
  window.VENO.avaliador = avaliador;
  window.VENO.requireLogin = requireLogin;
  window.VENO.abrirModal = abrirModal;
  window.VENO.fecharModal = fecharModal;
  window.VENO.confirmar = confirmar;
  window.VENO.aviso = aviso;
  window.VENO.erroCampo = erroCampo;
  window.VENO.acao = function (nome) {
    if (nome === "entrar") modalLogin("entrar");
    else if (nome === "cadastrar") modalLogin("cadastrar");
    else if (nome === "extensao") modalExtensao();
    else if (nome === "cookies") modalCookies();
    else if (nome === "editar-perfil") modalEditarPerfil();
    else if (nome === "editar-nome") modalEditarPerfil("nome");
    else if (nome === "sair") {
      Store.clear(); renderTopo(); document.dispatchEvent(new CustomEvent("veno:logout"));
      // página com avaliação por copos (ex.: crítica): recarrega para mostrar os copos vazios e a média original
      if (document.querySelector("[data-copos]") && !/perfil\.html/.test(location.pathname)) location.reload();
    }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar);
  else montar();
})();

/* ---------- Botão "Ver mais" (carregamento simulado) ----------
   Páginas estáticas: <div data-ver-mais="#feed"> + window.VENO_MAIS = ["html do lote 1", ...]
   Páginas montadas por JS: VENO.verMais(areaEl, feedEl, lotes) */
(function () {
  function ligar(area, feed, lotes) {
    var btn = area.querySelector("button"), fim = area.querySelector(".fim");
    if (!lotes.length) { btn.hidden = true; return; }
    btn.addEventListener("click", function () {
      if (!lotes.length) return;
      btn.disabled = true;
      var rotulo = btn.innerHTML;
      btn.innerHTML = '<span class="spinner" aria-hidden="true"></span>Carregando';
      setTimeout(function () {
        var tmp = document.createElement("div");
        tmp.innerHTML = lotes.shift();
        Array.prototype.slice.call(tmp.children).forEach(function (n, i) {
          n.classList.add("novo"); n.style.animationDelay = (i * 40) + "ms"; feed.appendChild(n);
        });
        btn.disabled = false; btn.innerHTML = rotulo;
        if (!lotes.length) { btn.hidden = true; if (fim) fim.hidden = false; }
      }, 900);
    });
  }
  window.VENO = window.VENO || {};
  window.VENO.verMais = ligar;
  function iniciar() {
    var area = document.querySelector("[data-ver-mais]");
    if (!area || !window.VENO_MAIS) return;
    ligar(area, document.querySelector(area.getAttribute("data-ver-mais")), window.VENO_MAIS);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();

/* ---------- Sugestões ao digitar na busca (cabeçalho e página de busca) ----------
   Mostra até 5 títulos de publicações que combinam com o texto, com a tag (Crítica/Lista/Notícia + formato). */
(function () {
  var ROT = { critica: "Crítica", lista: "Lista", noticia: "Notícia" };
  function norm(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function carregarDados(cb) {
    if (window.VENO_BUSCA) { cb(); return; }
    var s = document.querySelector('script[data-busca-dados]');
    if (!s) { s = document.createElement("script"); s.src = "js/busca-dados.js"; s.setAttribute("data-busca-dados", ""); document.head.appendChild(s); }
    s.addEventListener("load", cb);
  }
  function sugerir(texto) {
    var termos = norm(texto).split(/\s+/).filter(Boolean); if (!termos.length) return [];
    return (window.VENO_BUSCA.itens || []).map(function (it) {
      var tit = norm(it.titulo), extra = norm([it.obra, it.diretores.join(" "), it.elenco.join(" "), it.autor].join(" ")), sc = 0;
      for (var i = 0; i < termos.length; i++) {
        if (tit.indexOf(termos[i]) > -1) sc += 3; else if (extra.indexOf(termos[i]) > -1) sc += 1; else return null;
      }
      if (tit.indexOf(norm(texto).trim()) === 0) sc += 2;
      return { it: it, sc: sc };
    }).filter(Boolean).sort(function (a, b) { return (b.sc - a.sc) || (a.it.data < b.it.data ? 1 : -1); }).slice(0, 5).map(function (x) { return x.it; });
  }
  function ligar(input) {
    if (!input || input._sugestoes) return; input._sugestoes = true;
    var caixa = input.parentNode, lista = null, foco = -1;
    caixa.style.position = caixa.style.position || "relative";
    function fecha() { if (lista) { lista.remove(); lista = null; } foco = -1; input.setAttribute("aria-expanded", "false"); }
    function marca() {
      if (!lista) return;
      Array.prototype.forEach.call(lista.querySelectorAll("a"), function (a, i) { a.classList.toggle("foco", i === foco); });
    }
    function mostra() {
      var v = input.value.trim(); fecha(); if (v.length < 2) return;
      carregarDados(function () {
        if (input.value.trim() !== v) return;
        var r = sugerir(v); fecha(); if (!r.length) return;
        lista = document.createElement("div"); lista.className = "busca-sugestoes"; lista.setAttribute("role", "listbox");
        lista.innerHTML = r.map(function (it) {
          return '<a role="option" href="' + it.href + '"><span class="sug-titulo">' + esc(it.titulo) + '</span>' +
            '<span class="tag ' + it.tipo + ' sm tag-simples"><span>' + ROT[it.tipo] + '</span></span></a>';   // exceção: só o tipo, para sobrar espaço ao título
        }).join("");
        caixa.appendChild(lista); input.setAttribute("aria-expanded", "true");
        lista.addEventListener("mousedown", function (e) { e.preventDefault(); });   // não perde o foco antes do clique
      });
    }
    input.setAttribute("aria-autocomplete", "list");
    input.addEventListener("input", mostra);
    input.addEventListener("focus", mostra);
    input.addEventListener("blur", function () { setTimeout(fecha, 120); });
    input.addEventListener("keydown", function (e) {
      if (!lista) return;
      var n = lista.querySelectorAll("a").length;
      if (e.key === "ArrowDown") { e.preventDefault(); foco = (foco + 1) % n; marca(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); foco = (foco - 1 + n) % n; marca(); }
      else if (e.key === "Enter" && foco > -1) { e.preventDefault(); lista.querySelectorAll("a")[foco].click(); }
      else if (e.key === "Escape") fecha();
    });
  }
  function iniciar() { ligar(document.getElementById("q")); ligar(document.getElementById("termo")); }
  window.VENO = window.VENO || {};
  window.VENO.ligarSugestoes = ligar;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
  // o cabeçalho é recriado ao entrar/sair: religa
  document.addEventListener("veno:login", function () { setTimeout(iniciar, 0); });
  document.addEventListener("veno:logout", function () { setTimeout(iniciar, 0); });
  document.addEventListener("veno:perfil", function () { setTimeout(iniciar, 0); });
})();

/* ---------- Imagens reais ----------
   Qualquer elemento com data-img="nome-do-arquivo" (sem extensão) procura assets/img/nome-do-arquivo.jpg
   (depois .jpeg, .png, .webp). Vários nomes separados por "|" são tentados em ordem.
   Se nenhum arquivo existir, o espaço listrado (.ph) continua no lugar. */
(function () {
  var BASE = "assets/img/", EXT = [".jpg", ".jpeg", ".png", ".webp"];
  function carregar(el) {
    if (el._img) return; el._img = true;
    var nomes = (el.getAttribute("data-img") || "").split("|").filter(Boolean), cands = [];
    nomes.forEach(function (n) { EXT.forEach(function (x) { cands.push(BASE + n + x); }); });
    var i = 0, img = new Image();
    img.alt = el.getAttribute("data-alt") || "";
    img.className = "img-real";
    img.onload = function () { el.appendChild(img); el.classList.add("com-img"); };
    img.onerror = function () { i++; if (i < cands.length) img.src = cands[i]; };
    if (cands.length) img.src = cands[0];
  }
  function varrer(raiz) {
    if (raiz.nodeType !== 1) return;
    if (raiz.hasAttribute("data-img")) carregar(raiz);
    Array.prototype.forEach.call(raiz.querySelectorAll("[data-img]"), carregar);
  }
  function iniciar() {
    varrer(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, varrer); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  window.VENO = window.VENO || {};
  window.VENO.img = function (nomes, rotulo) {   // atalho para HTML gerado por JS
    return '<div class="ph" data-img="' + nomes + '"' + (rotulo ? ' data-label="' + rotulo + '"' : '') + '></div>';
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();

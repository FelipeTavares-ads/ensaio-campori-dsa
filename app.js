/* ==========================================================================
   Sempre Desbravador — app de flashcards do VI Campori DSA
   JavaScript puro, sem dependências. Os textos ficam em data.js.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.DADOS;
  var CHAVE = "desbravador-flashcards-v1";
  var RODAPE = "VI CAMPORI DSA • SEMPRE DESBRAVADOR";
  var $topo = document.getElementById("topo");
  var $tela = document.getElementById("tela");

  /* ------------------------------------------------------------------------
     Estado salvo no aparelho (localStorage)
     ------------------------------------------------------------------------ */
  function padrao() {
    return { pessoa: null, progresso: {}, dias: [], nos: {}, ordem: {}, simulados: [], nivel: "facil" };
  }
  function carregar() {
    try {
      var r = JSON.parse(localStorage.getItem(CHAVE));
      return Object.assign(padrao(), r && typeof r === "object" ? r : {});
    } catch (_) { return padrao(); }
  }
  var S = carregar();
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (_) { /* modo privado */ } }

  function fmtDia(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function hoje() { return fmtDia(new Date()); }
  function marcarDia() {
    var h0 = hoje();
    if (S.dias.indexOf(h0) === -1) { S.dias.push(h0); S.dias = S.dias.slice(-400); salvar(); }
  }
  function sequencia() {
    var set = new Set(S.dias), d = new Date(), n = 0;
    if (!set.has(fmtDia(d))) d.setDate(d.getDate() - 1);
    while (set.has(fmtDia(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function prog(id) { return S.progresso[id] || { acertos: 0, erros: 0 }; }
  function registrar(id, ok) {
    var p = S.progresso[id] || (S.progresso[id] = { acertos: 0, erros: 0 });
    if (ok) p.acertos++; else p.erros++;
    p.ultimo = hoje();
    marcarDia();
    salvar();
  }

  /* ------------------------------------------------------------------------
     Ajudantes
     ------------------------------------------------------------------------ */
  function add(el, filhos) {
    filhos.forEach(function (f) {
      if (Array.isArray(f)) return add(el, f);
      if (f == null || f === false) return;
      el.append(f.nodeType ? f : document.createTextNode(String(f)));
    });
  }
  function h(tag, attrs) {
    var el = document.createElement(tag);
    var a = attrs || {};
    Object.keys(a).forEach(function (k) {
      var v = a[k];
      if (v == null || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "style") el.style.cssText = v;
      else if (k.indexOf("on") === 0) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    });
    add(el, Array.prototype.slice.call(arguments, 2));
    return el;
  }
  function preencher(el) { el.replaceChildren(); add(el, Array.prototype.slice.call(arguments, 1)); }
  function svg(str) { var s = document.createElement("span"); s.innerHTML = str; return s.firstElementChild; }
  var ICONES = {
    voltar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    virar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/></svg>',
    alca: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.8"/><circle cx="15" cy="6" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="18" r="1.8"/><circle cx="15" cy="18" r="1.8"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>'
  };
  function embaralhar(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function classe(id) { return D.classes.filter(function (c) { return c.id === id; })[0]; }
  function corVars(c) { return "--cor:" + c.cor + ";--sobre:" + c.textoSobreCor; }
  function plural(n, um, varios) { return n + " " + (n === 1 ? um : varios); }

  /* ------------------------------------------------------------------------
     Escopo: quais classes a pessoa vê
     ------------------------------------------------------------------------ */
  function pessoaAtual() { return D.pessoas.filter(function (p) { return p.nome === S.pessoa; })[0] || null; }
  function classesEscopo() {
    var p = pessoaAtual();
    return p && p.classe ? [p.classe] : D.classes.map(function (c) { return c.id; });
  }
  function multiplas() { return classesEscopo().length > 1; }
  var filtro = "todas";
  function cardsDoEscopo() {
    var ids = multiplas() && filtro !== "todas" ? [filtro] : classesEscopo();
    return D.cards.filter(function (c) { return ids.indexOf(c.classe) !== -1; });
  }
  function cardsDaClasse(id) { return D.cards.filter(function (c) { return c.classe === id; }); }
  function dominado(card) { return prog(card.id).acertos >= D.acertosParaDominar; }

  function chipsClasses(onMudar, semTodas, atual) {
    var box = h("div", { class: "chips", role: "group", "aria-label": "Filtrar por classe" });
    function chip(id, rotulo, c) {
      var pressed = atual() === id;
      return h("button", {
        class: "chip", type: "button", "aria-pressed": pressed ? "true" : "false",
        style: c ? corVars(c) : "",
        onclick: function () { onMudar(id); }
      }, rotulo);
    }
    if (!semTodas) box.append(chip("todas", "Todas"));
    D.classes.forEach(function (c) { box.append(chip(c.id, c.emoji + " " + c.nome, c)); });
    return box;
  }

  /* ------------------------------------------------------------------------
     Roteador por hash (#/hub, #/cards, ...)
     ------------------------------------------------------------------------ */
  var limpar = null; // função chamada ao sair de uma tela (ex.: parar o cronômetro)

  function montarTopo(opc) {
    $topo.replaceChildren();
    if (opc.voltar) {
      $topo.append(h("a", { class: "topo-btn", href: opc.voltar, "aria-label": "Voltar" }, svg(ICONES.voltar), "Voltar"));
    }
    $topo.append(h("div", { class: "topo-titulo" }, opc.titulo));
    if (opc.direita) $topo.append(opc.direita);
  }
  function mostrar(conteudo) {
    $tela.replaceChildren(conteudo);
    window.scrollTo(0, 0);
  }

  function renderizar() {
    if (limpar) { limpar(); limpar = null; }
    var partes = location.hash.replace(/^#\/?/, "").split("/");
    var rota = S.pessoa ? (partes[0] || "hub") : "quem";
    var telas = {
      quem: telaQuem, hub: telaHub, cards: telaCards, completar: telaCompletar,
      ordem: function () { return partes[1] ? telaJogoOrdem(partes[1]) : telaOrdem(); },
      simulado: telaSimulado, progresso: telaProgresso, nos: telaNos
    };
    (telas[rota] || telaHub)();
    document.title = "Sempre Desbravador · Flashcards do VI Campori DSA";
  }
  window.addEventListener("hashchange", renderizar);

  function ir(hash) {
    if (location.hash === hash) renderizar(); else location.hash = hash;
  }

  /* ------------------------------------------------------------------------
     Peças reutilizáveis
     ------------------------------------------------------------------------ */
  function moldura(c, numero, corpo, extraClasse) {
    return h("div", { class: "moldura " + (extraClasse || ""), style: c ? corVars(c) : "" },
      h("div", { class: "cinta" + (c ? "" : " cinta-todas") },
        h("span", { class: "emoji", "aria-hidden": "true" }, c ? c.emoji : "⭐"),
        h("span", {}, c ? c.nome : "Todas as classes"),
        numero ? h("span", { class: "num" }, numero) : null),
      corpo,
      h("div", { class: "rodape-carta" }, RODAPE));
  }
  function pontosDominio(card) {
    var p = prog(card.id), caixa = h("span", { class: "pontos", "aria-hidden": "true" });
    for (var i = 0; i < D.acertosParaDominar; i++) caixa.append(h("i", { class: i < p.acertos ? "on" : "" }));
    var txt = p.acertos >= D.acertosParaDominar ? "Dominado!" : plural(p.acertos, "acerto", "acertos");
    return h("div", { class: "dominio" }, caixa, h("span", {}, txt));
  }
  function cabeca(titulo, sub, tam) {
    return h("div", { class: "cabeca" }, h("h1", { class: "titulo " + (tam || "titulo-lg") }, titulo), sub ? h("p", { class: "sub" }, sub) : null);
  }
  function vazioTela(msg, link) {
    return h("div", { class: "vazio-tela" }, h("p", {}, msg), link || null);
  }

  /* ------------------------------------------------------------------------
     TELA: Quem é você?
     ------------------------------------------------------------------------ */
  function escolher(nome) {
    S.pessoa = nome; filtro = "todas"; salvar();
    ir("#/hub");
  }
  function botaoPessoa(p) {
    var rotulo = p.papel === "recita" ? "Recita" : p.papel === "reserva" ? "Reserva" : "Apoio";
    return h("button", { class: "pessoa", type: "button", onclick: function () { escolher(p.nome); } },
      h("span", {}, p.nome), h("small", {}, rotulo), h("span", { class: "seta", "aria-hidden": "true" }, "›"));
  }
  function telaQuem() {
    montarTopo({ titulo: "Sempre Desbravador" });
    var grupos = D.classes.map(function (c) {
      var ps = D.pessoas.filter(function (p) { return p.classe === c.id; });
      return h("section", { class: "grupo", style: corVars(c), "aria-label": "Classe " + c.nome },
        h("div", { class: "grupo-cinta" }, h("span", { "aria-hidden": "true" }, c.emoji), h("span", {}, c.nome)),
        ps.map(botaoPessoa));
    });
    var apoio = D.pessoas.filter(function (p) { return !p.classe; });
    if (apoio.length) {
      grupos.push(h("section", { class: "grupo", style: "--cor:#8D3120;--sobre:#FFFFFF", "aria-label": "Apoio" },
        h("div", { class: "grupo-cinta" }, h("span", { "aria-hidden": "true" }, "🧭"), h("span", {}, "Apoio da equipe")),
        apoio.map(botaoPessoa)));
    }
    mostrar(h("div", {},
      cabeca("Quem é você?", "Escolha o seu nome e o app mostra só os cards da sua classe."),
      h("div", { class: "grupos" }, grupos),
      h("button", { class: "btn btn-claro btn-bloco", type: "button", onclick: function () { escolher("__todas__"); } }, "Ver todas as classes"),
      h("p", { class: "sub", style: "margin-top:22px;font-size:.875rem" }, "VI Campori DSA · Barretos, janeiro de 2027")));
  }

  /* ------------------------------------------------------------------------
     TELA: Início (hub da pessoa)
     ------------------------------------------------------------------------ */
  var promptInstalar = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); promptInstalar = e;
    if (S.pessoa && (location.hash === "" || location.hash === "#/hub" || location.hash === "#/")) renderizar();
  });
  window.addEventListener("appinstalled", function () { promptInstalar = null; renderizar(); });
  function jaInstalado() {
    return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  }

  function blocoInstalar() {
    if (jaInstalado()) return null;
    if (promptInstalar) {
      return h("div", { class: "instalar" },
        h("div", {}, h("b", {}, "Leve para a tela inicial."), " Abre rápido e funciona sem internet."),
        h("button", { class: "btn btn-azul", type: "button", onclick: function () {
          promptInstalar.prompt();
          promptInstalar.userChoice.finally(function () { promptInstalar = null; renderizar(); });
        } }, "Instalar o app"));
    }
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
      return h("div", { class: "instalar" },
        h("div", {}, h("b", {}, "Leve para a tela inicial."), " No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”."));
    }
    return null;
  }

  function telaHub() {
    montarTopo({
      titulo: "Sempre Desbravador",
      direita: h("button", { class: "topo-btn", type: "button", onclick: function () { S.pessoa = null; salvar(); ir("#/quem"); } }, "Trocar")
    });
    var p = pessoaAtual();
    var c = p && p.classe ? classe(p.classe) : null;
    var cards = classesEscopo().reduce(function (acc, id) { return acc.concat(cardsDaClasse(id)); }, []);
    var dom = cards.filter(dominado).length;
    var seq = sequencia();
    var nome = p ? p.nome : "Todas as classes";
    var tag = p ? (p.papel === "recita" ? "Recita" : p.papel === "reserva" ? "Reserva" : "Apoio da equipe") : "Modo livre";

    var jogador = moldura(c, null, h("div", { class: "moldura-corpo" },
      h("span", { class: "papel-tag", style: c ? corVars(c) : "--cor:#8D3120;--sobre:#fff" }, c ? tag + " · " + c.nome : tag),
      h("h1", { class: "jogador-nome" }, nome),
      h("div", { class: "estat" },
        h("div", {}, h("b", {}, "🔥 " + seq), h("span", {}, seq === 1 ? "dia seguido" : "dias seguidos")),
        h("div", {}, h("b", {}, dom + "/" + cards.length), h("span", {}, "cards dominados")))));

    var linhas = [
      ["#/cards", "🃏", "Flashcards", plural(cards.length, "card", "cards") + " para virar e treinar", "principal"],
      ["#/completar", "✍️", "Completar", "Palavras escondidas: toque para revelar", ""],
      ["#/ordem", "🧩", "Modo Ordem", "Igrejas, classes, Lei e apóstolos", ""],
      ["#/simulado", "🎯", "Simulado “Sempre no Alvo”", D.simuladoMinutos + " minutos, valendo flechas", ""],
      ["#/nos", "🪢", "Nós", "Os 5 nós que podem cair na prova", ""],
      ["#/progresso", "📊", "Meu progresso", "Seus acertos e dias de estudo", ""]
    ];
    var menu = h("nav", { class: "menu", "aria-label": "O que estudar" }, linhas.map(function (l) {
      return h("a", { href: l[0], class: l[4] },
        h("span", { class: "ico", "aria-hidden": "true" }, l[1]),
        h("span", {}, h("b", {}, l[2]), h("span", { class: "d" }, l[3])),
        h("span", { class: "seta", "aria-hidden": "true" }, "›"));
    }));
    mostrar(h("div", {}, jogador, menu, blocoInstalar(),
      h("p", { class: "sub", style: "margin-top:22px;font-size:.875rem;text-align:center;max-width:none" }, "VI Campori DSA · Barretos, janeiro de 2027")));
  }

  /* ------------------------------------------------------------------------
     TELA: Flashcards
     ------------------------------------------------------------------------ */
  var deck = null;
  function novoDeck(cards, mexer) {
    deck = { cards: mexer ? embaralhar(cards) : cards.slice(), i: 0, ac: 0, er: 0, erradas: [], mexer: !!mexer };
  }

  function criarCarta(card, n, total) {
    var c = classe(card.classe);
    var frente = h("div", { class: "face frente" }, moldura(c, n + "/" + total,
      h("div", { class: "moldura-corpo" },
        card.versao ? h("span", { class: "versao" }, card.versao) : null,
        h("div", { class: "frente-centro" },
          h("h2", { class: "ref" }, card.ref),
          h("p", { class: "pista" }, card.pista)),
        pontosDominio(card),
        h("div", { class: "virar-aviso" }, svg(ICONES.virar), "Toque no card para virar"))));
    var verso = h("div", { class: "face verso", "aria-hidden": "true" }, moldura(c, n + "/" + total,
      h("div", { class: "moldura-corpo" },
        h("p", { class: "verso-ref" }, card.ref + (card.versao ? " · " + card.versao : "")),
        h("p", { class: "verso-texto" }, card.texto),
        card.extra ? h("p", { class: "verso-extra" }, card.extra) : null,
        card.dica ? h("p", { class: "dica-card" }, h("b", {}, "Dica: "), card.dica) : null,
        pontosDominio(card))));
    var el = h("div", { class: "carta entra", role: "button", tabindex: "0", "aria-label": "Card " + card.ref + ". Toque para virar." },
      h("div", { class: "carta-giro" }, frente, verso));
    function virar() {
      var v = el.classList.toggle("virada");
      frente.setAttribute("aria-hidden", v ? "true" : "false");
      verso.setAttribute("aria-hidden", v ? "false" : "true");
    }
    el.addEventListener("click", virar);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); virar(); }
    });
    el.addEventListener("animationend", function () { el.classList.remove("entra"); }, { once: true });
    return el;
  }

  function telaCards() {
    montarTopo({ titulo: "Flashcards", voltar: "#/hub" });
    var raiz = h("div", {});
    novoDeck(cardsDoEscopo(), false);

    function desenhar() {
      var partes = [];
      if (multiplas()) {
        partes.push(chipsClasses(function (id) { filtro = id; novoDeck(cardsDoEscopo(), deck.mexer); desenhar(); }, false, function () { return filtro; }));
      }
      if (!deck.cards.length) {
        partes.push(vazioTela("Nenhum card nesta seleção."));
        raiz.replaceChildren.apply(raiz, partes); return;
      }
      if (deck.i >= deck.cards.length) { raiz.replaceChildren.apply(raiz, partes.concat(telaFim())); return; }

      var card = deck.cards[deck.i];
      var carta = criarCarta(card, deck.i + 1, deck.cards.length);
      var btnErrei = h("button", { class: "btn btn-claro", type: "button", onclick: function () { responder(false); } }, "Errei ❌");
      var btnSabia = h("button", { class: "btn btn-azul", type: "button", onclick: function () { responder(true); } }, "Sabia ✅");
      var ocupado = false;
      function responder(ok) {
        if (ocupado) return; ocupado = true;
        registrar(card.id, ok);
        if (ok) deck.ac++; else { deck.er++; deck.erradas.push(card); }
        carta.classList.remove("entra");
        carta.classList.add(ok ? "sai-ok" : "sai-erro");
        setTimeout(function () { deck.i++; desenhar(); }, 300);
      }
      partes.push(
        h("div", { class: "barra-fina", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(deck.cards.length), "aria-valuenow": String(deck.i) },
          h("i", { style: "width:" + Math.round(deck.i / deck.cards.length * 100) + "%" })),
        h("div", { class: "carta-area" }, carta),
        h("div", { class: "acoes-carta" }, btnErrei, btnSabia),
        h("div", { class: "navcarta" },
          h("button", { class: "mini", type: "button", disabled: deck.i === 0, "aria-label": "Card anterior", onclick: function () { deck.i--; desenhar(); } }, "‹ Anterior"),
          h("button", { class: "mini", type: "button", "aria-pressed": deck.mexer ? "true" : "false", onclick: function () { novoDeck(cardsDoEscopo(), !deck.mexer); desenhar(); } }, "🔀 Misturar"),
          h("button", { class: "mini", type: "button", "aria-label": "Pular para o próximo card", onclick: function () { deck.i++; desenhar(); } }, "Pular ›")));
      raiz.replaceChildren.apply(raiz, partes);
    }

    function telaFim() {
      var total = deck.ac + deck.er;
      return h("div", { class: "fim" },
        h("p", { class: "grande", "aria-hidden": "true" }, deck.er === 0 && total ? "🎉" : "⭐"),
        h("h1", { class: "titulo titulo-lg", style: "text-align:center" }, "Baralho completo!"),
        h("p", { class: "sub", style: "margin:12px auto 22px" }, total
          ? "Você sabia " + deck.ac + " de " + total + ". Cada acerto fica guardado neste aparelho."
          : "Você passou por todos os cards sem responder."),
        h("div", { class: "pilha" },
          deck.erradas.length ? h("button", { class: "btn btn-vinho", type: "button", onclick: function () { novoDeck(deck.erradas.slice(), true); desenhar(); } }, "Treinar só os " + deck.erradas.length + " que errei") : null,
          h("button", { class: "btn btn-azul", type: "button", onclick: function () { novoDeck(cardsDoEscopo(), deck.mexer); desenhar(); } }, "Estudar tudo de novo"),
          h("a", { class: "btn btn-claro", href: "#/hub" }, "Voltar ao início")));
    }
    mostrar(raiz);
    desenhar();
  }

  /* ------------------------------------------------------------------------
     TELA: Completar (lacunas)
     ------------------------------------------------------------------------ */
  var NIVEIS = [
    { id: "facil", nome: "Fácil", sub: "20% escondido", pct: 0.2 },
    { id: "medio", nome: "Médio", sub: "50% escondido", pct: 0.5 },
    { id: "dificil", nome: "Difícil", sub: "1ª letra", pct: 1 }
  ];

  function separarPalavras(texto) {
    return texto.split(/(\s+)/).map(function (tok) {
      if (/^\s+$/.test(tok) || tok === "") return { esp: tok };
      var m = tok.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u);
      var nucleo = m[2];
      return { pre: m[1], nucleo: nucleo, pos: m[3], pal: /\p{L}/u.test(nucleo) };
    });
  }
  function sortearLacunas(tokens, nivel) {
    var pals = tokens.filter(function (t) { return t.pal; });
    pals.forEach(function (t) { t.oculta = false; t.revelada = false; });
    if (nivel.id === "dificil") { pals.forEach(function (t) { t.oculta = true; }); return; }
    var alvo = Math.max(1, Math.round(nivel.pct * pals.length));
    var longas = embaralhar(pals.filter(function (t) { return t.nucleo.length >= 3; }));
    var curtas = embaralhar(pals.filter(function (t) { return t.nucleo.length < 3; }));
    longas.concat(curtas).slice(0, alvo).forEach(function (t) { t.oculta = true; });
  }

  var comp = { i: 0, tokens: null, cardId: null, tocou: false };

  function telaCompletar() {
    montarTopo({ titulo: "Completar", voltar: "#/hub" });
    var raiz = h("div", {});
    var nivel = NIVEIS.filter(function (n) { return n.id === S.nivel; })[0] || NIVEIS[0];

    function lista() { return cardsDoEscopo(); }
    function novaRodada() {
      var l = lista(); if (!l.length) { comp.tokens = null; return; }
      if (comp.i >= l.length || comp.i < 0) comp.i = 0;
      var card = l[comp.i];
      comp.cardId = card.id; comp.tocou = false;
      comp.tokens = separarPalavras(card.texto);
      sortearLacunas(comp.tokens, nivel);
    }
    comp.i = 0; novaRodada();

    function desenhar() {
      var l = lista(), partes = [];
      if (multiplas()) {
        partes.push(chipsClasses(function (id) { filtro = id; comp.i = 0; novaRodada(); desenhar(); }, false, function () { return filtro; }));
      }
      if (!l.length) { partes.push(vazioTela("Nenhum card nesta seleção.")); raiz.replaceChildren.apply(raiz, partes); return; }
      var card = l[comp.i], c = classe(card.classe);
      var escondidas = comp.tokens.filter(function (t) { return t.oculta; });
      var reveladas = escondidas.filter(function (t) { return t.revelada; }).length;
      var tudo = reveladas === escondidas.length;

      var texto = h("p", { class: "completar-texto" });
      comp.tokens.forEach(function (t) {
        if (t.esp != null) { texto.append(document.createTextNode(t.esp)); return; }
        if (!t.pal) { texto.append(document.createTextNode(t.pre + t.nucleo + t.pos)); return; }
        var miolo;
        if (t.oculta && !t.revelada) {
          var dif = nivel.id === "dificil";
          var interior = dif
            ? [h("span", {}, t.nucleo.charAt(0)), h("span", { class: "oculto" }, t.nucleo.slice(1))]
            : [h("span", { class: "oculto" }, t.nucleo)];
          miolo = h("button", {
            class: "lacuna", type: "button", "aria-label": "Palavra escondida de " + t.nucleo.length + " letras. Toque para revelar.",
            onclick: function () { t.revelada = true; if (!comp.tocou) { comp.tocou = true; marcarDia(); } desenhar(); }
          }, interior);
        } else if (t.oculta) {
          miolo = h("span", { class: "revelada" }, t.nucleo);
        } else {
          miolo = document.createTextNode(t.nucleo);
        }
        // pontuação colada na palavra não pode ficar sozinha na linha
        texto.append(h("span", { class: "pal" }, t.pre, miolo, t.pos));
      });

      partes.push(
        h("div", { class: "seg", role: "group", "aria-label": "Nível" }, NIVEIS.map(function (n) {
          return h("button", { type: "button", "aria-pressed": n.id === nivel.id ? "true" : "false", onclick: function () { nivel = n; S.nivel = n.id; salvar(); novaRodada(); desenhar(); } },
            n.nome, h("small", {}, n.sub));
        })),
        moldura(c, (comp.i + 1) + "/" + l.length, h("div", { class: "moldura-corpo" },
          h("p", { class: "verso-ref" }, card.ref + (card.versao ? " · " + card.versao : "")),
          texto,
          card.extra && tudo ? h("p", { class: "verso-extra" }, card.extra) : null,
          h("p", { class: "status-completar", "aria-live": "polite" }, tudo ? "Tudo revelado!" : "Reveladas: " + reveladas + " de " + escondidas.length))),
        h("div", { class: "pilha", style: "margin-top:16px" },
          h("div", { class: "fila" },
            h("button", { class: "btn btn-claro", type: "button", onclick: function () { comp.tokens.forEach(function (t) { if (t.oculta) t.revelada = true; }); if (!comp.tocou) { comp.tocou = true; marcarDia(); } desenhar(); } }, "Revelar tudo"),
            h("button", { class: "btn btn-claro", type: "button", onclick: function () { novaRodada(); desenhar(); } }, "Esconder de novo")),
          h("div", { class: "fila" },
            h("button", { class: "btn " + (tudo ? "btn-vinho" : "btn-azul"), type: "button", disabled: l.length < 2, onclick: function () { comp.i = (comp.i + 1) % l.length; novaRodada(); desenhar(); window.scrollTo(0, 0); } }, "Próximo card ›"))),
        h("div", { class: "navcarta" },
          h("button", { class: "mini", type: "button", disabled: l.length < 2, onclick: function () { comp.i = (comp.i - 1 + l.length) % l.length; novaRodada(); desenhar(); } }, "‹ Anterior"),
          h("span", { class: "contador" }, (comp.i + 1) + " de " + l.length),
          h("span", {})));
      raiz.replaceChildren.apply(raiz, partes);
    }
    mostrar(raiz);
    desenhar();
  }

  /* ------------------------------------------------------------------------
     TELA: Modo Ordem
     ------------------------------------------------------------------------ */
  function telaOrdem() {
    montarTopo({ titulo: "Sempre Desbravador", voltar: "#/hub" });
    mostrar(h("div", {},
      cabeca("Coloque na ordem", "Toque em um item e depois em outro para trocar de lugar. Ou segure a alça ⋮⋮ e arraste."),
      h("nav", { class: "menu", "aria-label": "Jogos de ordem" }, D.ordem.map(function (j) {
        var feitos = S.ordem[j.id] || 0;
        return h("a", { href: "#/ordem/" + j.id },
          h("span", { class: "ico", "aria-hidden": "true" }, j.emoji),
          h("span", {}, h("b", {}, j.titulo), h("span", { class: "d" }, plural(j.itens.length, "item", "itens") + (feitos ? " · feito " + feitos + "×" : ""))),
          h("span", { class: "seta", "aria-hidden": "true" }, feitos ? "✅" : "›"));
      }))));
  }

  function telaJogoOrdem(id) {
    var jogo = D.ordem.filter(function (j) { return j.id === id; })[0];
    if (!jogo) { ir("#/ordem"); return; }
    montarTopo({ titulo: "Modo Ordem", voltar: "#/ordem" });

    var itens, sel = null, conferido = false, msg = null;
    function sorteio() {
      var base = jogo.itens.map(function (t, i) { return { t: t, i: i }; });
      var x, tentativas = 0;
      do { x = embaralhar(base); tentativas++; } while (x.every(function (it, p) { return it.i === p; }) && tentativas < 20);
      itens = x; sel = null; conferido = false; msg = null;
    }
    sorteio();

    var lista = h("ol", { class: "ordem-lista" });
    var area = h("div", {});

    function trocar(a, b) { var t = itens[a]; itens[a] = itens[b]; itens[b] = t; }
    function tocar(pos) {
      conferido = false; msg = null;
      if (sel === null) sel = pos;
      else if (sel === pos) sel = null;
      else { trocar(sel, pos); sel = null; }
      desenhar();
    }

    function iniciarArrasto(ev, pos, li) {
      ev.preventDefault();
      var alca = ev.currentTarget;
      try { alca.setPointerCapture(ev.pointerId); } catch (_) { /* ok */ }
      var lis = Array.prototype.slice.call(lista.children);
      var centros = lis.map(function (l) { var r = l.getBoundingClientRect(); return r.top + window.scrollY + r.height / 2; });
      var y0 = ev.clientY, rolar0 = window.scrollY, ultimoY = ev.clientY, alvo = pos, ativo = true, raf = 0;
      li.classList.add("arrastando");

      function atualizar() {
        var dy = (ultimoY - y0) + (window.scrollY - rolar0);
        li.style.transform = "translateY(" + dy + "px)";
        var centro = centros[pos] + dy, melhor = 0, dist = Infinity;
        centros.forEach(function (c, k) { var d = Math.abs(c - centro); if (d < dist) { dist = d; melhor = k; } });
        alvo = melhor;
        lis.forEach(function (l) { l.classList.remove("alvo", "alvo-fim"); });
        if (alvo !== pos) lis[alvo].classList.add(alvo < pos ? "alvo" : "alvo-fim");
      }
      function laco() {
        if (!ativo) return;
        var borda = 90, v = 0;
        if (ultimoY < borda) v = -Math.ceil((borda - ultimoY) / 9);
        else if (ultimoY > window.innerHeight - borda) v = Math.ceil((ultimoY - (window.innerHeight - borda)) / 9);
        if (v) { window.scrollBy(0, v); atualizar(); }
        raf = requestAnimationFrame(laco);
      }
      function mover(e) { ultimoY = e.clientY; atualizar(); }
      function soltar() {
        ativo = false; cancelAnimationFrame(raf);
        alca.removeEventListener("pointermove", mover);
        alca.removeEventListener("pointerup", soltar);
        alca.removeEventListener("pointercancel", soltar);
        if (alvo !== pos) {
          var m = itens.splice(pos, 1)[0]; itens.splice(alvo, 0, m);
          conferido = false; msg = null;
        }
        sel = null; desenhar();
      }
      alca.addEventListener("pointermove", mover);
      alca.addEventListener("pointerup", soltar);
      alca.addEventListener("pointercancel", soltar);
      raf = requestAnimationFrame(laco);
    }

    function linha(it, pos) {
      var cls = "ordem-item";
      if (sel === pos) cls += " sel";
      if (conferido) cls += it.i === pos ? " certo" : " errado";
      if (jogo.agrupar && (pos + 1) % jogo.agrupar === 0 && pos < itens.length - 1) cls += " grupo-fim";
      var li = h("li", { class: cls });
      li.append(
        h("span", { class: "ordem-n", "aria-hidden": "true" }, String(pos + 1)),
        h("button", { class: "ordem-tocar", type: "button", "aria-pressed": sel === pos ? "true" : "false", "aria-label": (pos + 1) + "º lugar: " + it.t + (sel === pos ? " (selecionado)" : ""), onclick: function () { tocar(pos); } }, it.t),
        h("button", { class: "ordem-alca", type: "button", "aria-label": "Arrastar " + it.t, onpointerdown: function (e) { iniciarArrasto(e, pos, li); } }, svg(ICONES.alca)));
      return li;
    }

    function conferir() {
      conferido = true; sel = null;
      var certos = itens.filter(function (it, p) { return it.i === p; }).length;
      marcarDia();
      if (certos === itens.length) {
        S.ordem[jogo.id] = (S.ordem[jogo.id] || 0) + 1; salvar();
        msg = { cls: "bom", t: "Perfeito! 🎉", s: "Todos os " + itens.length + " no lugar certo." };
      } else {
        msg = { cls: "meh", t: certos + " de " + itens.length + " no lugar certo", s: "Os vermelhos estão fora do lugar. Troque e confira de novo." };
      }
      desenhar();
    }
    function mostrarCerta() {
      itens = jogo.itens.map(function (t, i) { return { t: t, i: i }; });
      conferido = true; sel = null;
      msg = { cls: "", t: "Esta é a ordem certa", s: "Estude e depois embaralhe para tentar de novo." };
      desenhar();
    }

    function desenhar() {
      lista.replaceChildren.apply(lista, itens.map(linha));
      preencher(area, 
        msg ? h("div", { class: "resultado " + msg.cls, role: "status" }, msg.t, h("small", {}, msg.s)) : null,
        h("div", { class: "pilha", style: "margin-top:16px" },
          h("button", { class: "btn btn-vinho btn-bloco", type: "button", onclick: conferir }, "Conferir"),
          h("div", { class: "fila" },
            h("button", { class: "btn btn-claro", type: "button", onclick: function () { sorteio(); desenhar(); } }, "🔀 Embaralhar"),
            h("button", { class: "btn btn-claro", type: "button", onclick: mostrarCerta }, "Ver a certa"))),
        jogo.ajuda ? h("p", { class: "ajuda-ordem" }, h("b", {}, "Dica: "), jogo.ajuda) : null);
    }
    mostrar(h("div", {}, cabeca(jogo.titulo, jogo.instrucao, "titulo-lg"), lista, area));
    desenhar();
  }

  /* ------------------------------------------------------------------------
     TELA: Simulado "Sempre no Alvo"
     ------------------------------------------------------------------------ */
  var simClasse = null;

  function calcularFlechas(c, acertos, total) {
    return total ? Math.floor(c.flechas * acertos / total) : 0;
  }
  function fmtTempo(s) {
    s = Math.max(0, Math.ceil(s));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  function telaSimulado() {
    montarTopo({ titulo: "Sempre Desbravador", voltar: "#/hub" });
    var raiz = h("div", {});
    var unica = classesEscopo().length === 1;
    if (unica) simClasse = classesEscopo()[0];
    else if (classesEscopo().indexOf(simClasse) === -1) simClasse = null;
    var total = D.simuladoMinutos * 60;
    var timer = null;
    limpar = function () { if (timer) clearInterval(timer); };

    function intro() {
      var c = simClasse ? classe(simClasse) : null;
      var itens = simClasse ? cardsDaClasse(simClasse) : [];
      var melhor = S.simulados.filter(function (s) { return s.classe === simClasse; }).reduce(function (m, s) { return s.flechas > m ? s.flechas : m; }, -1);
      preencher(raiz, 
        cabeca("Sempre no Alvo", "Treine como na prova: recite em voz alta, sem olhar."),
        unica ? null : chipsClasses(function (id) { simClasse = id; intro(); }, true, function () { return simClasse; }),
        !unica && !simClasse ? h("p", { class: "sub", style: "margin:0 0 12px" }, "Escolha a classe que vai recitar.") : null,
        h("ul", { class: "regras" },
          h("li", {}, h("span", { class: "ico", "aria-hidden": "true" }, "⏱️"), h("span", {}, "Você tem ", h("b", {}, D.simuladoMinutos + " minutos"), " para recitar tudo.")),
          h("li", {}, h("span", { class: "ico", "aria-hidden": "true" }, "🗣️"), h("span", {}, "Recite em voz alta. Depois toque em “Mostrar texto” e marque se acertou.")),
          h("li", {}, h("span", { class: "ico", "aria-hidden": "true" }, "🏹"), h("span", {}, c ? "A classe " + c.nome + " vale " : "Cada classe vale ", c ? h("b", {}, plural(c.flechas, "flecha", "flechas")) : h("b", {}, "3 (Amigo) ou 6 flechas"), "."))),
        c ? h("p", { class: "sub", style: "margin:0 0 16px" }, plural(itens.length, "item", "itens") + " para recitar" + (melhor >= 0 ? " · seu melhor: " + melhor + " de " + c.flechas + " 🏹" : "") + ".") : null,
        h("button", { class: "btn btn-vinho btn-bloco", type: "button", disabled: !simClasse, onclick: comecar }, "Começar o simulado"));
    }

    var run = null;
    function comecar() {
      var itens = cardsDaClasse(simClasse);
      run = { itens: itens, i: 0, ac: 0, resp: [], fim: Date.now() + total * 1000, mostrou: false };
      if (timer) clearInterval(timer);
      timer = setInterval(tique, 250);
      correr();
    }
    var $relogio = null, $barra = null;
    function tique() {
      var resta = (run.fim - Date.now()) / 1000;
      if ($relogio) { $relogio.textContent = fmtTempo(resta); $relogio.classList.toggle("acabando", resta <= 60); }
      if ($barra) $barra.style.width = Math.max(0, resta / total * 100) + "%";
      if (resta <= 0) encerrar(true);
    }
    function correr() {
      var card = run.itens[run.i], c = classe(simClasse);
      $relogio = h("p", { class: "relogio", role: "timer", "aria-label": "Tempo restante" }, fmtTempo((run.fim - Date.now()) / 1000));
      $barra = h("i", { style: "width:" + Math.max(0, (run.fim - Date.now()) / 1000 / total * 100) + "%" });
      function responder(ok) {
        registrar(card.id, ok);
        run.resp.push({ ref: card.ref, ok: ok }); if (ok) run.ac++;
        run.i++; run.mostrou = false;
        if (run.i >= run.itens.length) encerrar(false); else correr();
      }
      var corpo = h("div", { class: "moldura-corpo" },
        h("h2", { class: "ref" }, card.ref),
        h("p", { class: "pista" }, card.pista),
        run.mostrou ? h("p", { class: "verso-texto" }, card.texto) : null,
        run.mostrou && card.extra ? h("p", { class: "verso-extra" }, card.extra) : null);
      preencher(raiz, 
        $relogio,
        h("div", { class: "barra-fina", style: "margin-top:10px" }, $barra),
        h("p", { class: "recite" }, "Recite em voz alta, sem olhar."),
        moldura(c, (run.i + 1) + "/" + run.itens.length, corpo),
        h("div", { class: "pilha", style: "margin-top:16px" },
          run.mostrou ? null : h("button", { class: "btn btn-ouro btn-bloco", type: "button", onclick: function () { run.mostrou = true; correr(); } }, "Mostrar texto para conferir"),
          h("div", { class: "acoes-carta", style: "margin-top:0" },
            h("button", { class: "btn btn-claro", type: "button", onclick: function () { responder(false); } }, "Errei ❌"),
            h("button", { class: "btn btn-azul", type: "button", onclick: function () { responder(true); } }, "Acertei ✅")),
          h("button", { class: "btn btn-texto btn-bloco", type: "button", onclick: function () { encerrar(false); } }, "Encerrar agora")));
      tique();
    }
    function encerrar(tempoAcabou) {
      if (timer) { clearInterval(timer); timer = null; }
      var c = classe(simClasse), totalItens = run.itens.length;
      var flechas = calcularFlechas(c, run.ac, totalItens);
      var usado = Math.min(total, Math.round(total - (run.fim - Date.now()) / 1000));
      S.simulados.push({ data: hoje(), classe: simClasse, acertos: run.ac, total: totalItens, flechas: flechas, max: c.flechas });
      S.simulados = S.simulados.slice(-30);
      marcarDia(); salvar();
      var seta = [];
      for (var k = 0; k < c.flechas; k++) seta.push(h("span", { class: k < flechas ? "ganha" : "", style: "--i:" + k, "aria-hidden": "true" }, "🏹"));
      preencher(raiz, h("div", { class: "fim" },
        h("h1", { class: "titulo titulo-lg", style: "text-align:center" }, tempoAcabou ? "O tempo acabou!" : "Fim do simulado"),
        h("p", { class: "sub", style: "margin:8px auto 0;text-align:center" }, "Tempo usado: " + fmtTempo(usado)),
        h("div", { class: "flechas", role: "img", "aria-label": flechas + " de " + c.flechas + " flechas" }, seta),
        h("p", { class: "placar", style: "margin-top:12px" }, flechas + " de " + c.flechas),
        h("p", { class: "sub", style: "margin:6px auto 0;text-align:center" }, flechas === 1 ? "flecha ganha" : "flechas ganhas"),
        h("p", { class: "sub", style: "margin:12px auto 0;text-align:center" }, "Você acertou " + run.ac + " de " + totalItens + " itens."),
        h("ul", { class: "lista-itens", style: "margin:18px 0 22px;text-align:left" }, run.itens.map(function (card, idx) {
          var r = run.resp[idx];
          return h("li", {}, h("span", { "aria-hidden": "true" }, r ? (r.ok ? "✅" : "❌") : "⏳"), h("span", {}, card.ref + (r ? "" : " (não respondido)")));
        })),
        h("div", { class: "pilha" },
          h("button", { class: "btn btn-vinho", type: "button", onclick: comecar }, "Tentar de novo"),
          h("a", { class: "btn btn-claro", href: "#/hub" }, "Voltar ao início"))));
      window.scrollTo(0, 0);
    }
    mostrar(raiz);
    intro();
  }

  /* ------------------------------------------------------------------------
     TELA: Meu progresso
     ------------------------------------------------------------------------ */
  function telaProgresso() {
    montarTopo({ titulo: "Sempre Desbravador", voltar: "#/hub" });
    var seq = sequencia(), set = new Set(S.dias), faixa = h("div", { class: "semana", "aria-hidden": "true" });
    for (var k = 13; k >= 0; k--) {
      var d = new Date(); d.setDate(d.getDate() - k);
      faixa.append(h("i", { class: (set.has(fmtDia(d)) ? "on " : "") + (k === 0 ? "hoje" : "") }));
    }
    var estudouHoje = set.has(hoje());
    var meta = D.acertosParaDominar;

    var blocos = classesEscopo().map(function (id) {
      var c = classe(id), cards = cardsDaClasse(id), dom = cards.filter(dominado).length;
      return h("section", { class: "bloco-prog", style: corVars(c) },
        h("h2", {}, h("span", { "aria-hidden": "true" }, c.emoji), c.nome, h("small", {}, dom + "/" + cards.length + " dominados")),
        cards.map(function (card) {
          var p = prog(card.id), pct = Math.round(Math.min(p.acertos, meta) / meta * 100);
          return h("div", { class: "prog-linha" },
            h("div", { class: "prog-topo" }, h("span", {}, card.ref), h("span", {}, p.acertos >= meta ? "✅ dominado" : plural(p.acertos, "acerto", "acertos"))),
            h("div", { class: "prog-barra", role: "progressbar", "aria-label": "Progresso em " + card.ref, "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(pct) }, h("i", { style: "width:" + pct + "%" })));
        }));
    });

    var nosFeitos = D.nos.filter(function (n) { return S.nos[n.id]; }).length;
    var ordemFeitas = D.ordem.filter(function (j) { return S.ordem[j.id]; }).length;
    var sims = S.simulados.slice(-3).reverse();

    mostrar(h("div", {},
      cabeca("Meu progresso", "Tudo fica salvo só neste aparelho."),
      h("div", { class: "fogo" },
        h("span", { class: "chama", "aria-hidden": "true" }, "🔥"),
        h("div", {}, h("b", {}, plural(seq, "dia", "dias")), h("span", {}, seq ? "seguidos estudando" : "Estude hoje para começar a sequência"))),
      faixa,
      h("p", { class: "sub", style: "margin-top:8px;font-size:.875rem" }, estudouHoje ? "Hoje você já estudou. Bom trabalho!" : "Hoje ainda não. Um card já conta."),
      blocos,
      h("section", { class: "bloco-prog", style: "--cor:#2F3A8F;--sobre:#fff" },
        h("h2", {}, h("span", { "aria-hidden": "true" }, "🧩"), "Outras provas"),
        h("div", { class: "prog-linha" }, h("div", { class: "prog-topo" }, h("span", {}, "Nós de olhos vendados"), h("span", {}, nosFeitos + " de " + D.nos.length))),
        h("div", { class: "prog-linha" }, h("div", { class: "prog-topo" }, h("span", {}, "Jogos de ordem concluídos"), h("span", {}, ordemFeitas + " de " + D.ordem.length))),
        sims.length
          ? sims.map(function (s) { return h("div", { class: "prog-linha" }, h("div", { class: "prog-topo" }, h("span", {}, "Simulado " + classe(s.classe).nome + " · " + s.data.split("-").reverse().slice(0, 2).join("/")), h("span", {}, s.flechas + "/" + s.max + " 🏹"))); })
          : h("div", { class: "prog-linha vazio" }, "Nenhum simulado feito ainda.")),
      h("div", { style: "margin-top:32px;text-align:center" },
        h("button", { class: "btn btn-texto", type: "button", onclick: function () {
          if (confirm("Apagar todo o progresso deste aparelho? Isso não pode ser desfeito.")) {
            var pessoa = S.pessoa; S = padrao(); S.pessoa = pessoa; salvar(); renderizar();
          }
        } }, "Zerar meu progresso"))));
  }

  /* ------------------------------------------------------------------------
     TELA: Nós
     ------------------------------------------------------------------------ */
  function telaNos() {
    montarTopo({ titulo: "Sempre Desbravador", voltar: "#/hub" });
    var raiz = h("div", {});
    function desenhar() {
      var feitos = D.nos.filter(function (n) { return S.nos[n.id]; }).length;
      preencher(raiz, 
        cabeca("Os 5 nós da prova", feitos === D.nos.length ? "Todos de olhos vendados! 🎉" : feitos + " de " + D.nos.length + " feitos de olhos vendados."),
        D.nos.map(function (n) {
          var input = h("input", { type: "checkbox", checked: S.nos[n.id] ? true : null, onchange: function (e) {
            S.nos[n.id] = e.target.checked; if (e.target.checked) marcarDia(); salvar();
            // atualiza só o resumo para não perder o foco do teclado
            var sub = raiz.querySelector(".sub");
            var f = D.nos.filter(function (x) { return S.nos[x.id]; }).length;
            sub.textContent = f === D.nos.length ? "Todos de olhos vendados! 🎉" : f + " de " + D.nos.length + " feitos de olhos vendados.";
          } });
          if (S.nos[n.id]) input.checked = true;
          return h("article", { class: "no" },
            h("h2", {}, n.nome),
            h("p", { class: "uso" }, n.uso),
            h("p", { class: "nodica" }, n.dica),
            h("label", { class: "check venda" }, input, h("span", { class: "caixa" }, svg(ICONES.ok)), h("span", {}, "Consegui fazer de olhos vendados")));
        }));
    }
    mostrar(raiz);
    desenhar();
  }

  /* ------------------------------------------------------------------------
     Início do app + modo offline
     ------------------------------------------------------------------------ */
  renderizar();

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* sem offline, mas o app segue funcionando */ });
    });
  }
})();

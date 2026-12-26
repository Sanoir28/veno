/* Dados simulados do usuário logado: avaliações e comentários (perfil, avaliacoes.html, comentarios.html) */
(function () {
  var V = window.VENO;
  var LIXO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/></svg>';

  var AVALIACOES = [
    ["Ainda Estou Aqui", 4.5], ["O Agente Secreto", 5], ["Bacurau", 5], ["Central do Brasil", 4], ["Cangaço Novo", 3.5],
    ["Retratos Fantasmas", 4.5], ["Marte Um", 4], ["Os Outros", 4], ["Aquarius", 4.5], ["Que Horas Ela Volta?", 5],
    ["Cidade de Deus", 5], ["O Som ao Redor", 4], ["Divino Amor", 3.5], ["Sintonia", 3], ["Justiça", 4.5],
    ["Pedágio", 3.5], ["Medida Provisória", 3], ["Edifício Master", 4.5], ["Tatuagem", 4], ["Elena", 4.5],
    ["Carandiru", 3.5], ["Bingo: o Rei das Manhãs", 4], ["Irmandade", 3.5], ["Segunda Chamada", 4], ["Sob Pressão", 3.5],
    ["O Auto da Compadecida", 5], ["Tropa de Elite", 3.5], ["Cabra Marcado para Morrer", 5], ["Rio, Negro", 4], ["O Último Azul", 4]
  ];
  function avaliacoes() {
    var n = V.Estado.nota("critica-ainda-estou-aqui");
    return AVALIACOES.slice(0, 23).map(function (a, i) { return [a[0], (i === 0 && n) ? n : a[1], i]; });   // 23 avaliações no protótipo
  }
  var POSTER = {"Ainda Estou Aqui": "poster-ainda-estou-aqui", "O Agente Secreto": "poster-o-agente-secreto", "Bacurau": "poster-bacurau", "Central do Brasil": "poster-central-do-brasil", "Cangaço Novo": "poster-cangaco-novo", "Retratos Fantasmas": "poster-retratos-fantasmas", "Marte Um": "poster-marte-um", "Os Outros": "poster-os-outros", "Aquarius": "poster-aquarius", "Que Horas Ela Volta?": "poster-que-horas-ela-volta", "Cidade de Deus": "poster-cidade-de-deus", "O Som ao Redor": "poster-o-som-ao-redor", "Divino Amor": "poster-divino-amor", "Sintonia": "poster-sintonia", "Justiça": "poster-justica", "Pedágio": "poster-pedagio", "Medida Provisória": "poster-medida-provisoria", "Edifício Master": "poster-edificio-master", "Tatuagem": "poster-tatuagem", "Elena": "poster-elena", "Carandiru": "poster-carandiru", "Bingo: o Rei das Manhãs": "poster-bingo-o-rei-das-manhas", "Irmandade": "poster-irmandade", "Segunda Chamada": "poster-segunda-chamada", "Sob Pressão": "poster-sob-pressao", "O Auto da Compadecida": "poster-o-auto-da-compadecida", "Tropa de Elite": "poster-tropa-de-elite", "Cabra Marcado para Morrer": "poster-cabra-marcado-para-morrer", "Rio, Negro": "poster-rio-negro", "O Último Azul": "poster-o-ultimo-azul"};   // obra -> nome do arquivo em assets/img
  function cardAvaliacao(a) {
    return '<a class="aval-card" href="critica.html"><div class="img"><div class="ph" data-label="Pôster · 2:3" data-img="' + (POSTER[a[0]] || "") + '"></div></div>' +
      '<h3>' + a[0] + '</h3><div class="aval-nota">' + V.copos(a[1], 20) + '<b>' + V.fmtNota(a[1]) + '</b></div></a>';
  }

  var C = function (tipo, fmt, href, titulo, data, texto, longo) { return { id: 0, tipo: tipo, fmt: fmt, href: href, titulo: titulo, data: data, texto: texto, longo: longo }; };
  var ROT = { critica: "Crítica", noticia: "Notícia", lista: "Lista" };
  var TODOS = [
    C("critica", "Filme", "critica.html", "Ainda Estou Aqui: a memória brasileira reconstruída no silêncio doméstico", "28 de outubro de 2026", "Excelente leitura sobre o uso do espaço doméstico no filme. A sequência do sorvete depois da saída da prisão resume perfeitamente esse contraste opressivo e ao mesmo tempo afetivo daquele período. Gostaria muito de ler uma análise só sobre a direção de fotografia", true),
    C("noticia", "Filme", "noticia.html", "O Agente Secreto tem estreia confirmada no circuito comercial", "18 de novembro de 2026", "Muito curioso para ver de novo a parceria do Wagner Moura com o cinema pernambucano. Espero que chegue aos cinemas da minha cidade, porque a distribuição de filmes nacionais independentes às vezes sofre muito para entrar", true),
    C("lista", "Série", "lista.html", "7 séries dramáticas brasileiras que renovaram a narrativa televisiva", "18 de novembro de 2026", "Justiça em primeiro lugar é muito merecido. Eu incluiria também Bom Dia, Verônica, mesmo sendo mais thriller do que drama.", false),
    C("critica", "Série", "critica.html", "Cangaço Novo redefine a ação no sertão com vigor estético", "12 de novembro de 2026", "Concordo com a nota. As cenas de ação são muito bem filmadas, mas senti o roteiro acelerar demais nos últimos episódios", true),
    C("lista", "Filme", "lista.html", "10 filmes de suspense brasileiros contemporâneos que escapam dos clichês", "10 de novembro de 2026", "Não conhecia metade dessa lista. Já salvei todos para assistir nas férias.", false),
    C("noticia", "Doc", "noticia.html", "Festival É Tudo Verdade abre inscrições para produções documentais", "8 de novembro de 2026", "Que bom ver o festival incentivando produções sul-americanas. Seria ótimo uma mostra itinerante pelo interior.", false),
    C("critica", "Doc", "critica.html", "Retratos Fantasmas transforma salas de cinema em arquivo vivo", "5 de novembro de 2026", "Saí do cinema com vontade de procurar as fotos antigas dos cinemas de rua da minha cidade. Esse filme mexe com a memória de um jeito muito particular", true),
    C("lista", "Doc", "lista.html", "8 documentários essenciais de Eduardo Coutinho", "1 de novembro de 2026", "Edifício Master é o meu favorito. Ótima seleção!", false),
    C("critica", "Filme", "critica.html", "Marte Um faz do sonho de uma família da periferia um filme de afetos", "29 de outubro de 2026", "Um dos filmes mais sensíveis dos últimos anos. A crítica captou bem a delicadeza da relação entre pai e filho", true),
    C("noticia", "Filme", "noticia.html", "Mostra de Tiradentes anuncia seleção de longas", "25 de outubro de 2026", "Ano que vem quero muito ir para Tiradentes. Alguém sabe se as sessões são gratuitas?", false),
    C("critica", "Série", "critica.html", "Os Outros e a escalada da intolerância entre vizinhos", "20 de outubro de 2026", "Série angustiante no melhor sentido. Fiquei tenso o tempo inteiro e a crítica explica bem por quê", true),
    C("lista", "Série", "lista.html", "5 minisséries históricas nacionais", "15 de outubro de 2026", "Faltou Hoje é Dia de Maria, mesmo não sendo exatamente histórica.", false),
    C("critica", "Filme", "critica.html", "Bacurau e a resistência como gênero cinematográfico", "10 de outubro de 2026", "Revi depois de ler a crítica e percebi muitos detalhes que tinham passado despercebidos na primeira vez", true),
    C("noticia", "Filme", "noticia.html", "Ancine divulga novo edital de fomento à distribuição", "4 de outubro de 2026", "Distribuição é o maior gargalo do cinema nacional. Tomara que esse edital chegue a quem precisa.", false),
    C("lista", "Filme", "lista.html", "O novo horror rural brasileiro: 6 obras", "28 de setembro de 2026", "O terror brasileiro está num momento incrível. Adorei a lista", false),
    C("critica", "Filme", "critica.html", "Central do Brasil e a jornada de afeto pelo interior do país", "20 de setembro de 2026", "Clássico absoluto. A atuação da Fernanda Montenegro continua impressionante décadas depois", true),
    C("noticia", "Série", "noticia.html", "Terceira temporada de Cangaço Novo inicia gravações", "12 de setembro de 2026", "Finalmente! Estava com saudade dos irmãos Vaqueiro.", false),
    C("lista", "Filme", "lista.html", "10 filmes nacionais essenciais para entender a Retomada", "2 de setembro de 2026", "Carlota Joaquina abrindo a lista foi uma ótima escolha histórica.", false)
  ];
  TODOS.forEach(function (c, i) { c.id = i; });
  function comentarios() {
    var fora = V.Estado.extra("excluidos") || [];
    // os 3 primeiros comentários pertencem a Beatriz, Gustavo e Renata (aparecem nas páginas das matérias)
    var novos = (V.Estado.extra("meus-coments") || []).filter(function (c) { return fora.indexOf(c.id) === -1; });
    return novos.concat(TODOS.filter(function (c) { return c.id > 2 && fora.indexOf(c.id) === -1; }));
  }
  function cardComentario(c, publico) {
    if (publico !== true && typeof publico !== "string") publico = false;   // ignora o índice passado por .map()
    return '<article class="meu-coment' + (publico ? ' publico' : '') + '">' +
      (publico ? '' : '<button type="button" class="lixeira" data-excluir="' + c.id + '" aria-label="Excluir comentário" title="Excluir comentário">' + LIXO + '</button>') +
      '<span class="tag ' + c.tipo + '"><span>' + ROT[c.tipo] + '</span><span>' + c.fmt + '</span></span>' +
      '<h3><a href="' + c.href + '">' + c.titulo + '</a></h3><span class="data">Comentado em ' + c.data + '</span>' +
      '<p>' + c.texto + (c.longo ? '… <a href="' + c.href + '?c=' + c.id + (typeof publico === "string" ? '&u=' + publico : '') + '#c-ver">Ver mais ↗</a>' : '') + '</p></article>';
  }
  // Excluir comentário (qualquer página): remove o card
  document.addEventListener("click", function (e) {
    var x = e.target.closest && e.target.closest("[data-excluir]");
    if (!x) return;
    var bruto = x.getAttribute("data-excluir"), id = /^n/.test(bruto) ? bruto : parseInt(bruto, 10);
    V.confirmar({
      titulo: "Excluir comentário?", texto: "Ele será apagado do seu perfil e da publicação. Esta ação não pode ser desfeita.",
      ok: "Excluir", perigo: true,
      aoConfirmar: function () {
        var fora = (V.Estado.extra("excluidos") || []).slice(); if (fora.indexOf(id) === -1) fora.push(id);
        V.Estado.setExtra("excluidos", fora);
        var card = x.closest(".meu-coment"); if (card && card.parentNode) card.parentNode.removeChild(card);
        V.aviso("Comentário apagado");
        document.dispatchEvent(new CustomEvent("veno:comentario-excluido", { detail: id }));
      }
    });
  });

  function deslogado(raiz, oque) {
    raiz.innerHTML = '<div class="perfil-deslogado"><h1>Entre para ver ' + oque + '</h1><p>Suas avaliações e comentários ficam guardados no seu perfil.</p>' +
      '<div class="acoes"><button class="btn btn-contorno-amarelo" data-acao="entrar">Entrar</button><button class="btn btn-verde" data-acao="cadastrar">Cadastrar</button></div></div>';
  }
  function lotes(cards, ini, passo) {
    var r = []; for (var i = ini; i < cards.length; i += passo) r.push(cards.slice(i, i + passo).join("")); return r;
  }

  /* ---------- Outros usuários (perfil público) ---------- */
  var USUARIOS = {
    beatriz: { nome: "Beatriz Nogueira", curto: "Beatriz", desde: "outubro de 2026", primeiro: 0, salto: 3 },
    gustavo: { nome: "Gustavo Martins", curto: "Gustavo", desde: "agosto de 2026", primeiro: 1, salto: 5 },
    renata: { nome: "Renata Albuquerque", curto: "Renata", desde: "março de 2026", primeiro: 2, salto: 7 }
  };
  function slugAtual() {
    var m = /[?&]u=([a-z]+)/.exec(location.search);
    return m && USUARIOS[m[1]] ? m[1] : null;
  }
  function outro(slug) {
    var cfg = USUARIOS[slug]; if (!cfg) return null;
    var n = AVALIACOES.length;
    var avs = [];
    for (var i = 0; i < 23; i++) {         // mesma base de obras, em outra ordem e com outras notas
      var a = AVALIACOES[(i * cfg.salto + cfg.primeiro) % n];
      var nota = Math.min(5, Math.max(0.5, a[1] + (((i + cfg.salto) % 3) - 1) * 0.5));
      avs.push([a[0], nota, i]);
    }
    var dela = TODOS.slice(3);   // sem os comentários assinados pelos outros dois usuários
    var cs = [TODOS[cfg.primeiro]].concat(dela.filter(function (c, i) { return (i + cfg.salto) % 2 === 0; }));
    cs = cs.concat(dela.filter(function (c) { return cs.indexOf(c) === -1; })).slice(0, 14);
    return { slug: slug, foto: "usuario-" + slug + "-" + cfg.nome.split(" ").pop().toLowerCase(), nome: cfg.nome, curto: cfg.curto, desde: cfg.desde, avaliacoes: function () { return avs; }, comentarios: function () { return cs; } };
  }

  V.Perfil = {
    outro: outro, slugAtual: slugAtual, avaliacoes: avaliacoes, cardAvaliacao: cardAvaliacao, comentarios: comentarios, cardComentario: cardComentario, deslogado: deslogado, lotes: lotes };
})();

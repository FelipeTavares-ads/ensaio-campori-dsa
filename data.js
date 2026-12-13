/* ==========================================================================
   DADOS DO APP — edite aqui para mudar textos, pessoas, classes e jogos.
   Depois de editar, aumente a VERSAO em sw.js para o celular receber a mudança.
   ========================================================================== */

window.DADOS = {

  /* ---- Regras gerais ---------------------------------------------------- */
  acertosParaDominar: 3,      // quantos "Sabia ✅" para o card contar como dominado
  simuladoMinutos: 8,         // tempo da prova "Sempre no Alvo"

  /* ---- Classes ----------------------------------------------------------
     flechas = quantas flechas a classe vale na prova (Amigo 3, demais 6).   */
  classes: [
    { id: "amigo",         nome: "Amigo",         cor: "#1E5BB8", emoji: "⛺",  flechas: 3, textoSobreCor: "#FFFFFF" },
    { id: "companheiro",   nome: "Companheiro",   cor: "#C62828", emoji: "🎯", flechas: 6, textoSobreCor: "#FFFFFF" },
    { id: "pesquisador",   nome: "Pesquisador",   cor: "#2E7D32", emoji: "📜", flechas: 6, textoSobreCor: "#FFFFFF" },
    { id: "pioneiro",      nome: "Pioneiro",      cor: "#8A8D91", emoji: "🧗", flechas: 6, textoSobreCor: "#1E1411" },
    { id: "excursionista", nome: "Excursionista", cor: "#6A1B9A", emoji: "🧭", flechas: 6, textoSobreCor: "#FFFFFF" },
    { id: "guia",          nome: "Guia",          cor: "#F2C230", emoji: "⭐", flechas: 6, textoSobreCor: "#1E1411" }
  ],

  /* ---- Quem é quem -------------------------------------------------------
     papel: "recita" (titular) ou "reserva". Layla não recita: classe = null. */
  pessoas: [
    { nome: "Isabela Stolze", classe: "amigo",         papel: "recita" },
    { nome: "Karen",          classe: "amigo",         papel: "reserva" },
    { nome: "Thalis",         classe: "companheiro",   papel: "recita" },
    { nome: "Bernardo",       classe: "companheiro",   papel: "reserva" },
    { nome: "Ana Valentina",  classe: "pesquisador",   papel: "recita" },
    { nome: "Valentina",      classe: "pesquisador",   papel: "reserva" },
    { nome: "Suellen",        classe: "pioneiro",      papel: "recita" },
    { nome: "Thailla",        classe: "pioneiro",      papel: "reserva" },
    { nome: "Camila",         classe: "excursionista", papel: "recita" },
    { nome: "Jhemershon",     classe: "excursionista", papel: "reserva" },
    { nome: "Yasmin",         classe: "guia",          papel: "recita" },
    { nome: "Eduardo",        classe: "guia",          papel: "reserva" },
    { nome: "Layla",          classe: null,            papel: "apoio" }
  ],

  /* ---- Cards ---------------------------------------------------------------
     id     : único e nunca muda (o progresso fica preso a ele)
     ref    : o que aparece na frente
     versao : opcional (ex.: "NVI")
     pista  : dica curta na frente do card
     texto  : o texto completo, que aparece no verso e vira lacunas no Completar
     extra  : opcional, linha a mais no verso (não entra nas lacunas)
     dica   : opcional, dica de memorização em letra menor no verso            */
  cards: [

    /* ---------- AMIGO ---------- */
    { id: "amigo-dn-1-8", classe: "amigo", ref: "Daniel 1:8", versao: "NVI",
      pista: "Daniel e a comida do rei",
      texto: "Daniel, contudo, decidiu não se tornar impuro com a comida e o vinho do rei e pediu ao chefe dos oficiais permissão para se abster deles." },
    { id: "amigo-mt-7-12", classe: "amigo", ref: "Mateus 7:12", versao: "NVI",
      pista: "A regra de ouro",
      texto: "Assim, em tudo, façam às pessoas o que querem que elas façam a vocês, pois esta é a Lei e os Profetas." },

    /* ---------- COMPANHEIRO ---------- */
    { id: "comp-voto", classe: "companheiro", ref: "Voto do Desbravador",
      pista: "Puro, bondoso e leal",
      texto: "Pela graça de Deus, serei puro, bondoso e leal. Guardarei a Lei do Desbravador, serei servo de Deus e amigo de todos." },
    { id: "comp-1co-9-24", classe: "companheiro", ref: "1 Coríntios 9:24",
      pista: "A corrida e o prêmio",
      texto: "Vocês não sabem que, de todos os que correm em uma competição, apenas um ganha o prêmio? Corram de tal modo que alcancem o prêmio." },
    { id: "comp-1co-9-25", classe: "companheiro", ref: "1 Coríntios 9:25",
      pista: "Duas coroas: a que perece e a imperecível",
      texto: "Todos os que competem nos jogos se submetem a um treinamento rigoroso para obter uma coroa que logo perece, mas nós o fazemos para ganhar uma coroa imperecível." },
    { id: "comp-1co-9-26", classe: "companheiro", ref: "1 Coríntios 9:26",
      pista: "Correr com alvo",
      texto: "Sendo assim, não corro como quem corre sem alvo e não luto como quem esmurra o ar." },
    { id: "comp-1co-9-27", classe: "companheiro", ref: "1 Coríntios 9:27",
      pista: "Disciplina com o próprio corpo",
      texto: "Contudo, esmurro o meu corpo e faço dele meu escravo, para que, depois de ter pregado aos outros, eu mesmo não venha a ser desqualificado." },

    /* ---------- PESQUISADOR ---------- */
    { id: "pesq-lei", classe: "pesquisador", ref: "Lei do Desbravador",
      pista: "8 itens, de 2 em 2",
      texto: "A Lei do Desbravador ordena-me: 1. Observar a devoção matinal. 2. Cumprir fielmente a parte que me corresponde. 3. Cuidar de meu corpo. 4. Manter uma consciência limpa. 5. Ser cortês e obediente. 6. Andar com reverência na casa de Deus. 7. Ter sempre um cântico no coração. 8. Ir aonde Deus mandar.",
      dica: "Decore em pares (1-2, 3-4, 5-6, 7-8)." },

    /* ---------- PIONEIRO ---------- */
    { id: "pion-alvo", classe: "pioneiro", ref: "Alvo",
      pista: "O que queremos levar ao mundo",
      texto: "A mensagem do advento a todo o mundo em minha geração." },
    { id: "pion-lema", classe: "pioneiro", ref: "Lema",
      pista: "O que nos move",
      texto: "O amor de Cristo me motiva." },
    { id: "pion-mt-5-3", classe: "pioneiro", ref: "Mateus 5:3",
      pista: "Os pobres em espírito",
      texto: "Bem-aventurados os pobres em espírito, pois deles é o reino dos céus.",
      dica: "O primeiro (v. 3) e o último (v. 10) terminam iguais." },
    { id: "pion-mt-5-4", classe: "pioneiro", ref: "Mateus 5:4",
      pista: "Os que choram",
      texto: "Bem-aventurados os que choram, pois serão consolados.",
      dica: "O primeiro (v. 3) e o último (v. 10) terminam iguais." },
    { id: "pion-mt-5-5", classe: "pioneiro", ref: "Mateus 5:5",
      pista: "Os humildes",
      texto: "Bem-aventurados os humildes, pois receberão a terra por herança.",
      dica: "O primeiro (v. 3) e o último (v. 10) terminam iguais." },
    { id: "pion-mt-5-6", classe: "pioneiro", ref: "Mateus 5:6",
      pista: "Fome e sede de justiça",
      texto: "Bem-aventurados os que têm fome e sede de justiça, pois serão satisfeitos.",
      dica: "O primeiro (v. 3) e o último (v. 10) terminam iguais." },
    { id: "pion-mt-5-7", classe: "pioneiro", ref: "Mateus 5:7",
      pista: "Os misericordiosos",
      texto: "Bem-aventurados os misericordiosos, pois obterão misericórdia.",
      dica: "O primeiro (v. 3) e o último (v. 10) terminam iguais." },
    { id: "pion-mt-5-8", classe: "pioneiro", ref: "Mateus 5:8",
      pista: "Os puros de coração",
      texto: "Bem-aventurados os puros de coração, pois verão a Deus.",
      dica: "O primeiro (v. 3) e o último (v. 10) terminam iguais." },
    { id: "pion-mt-5-9", classe: "pioneiro", ref: "Mateus 5:9",
      pista: "Os pacificadores",
      texto: "Bem-aventurados os pacificadores, pois serão chamados filhos de Deus.",
      dica: "O primeiro (v. 3) e o último (v. 10) terminam iguais." },
    { id: "pion-mt-5-10", classe: "pioneiro", ref: "Mateus 5:10",
      pista: "Os perseguidos por causa da justiça",
      texto: "Bem-aventurados os perseguidos por causa da justiça, pois deles é o reino dos céus.",
      dica: "O primeiro (v. 3) e o último (v. 10) terminam iguais." },

    /* ---------- EXCURSIONISTA ---------- */
    { id: "exc-apostolos", classe: "excursionista", ref: "Os 12 apóstolos",
      pista: "6 duplas",
      texto: "Pedro e André; Tiago (filho de Zebedeu) e João; Filipe e Bartolomeu; Tomé e Mateus; Tiago (filho de Alfeu) e Tadeu; Simão (o zelote) e Judas Iscariotes." },
    { id: "exc-gl-5-22", classe: "excursionista", ref: "Gálatas 5:22-23", versao: "NVI",
      pista: "O fruto do Espírito",
      texto: "Entretanto, o fruto do Espírito é amor, alegria, paz, paciência, amabilidade, bondade, fidelidade, mansidão e domínio próprio. Contra essas coisas não há lei.",
      dica: "São 9 partes do fruto; conte nos dedos." },

    /* ---------- GUIA ---------- */
    { id: "guia-ap-14-6", classe: "guia", ref: "Apocalipse 14:6",
      pista: "O primeiro anjo e o evangelho eterno",
      texto: "Então, vi outro anjo que voava pelo meio do céu; ele tinha o evangelho eterno para proclamar aos que habitam na terra, a toda nação, tribo, língua e povo." },
    { id: "guia-ap-14-7", classe: "guia", ref: "Apocalipse 14:7",
      pista: "A hora do juízo chegou",
      texto: "Esse anjo disse em alta voz: — Temam a Deus e glorifiquem-no, pois a hora do juízo dele chegou. Adorem aquele que fez os céus, a terra, o mar e as fontes das águas." },
    { id: "guia-ap-14-8", classe: "guia", ref: "Apocalipse 14:8",
      pista: "O segundo anjo e Babilônia",
      texto: "Outro anjo veio em seguida, dizendo: — Caiu! Caiu a grande Babilônia que fez todas as nações beberem do vinho da fúria da sua prostituição!" },
    { id: "guia-ap-14-9", classe: "guia", ref: "Apocalipse 14:9",
      pista: "O terceiro anjo e a besta",
      texto: "Um terceiro anjo os seguiu, dizendo em alta voz: — Se alguém adorar a besta e a sua imagem e receber a sua marca na testa ou na mão," },
    { id: "guia-ap-14-10", classe: "guia", ref: "Apocalipse 14:10",
      pista: "O cálice da ira de Deus",
      texto: "também beberá do vinho do furor de Deus que foi derramado sem mistura no cálice da sua ira. Será ainda atormentado com enxofre ardente na presença dos santos anjos e do Cordeiro," },
    { id: "guia-ap-14-11", classe: "guia", ref: "Apocalipse 14:11",
      pista: "A fumaça do tormento",
      texto: "e a fumaça do tormento de tais pessoas sobe pelos séculos dos séculos. Não haverá descanso nem de dia nem de noite para aqueles que adoram a besta e a sua imagem nem para aqueles que receberem a marca do seu nome." },
    { id: "guia-ap-14-12", classe: "guia", ref: "Apocalipse 14:12",
      pista: "A perseverança dos santos",
      texto: "Aqui está a perseverança dos santos, os que obedecem aos mandamentos de Deus e permanecem fiéis a Jesus." },
    { id: "guia-resumo", classe: "guia", ref: "Resumo dos 3 anjos",
      pista: "Apocalipse 14:6-12 em poucas palavras",
      texto: "1º anjo (v. 6-7) = evangelho eterno e hora do juízo; 2º anjo (v. 8) = caiu Babilônia; 3º anjo (v. 9-12) = não adorar a besta; os santos guardam os mandamentos e a fé em Jesus." },
    { id: "guia-igrejas", classe: "guia", ref: "As 7 igrejas",
      pista: "Do Apocalipse, em ordem",
      texto: "Éfeso, Esmirna, Pérgamo, Tiatira, Sardes, Filadélfia, Laodiceia.",
      extra: "Frase para lembrar: “Ele Espera Pessoas Tementes, Santas, Fiéis e Leais”." }
  ],

  /* ---- Modo Ordem --------------------------------------------------------
     itens: já na ordem CORRETA (o app embaralha sozinho).                    */
  ordem: [
    { id: "igrejas", titulo: "As 7 igrejas", emoji: "⭐", instrucao: "Coloque as igrejas do Apocalipse na ordem certa.",
      itens: ["Éfeso", "Esmirna", "Pérgamo", "Tiatira", "Sardes", "Filadélfia", "Laodiceia"],
      ajuda: "Ele Espera Pessoas Tementes, Santas, Fiéis e Leais" },
    { id: "classes", titulo: "As 6 classes", emoji: "🧗", instrucao: "Do começo ao fim: do Amigo ao Guia.",
      itens: ["Amigo", "Companheiro", "Pesquisador", "Pioneiro", "Excursionista", "Guia"] },
    { id: "lei", titulo: "A Lei do Desbravador", emoji: "📜", instrucao: "Coloque os 8 itens da Lei na ordem certa.",
      itens: [
        "Observar a devoção matinal",
        "Cumprir fielmente a parte que me corresponde",
        "Cuidar de meu corpo",
        "Manter uma consciência limpa",
        "Ser cortês e obediente",
        "Andar com reverência na casa de Deus",
        "Ter sempre um cântico no coração",
        "Ir aonde Deus mandar"
      ],
      ajuda: "Decore em pares (1-2, 3-4, 5-6, 7-8)." },
    { id: "apostolos", titulo: "Os 12 apóstolos", emoji: "🎯", instrucao: "Na ordem das duplas: dois a dois, de cima para baixo.",
      itens: [
        "Pedro", "André",
        "Tiago (filho de Zebedeu)", "João",
        "Filipe", "Bartolomeu",
        "Tomé", "Mateus",
        "Tiago (filho de Alfeu)", "Tadeu",
        "Simão (o zelote)", "Judas Iscariotes"
      ],
      agrupar: 2 }
  ],

  /* ---- Nós da prova -------------------------------------------------------- */
  nos: [
    { id: "direito", nome: "Nó direito", emoji: "🪢",
      uso: "Une duas pontas de cordas de mesma grossura.",
      dica: "Direita sobre esquerda, depois esquerda sobre direita. Se ficou chato e simétrico, está certo." },
    { id: "lais", nome: "Lais de guia", emoji: "🪢",
      uso: "Faz uma laçada fixa que não corre nem aperta.",
      dica: "O coelho sai da toca, dá a volta na árvore e volta para a toca." },
    { id: "pescador", nome: "Pescador", emoji: "🪢",
      uso: "Une duas cordas finas ou escorregadias.",
      dica: "Dois nós simples, um em cada ponta, cada um laçando a outra corda. Puxe as cordas até os nós se encontrarem." },
    { id: "simples", nome: "Nó simples", emoji: "🪢",
      uso: "Trava a ponta da corda e é a base de vários nós.",
      dica: "Faça uma laçada e passe a ponta por dentro dela. Aperte devagar." },
    { id: "oito", nome: "Nó oito", emoji: "🪢",
      uso: "Trava a ponta da corda e é fácil de desfazer depois.",
      dica: "Igual ao simples, mas com uma volta a mais antes de passar a ponta. O desenho final é um 8." }
  ]
};

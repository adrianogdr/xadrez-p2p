// i18n System - PT-BR / EN
export const translations = {
  pt: {
    // Geral
    appTitle: '♟️ Xadrez P2P',
    subtitulo: 'Jogue solo contra IA, local ou online P2P',
    carregando: 'Carregando...',
    erro: 'Erro',
    sucesso: 'Sucesso',
    aviso: 'Aviso',
    info: 'Informação',
    cancelar: 'Cancelar',
    confirmar: 'Confirmar',
    fechar: 'Fechar',
    copiar: 'Copiar',
    copiado: 'Copiado!',
    voltar: 'Voltar',
    proximo: 'Próximo',
    anterior: 'Anterior',
    concluir: 'Concluir',
    verificar: 'Verificar',
    salvar: 'Salvar',
    editar: 'Editar',
    excluir: 'Excluir',
    sim: 'Sim',
    nao: 'Não',
    ok: 'OK',

    // Modos
    modoSolo: 'Solo vs IA',
    modoLocal: 'PvP Local',
    modoRemoto: 'PvP Remoto',
    modoSoloDesc: 'Stockfish no navegador — 20 níveis de dificuldade',
    modoLocalDesc: 'Dois jogadores, mesmo tabuleiro (hotseat)',
    modoRemotoDesc: 'WebRTC P2P — link de convite, sem servidor de jogo',
    badgeOffline: 'Offline',
    badgeOnline: 'Online',

    // Configurações
    configurarPartida: 'Configurar Partida',
    nivelIA: 'Nível da IA (1–20)',
    eloEstimado: 'Elo ~{elo} — {nome}',
    jogarComBrancas: 'Jogar com as brancas',
    iniciarPartida: 'Iniciar Partida',
    comecarPartida: 'Começar Partida',
    criarSala: 'Criar Sala',
    entrarNaSala: 'Entrar na Sala',
    seuNome: 'Seu nome',
    codigoSala: 'Código da sala (opcional)',
    codigoSalaPlaceholder: 'Deixe vazio para gerar',
    codigoExemplo: 'Ex: A3F9-K7B2',
    codigoOuLink: 'Código ou link da sala',
    codigoOuLinkPlaceholder: 'Cole o código ou link aqui',
    criandoSala: 'Criando sala...',
    conectandoSala: 'Conectando à sala...',
    salaCriada: 'Sala criada! Compartilhe o link:',
    copiarLink: 'Copiar Link',
    linkCopiado: 'Link copiado!',
    erroConectar: 'Erro ao conectar: {msg}',
    erroCriarSala: 'Erro ao criar sala: {msg}',
    nomeObrigatorio: 'Digite seu nome',
    codigoInvalido: 'Código inválido (mín 4 caracteres)',
    codigoOuLinkInvalido: 'Digite um código ou link válido',

    // Jogo
    statusAguardando: 'Aguardando...',
    statusSuaVez: 'Sua vez!',
    statusVezAdversario: 'Vez do adversário...',
    statusXeque: 'XEQUE!',
    statusFimDeJogo: 'Fim de jogo',
    vezDasBrancas: 'Vez das Brancas',
    vezDasPretas: 'Vez das Pretas',
    voce: 'Você',
    ia: 'IA',
    adversario: 'Adversário',
    aguardandoAdversario: 'Aguardando adversário... (Pretas)',
    suaVezBrancas: 'Sua vez (Brancas)',
    xequeMate: 'Xeque-mate! {vencedor} venceu.',
    afogamento: 'Afogamento! Empate.',
    empate: 'Empate!',
    desistencia: '{vencedor} venceu por desistência.',
    vitoria: 'Você venceu!',
    derrota: 'Você perdeu.',
    empateSimples: 'Empate!',
    empateOferecido: 'Empate oferecido',
    empateAceito: 'Empate aceito!',
    empateRecusado: 'Empate recusado',
    oponenteOfereceuEmpate: 'O adversário ofereceu empate. Aceita?',
    revanche: 'Revanche',
    revancheOferecida: 'O adversário quer jogar novamente. Aceita?',
    revancheRecusada: 'Revanche recusada',
    novaPartidaIniciada: 'Nova partida iniciada!',
    adversarioSaiu: 'Adversário saiu da sala',
    adversarioDesistiu: 'Adversário desistiu. Você venceu!',
    falhaConexao: 'Falha de conexão com {nome}',
    relayIndisponivel: 'Servidor de sinalização indisponível. Reconectando...',
    erroGenerico: 'Erro: {msg}',

    // Controles
    som: 'Som',
    ajuda: 'Ajuda',
    compartilhar: 'Compartilhar',
    sair: 'Sair',
    tutorial: 'Tutorial Interativo',
    apoiar: 'Apoiar',
    fecharApoio: 'Fechar apoio',
    copiarPix: 'Copiar código Pix',
    pixCopiado: 'Código Pix copiado!',

    // Histórico & Capturadas
    lances: 'Lances',
    capturadas: 'Capturadas ♟',
    nenhumLance: 'Nenhum lance ainda',

    // IA
    iaPensando: 'IA pensando...',
    profundidade: 'Profundidade {depth} • Avaliação: {score}',
    iaErro: 'Erro na IA: {msg}',
    naoSuaVez: 'Não é sua vez',

    // Tutorial
    tutorialTitulo: 'Tutorial de Xadrez',
    tutorialBasico: '🎯 Básico — Movimentos',
    tutorialEspeciais: '⭐ Lances Especiais',
    tutorialXeque: '🛡️ Xeque e Xeque-mate',
    tutorialEstrategia: '🧠 Conceitos Básicos',
    tutorialPratica: '🎮 Prática Guiada',
    passoDe: 'Passo {atual} de {total}',
    objetivoPratica: 'Objetivo: {objetivo}',
    licaoConcluida: '🎉 Lição concluída!',
    correto: '✅ Correto!',
    tenteNovamente: '❌ Tente novamente. {objetivo}',

    // Lições - Básico
    licaoPeaoTitulo: 'O Peão',
    licaoPeaoExplicacao: 'Peões avançam 1 casa para frente. Na primeira jogada, podem avançar 2. Capturam na diagonal.',
    licaoPeaoObjetivo: 'Mova o peão de e2 para e4',
    licaoTorreTitulo: 'A Torre',
    licaoTorreExplicacao: 'Torres movem-se em linha reta (horizontal/vertical) quantas casas quiserem. Não saltam peças.',
    licaoTorreObjetivo: 'Mova a torre de a1 para a4',
    licaoBispoTitulo: 'O Bispo',
    licaoBispoExplicacao: 'Bispos movem-se na diagonal. Cada bispo fica sempre em casas da mesma cor.',
    licaoBispoObjetivo: 'Mova o bispo de c1 para f4',
    licaoCavaloTitulo: 'O Cavalo',
    licaoCavaloExplicacao: 'Cavalos movem-se em "L": 2 casas numa direção + 1 perpendicular. Única peça que SALTA outras.',
    licaoCavaloObjetivo: 'Mova o cavalo de g1 para f3',
    licaoDamaTitulo: 'A Dama (Rainha)',
    licaoDamaExplicacao: 'A peça mais forte. Move-se como torre + bispo: linhas retas e diagonais.',
    licaoDamaObjetivo: 'Mova a dama de d1 para h5',
    licaoReiTitulo: 'O Rei',
    licaoReiExplicacao: 'Move-se 1 casa em qualquer direção. O objetivo do jogo é capturar o rei adversário (xeque-mate).',
    licaoReiObjetivo: 'Mova o rei de e1 para e2',

    // Lições - Especiais
    licaoRoquePequenoTitulo: 'Roque Pequeno (lado do rei)',
    licaoRoquePequenoExplicacao: 'Rei move 2 casas para a torre, torre passa por cima. Requisitos: nem rei nem torre moveram, rei não em xeque, casas intermediárias livres e não atacadas.',
    licaoRoquePequenoObjetivo: 'Faça o roque pequeno (e1-g1)',
    licaoRoqueGrandeTitulo: 'Roque Grande (lado da dama)',
    licaoRoqueGrandeExplicacao: 'Similar, mas rei vai para c1 e torre para d1. Mais casas precisam estar livres.',
    licaoRoqueGrandeObjetivo: 'Faça o roque grande (e1-c1)',
    licaoPromocaoTitulo: 'Promoção de Peão',
    licaoPromocaoExplicacao: 'Quando um peão chega na última fileira, VIRA outra peça (dama, torre, bispo ou cavalo). Quase sempre vira dama.',
    licaoPromocaoObjetivo: 'Promova o peão em e7 para dama',
    licaoEnPassantTitulo: 'Captura En Passant',
    licaoEnPassantExplicacao: 'Peão adversário avança 2 casas e passa ao lado do seu peão. Você pode capturá-lo "como se tivesse avançado 1". Só vale no lance IMEDIATO.',
    licaoEnPassantObjetivo: 'Capture en passant em d6',

    // Lições - Xeque
    licaoXequeSimplesTitulo: 'Xeque Simples',
    licaoXequeSimplesExplicacao: 'O rei está sob ataque. Deve sair do xeque: mover o rei, bloquear ou capturar a peça atacante.',
    licaoXequeSimplesObjetivo: 'Saia do xeque com o rei',
    licaoMateBasicoTitulo: 'Xeque-mate Básico (Dama + Rei)',
    licaoMateBasicoExplicacao: 'Dama na 7ª fileira + rei adversário na 8ª = mate. O rei não tem para onde ir.',
    licaoMateBasicoObjetivo: 'Dê xeque-mate movendo a dama para f8',
    licaoAfogamentoTitulo: 'Afogamento (Empate)',
    licaoAfogamentoExplicacao: 'Não é xeque, mas o jogador não tem NENHUM lance legal. Empate!',
    licaoAfogamentoObjetivo: 'Observe: pretas não têm lances — é empate!',

    // Lições - Estratégia
    licaoCentroTitulo: 'Controle do Centro',
    licaoCentroExplicacao: 'Casas e4, d4, e5, d5 são o centro. Peões e peças no centro controlam mais casas.',
    licaoCentroObjetivo: 'Ocupe o centro com e4 ou d4',
    licaoDesenvolvimentoTitulo: 'Desenvolvimento Rápido',
    licaoDesenvolvimentoExplicacao: 'Tire cavalos e bispos das casas iniciais. Não mova a mesma peça duas vezes na abertura. Não tire a dama cedo.',
    licaoDesenvolvimentoObjetivo: 'Desenvolva um cavalo para f3 ou c3',
    licaoSegurancaTitulo: 'Segurança do Rei — Roque Cedo',
    licaoSegurancaExplicacao: 'Roque cedo (lances 5-10). Rei seguro atrás de peões. Não avance peões na frente do rei sem necessidade.',
    licaoSegurancaObjetivo: 'Faça o roque pequeno',

    // Lições - Prática
    licaoMateLoucoTitulo: 'Mate do Louco (2 lances)',
    licaoMateLoucoExplicacao: 'O xeque-mate mais rápido. Brancas jogam mal: 1. f3 e5 2. g4 Dh4#',
    licaoMateLoucoObjetivo: 'Tente evitar o mate do louco jogando bem',
    licaoMatePastorTitulo: 'Mate do Pastor (4 lances)',
    licaoMatePastorExplicacao: 'Ataque rápido em f7: 1. e4 e5 2. Bc4 Bc5 3. Qh5 Nf6?? 4. Qxf7#',
    licaoMatePastorObjetivo: 'Como pretas, defenda f7 corretamente (ex: g6 ou Qe7)',

    // Modal Compartilhar
    compartilharTitulo: 'Compartilhar Sala',
    compartilharDica: 'Escaneie o QR Code ou copie o link:',

    // Apoio Pix
    apoieProjeto: 'Apoie o projeto',
    apoieDesc: 'Se você gosta do Xadrez P2P, considere um café via Pix:',
    pixCopiarCola: 'Copia e cola (BR Code):',

    // Seletores
    temaLabel: 'Tema',
    idiomaLabel: 'Idioma',
    langPtTitle: 'Alternar para Português',
    langEnTitle: 'Alternar para Inglês',
    temaClaro: '☀️ Claro',
    temaMarrom: '☕ Madeira & Bege',
    temaEscuro: '🌙 Escuro',
    idiomaPt: '🇧🇷 PT',
    idiomaEn: '🇺🇸 EN',
    modesLabel: 'Modos de jogo',
    modoSolo: 'Solo vs IA',
    modoLocal: 'PvP Local',
    modoRemoto: 'PvP Remoto',
    badgeOffline: 'Offline',
    badgeOnline: 'Online P2P',
    soloTitle: 'Solo vs IA',
    soloDesc: 'Stockfish no navegador com 20 níveis de dificuldade.',
    localTitle: 'PvP Local',
    localDesc: 'Dois jogadores alternando lances no mesmo tabuleiro (hotseat).',
    remoteTitle: 'PvP Remoto',
    remoteDesc: 'WebRTC P2P — link de convite e chat direto, sem servidor.',
    
    // Tutorial
    tutorialNavLabel: 'Lição do tutorial',
    tutorialBasico: '🎯 Básico — Movimentos',
    tutorialEspeciais: '⭐ Lances Especiais',
    tutorialXeque: '🛡️ Xeque e Xeque-mate',
    tutorialEstrategia: '🧠 Conceitos Básicos',
    tutorialPratica: '🎮 Prática Guiada',
    anterior: 'Anterior',
    proximo: 'Próximo',
    verificar: 'Verificar',
    concluir: 'Concluir',
    passoDe: 'Passo {atual} de {total}',
    objetivoPratica: 'Objetivo: {objetivo}',
    licaoConcluida: '🎉 Lição concluída!',
    correto: '✅ Correto!',
    tenteNovamente: '❌ Tente novamente. {objetivo}',
    
    // Compartilhar / Pix
    shareTitle: 'Compartilhar Sala',
    shareDesc: 'Envie o link ou escaneie o QR Code para conectar outro jogador diretamente.',
    copyLink: 'Copiar Link',
    linkCopiado: 'Link copiado!',
    pixTitle: 'Apoiar via Pix',
    pixDesc: 'Projeto open-source sem anúncios. Considere pagar um café via Pix Copia e Cola:',
    copy: 'Copiar',
    
    // Config Panel
    cfgSolo: 'Configurar Partida Solo',
    cfgLocal: 'PvP Local (Hotseat)',
    cfgRemote: 'PvP Remoto — WebRTC P2P',
    cfgLocalDesc: 'Vocês alternam lances no mesmo tabuleiro. Clique para começar.',
    playWhite: 'Jogar com as peças brancas',
    startSolo: 'Iniciar Partida',
    startLocal: 'Começar Partida',
    cfgRemote: 'PvP Remoto — WebRTC P2P',
    createRoom: 'Criar e Compartilhar Link',
    seuNome: 'Seu nome',
    codigoSala: 'Código da sala (opcional)',
    codigoSalaPlaceholder: 'Deixe vazio para gerar',
    
    // Partida
    historyTitle: 'Lances',
    chatTitle: 'Chat',
    chatPlaceholder: 'Mensagem...',
    chatSend: 'Enviar',
    shareBtn: 'Compartilhar QR',
    leaveBtn: 'Sair',
    
    // Status
    aguardando: 'Aguardando...',
    capturadasLabel: 'Capturadas:',
    voceLabel: 'Você',
    turnBrancas: 'Brancas',
    turnPretas: 'Pretas',
    latencyLabel: 'P2P',
    
    // Config Solo
    cfgSolo: 'Configurar Partida Solo',
    cfgLocal: 'PvP Local (Hotseat)',
    cfgRemote: 'PvP Remoto — WebRTC P2P',
    cfgLocalDesc: 'Vocês alternam lances no mesmo tabuleiro. Clique para começar.',
    playWhite: 'Jogar com as peças brancas',
    startSolo: 'Iniciar Partida',
    startLocal: 'Começar Partida',
    createRoom: 'Criar e Compartilhar Link',
    seuNome: 'Seu nome',
    codigoSala: 'Código da sala (opcional)',
    codigoSalaPlaceholder: 'Deixe vazio para gerar',
    eloLabel: 'Nível {nivel} · Elo ~{elo}',
    nivelIA: 'Nível da IA',
    
    // Partida
    historyTitle: 'Lances',
    chatTitle: 'Chat',
    chatPlaceholder: 'Mensagem...',
    chatSend: 'Enviar',
    shareBtn: 'Compartilhar QR',
    leaveBtn: 'Sair',
    
    // Status
    aguardando: 'Aguardando...',
    capturadasLabel: 'Capturadas:',
    voceLabel: 'Você',
    turnBrancas: 'Brancas',
    turnPretas: 'Pretas',
    latencyLabel: 'P2P',
    
    // Config Solo
    cfgSolo: 'Configurar Partida Solo',
    playWhite: 'Jogar com as peças brancas',
    startSolo: 'Iniciar Partida',
    eloLabel: 'Nível {nivel} · Elo ~{elo}',
    nivelIA: 'Nível da IA',
    
    // Promoção
    promocaoTitulo: 'Promoção de Peão',
    pecaDama: 'Dama ♕',
    pecaTorre: 'Torre ♖',
    pecaBispo: 'Bispo ♗',
    pecaCavalo: 'Cavalo ♘',

    // Chat
    chatPlaceholder: 'Mensagem...',
    chatEnviar: 'Enviar',
  },

  en: {
    // General
    appTitle: '♟️ Chess P2P',
    subtitulo: 'Play solo vs AI, local or online P2P',
    carregando: 'Loading...',
    erro: 'Error',
    sucesso: 'Success',
    aviso: 'Warning',
    info: 'Info',
    cancelar: 'Cancel',
    confirmar: 'Confirm',
    fechar: 'Close',
    copiar: 'Copy',
    copiado: 'Copied!',
    voltar: 'Back',
    proximo: 'Next',
    anterior: 'Previous',
    concluir: 'Finish',
    verificar: 'Verify',
    salvar: 'Save',
    editar: 'Edit',
    excluir: 'Delete',
    sim: 'Yes',
    nao: 'No',
    ok: 'OK',

    // Modes
    modoSolo: 'Solo vs AI',
    modoLocal: 'Local PvP',
    modoRemoto: 'Remote PvP',
    modoSoloDesc: 'Stockfish in browser — 20 difficulty levels',
    modoLocalDesc: 'Two players, same board (hotseat)',
    modoRemotoDesc: 'WebRTC P2P — invite link, no game server',
    badgeOffline: 'Offline',
    badgeOnline: 'Online',

    // Settings
    configurarPartida: 'Configure Game',
    nivelIA: 'AI Level (1–20)',
    eloEstimado: 'Elo ~{elo} — {nome}',
    jogarComBrancas: 'Play as White',
    iniciarPartida: 'Start Game',
    comecarPartida: 'Start Game',
    criarSala: 'Create Room',
    entrarNaSala: 'Join Room',
    seuNome: 'Your name',
    codigoSala: 'Room code (optional)',
    codigoSalaPlaceholder: 'Leave empty to generate',
    codigoExemplo: 'Ex: A3F9-K7B2',
    codigoOuLink: 'Room code or link',
    codigoOuLinkPlaceholder: 'Paste code or link here',
    criandoSala: 'Creating room...',
    conectandoSala: 'Connecting to room...',
    salaCriada: 'Room created! Share the link:',
    copiarLink: 'Copy Link',
    linkCopiado: 'Link copied!',
    erroConectar: 'Connection error: {msg}',
    erroCriarSala: 'Error creating room: {msg}',
    nomeObrigatorio: 'Enter your name',
    codigoInvalido: 'Invalid code (min 4 chars)',
    codigoOuLinkInvalido: 'Enter a valid code or link',

    // Game
    statusAguardando: 'Waiting...',
    statusSuaVez: 'Your turn!',
    statusVezAdversario: "Opponent's turn...",
    statusXeque: 'CHECK!',
    statusFimDeJogo: 'Game over',
    vezDasBrancas: "White's turn",
    vezDasPretas: "Black's turn",
    voce: 'You',
    ia: 'AI',
    adversario: 'Opponent',
    aguardandoAdversario: "Waiting for opponent... (Black)",
    suaVezBrancas: 'Your turn (White)',
    xequeMate: 'Checkmate! {vencedor} won.',
    afogamento: 'Stalemate! Draw.',
    empate: 'Draw!',
    desistencia: '{vencedor} won by resignation.',
    vitoria: 'You won!',
    derrota: 'You lost.',
    empateSimples: 'Draw!',
    empateOferecido: 'Draw offered',
    empateAceito: 'Draw accepted!',
    empateRecusado: 'Draw declined',
    oponenteOfereceuEmpate: 'Opponent offered a draw. Accept?',
    revanche: 'Rematch',
    revancheOferecida: 'Opponent wants a rematch. Accept?',
    revancheRecusada: 'Rematch declined',
    novaPartidaIniciada: 'New game started!',
    adversarioSaiu: 'Opponent left the room',
    adversarioDesistiu: 'Opponent resigned. You won!',
    falhaConexao: 'Connection failed with {nome}',
    relayIndisponivel: 'Signaling server unavailable. Reconnecting...',
    erroGenerico: 'Error: {msg}',

    // Controls
    som: 'Sound',
    ajuda: 'Help',
    compartilhar: 'Share',
    sair: 'Exit',
    tutorial: 'Interactive Tutorial',
    apoiar: 'Support',
    fecharApoio: 'Close support',
    copiarPix: 'Copy Pix code',
    pixCopiado: 'Pix code copied!',
    
    // History & Captured
    lances: 'Moves',
    capturadas: 'Captured ♟',
    nenhumLance: 'No moves yet',
    
    // AI
    iaPensando: 'AI thinking...',
    profundidade: 'Depth {depth} • Eval: {score}',
    iaErro: 'AI error: {msg}',
    naoSuaVez: "Not your turn",
    
    // Tutorial
    tutorialTitulo: 'Chess Tutorial',
    tutorialBasico: '🎯 Basics — Movements',
    tutorialEspeciais: '⭐ Special Moves',
    tutorialXeque: '🛡️ Check & Checkmate',
    tutorialEstrategia: '🧠 Basic Concepts',
    tutorialPratica: '🎮 Guided Practice',
    passoDe: 'Step {atual} of {total}',
    objetivoPratica: 'Goal: {objetivo}',
    licaoConcluida: '🎉 Lesson completed!',
    correto: '✅ Correct!',
    tenteNovamente: '❌ Try again. {objetivo}',
    
    // Config Panel
    cfgSolo: 'Configure Solo Match',
    cfgLocal: 'Local PvP (Hotseat)',
    cfgRemote: 'Remote PvP — WebRTC P2P',
    cfgLocalDesc: 'Take turns on the same board. Click below to begin.',
    playWhite: 'Play as White',
    startSolo: 'Start Match',
    startLocal: 'Start Match',
    createRoom: 'Create & Share Link',
    seuNome: 'Your name',
    codigoSala: 'Room code (optional)',
    codigoSalaPlaceholder: 'Leave empty to generate',
    
    // Partida
    historyTitle: 'Moves',
    chatTitle: 'Chat',
    chatPlaceholder: 'Message...',
    chatSend: 'Send',
    shareBtn: 'Share QR',
    leaveBtn: 'Leave',
    
    // Status
    aguardando: 'Waiting...',
    capturadasLabel: 'Captured:',
    voceLabel: 'You',
    turnBrancas: "White",
    turnPretas: "Black",
    latencyLabel: 'P2P',
    
    // Config Solo
    cfgSolo: 'Configure Solo Match',
    playWhite: 'Play as White',
    startSolo: 'Start Match',
    eloLabel: 'Level {nivel} · Elo ~{elo}',
    nivelIA: 'AI Level',
    
    // Tutorial
    tutorialNavLabel: 'Tutorial Lesson',
    tutorialBasico: '🎯 Basics — Movements',
    tutorialEspeciais: '⭐ Special Moves',
    tutorialXeque: '🛡️ Check & Checkmate',
    tutorialEstrategia: '🧠 Basic Concepts',
    tutorialPratica: '🎮 Guided Practice',
    anterior: 'Previous',
    proximo: 'Next',
    verificar: 'Verify',
    concluir: 'Finish',
    passoDe: 'Step {atual} of {total}',
    objetivoPratica: 'Goal: {objetivo}',
    licaoConcluida: '🎉 Lesson completed!',
    correto: '✅ Correct!',
    tenteNovamente: '❌ Try again. {objetivo}',
    
    // Compartilhar / Pix
    shareTitle: 'Share Room',
    shareDesc: 'Send the link or scan the QR Code to connect another player directly.',
    copyLink: 'Copy Link',
    linkCopiado: 'Link copied!',
    pixTitle: 'Support via Pix',
    pixDesc: 'Open-source project with no ads. Consider buying a coffee via Pix:',
    copy: 'Copy',
    
    // Lessons - Basic
    licaoPeaoTitulo: 'The Pawn',
    licaoPeaoExplicacao: 'Pawns move 1 square forward. On first move, can advance 2. Capture diagonally.',
    licaoPeaoObjetivo: 'Move pawn from e2 to e4',
    licaoTorreTitulo: 'The Rook',
    licaoTorreExplicacao: 'Rooks move in straight lines (horizontal/vertical) any number of squares. Cannot jump pieces.',
    licaoTorreObjetivo: 'Move rook from a1 to a4',
    licaoBispoTitulo: 'The Bishop',
    licaoBispoExplicacao: 'Bishops move diagonally. Each bishop stays on same-colored squares.',
    licaoBispoObjetivo: 'Move bishop from c1 to f4',
    licaoCavaloTitulo: 'The Knight',
    licaoCavaloExplicacao: 'Knights move in "L": 2 squares one way + 1 perpendicular. Only piece that JUMPS.',
    licaoCavaloObjetivo: 'Move knight from g1 to f3',
    licaoDamaTitulo: 'The Queen',
    licaoDamaExplicacao: 'Most powerful piece. Moves like rook + bishop: straight lines and diagonals.',
    licaoDamaObjetivo: 'Move queen from d1 to h5',
    licaoReiTitulo: 'The King',
    licaoReiExplicacao: 'Moves 1 square any direction. Goal is to checkmate opponent\'s king.',
    licaoReiObjetivo: 'Move king from e1 to e2',

    // Lessons - Special
    licaoRoquePequenoTitulo: 'Kingside Castling',
    licaoRoquePequenoExplicacao: 'King moves 2 squares toward rook, rook jumps over. Requirements: neither moved, king not in check, squares between clear and not attacked.',
    licaoRoquePequenoObjetivo: 'Castle kingside (e1-g1)',
    licaoRoqueGrandeTitulo: 'Queenside Castling',
    licaoRoqueGrandeExplicacao: 'Similar but king goes to c1, rook to d1. More squares must be clear.',
    licaoRoqueGrandeObjetivo: 'Castle queenside (e1-c1)',
    licaoPromocaoTitulo: 'Pawn Promotion',
    licaoPromocaoExplicacao: 'When a pawn reaches the last rank, it BECOMES another piece (queen, rook, bishop, knight). Almost always queen.',
    licaoPromocaoObjetivo: 'Promote pawn on e7 to queen',
    licaoEnPassantTitulo: 'En Passant Capture',
    licaoEnPassantExplicacao: 'Opponent pawn advances 2 squares passing yours. You can capture "as if it moved 1". Only valid IMMEDIATELY.',
    licaoEnPassantObjetivo: 'Capture en passant on d6',

    // Lessons - Check
    licaoXequeSimplesTitulo: 'Simple Check',
    licaoXequeSimplesExplicacao: 'King is under attack. Must escape: move king, block, or capture attacker.',
    licaoXequeSimplesObjetivo: 'Get out of check with king',
    licaoMateBasicoTitulo: 'Basic Checkmate (Queen + King)',
    licaoMateBasicoExplicacao: 'Queen on 7th rank + enemy king on 8th = mate. King has no escape.',
    licaoMateBasicoObjetivo: 'Checkmate by moving queen to f8',
    licaoAfogamentoTitulo: 'Stalemate (Draw)',
    licaoAfogamentoExplicacao: 'Not check, but player has NO legal moves. Draw!',
    licaoAfogamentoObjetivo: 'Observe: black has no moves — it\'s a draw!',

    // Lessons - Strategy
    licaoCentroTitulo: 'Center Control',
    licaoCentroExplicacao: 'Squares e4, d4, e5, d5 are the center. Pawns and pieces in center control more squares.',
    licaoCentroObjetivo: 'Occupy center with e4 or d4',
    licaoDesenvolvimentoTitulo: 'Rapid Development',
    licaoDesenvolvimentoExplicacao: 'Get knights and bishops out. Don\'t move same piece twice in opening. Don\'t bring queen out early.',
    licaoDesenvolvimentoObjetivo: 'Develop a knight to f3 or c3',
    licaoSegurancaTitulo: 'King Safety — Castle Early',
    licaoSegurancaExplicacao: 'Castle early (moves 5-10). King safe behind pawns. Don\'t advance pawns in front of king needlessly.',
    licaoSegurancaObjetivo: 'Castle kingside',

    // Lessons - Practice
    licaoMateLoucoTitulo: "Fool's Mate (2 moves)",
    licaoMateLoucoExplicacao: "Fastest checkmate. White plays badly: 1. f3 e5 2. g4 Qh4#",
    licaoMateLoucoObjetivo: "Try to avoid Fool's Mate by playing well",
    licaoMatePastorTitulo: "Scholar's Mate (4 moves)",
    licaoMatePastorExplicacao: "Quick attack on f7: 1. e4 e5 2. Bc4 Bc5 3. Qh5 Nf6?? 4. Qxf7#",
    licaoMatePastorObjetivo: "As Black, defend f7 correctly (e.g. g6 or Qe7)",

    // Share Modal
    compartilharTitulo: 'Share Room',
    compartilharDica: 'Scan QR Code or copy link:',

    // Pix Support
    apoieProjeto: 'Support the project',
    apoieDesc: 'If you like Chess P2P, consider a coffee via Pix:',
    pixCopiarCola: 'Copy & paste (BR Code):',

    // Selectors
    temaLabel: 'Theme',
    idiomaLabel: 'Language',
    langPtTitle: 'Switch to Portuguese',
    langEnTitle: 'Switch to English',
    temaClaro: '☀️ Light',
    temaMarrom: '☕ Wood & Beige',
    temaEscuro: '🌙 Dark',
    idiomaPt: '🇧🇷 PT',
    idiomaEn: '🇺🇸 EN',

    // Promotion
    promocaoTitulo: 'Pawn Promotion',
    pecaDama: 'Queen ♕',
    pecaTorre: 'Rook ♖',
    pecaBispo: 'Bishop ♗',
    pecaCavalo: 'Knight ♘',

    // Chat
    chatPlaceholder: 'Message...',
    chatEnviar: 'Send',
  }
};

export function t(key, params = {}) {
  const lang = i18n.getLanguage();
  const dict = translations[lang] || translations.pt;
  let text = dict[key] || translations.pt[key] || key;

  // Interpolação simples {param}
  Object.entries(params).forEach(([k, v]) => {
    text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
  });

  return text;
}

export const i18n = {
  currentLang: 'pt',
  listeners: new Set(),

  init() {
    const saved = localStorage.getItem('xadrez-p2p:lang');
    if (saved && translations[saved]) this.currentLang = saved;
    else {
      // Detectar idioma do navegador
      const navLang = navigator.language || navigator.userLanguage;
      if (navLang.startsWith('en')) this.currentLang = 'en';
    }
    this.applyLanguage();
    document.documentElement.lang = this.currentLang === 'pt' ? 'pt-BR' : 'en';
  },

  getLanguage() { return this.currentLang; },

  setLanguage(lang) {
    if (!translations[lang]) return false;
    this.currentLang = lang;
    localStorage.setItem('xadrez-p2p:lang', lang);
    this.applyLanguage();
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    this.notify();
    return true;
  },

  applyLanguage() {
    // Atualiza elementos com data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const params = {};
      // Parâmetros via data-i18n-params='{"key":"value"}'
      const paramsAttr = el.getAttribute('data-i18n-params');
      if (paramsAttr) {
        try { Object.assign(params, JSON.parse(paramsAttr)); } catch {}
      }
      const text = t(key, params);
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        if (el.type === 'submit' || el.type === 'button') el.value = text;
        else el.placeholder = text;
      } else {
        el.textContent = text;
      }
    });

    // Atualiza placeholders com data-i18n-placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.placeholder = t(key);
    });

    // Atualiza title attributes
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      el.title = t(key);
    });

    // Atualiza aria-label
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria');
      el.setAttribute('aria-label', t(key));
    });
  },

  subscribe(fn) { this.listeners.add(fn); },
  unsubscribe(fn) { this.listeners.delete(fn); },
  notify() { this.listeners.forEach(fn => fn(this.currentLang)); },

  // Helper para interpolação dinâmica
  t(key, params) { return t(key, params); }
};

// Inicializar ao importar
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => i18n.init());
  } else {
    i18n.init();
  }
}
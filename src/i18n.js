// i18n System — PT-BR / EN
// Toda string visível da interface passa por aqui (sem texto fixo nas views).

export const translations = {
  pt: {
    // ---------- Geral ----------
    appTitle: 'Xadrez P2P',
    headline: 'Escolha como quer jogar',
    subtitle: 'Jogue solo contra IA, local no mesmo aparelho ou online P2P sem servidor.',
    back: 'Voltar',
    close: 'Fechar',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    copy: 'Copiar',
    copiado: 'Copiado!',
    loading: 'Carregando...',
    error: 'Erro',
    warning: 'Aviso',
    success: 'Sucesso',
    info: 'Informação',
    focusMode: 'Focar na partida',
    exitFocusMode: 'Sair do foco',
    inverterVisao: 'Inverter visão do tabuleiro (brancas/pretas embaixo)',
    inverterVisaoCurto: 'Inverter',
    aproximar: 'Aproximar',
    afastar: 'Afastar',
    resetarZoom: 'Enquadrar tabuleiro',
    zoomLabel: 'Zoom do tabuleiro',
    minimizar: 'Minimizar/expandir',
    chat: 'Chat',

    // ---------- Header / seletores ----------
    tutorial: 'Tutorial',
    languageLabel: 'Idioma',
    temaLabel: 'Tema',
    temaClaro: 'Claro',
    temaMarrom: 'Marrom',
    temaEscuro: 'Escuro',
    boardStyleLabel: 'Tipo de tabuleiro',
    boardClassico: 'Clássico 2D',
    boardClassicoDesc: 'Peças nítidas',
    board25d: '2.5D',
    board25dDesc: 'Relevo e sombra',
    board3d: '3D realista',
    board3dDesc: 'WebGL',
    boardHintClassico: 'Leve e nítido',
    boardNoteClassico: 'Peças SVG de Cburnett (CC BY-SA); nítidas em qualquer aparelho.',
    boardHint25d: 'Volume sem WebGL',
    boardNote25d: 'Peças de Cburnett com sombra e extrusão; leve como o 2D.',
    boardHint3d: 'Luz e sombra reais',
    boardNote3d: 'Usa WebGL. Se o aparelho não suportar, o tabuleiro 2.5D é usado automaticamente.',
    webglIndisponivel: 'WebGL indisponível neste aparelho. Usando o tabuleiro 2.5D.',

    // ---------- Modos ----------
    soloTitle: 'Solo vs IA',
    soloDesc: 'Stockfish no navegador com 20 níveis de dificuldade.',
    localTitle: 'Jogo local',
    localDesc: 'Dois jogadores alternando lances no mesmo tabuleiro (hotseat).',
    remoteTitle: 'Jogo online',
    remoteDesc: 'WebRTC P2P — link de convite e chat direto, sem servidor.',
    badgeOffline: 'Offline',
    badgeOnline: 'Online P2P',

    // ---------- Configuração ----------
    cfgSolo: 'Configurar Partida Solo',
    cfgLocal: 'Jogo local (Hotseat)',
    cfgRemote: 'Jogo online — WebRTC P2P',
    cfgLocalDesc: 'Vocês alternam lances no mesmo tabuleiro. Clique para começar.',
    playWhite: 'Jogar com as peças brancas',
    startSolo: 'Iniciar Partida',
    startLocal: 'Começar Partida',
    createRoom: 'Criar Partida',
    joinRoom: 'Entrar em uma Sala',
    seuNome: 'Seu nome',
    nomeBrancas: 'Nome (Brancas)',
    nomePretas: 'Nome (Pretas)',
    codigoSalaPlaceholder: 'Código da sala (opcional)',
    eloLabel: 'Nível {nivel} · Elo ~{elo}',
    colorLabel: 'Cores',
    colorWhite: 'Brancas',
    colorWhiteDesc: 'Você fica com as brancas',
    colorBlack: 'Pretas',
    colorBlackDesc: 'Você fica com as pretas',
    colorRandom: 'Sortear',
    colorRandomDesc: 'Cor definida ao criar',

    // ---------- Rodapé / apoio ----------
    footerNote: 'Sem cadastro · Roda 100% no navegador',
    supportBtn: 'Apoiar o projeto (Pix)',
    supportTitle: 'Apoie o Xadrez P2P',
    supportDesc: 'Se você gosta do projeto, considere um café via Pix Copia e Cola:',
    pixCopiado: 'Código Pix copiado!',

    // ---------- Partida ----------
    gameTitle: 'Partida',
    historyTitle: 'Lances',
    chatTitle: 'Chat',
    logTitle: 'Registro',
    copyLog: 'Copiar',
    clearLog: 'Limpar',
    logEmpty: 'Sem eventos.',
    logCopied: 'Registro copiado!',
    logCleared: 'Registro limpo.',
    chatPlaceholder: 'Mensagem...',
    chatSend: 'Enviar',
    shareBtn: 'Compartilhar',
    leaveBtn: 'Sair',
    desfazer: 'Desfazer',
    nadaParaDesfazer: 'Não há jogada sua para desfazer.',
    latencyLabel: 'Ping',
    iaPensando: 'IA pensando...',
    profundidade: 'Prof. {depth} · Aval. {score}',

    suaVez: 'Sua vez!',
    vezAdversario: 'Vez do adversário',
    vezBrancas: 'Vez das Brancas',
    vezPretas: 'Vez das Pretas',
    vezCpu: 'Vez da CPU',
    vezDe: 'Vez de {nome}',
    jogador1: 'Jogador 1',
    jogador2: 'Jogador 2',
    xeque: 'XEQUE!',
    fimDeJogo: 'Fim de jogo',
    jogarNovamente: 'Jogar novamente',
    aguardando: 'Aguardando...',
    voce: 'Você',
    ia: 'IA',
    adversario: 'Adversário',
    brancas: 'Brancas',
    pretas: 'Pretas',
    nivelCurto: 'Nível {nivel}',
    sorteandoInicio: 'Sorteando quem começa…',
    quemComeca: 'Quem começa!',
    comecaBrancas: 'Peças brancas começam!',
    comecaPretas: 'Peças pretas começam!',
    voceComeca: 'Você começa!',
    iaComeca: 'A CPU começa!',
    ilimitado: 'ilimitado',
    capturadasLabel: 'Capturadas:',
    naoSuaVez: 'Não é sua vez',

    xequeMate: 'Xeque-mate! {vencedor} venceu.',
    afogamento: 'Afogamento! Empate.',
    empate: 'Empate!',
    empateRepeticao: 'Empate por repetição de posição.',
    empateCinquentaLances: 'Empate pela regra dos 50 lances.',
    empateMaterial: 'Empate por material insuficiente.',
    desistencia: '{vencedor} venceu por desistência.',

    // ---------- Remoto ----------
    criandoSala: 'Criando sala...',
    conectandoSala: 'Conectando à sala...',
    salaCriada: 'Sala criada! Compartilhe o link:',
    conectado: 'Conectado!',
    linkCopiado: 'Link copiado!',
    nomeObrigatorio: 'Digite seu nome',
    codigoInvalido: 'Código inválido (mínimo 4 caracteres)',
    erroConectar: 'Erro ao conectar: {msg}',
    adversarioSaiu: 'O adversário saiu da sala',
    adversarioDesistiu: 'O adversário desistiu. Você venceu!',
    falhaConexao: 'Falha de conexão com {nome}',
    relayIndisponivel: 'Servidor de sinalização indisponível. Reconectando...',
    erroGenerico: 'Erro: {msg}',
    empateOferecido: 'Empate oferecido',
    oponenteOfereceuEmpate: 'O adversário ofereceu empate. Aceita?',
    empateAceito: 'Empate aceito!',
    empateRecusado: 'Empate recusado',
    revanche: 'Revanche',
    revancheOferecida: 'O adversário quer jogar novamente. Aceita?',
    revancheRecusada: 'Revanche recusada',
    novaPartidaIniciada: 'Nova partida iniciada!',
    salaAguardando: 'Sala {codigo} · aguardando adversário',

    // ---------- Entrar na Sala ----------
    joinRoom: 'Entrar na Sala',
    joinTitle: 'Entrar na Partida',
    joinSubtitle: 'Você foi convidado para uma partida. Digite seu nome para entrar.',
    roomCodeLabel: 'Código da sala',
    joinBtn: 'Entrar na Sala',
    joinHint: 'Sem cadastro · Conexão direta P2P',

    // ---------- Compartilhar ----------
    shareTitle: 'Compartilhar Sala',
    shareDesc: 'Envie o link ou escaneie o QR Code para conectar outro jogador diretamente.',
    copyLink: 'Copiar Link',

    // ---------- Tutorial ----------
    tutBasico: 'Básico',
    tutEspeciais: 'Especiais',
    tutXeque: 'Xeque/Mate',
    tutEstrategia: 'Estratégia',
    tutPratica: 'Prática',
    prev: 'Anterior',
    next: 'Próximo',
    verify: 'Verificar',
    finish: 'Concluir',
    passoDe: 'Passo {atual} de {total}',
    objetivoPratica: 'Objetivo: {objetivo}',
    correto: '✅ Correto!',
    tenteNovamente: '❌ Tente novamente. {objetivo}',
    licaoConcluida: '🎉 Lição concluída!',

    // ---------- Lições: Básico ----------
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
    licaoCavaloExplicacao: 'Cavalos movem-se em "L": 2 casas numa direção + 1 perpendicular. É a única peça que salta outras.',
    licaoCavaloObjetivo: 'Mova o cavalo de g1 para f3',
    licaoDamaTitulo: 'A Dama (Rainha)',
    licaoDamaExplicacao: 'A peça mais forte. Move-se como torre + bispo: linhas retas e diagonais.',
    licaoDamaObjetivo: 'Mova a dama de d1 para h5',
    licaoReiTitulo: 'O Rei',
    licaoReiExplicacao: 'Move-se 1 casa em qualquer direção. O objetivo do jogo é dar xeque-mate no rei adversário.',
    licaoReiObjetivo: 'Mova o rei de e1 para e2',

    // ---------- Lições: Especiais ----------
    licaoRoquePequenoTitulo: 'Roque Pequeno (lado do rei)',
    licaoRoquePequenoExplicacao: 'O rei move 2 casas na direção da torre e a torre salta por cima. Requisitos: nem rei nem torre moveram, rei fora de xeque, casas intermediárias livres e não atacadas.',
    licaoRoquePequenoObjetivo: 'Faça o roque pequeno (e1-g1)',
    licaoRoqueGrandeTitulo: 'Roque Grande (lado da dama)',
    licaoRoqueGrandeExplicacao: 'Similar, mas o rei vai para c1 e a torre para d1. Mais casas precisam estar livres.',
    licaoRoqueGrandeObjetivo: 'Faça o roque grande (e1-c1)',
    licaoPromocaoTitulo: 'Promoção de Peão',
    licaoPromocaoExplicacao: 'Quando um peão chega à última fileira, ele vira outra peça (dama, torre, bispo ou cavalo). Quase sempre vira dama.',
    licaoPromocaoObjetivo: 'Promova o peão em e7 para dama',
    licaoEnPassantTitulo: 'Captura En Passant',
    licaoEnPassantExplicacao: 'O peão adversário avança 2 casas e passa ao lado do seu peão. Você pode capturá-lo como se tivesse avançado 1. Só vale no lance imediato.',
    licaoEnPassantObjetivo: 'Capture en passant em d6',

    // ---------- Lições: Xeque ----------
    licaoXequeSimplesTitulo: 'Xeque Simples',
    licaoXequeSimplesExplicacao: 'O rei está sob ataque. Ele deve sair do xeque: mover o rei, bloquear o ataque ou capturar a peça atacante.',
    licaoXequeSimplesObjetivo: 'Saia do xeque com o rei',
    licaoMateBasicoTitulo: 'Xeque-mate Básico (Dama + Rei)',
    licaoMateBasicoExplicacao: 'Dama na 7ª fileira + rei adversário na 8ª = mate. O rei não tem para onde ir.',
    licaoMateBasicoObjetivo: 'Dê xeque-mate movendo a dama para f8',
    licaoAfogamentoTitulo: 'Afogamento (Empate)',
    licaoAfogamentoExplicacao: 'Não é xeque, mas o jogador não tem nenhum lance legal. É empate!',
    licaoAfogamentoObjetivo: 'Observe: as pretas não têm lances — é empate!',

    // ---------- Lições: Estratégia ----------
    licaoCentroTitulo: 'Controle do Centro',
    licaoCentroExplicacao: 'As casas e4, d4, e5 e d5 formam o centro. Peões e peças no centro controlam mais casas.',
    licaoCentroObjetivo: 'Ocupe o centro com e4 ou d4',
    licaoDesenvolvimentoTitulo: 'Desenvolvimento Rápido',
    licaoDesenvolvimentoExplicacao: 'Tire cavalos e bispos das casas iniciais. Não mova a mesma peça duas vezes na abertura e não tire a dama cedo.',
    licaoDesenvolvimentoObjetivo: 'Desenvolva um cavalo para f3 ou c3',
    licaoSegurancaTitulo: 'Segurança do Rei — Roque Cedo',
    licaoSegurancaExplicacao: 'Faça o roque cedo (lances 5 a 10). Rei seguro atrás dos peões. Não avance peões na frente do rei sem necessidade.',
    licaoSegurancaObjetivo: 'Faça o roque pequeno',

    // ---------- Lições: Prática ----------
    licaoMateLoucoTitulo: 'Mate do Louco (2 lances)',
    licaoMateLoucoExplicacao: 'O xeque-mate mais rápido. As brancas jogam mal: 1. f3 e5 2. g4 Dh4#',
    licaoMateLoucoObjetivo: 'Tente evitar o mate do louco jogando bem',
    licaoMatePastorTitulo: 'Mate do Pastor (4 lances)',
    licaoMatePastorExplicacao: 'Ataque rápido em f7: 1. e4 e5 2. Bc4 Bc5 3. Qh5 Nf6?? 4. Qxf7#',
    licaoMatePastorObjetivo: 'Como pretas, defenda f7 corretamente (ex.: g6 ou Qe7)',

    // ---------- Promoção ----------
    promocaoTitulo: 'Promoção de Peão',
    pecaDama: 'Dama ♕',
    pecaTorre: 'Torre ♖',
    pecaBispo: 'Bispo ♗',
    pecaCavalo: 'Cavalo ♘'
  },

  en: {
    // ---------- General ----------
    appTitle: 'Chess P2P',
    headline: 'Choose how you want to play',
    subtitle: 'Play solo against AI, locally on one device, or online P2P with no server.',
    back: 'Back',
    close: 'Close',
    cancel: 'Cancel',
    confirm: 'Confirm',
    copy: 'Copy',
    copiado: 'Copied!',
    loading: 'Loading...',
    error: 'Error',
    warning: 'Warning',
    success: 'Success',
    info: 'Info',
    focusMode: 'Focus on match',
    exitFocusMode: 'Exit focus',
    inverterVisao: 'Flip board view (white/black at the bottom)',
    inverterVisaoCurto: 'Flip',
    aproximar: 'Zoom in',
    afastar: 'Zoom out',
    resetarZoom: 'Fit board',
    zoomLabel: 'Board zoom',
    minimizar: 'Collapse/expand',
    chat: 'Chat',

    // ---------- Header / selectors ----------
    tutorial: 'Tutorial',
    languageLabel: 'Language',
    temaLabel: 'Theme',
    temaClaro: 'Light',
    temaMarrom: 'Wood',
    temaEscuro: 'Dark',
    boardStyleLabel: 'Board style',
    boardClassico: 'Classic 2D',
    boardClassicoDesc: 'Crisp pieces',
    board25d: '2.5D',
    board25dDesc: 'Depth and shadow',
    board3d: 'Realistic 3D',
    board3dDesc: 'WebGL',
    boardHintClassico: 'Light and crisp',
    boardNoteClassico: 'Cburnett SVG pieces (CC BY-SA); crisp on any device.',
    boardHint25d: 'Depth without WebGL',
    boardNote25d: 'Cburnett pieces with shadow and extrusion; as light as 2D.',
    boardHint3d: 'Real light and shadow',
    boardNote3d: 'Uses WebGL. If the device cannot handle it, the 2.5D board is used automatically.',
    webglIndisponivel: 'WebGL unavailable on this device. Using the 2.5D board.',

    // ---------- Modes ----------
    soloTitle: 'Solo vs AI',
    soloDesc: 'In-browser Stockfish with 20 difficulty levels.',
    localTitle: 'Local game',
    localDesc: 'Two players taking turns on the same board (hotseat).',
    remoteTitle: 'Online game',
    remoteDesc: 'WebRTC P2P — invite link and direct chat, serverless.',
    badgeOffline: 'Offline',
    badgeOnline: 'Online P2P',

    // ---------- Configuration ----------
    cfgSolo: 'Configure Solo Match',
    cfgLocal: 'Local game (Hotseat)',
    cfgRemote: 'Online game — WebRTC P2P',
    cfgLocalDesc: 'Take turns on the same board. Click below to begin.',
    playWhite: 'Play as White',
    startSolo: 'Start Match',
    startLocal: 'Start Match',
    createRoom: 'Create Match',
    joinRoom: 'Join a Room',
    seuNome: 'Your name',
    codigoSalaPlaceholder: 'Room code (optional)',
    eloLabel: 'Level {nivel} · Elo ~{elo}',
    colorLabel: 'Colors',
    colorWhite: 'White',
    colorWhiteDesc: 'You play white',
    colorBlack: 'Black',
    colorBlackDesc: 'You play black',
    colorRandom: 'Random',
    colorRandomDesc: 'Chosen when created',

    // ---------- Footer / support ----------
    footerNote: 'No sign-up · Runs 100% in the browser',
    supportBtn: 'Support project (Pix)',
    supportTitle: 'Support Chess P2P',
    supportDesc: 'If you enjoy the project, consider buying a coffee via Pix:',
    pixCopiado: 'Pix code copied!',

    // ---------- Match ----------
    gameTitle: 'Match',
    historyTitle: 'Moves',
    chatTitle: 'Chat',
    logTitle: 'Log',
    copyLog: 'Copy',
    clearLog: 'Clear',
    logEmpty: 'No events.',
    logCopied: 'Log copied!',
    logCleared: 'Log cleared.',
    chatPlaceholder: 'Message...',
    chatSend: 'Send',
    shareBtn: 'Share',
    leaveBtn: 'Leave',
    desfazer: 'Undo',
    nadaParaDesfazer: 'There is no move of yours to undo.',
    latencyLabel: 'Ping',
    iaPensando: 'AI thinking...',
    profundidade: 'Depth {depth} · Eval {score}',

    suaVez: 'Your turn!',
    vezAdversario: "Opponent's turn",
    vezBrancas: "White's turn",
    vezPretas: "Black's turn",
    vezCpu: "CPU's turn",
    vezDe: '{name}\'s turn',
    jogador1: 'Player 1',
    jogador2: 'Player 2',
    xeque: 'CHECK!',
    fimDeJogo: 'Game over',
    jogarNovamente: 'Play again',
    aguardando: 'Waiting...',
    voce: 'You',
    ia: 'AI',
    adversario: 'Opponent',
    brancas: 'White',
    pretas: 'Black',
    nivelCurto: 'Level {nivel}',
    sorteandoInicio: 'Drawing who starts…',
    quemComeca: 'Who starts!',
    comecaBrancas: 'White starts!',
    comecaPretas: 'Black starts!',
    voceComeca: 'You start!',
    iaComeca: 'CPU starts!',
    ilimitado: 'unlimited',
    capturadasLabel: 'Captured:',
    naoSuaVez: 'Not your turn',

    xequeMate: 'Checkmate! {vencedor} won.',
    afogamento: 'Stalemate! Draw.',
    empate: 'Draw!',
    empateRepeticao: 'Draw by threefold repetition.',
    empateCinquentaLances: 'Draw by the fifty-move rule.',
    empateMaterial: 'Draw by insufficient material.',
    desistencia: '{vencedor} won by resignation.',

    // ---------- Remote ----------
    criandoSala: 'Creating room...',
    conectandoSala: 'Connecting to room...',
    salaCriada: 'Room created! Share the link:',
    conectado: 'Connected!',
    linkCopiado: 'Link copied!',
    nomeObrigatorio: 'Enter your name',
    codigoInvalido: 'Invalid code (at least 4 characters)',
    erroConectar: 'Connection error: {msg}',
    adversarioSaiu: 'Opponent left the room',
    adversarioDesistiu: 'Opponent resigned. You won!',
    falhaConexao: 'Connection failed with {nome}',
    relayIndisponivel: 'Signaling server unavailable. Reconnecting...',
    erroGenerico: 'Error: {msg}',
    empateOferecido: 'Draw offered',
    oponenteOfereceuEmpate: 'Opponent offered a draw. Accept?',
    empateAceito: 'Draw accepted!',
    empateRecusado: 'Draw declined',
    revanche: 'Rematch',
    revancheOferecida: 'Opponent wants a rematch. Accept?',
    revancheRecusada: 'Rematch declined',
    novaPartidaIniciada: 'New match started!',
    salaAguardando: 'Room {codigo} · waiting for opponent',

    // ---------- Join Room ----------
    joinRoom: 'Join Room',
    joinTitle: 'Join Match',
    joinSubtitle: 'You were invited to a match. Enter your name to join.',
    roomCodeLabel: 'Room code',
    joinBtn: 'Join Room',
    joinHint: 'No sign-up · Direct P2P connection',

    // ---------- Share ----------
    shareTitle: 'Share Room',
    shareDesc: 'Send the link or scan the QR Code to connect another player directly.',
    copyLink: 'Copy Link',

    // ---------- Tutorial ----------
    tutBasico: 'Basics',
    tutEspeciais: 'Specials',
    tutXeque: 'Check/Mate',
    tutEstrategia: 'Strategy',
    tutPratica: 'Practice',
    prev: 'Previous',
    next: 'Next',
    verify: 'Verify',
    finish: 'Finish',
    passoDe: 'Step {atual} of {total}',
    objetivoPratica: 'Goal: {objetivo}',
    correto: '✅ Correct!',
    tenteNovamente: '❌ Try again. {objetivo}',
    licaoConcluida: '🎉 Lesson completed!',

    // ---------- Lessons: Basics ----------
    licaoPeaoTitulo: 'The Pawn',
    licaoPeaoExplicacao: 'Pawns move one square forward. On their first move they can advance two. They capture diagonally.',
    licaoPeaoObjetivo: 'Move the pawn from e2 to e4',
    licaoTorreTitulo: 'The Rook',
    licaoTorreExplicacao: 'Rooks move in straight lines (horizontal/vertical) any number of squares. They cannot jump over pieces.',
    licaoTorreObjetivo: 'Move the rook from a1 to a4',
    licaoBispoTitulo: 'The Bishop',
    licaoBispoExplicacao: 'Bishops move diagonally. Each bishop always stays on squares of the same color.',
    licaoBispoObjetivo: 'Move the bishop from c1 to f4',
    licaoCavaloTitulo: 'The Knight',
    licaoCavaloExplicacao: 'Knights move in an "L": two squares one way plus one perpendicular. It is the only piece that jumps over others.',
    licaoCavaloObjetivo: 'Move the knight from g1 to f3',
    licaoDamaTitulo: 'The Queen',
    licaoDamaExplicacao: 'The strongest piece. Moves like rook + bishop: straight lines and diagonals.',
    licaoDamaObjetivo: 'Move the queen from d1 to h5',
    licaoReiTitulo: 'The King',
    licaoReiExplicacao: 'Moves one square in any direction. The goal of the game is to checkmate the enemy king.',
    licaoReiObjetivo: 'Move the king from e1 to e2',

    // ---------- Lessons: Specials ----------
    licaoRoquePequenoTitulo: 'Kingside Castling',
    licaoRoquePequenoExplicacao: 'The king moves two squares toward the rook and the rook jumps over it. Requirements: neither piece moved, king not in check, squares in between empty and not attacked.',
    licaoRoquePequenoObjetivo: 'Castle kingside (e1-g1)',
    licaoRoqueGrandeTitulo: 'Queenside Castling',
    licaoRoqueGrandeExplicacao: 'Similar, but the king goes to c1 and the rook to d1. More squares must be empty.',
    licaoRoqueGrandeObjetivo: 'Castle queenside (e1-c1)',
    licaoPromocaoTitulo: 'Pawn Promotion',
    licaoPromocaoExplicacao: 'When a pawn reaches the last rank it becomes another piece (queen, rook, bishop or knight). Almost always a queen.',
    licaoPromocaoObjetivo: 'Promote the pawn on e7 to a queen',
    licaoEnPassantTitulo: 'En Passant Capture',
    licaoEnPassantExplicacao: 'The enemy pawn advances two squares and lands beside your pawn. You may capture it as if it had moved one square. Only valid immediately.',
    licaoEnPassantObjetivo: 'Capture en passant on d6',

    // ---------- Lessons: Check ----------
    licaoXequeSimplesTitulo: 'Simple Check',
    licaoXequeSimplesExplicacao: 'The king is under attack. It must escape: move the king, block the attack or capture the attacking piece.',
    licaoXequeSimplesObjetivo: 'Get out of check with the king',
    licaoMateBasicoTitulo: 'Basic Checkmate (Queen + King)',
    licaoMateBasicoExplicacao: 'Queen on the 7th rank + enemy king on the 8th = mate. The king has nowhere to go.',
    licaoMateBasicoObjetivo: 'Checkmate by moving the queen to f8',
    licaoAfogamentoTitulo: 'Stalemate (Draw)',
    licaoAfogamentoExplicacao: 'Not check, but the player has no legal move. It is a draw!',
    licaoAfogamentoObjetivo: 'Watch: Black has no moves — it is a draw!',

    // ---------- Lessons: Strategy ----------
    licaoCentroTitulo: 'Center Control',
    licaoCentroExplicacao: 'Squares e4, d4, e5 and d5 form the center. Pawns and pieces in the center control more squares.',
    licaoCentroObjetivo: 'Occupy the center with e4 or d4',
    licaoDesenvolvimentoTitulo: 'Fast Development',
    licaoDesenvolvimentoExplicacao: 'Bring knights and bishops out of their starting squares. Do not move the same piece twice in the opening and do not bring the queen out early.',
    licaoDesenvolvimentoObjetivo: 'Develop a knight to f3 or c3',
    licaoSegurancaTitulo: 'King Safety — Castle Early',
    licaoSegurancaExplicacao: 'Castle early (moves 5 to 10). Keep the king safe behind the pawns. Do not push pawns in front of the king needlessly.',
    licaoSegurancaObjetivo: 'Castle kingside',

    // ---------- Lessons: Practice ----------
    licaoMateLoucoTitulo: "Fool's Mate (2 moves)",
    licaoMateLoucoExplicacao: "The fastest checkmate. White plays badly: 1. f3 e5 2. g4 Qh4#",
    licaoMateLoucoObjetivo: "Try to avoid Fool's Mate by playing well",
    licaoMatePastorTitulo: "Scholar's Mate (4 moves)",
    licaoMatePastorExplicacao: 'Quick attack on f7: 1. e4 e5 2. Bc4 Bc5 3. Qh5 Nf6?? 4. Qxf7#',
    licaoMatePastorObjetivo: 'As Black, defend f7 correctly (e.g. g6 or Qe7)',

    // ---------- Promotion ----------
    promocaoTitulo: 'Pawn Promotion',
    pecaDama: 'Queen ♕',
    pecaTorre: 'Rook ♖',
    pecaBispo: 'Bishop ♗',
    pecaCavalo: 'Knight ♘'
  }
};

// Tradução com interpolação {param} e fallback opcional.
export function t(key, params = {}, fallback = null) {
  const lang = i18n.getLanguage();
  const dict = translations[lang] || translations.pt;
  let text = dict[key] ?? translations.pt[key] ?? fallback ?? key;

  Object.entries(params).forEach(([name, value]) => {
    text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), value);
  });

  return text;
}

export const i18n = {
  currentLang: 'pt',
  listeners: new Set(),

  init() {
    const saved = localStorage.getItem('xadrez-p2p:lang');
    if (saved && translations[saved]) {
      this.currentLang = saved;
    } else {
      const navLang = navigator.language || navigator.userLanguage || 'pt';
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
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const params = {};
      const paramsAttr = el.getAttribute('data-i18n-params');
      if (paramsAttr) {
        try { Object.assign(params, JSON.parse(paramsAttr)); } catch { /* ignora */ }
      }
      const text = t(key, params);
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        if (el.type === 'submit' || el.type === 'button') el.value = text;
        else el.placeholder = text;
      } else {
        el.textContent = text;
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.getAttribute('data-i18n-title'));
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
  },

  subscribe(fn) { this.listeners.add(fn); },
  unsubscribe(fn) { this.listeners.delete(fn); },
  notify() { this.listeners.forEach((fn) => fn(this.currentLang)); },

  t(key, params) { return t(key, params); }
};

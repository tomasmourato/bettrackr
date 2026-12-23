// src/lib/i18n/pt.ts
// Dicionário português: a FONTE DE VERDADE das chaves. Todas as outras
// línguas são tipadas contra este ficheiro (ver en.ts): acrescentar uma chave
// aqui sem a traduzir lá é um erro de compilação, não um bug em produção.
//
// Convenção das chaves: "<área>.<subárea>.<nome>", em minúsculas/camelCase.
// Uma entrada é um texto simples ou um par singular/plural escolhido por
// `t(key, { n })`. Os marcadores `{nome}` são substituídos pelas variáveis
// passadas ao `t()`.

export type Plural = { one: string; other: string };
export type Entry = string | Plural;

export const PT = {
  // ----------------------------------------------------------------
  // Comum (usado em vários ecrãs)
  // ----------------------------------------------------------------
  "common.save": "Guardar",
  "common.cancel": "Cancelar",
  "common.yes": "Sim",
  "common.no": "Não",
  "common.loading": "A carregar...",
  "common.clear": "Limpar",
  "common.clearAll": "Limpar tudo",
  "common.confirm": "Confirmar",
  "common.edit": "Editar",
  "common.delete": "Apagar",
  "common.filters": "Filtros",
  "common.from": "De",
  "common.to": "Até",

  // ----------------------------------------------------------------
  // Estados de aposta (partilhados pelo painel e pelo histórico)
  // ----------------------------------------------------------------
  "status.won": "Ganha",
  "status.halfWon": "Meio ganha",
  "status.cashout": "Cashout",
  "status.void": "Anulada",
  "status.halfLost": "Meio perdida",
  "status.lost": "Perdida",
  "status.pending": "Pendente",
  "status.unsettled": "Por liquidar",
  "status.unsettledLong": "Por liquidar (pendente)",
  "status.unknown": "Desconhecido",
  "status.resolved": "Resolvidas",

  // ----------------------------------------------------------------
  // Vocabulário de apostas (fallbacks e etiquetas soltas)
  // ----------------------------------------------------------------
  "bet.multiple": "Múltipla",
  "bet.various": "Vários",
  "bet.otherBookmaker": "Outra",
  "bet.noDate": "Sem data",
  "bet.noData": "Sem dados",
  "bet.start": "Início",

  // ----------------------------------------------------------------
  // Filtros (painel + histórico)
  // ----------------------------------------------------------------
  "filters.bookmaker": "Casa de apostas",
  "filters.account": "Conta",
  "filters.sport": "Desporto",
  "filters.type": "Tipo",
  "filters.money": "Dinheiro",
  "filters.period": "Período",
  "filters.allFem": "Todas",
  "filters.allMasc": "Todos",
  "filters.allBookmakers": "Todas as casas",
  "filters.allAccounts": "Todas as contas",
  "filters.allSports": "Todos os desportos",
  "filters.noAccount": "Sem conta",
  "filters.noSport": "Sem desporto",
  "filters.anyType": "Qualquer tipo",
  "filters.allStatuses": "Todos os estados",
  "filters.status": "Estado",
  "filters.statusAria": "Filtrar por estado",
  "filters.type.single": "Simples",
  "filters.type.multiple": "Múltipla",
  "filters.money.all": "Dinheiro e freebet",
  "filters.money.real": "Dinheiro real",
  "filters.money.freebet": "Freebet",
  "filters.money.riskFree": "Sem risco",
  "filters.bookmakerAria": "Filtrar por casa de apostas",
  "filters.accountAria": "Filtrar por conta",
  "filters.sportAria": "Filtrar por desporto",
  "filters.typeAria": "Filtrar por tipo de aposta",
  "filters.moneyAria": "Filtrar por tipo de dinheiro",

  // ----------------------------------------------------------------
  // Períodos (chips do painel mobile)
  // ----------------------------------------------------------------
  "timeframe.all": "Todo o período",
  "timeframe.7days": "7 dias",
  "timeframe.30days": "30 dias",
  "timeframe.90days": "90 dias",
  "timeframe.thisMonth": "Este mês",
  "timeframe.thisYear": "Este ano",
  "timeframe.custom": "Personalizado",
  "timeframe.last7": "Últimos 7 dias",
  "timeframe.last30": "Últimos 30 dias",
  "timeframe.last90": "Últimos 90 dias",
  "timeframe.customRange": "Período personalizado",
  "timeframe.aria": "Filtrar por período",
  "timeframe.pickerAria": "Escolher período personalizado",
  "timeframe.rangeHint": "As datas inicial e final são incluídas.",
  "timeframe.startDate": "Data inicial",
  "timeframe.endDate": "Data final",
  "timeframe.datePlaceholder": "dd/mm/aaaa",
  "timeframe.prevMonth": "Mês anterior",
  "timeframe.nextMonth": "Mês seguinte",

  // ----------------------------------------------------------------
  // Autenticação (ecrã de login/registo)
  // ----------------------------------------------------------------
  "auth.login": "Entrar",
  "auth.signup": "Criar conta",
  "auth.usernamePlaceholder": "o_teu_username",
  "auth.emailPlaceholder": "tu@exemplo.com",
  "auth.password": "Password",
  "auth.passwordHint": "Mínimo 8 caracteres.",
  "auth.loading": "Aguarda...",
  "auth.noAccount": "Ainda não tens conta?",
  "auth.register": "Regista-te",
  "auth.hasAccount": "Já tens conta?",
  "auth.signin": "Inicia sessão",
  "auth.genericError": "Ocorreu um erro. Tenta novamente.",

  // ----------------------------------------------------------------
  // Ecrã de erro (ErrorBoundary)
  // ----------------------------------------------------------------
  "error.title": "Algo correu mal",
  "error.desc":
    "A página não conseguiu carregar. Tenta recarregar; se persistir, o detalhe abaixo ajuda-nos a corrigir.",
  "error.reload": "Recarregar",

  // ----------------------------------------------------------------
  // Social (Social desktop + MobileSocial)
  // ----------------------------------------------------------------
  "social.title": "Social",
  "social.subtitle": "Adiciona amigos para verem as estatísticas e apostas uns dos outros.",
  "social.addFriend": "Adicionar amigo",
  "social.searchPlaceholder": "Procurar por username...",
  "social.searchPlaceholderMobile": "Procurar utilizadores...",
  "social.searching": "A procurar...",
  "social.noUsers": "Nenhum utilizador encontrado.",
  "social.results": "Resultados",
  "social.friends": "Amigos",
  "social.friendsCount": "Amigos ({n})",
  "social.pending": "Pendente",
  "social.askedYou": "Pediu-te",
  "social.respondBelow": "Respondei ao pedido ↓",
  "social.add": "Adicionar",
  "social.incoming": "Pedidos recebidos",
  "social.outgoing": "Pedidos enviados",
  "social.sent": "Enviados",
  "social.noPending": "Sem pedidos pendentes.",
  "social.noFriends": "Ainda não tens amigos. Procura por username acima.",
  "social.noFriendsMobile": "Ainda não tens amigos adicionados.",
  "social.noFriendsHint": "Procura utilizadores acima para enviar pedidos.",
  "social.viewStats": "Ver estatísticas e apostas →",
  "social.removeFriend": "Remover amigo",
  "social.removeFriendQ": "Remover amigo?",
  "social.removeFriendDesc":
    "Deixarás de ver as estatísticas de {username} e ele deixará de ver as tuas.",
  "social.remove": "Remover",
  "social.back": "Voltar",
  "social.friendProfile": "Perfil de amigo",
  "social.loadingStats": "A carregar as estatísticas de {username}...",
  "social.friendBets": "Apostas de {username}",
  "social.recentBets": "As 50 apostas mais recentes ({total} no total)",
  "social.recentBetsMobile": "Apostas recentes ({total} no total)",
  "social.noFriendBets": "Este amigo ainda não registou apostas.",
  "social.waitingReply": "À espera de resposta",
  "social.friendsSince": "Amigos desde {date}",
  "social.accept": "Aceitar",
  "social.decline": "Recusar",
  "social.acceptAria": "Aceitar {username}",
  "social.declineAria": "Recusar {username}",
  "social.addAria": "Adicionar {username}",
  "social.cancelRequestAria": "Cancelar pedido a {username}",
  "social.nowFriends": "Agora és amigo de {username}.",
  "social.requestSent": "Pedido enviado a {username}.",
  "social.accepted": "Aceitaste o pedido de {username}.",
  "social.removed": "{username} removido dos amigos.",
  "social.table.event": "Evento",

  // ----------------------------------------------------------------
  // Navegação / shell
  // ----------------------------------------------------------------
  "nav.overview": "Visão Geral",
  "nav.bets": "Meus Boletins",
  "nav.import": "Importar com IA",
  "nav.insights": "AI Insights",
  "footer.insights": "Dicas",
  "nav.social": "Social",
  "nav.settings": "Configurações",
  "nav.logout": "Sair",
  "nav.install": "Instalar",
  "footer.panel": "Painel",
  "footer.bets": "Boletins",
  "footer.ai": "IA",
  "footer.social": "Social",
  "footer.settings": "Ajustes",
  "app.loadingBets": "A carregar apostas...",
  "app.brandTagline": "Gestão de Apostas",

  // ----------------------------------------------------------------
  // Painel lateral de conta
  // ----------------------------------------------------------------
  "account.title": "A minha conta",
  "account.open": "Abrir painel de conta",
  "account.close": "Fechar painel de conta",
  "account.username": "Username",
  "account.email": "Email",
  "account.userId": "ID de utilizador",
  "account.memberSince": "Membro desde",
  "account.copyId": "Copiar ID",
  "account.copied": "Copiado!",
  "account.logout": "Terminar sessão",
  "account.logoutHint":
    "Termina a sessão neste dispositivo. As tuas apostas ficam guardadas na conta.",
  "account.loadError": "Não foi possível atualizar os dados da conta.",

  // ----------------------------------------------------------------
  // Histórico de apostas (BetsManager desktop + MobileBets)
  // ----------------------------------------------------------------
  "bets.searchPlaceholder": "Pesquisar equipa, mercado ou notas...",
  "bets.countOf": "{shown} de {total} apostas",
  "bets.new": "Registar aposta",
  "bets.empty": "Nenhuma aposta encontrada com os filtros selecionados.",
  "bets.addNew": "Adicionar nova aposta",

  // Seleção múltipla e ações em massa
  "bets.selectMultiple": "Selecionar várias",
  "bets.cancelSelection": "Cancelar seleção",
  "bets.deselectFiltered": "Desmarcar filtradas",
  "bets.selectFiltered": "Selecionar filtradas ({n})",
  "bets.selectedSuffix": { one: "aposta selecionada", other: "apostas selecionadas" },
  "bets.deleteConfirm": { one: "Apagar {n} aposta?", other: "Apagar {n} apostas?" },
  "bets.cancelDeleteAria": "Cancelar eliminação",
  "bets.restore": "Repor",
  "bets.ignore": "Ignorar",
  "bets.duplicate": "Duplicar",

  "bets.bulkEdit.title": {
    one: "Editar {n} aposta, só campos comuns",
    other: "Editar {n} apostas, só campos comuns",
  },
  "bets.bulkEdit.close": "Fechar edição em massa",
  "bets.bulkEdit.hint":
    "Só os campos que alterares são aplicados. O montante, a odd e as seleções de cada aposta ficam intactos.",
  "bets.bulkEdit.sport": "Desporto (vazio = manter)",
  "bets.bulkEdit.keep": "Manter",
  "bets.bulkEdit.keepStatus": "Manter estado",
  "bets.bulkEdit.keepBookmaker": "Manter casa",
  "bets.bulkEdit.keepAccount": "Manter conta",
  "bets.bulkEdit.keepMoney": "Manter tipo",
  "bets.bulkEdit.note": "Acrescentar nota (opcional)",
  "bets.bulkEdit.notePlaceholder": "Fica anexada às notas de cada aposta selecionada",
  "bets.bulkEdit.apply": "Aplicar a {n}",
  "bets.bulkIgnore.title": {
    one: "Ignorar {n} aposta, fora das estatísticas",
    other: "Ignorar {n} apostas, fora das estatísticas",
  },
  "bets.bulkIgnore.close": "Fechar ignorar em massa",
  "bets.bulkIgnore.reason": "Motivo (opcional, aplicado a todas)",
  "bets.bulkIgnore.reasonPlaceholder": "Ex.: apostas de teste, erro de registo...",
  "bets.bulkIgnore.confirm": "Ignorar {n}",

  // Ordenação
  "bets.sort.date": "Data",
  "bets.sort.stake": "Stake",
  "bets.sort.odd": "Odd",
  "bets.sort.profit": "Lucro",
  "bets.sort.potential": "Potencial",
  "bets.sort.aria": "Ordenar por {label}",
  "bets.sort.ariaActive": "Ordenar por {label}, direção {direction}",
  "bets.sort.asc": "ascendente",
  "bets.sort.desc": "descendente",

  // Cartão de aposta
  "bets.cardAriaSelect": "Selecionar aposta de {date}",
  "bets.cardAriaView": "Ver detalhes da aposta de {date}",
  "bets.selectBet": "Selecionar aposta",
  "bets.ignored": "Ignorada",
  "bets.ignoredTitle": "Excluída das estatísticas",
  "bets.deleteQ": "Apagar?",
  "bets.confirmDelete": "Confirmar apagar",
  "bets.ignoreReasonPlaceholder": "Motivo (opcional)",
  "bets.ignoreReasonAria": "Motivo para ignorar a aposta",
  "bets.ignoreTitle": "Ignorar aposta (excluir das estatísticas)",
  "bets.duplicateTitle": "Duplicar aposta",
  "bets.editTitle": "Editar aposta",
  "bets.restoreTitle": "Repor aposta nas estatísticas",
  "bets.deleteTitle": "Apagar aposta",

  // Notas geradas ao duplicar
  "bets.duplicatedNote": "Aposta duplicada.",
  "bets.duplicatedPrefix": "[Duplicado] {notes}",

  // Detalhes da aposta
  "bets.details.title": "Detalhes da aposta",
  "bets.details.close": "Fechar detalhes da aposta",
  "bets.details.bookmaker": "Casa",
  "bets.details.dateTime": "Data e hora",
  "bets.details.origin": "Origem",
  "bets.details.money": "Dinheiro",
  "bets.details.stats": "Estatísticas",
  "bets.details.ignoredValue": "Ignorada (excluída)",
  "bets.details.financial": "Resumo financeiro",
  "bets.details.selections": "Seleções do boletim",
  "bets.details.selectionN": "Seleção {n}",
  "bets.details.noEvent": "Evento indisponível",
  "bets.details.noSelections": "Esta aposta não tem seleções guardadas.",
  "bets.details.notes": "Notas",
  "bets.details.comment": "Comentário",
  "bets.details.tags": "Etiquetas",

  // Campos partilhados (detalhes + formulário)
  "bets.field.stake": "Stake",
  "bets.field.totalOdd": "Odd total",
  "bets.field.potential": "Potencial",
  "bets.field.return": "Retorno",
  "bets.field.netProfit": "Lucro líquido",
  "bets.field.market": "Mercado",
  "bets.field.choice": "Escolha",
  "bets.field.odd": "Odd",
  "bets.field.moneyType": "Tipo de dinheiro",

  // Formulário de registo/edição
  "bets.form.editTitle": "Editar registo de aposta",
  "bets.form.newTitle": "Registar nova aposta",
  "bets.form.type": "Tipo de aposta",
  "bets.form.settleStatus": "Estado de liquidação",
  "bets.form.cashoutValue": "Valor do cashout ({currency})",
  "bets.form.cashoutHint":
    "Montante efetivamente recebido ao fazer cashout (independente do resultado).",
  "bets.form.otherBookmaker": "Outra (escrever...)",
  "bets.form.which": "Qual?",
  "bets.form.whichPlaceholder": "Ex: Betfair, Betclic.fr",
  "bets.form.dateTime": "Data / hora",
  "bets.form.moneyKind": "Tipo de aposta",
  "bets.form.normal": "Normal",
  "bets.form.normalHint": "Stake real",
  "bets.form.freebetHint": "Aposta grátis",
  "bets.form.riskFreeHint": "Stake real, derrota devolvida",
  "bets.form.freebetType": "Tipo de freebet",
  "bets.form.snr": "Stake não devolvida, SNR (ganho = (odd−1)×stake)",
  "bets.form.sr": "Stake devolvida, SR (ganho = odd×stake)",
  "bets.form.freebetDefault":
    "Predefinido pela casa ({bookmaker}). SNR é o padrão da indústria; a Betclic e a Betano usam SR.",
  "bets.form.riskFreeInfo":
    "Aposta sem risco: a stake é dinheiro real e conta para o lucro como uma aposta normal. Se ganhar, o lucro é normal; se perder, perde a stake. Regista a freebet devolvida como uma aposta à parte quando a usares.",
  "bets.form.stake": "Valor da aposta (stake)",
  "bets.form.notes": "Notas adicionais (opcional)",
  "bets.form.notesPlaceholder": "Ex: Segui tipster X, jogo crucial",
  "bets.form.selections": "Seleções do bilhete ({n})",
  "bets.form.addSelection": "Adicionar seleção",
  "bets.form.event": "Evento / jogo",
  "bets.form.eventPlaceholder": "Ex: Benfica vs Porto",
  "bets.form.marketPlaceholder": "Ex: Resultado final, total de golos",
  "bets.form.choiceLabel": "Escolha / prognóstico",
  "bets.form.choicePlaceholder": "Ex: Benfica, mais de 2.5",
  "bets.form.oddIndividual": "Odd individual",
  "bets.form.preview": "Simulação do boletim",
  "bets.form.totalOdd": "Odd total: ",
  "bets.form.potentialReturn": "Retorno potencial",
  "bets.form.settledReturn": "Retorno liquidado",
  "bets.form.settledReturnAria": "Retorno liquidado",
  "bets.form.save": "Guardar alterações",
  "bets.form.submit": "Registar aposta",
  "bets.error.stake": "Por favor insere uma stake válida.",
  "bets.error.bookmaker": "Por favor define a casa de apostas.",
  "bets.form.closingOddPlaceholder": "2.00",
  "bets.error.closingOdd": "A odd de fecho tem de ser maior que 1 (ou deixa-a em branco).",
  "bets.form.originalOddPlaceholder": "2.32",
  "bets.error.originalOdd": "A odd original tem de ser maior que 1 (ou deixa-a em branco).",
  "bets.error.selections":
    "Por favor preenche todos os campos das seleções com valores válidos (odds devem ser maiores que 1.0).",

  // ---- Específicos do ecrã mobile ----
  "bets.searchShort": "Pesquisar...",
  "bets.selectAria": "Selecionar apostas",
  "bets.day.today": "Hoje",
  "bets.day.yesterday": "Ontem",
  "bets.selectedShort": "sel.",
  "bets.emptyNoBets": "Ainda não registaste apostas.",
  "bets.emptyFiltered": "Nenhuma aposta corresponde aos filtros.",
  "bets.detailFallbackTitle": "Aposta",
  "bets.potentialShort": "Retorno pot.",
  "bets.detailAccount": "Conta {label}",
  "bets.detailIgnoredLine": "Ignorada, excluída das estatísticas",
  "bets.bulk.editAria": "Editar selecionadas",
  "bets.bulk.restoreAria": "Repor selecionadas",
  "bets.bulk.ignoreAria": "Ignorar selecionadas",
  "bets.bulk.duplicateAria": "Duplicar selecionadas",
  "bets.bulk.deleteAria": "Apagar selecionadas",

  "bets.ignoreSheet.title": "Ignorar aposta?",
  "bets.ignoreSheet.desc":
    "A aposta em {event} deixa de contar para as estatísticas e gráficos. Continua na lista e podes repô-la quando quiseres.",
  "bets.ignoreSheet.reasonPlaceholder": "Ex.: aposta de teste, erro de registo...",
  "bets.deleteSheet.title": "Apagar aposta?",
  "bets.deleteSheet.desc": "A aposta em {event} será apagada definitivamente.",
  "bets.bulkDelete.title": "Apagar {n} apostas?",
  "bets.bulkDelete.desc": "As {n} apostas selecionadas serão apagadas definitivamente.",
  "bets.bulkDelete.confirm": "Apagar {n}",
  "bets.bulkIgnore.sheetTitle": "Ignorar {n} apostas?",
  "bets.bulkIgnore.desc":
    "As selecionadas deixam de contar para as estatísticas e gráficos. Continuam na lista e podes repô-las quando quiseres.",
  "bets.bulkEdit.sheetTitle": "Editar {n} apostas",
  "bets.bulkEdit.applyN": { one: "Aplicar a {n} aposta", other: "Aplicar a {n} apostas" },
  "bets.bulkEdit.pickField": "Escolhe pelo menos um campo para alterar",
  "bets.filtersSheet.title": "Filtros e ordenação",
  "bets.sortBy": "Ordenar por",
  "bets.direction": "Direção",
  "bets.directionDesc": "Descendente",
  "bets.directionAsc": "Ascendente",

  "bets.form.cashoutReceived": "Valor recebido no cashout",
  "bets.form.settledOptional": "Retorno liquidado (opcional)",
  "bets.form.automatic": "Automático",
  "bets.form.bookmakerName": "Nome da casa",
  "bets.form.bookmakerNamePlaceholder": "Ex.: Bwin",
  "bets.form.accountOptional": "Conta (opcional)",
  "bets.form.selectionsShort": "Seleções",
  "bets.form.removeSelection": "Remover seleção",
  "bets.form.eventPlaceholderShort": "Evento (ex.: Benfica vs Porto)",
  "bets.form.choicePlaceholderShort": "Escolha",
  "bets.form.stakeCurrency": "Stake ({currency})",
  "bets.form.snrShort": "SNR (stake não devolvida)",
  "bets.form.srShort": "SR (stake devolvida)",
  "bets.form.notesOptional": "Notas (opcional)",
  "bets.form.notesPlaceholderShort": "Apontamentos sobre a aposta...",

  "bets.toast.updated": "Aposta atualizada",
  "bets.toast.added": "Aposta registada",
  "bets.toast.duplicated": "Aposta duplicada",
  "bets.toast.ignored": "Aposta ignorada, fora das estatísticas",
  "bets.toast.restored": "Aposta reposta nas estatísticas",
  "bets.toast.deleted": "Aposta apagada",
  "bets.toast.bulkUpdated": { one: "{n} aposta atualizada", other: "{n} apostas atualizadas" },
  "bets.toast.bulkIgnored": { one: "{n} aposta ignorada", other: "{n} apostas ignoradas" },
  "bets.toast.bulkRestored": { one: "{n} aposta reposta", other: "{n} apostas repostas" },
  "bets.toast.bulkDuplicated": { one: "{n} aposta duplicada", other: "{n} apostas duplicadas" },
  "bets.toast.bulkPartial":
    "{done} de {total} apostas alteradas. As que falharam continuam selecionadas.",
  "bets.toast.bulkDeleted": { one: "{n} aposta apagada", other: "{n} apostas apagadas" },

  // ----------------------------------------------------------------
  // Resumo financeiro das apostas filtradas (FilteredBetsSummary)
  // ----------------------------------------------------------------
  "summary.aria": "Resumo financeiro das apostas filtradas",
  "summary.pending": "(+{amount} por liquidar)",
  "summary.totalStaked": "Total apostado",
  "summary.totalReturned": "Total recebido",
  "summary.netResult": "Resultado líquido",
  "summary.betsCounted": "Apostas consideradas",
  "summary.freebetAria": "Explicar montante de freebet",
  "summary.freebetTooltip": "Valor utilizado em freebets",

  // ----------------------------------------------------------------
  // Painel (Dashboard desktop + MobileDashboard)
  // ----------------------------------------------------------------
  "dashboard.betsOf": "{shown} de {total} apostas",
  "dashboard.empty": "Sem apostas para os filtros escolhidos.",
  "dashboard.noRecords": "Sem registos.",
  "dashboard.viewBets": { one: "Ver {n} aposta", other: "Ver {n} apostas" },

  // Cartões KPI
  "dashboard.netProfit": "Lucro líquido",
  "dashboard.return": "Retorno",
  "dashboard.roi": "ROI / Yield",
  "dashboard.volume": "Volume",
  "dashboard.totalVolume": "Volume total",
  "dashboard.efficiency": "Eficiência",
  "dashboard.winRate": "Taxa de acerto",
  "dashboard.totalBets": "Total de apostas",
  "dashboard.registered": "registadas",
  "dashboard.active": "Ativas",
  "dashboard.statWon": "{n} ganhas",
  "dashboard.statResolved": "{n} resolvidas",
  "dashboard.statPending": "{n} pendentes",

  // Gráfico de evolução
  "dashboard.evolution.title": "Evolução do lucro líquido",
  "dashboard.evolution.desc": "Evolução acumulada ao longo das apostas resolvidas",
  "dashboard.cumulativeProfit": "Lucro acumulado",
  "dashboard.profit": "Lucro",
  "dashboard.evolution.tooltip": "Aposta #{index} ({date}) - {event}",

  // Distribuição de resultados
  "dashboard.statusDistribution.title": "Distribuição de resultados",
  "dashboard.statusDistribution.desc": "Percentagem por estado de aposta",
  "dashboard.resolved": "Resolvidas",
  "dashboard.resolvedDrill": "Ver apostas resolvidas no histórico",
  "dashboard.viewBetsFor": "Ver apostas: {name}",
  "dashboard.betsTooltip": "{n} apostas",
  "dashboard.noResults": "Nenhum resultado registado ainda.",

  // Desempenho mensal
  "dashboard.monthly.title": "Desempenho mensal",
  "dashboard.monthly.desc": "Lucro líquido dentro do período selecionado",
  "dashboard.monthly.tooltip": "{month}: {bets} apostas | Volume: {volume}",
  "dashboard.monthlyProfit": "Lucro por mês",

  // Desempenho por casa
  "dashboard.bookmakers.title": "Desempenho por casa de apostas",
  "dashboard.bookmakers.titleShort": "Desempenho por casa",
  "dashboard.bookmakers.desc": "Análise de rentabilidade e volume por operador",
  "dashboard.bookmakers.subtitle": "{n} apostas · Volume {volume}",
  "dashboard.table.operator": "Operador",
  "dashboard.table.bets": "Apostas",

  // Análise de freebets
  "dashboard.freebets.title": "Análise de freebets",
  "dashboard.freebets.desc": "Estatísticas de desempenho das apostas com freebet",
  "dashboard.freebets.count": "Freebets registadas",
  "dashboard.freebets.invested": "Total investido (freebet)",
  "dashboard.freebets.profit": "Lucro líquido gerado",
  "dashboard.freebets.winRate": "Taxa de acerto (freebets)",
  "dashboard.freebets.resolvedRatio": "Resolvidas / total",
  "dashboard.freebets.ofTotal": "{resolved} de {total}",

  // Insights
  "dashboard.insights.title": "Insights",
  "dashboard.insights.bestBookmaker": "Operador mais rentável",
  "dashboard.insights.bestBookmakerHint": "Onde fazes mais dinheiro",
  "dashboard.insights.notEnoughData": "Sem dados suficientes",
  "dashboard.insights.avgOdd": "Odd média das apostas ganhas",
  "dashboard.insights.avgOddShort": "Odd média das ganhas",
  "dashboard.insights.avgOddHint": "Nível médio de risco vitorioso",
  "dashboard.insights.biggestWin": "Maior lucro individual",
  "dashboard.insights.biggestWinHint": "O teu boletim de maior sucesso",
  "dashboard.insights.noWin": "Nenhum prémio ganho.",

  // ----------------------------------------------------------------
  // Importador por imagem (ScreenshotImporter + MobileImport)
  // ----------------------------------------------------------------
  "import.title": "Importador inteligente de apostas",
  "import.subtitle":
    "Tira um screenshot ao teu boletim na Betano, Betclic ou Placard, cola-o com Ctrl+V ou faz o upload e o Gemini AI extrai as seleções, odds, stake, casa de apostas, estado e freebet por ti.",
  "import.poweredBy": "Powered by",
  "import.dropTitle": "Arrasta o screenshot para aqui",
  "import.dropHint": "Ou clica para pesquisar nos teus ficheiros",
  "import.pasteHint": "Podes colar diretamente com",
  "import.fileTypes": "PNG, JPG ou WEBP até 3MB",
  "import.fileTypesShort": "Máx. 3MB · PNG, JPG, WEBP",
  "import.analyzing": "O Gemini está a analisar o teu boletim...",
  "import.analyzingHint":
    "Falta muito pouco. O processamento com visão computacional demora cerca de 5-10 segundos.",
  "import.step.upload": "A carregar imagem e a otimizar para envio...",
  "import.step.connect": "A estabelecer ligação com os serviços do Gemini AI...",
  "import.step.extract": "A analisar layout e a extrair seleções do boletim de apostas...",
  "import.error.notImage": "Por favor, seleciona apenas ficheiros de imagem (PNG, JPG, WEBP).",
  "import.error.tooLarge":
    "A imagem excede 3MB. Recorta o screenshot ou reduz a resolução e tenta novamente.",
  "import.error.tooLargeMobile": "A imagem excede 3MB. Tira a foto mais próxima do boletim.",
  "import.error.noData": "Não foi possível extrair os dados da imagem.",
  "import.error.noBets": "Nenhum boletim de apostas foi detetado na imagem.",
  "import.error.generic": "Ocorreu um erro ao comunicar com a IA do Gemini.",
  "import.error.stake": "Por favor insira uma stake válida.",
  "import.error.selections":
    "Por favor confirma todas as seleções. Os valores devem ser válidos e as odds superiores a 1.0.",
  "import.aiNote": "Importado automaticamente via Inteligência Artificial.",
  "import.aiChip": "IA",
  "import.aiChipTitle": "Preenchido automaticamente pela IA, confirma antes de gravar",
  "import.screenshotTitle": "Screenshot fornecido",
  "import.remove": "Remover",
  "import.screenshotAlt": "Screenshot do boletim",
  "import.screenshotAltMobile": "Screenshot analisado",
  "import.confirmRequired": "Confirmação obrigatória",
  "import.confirmRequiredDesc":
    "A IA detetou os dados do teu boletim, incluindo a casa de apostas, o estado da aposta e se foi usada uma freebet. Verifica e corrige qualquer imprecisão nas caixas ao lado antes de confirmar a gravação definitiva.",
  "import.validate": "Validar dados extraídos",
  "import.slipOf": "Boletim {index} de {total}",
  "import.skip": "Saltar",
  "import.success": "Sucesso",
  "import.otherBookmaker": "Outra ({name})",
  "import.status.wonLong": "Ganha (liquidar total)",
  "import.status.lostLong": "Perdida (liquidar perda)",
  "import.status.voidLong": "Anulada (reembolsar)",
  "import.freebetQ": "Esta aposta usa saldo de Freebet?",
  "import.snr": "Stake não devolvida, SNR",
  "import.sr": "Stake devolvida, SR (Betclic)",
  "import.detectedSelections": "Seleções detetadas ({n})",
  "import.detectedSelectionsShort": "Seleções detetadas",
  "import.marketDetected": "Mercado detetado",
  "import.registerDate": "Data de registo",
  "import.notes": "Notas adicionais",
  "import.validationResult": "Resultado da validação",
  "import.freebetNote": "Freebet: a stake não conta para o lucro",
  "import.saveNext": "Gravar e seguinte",
  "import.confirmSave": "Confirmar e gravar aposta",
  "import.confirmSaveShort": "Confirmar e gravar",
  "import.savedNext": "Aposta {n} gravada. A rever a próxima ({index}/{total})...",
  "import.savedNextShort": "Aposta {n} gravada. A rever {index}/{total}...",
  "import.savedOne": "Aposta importada e gravada com sucesso!",
  "import.savedMany": "{n} apostas importadas e gravadas com sucesso!",
  "import.savedOneMobile": "Aposta importada com sucesso!",
  "import.savedManyMobile": "{n} apostas importadas!",
  "import.mobileTitle": "Importar boletim por foto",
  "import.mobileSubtitle": "A IA lê o boletim e preenche a aposta por ti. Confirmas antes de gravar.",
  "import.takePhoto": "Tirar foto",
  "import.gallery": "Galeria",
  "import.chooseImage": "Escolher imagem",
  "import.confirmBet": "Confirmar aposta",
  "import.confirmBetN": "Confirmar aposta ({index}/{total})",
  "import.eventPlaceholder": "Evento",

  // ----------------------------------------------------------------
  // Extensão de browser (BetclicImport)
  // ----------------------------------------------------------------
  "ext.title": "Importar apostas",
  "ext.active": "Extensão ativa",
  "ext.desc":
    "Com a extensão de browser instalada, importas as tuas apostas da Betclic e da Betano com um clique, sem exportações manuais. Cada casa é lida da tua própria sessão.",
  "ext.searching": "A procurar a extensão...",
  "ext.account": "Conta {bookmaker}",
  "ext.importing": "A importar...",
  "ext.importAll": "Importar apostas de todas as casas",
  "ext.nothingNew": "Nada novo para importar.",
  "ext.nothingNewSkipped": "Nada novo para importar ({n} já existiam).",
  "ext.importFailed": "Falha na importação.",
  "ext.noResponse": "A extensão não respondeu. Reabre o histórico da Betclic ou da Betano.",
  "ext.beforeImport":
    "Antes de importar, abre betclic.pt e/ou a página principal de betano.pt. Mantém o separador principal do Betano aberto durante a importação.",
  "ext.reinstall": "Reinstalar ou instalar noutro dispositivo",
  "ext.notDetected": "Extensão não detetada. Instala-a uma vez para importares as apostas:",
  "ext.recheck": "Já instalei, verificar novamente",
  "ext.webstore": "Instalar da Chrome Web Store",
  "ext.download": "Descarregar extensão (.zip)",
  "ext.step1": "Descarrega e extrai o .zip e escolhe a pasta extraída que contém manifest.json.",
  "ext.step2": "Abre brave://extensions (ou chrome://extensions).",
  "ext.step3": "Ativa o Modo de programador (canto superior direito).",
  "ext.step4": "Clica em Carregar expandida e escolhe a pasta extension/.",
  "ext.step5": "Volta a esta página e usa verificar novamente.",
  "ext.securityNote":
    "Um site não pode instalar uma extensão automaticamente (segurança do browser), por isso a instalação é um passo único e manual.",
  "ext.unavailable": "indisponível",
  "ext.summary.imported": "{n} importadas",
  "ext.summary.updated": "{n} atualizadas",
  "ext.summary.skipped": "{n} já existentes",
  "ext.summary.unsupported": "{n} ignoradas",

  // ----------------------------------------------------------------
  // Passos de progresso da IA (useLoadingSteps)
  // ----------------------------------------------------------------
  "ai.step.readImage": "A ler o print do boletim...",
  "ai.step.readText": "A interpretar a descrição da aposta...",
  "ai.step.identify": "A identificar evento, mercado e odd...",
  "ai.step.form": "A pesquisar forma recente e confrontos diretos...",
  "ai.step.injuries": "A verificar lesões, castigos e onze provável...",
  "ai.step.odds": "A comparar as odds de mercado entre casas...",
  "ai.step.probability": "A estimar a probabilidade justa...",
  "ai.step.ev": "A calcular o Valor Esperado e o edge...",
  "ai.step.finishing": "Quase lá, a finalizar a análise...",
  "ai.picks.prepare": "A preparar a análise do dia...",
  "ai.picks.games": "A pesquisar os jogos de hoje...",
  "ai.picks.odds": "A recolher as odds aproximadas...",
  "ai.picks.form": "A avaliar forma, lesões e confrontos...",
  "ai.picks.select": "A selecionar os melhores picks...",
  "ai.picks.write": "A escrever as justificações...",
  "ai.picks.finishing": "Quase lá, a finalizar...",
  "ai.evalError": "Não foi possível avaliar a aposta.",

  // ----------------------------------------------------------------
  // AI Insights (AIInsights + MobileInsights)
  // ----------------------------------------------------------------
  "insights.margin": "margem {pct}%",
  "insights.marginHelp":
    "Quanto a casa cobra neste mercado. Quanto menor, melhor o preço - e a única vantagem que se mede sem ter de adivinhar melhor do que ela.",
  "insights.title": "AI Insights",
  "insights.picksTab": "Dicas de hoje",
  "insights.evaluateTab": "Avaliar aposta",
  "insights.refresh": "Atualizar",
  "insights.refreshAria": "Atualizar dicas",
  "insights.picksFor": "Dicas para {date}",
  "insights.picksForAt": "Dicas para {date} · geradas às {time}",
  "insights.picksSubtitle": "Dicas de picks para os jogos de hoje",
  "insights.evalSubtitle": "Cola um print e/ou descreve a aposta e a IA estima o Valor Esperado",
  "insights.disclaimer":
    "Conteúdo gerado por IA com pesquisa web. A probabilidade e o Valor Esperado são estimativas, podem conter erros e não garantem qualquer resultado. Nada disto é aconselhamento financeiro. Aposta apenas o que podes perder. +18 · jogo responsável.",
  "insights.picksHint":
    "Na primeira visita do dia a análise é gerada na hora e pode demorar até um minuto.",
  "insights.evalHint":
    "A IA pesquisa no Google e calcula o Valor Esperado e pode demorar até um minuto.",
  "insights.retry": "Tentar novamente",
  "insights.oddsNote":
    "As odds são aproximadas no momento da geração e mudam ao longo do dia, por isso confirma sempre na casa de apostas. Uma análise nova é gerada a cada dia.",
  "insights.oddsNoteShort":
    "As odds são aproximadas e mudam ao longo do dia, por isso confirma sempre na casa de apostas.",
  "insights.evalPlaceholder":
    "Descreve a aposta: evento, mercado, seleção, odd e casa. Ex.: Benfica vencer o Porto @2.10 na Betano. (podes também colar um print do boletim com Ctrl+V)",
  "insights.evalPlaceholderShort":
    "Descreve a aposta: evento, mercado, seleção, odd e casa. Ex.: Benfica vencer o Porto @2.10 na Betano. (podes também colar um print)",
  "insights.attachPrint": "Anexar print",
  "insights.swapPrint": "Trocar print",
  "insights.pasteWith": "ou cola com",
  "insights.evaluating": "A avaliar...",
  "insights.evaluate": "Avaliar aposta",
  "insights.printAlt": "Print da aposta",
  "insights.removeImage": "Remover imagem",
  "insights.expectedValue": "Valor Esperado",
  "insights.verdictLine": "{verdict}: EV {ev} por unidade apostada",
  "insights.metric.offeredOdd": "Odd oferecida",
  "insights.metric.offeredOddShort": "Odd oferec.",
  "insights.metric.fairOdd": "Odd justa",
  "insights.metric.edge": "Edge",
  "insights.metric.estProb": "Prob. estimada",
  "insights.metric.estProbShort": "Prob. est.",
  "insights.metric.marketProb": "Prob. mercado",
  "insights.metric.marketProbShort": "Prob. merc.",
  "insights.confidence": "Confiança",
  "insights.confidenceLevel": "Confiança {level}/5",
  "insights.kellyNote":
    "{pct}% do banco. Kelly é agressivo, por isso usa fração e nunca apostes mais do que podes perder.",
  "insights.error.notImage": "Seleciona um ficheiro de imagem (PNG, JPG, WEBP).",
  "insights.kellyNoteAmount":
    "{amount} ({pct}% do banco). Kelly é agressivo, por isso usa fração e nunca apostes mais do que podes perder.",
  "insights.kellyLabel": "Stake sugerida (½ Kelly):",
  "insights.verdictLineShort": "{verdict}: EV {ev} por unidade",
  "insights.error.tooLargePrint": "A imagem excede 3MB. Recorta o print e tenta novamente.",
  "insights.error.tooLargePhoto": "A imagem excede 3MB. Aproxima a foto do boletim.",
  "insights.elapsed": "{n}s decorridos",
  "insights.picksSubtitleShort": "Dicas para os jogos de hoje",
  "import.error.genericMobile": "Ocorreu um erro ao comunicar com a IA.",
  "import.error.notImageMobile": "Seleciona apenas ficheiros de imagem (PNG, JPG, WEBP).",
  "import.error.tooLargeCrop": "A imagem excede 3MB. Recorta o screenshot e tenta novamente.",
  "insights.legs": "Pernas da múltipla",
  "insights.userClv.market": {
    one: "O teu CLV neste mercado: {pct}% em 1 aposta.",
    other: "O teu CLV neste mercado: {pct}% em {n} apostas.",
  },
  "insights.userClv.sport": {
    one: "O teu CLV neste desporto: {pct}% em 1 aposta.",
    other: "O teu CLV neste desporto: {pct}% em {n} apostas.",
  },
  "insights.userClv.help":
    "O teu histórico em mercados como este - a odd que apanhaste contra a de fecho. É passado, não uma previsão sobre este jogo.",
  "insights.error.picks": "Não foi possível obter as dicas de hoje.",
  "insights.error.unexpected": "Ocorreu um erro inesperado.",

  // ----------------------------------------------------------------
  // Configurações: preferências gerais
  // ----------------------------------------------------------------
  "settings.general.title": "Preferências gerais",
  "settings.save": "Guardar preferências",
  "settings.saved": "Preferências guardadas",
  "settings.errors.invalidStake": "Stake padrão inválida.",

  "settings.currency.label": "Moeda",
  "settings.currency.aria": "Selecionar moeda",
  "settings.currency.eur": "Euro (€)",
  "settings.currency.usd": "Dólar ($)",
  "settings.currency.gbp": "Libra (£)",
  "settings.currency.brl": "Real (R$)",

  "settings.defaultBookmaker.label": "Casa de apostas padrão",
  "settings.defaultStake.label": "Stake padrão ({currency})",

  // ----------------------------------------------------------------
  // Configurações: aparência (tema + idioma)
  // ----------------------------------------------------------------
  "settings.appearance.title": "Aparência",
  "settings.theme.label": "Tema",
  "settings.theme.aria": "Selecionar tema",
  "theme.light": "Claro",
  "theme.dark": "Escuro",
  "theme.system": "Sistema",

  "settings.language.title": "Idioma",
  "settings.language.desc": "Escolhe o idioma da aplicação.",
  // Nomes de idioma ficam sempre na própria língua (convenção dos seletores
  // de idioma): quem não percebe a língua atual reconhece na mesma a sua.
  "lang.pt": "Português",
  "lang.en": "English",

  // ----------------------------------------------------------------
  // Configurações: casas de apostas ativas
  // ----------------------------------------------------------------
  "settings.bookmakers.title": "Casas de apostas",
  "settings.bookmakers.desc":
    "Escolhe as casas que usas. Só as selecionadas aparecem (e são importadas) no site e na extensão de browser.",
  "settings.bookmakers.none":
    "Nenhuma casa selecionada, não vais conseguir importar apostas até escolheres pelo menos uma.",

  // ----------------------------------------------------------------
  // Configurações: contas por casa de apostas
  // ----------------------------------------------------------------
  "settings.management.title": "Gestão",
  // Palavra-passe (settings.password.*): formulário partilhado desktop/mobile.
  "settings.password.title": "Palavra-passe",
  "settings.password.desc": "Muda a palavra-passe desta conta. É preciso a atual para confirmar que és tu.",
  "settings.password.current": "Palavra-passe atual",
  "settings.password.new": "Nova palavra-passe",
  "settings.password.confirm": "Confirmar nova palavra-passe",
  "settings.password.hint": "Pelo menos 8 caracteres.",
  "settings.password.submit": "Alterar palavra-passe",
  "settings.password.saving": "A alterar...",
  "settings.password.done": "Palavra-passe alterada.",
  "settings.password.otherDevices": "As sessões abertas noutros dispositivos continuam ativas.",
  "settings.password.show": "Mostrar palavra-passe",
  "settings.password.hide": "Esconder palavra-passe",
  "settings.password.error.missing": "Preenche a palavra-passe atual e a nova.",
  "settings.password.error.weak": "A nova palavra-passe tem de ter pelo menos 8 caracteres.",
  "settings.password.error.same": "A nova palavra-passe tem de ser diferente da atual.",
  "settings.password.error.current": "A palavra-passe atual não está correta.",
  "settings.password.error.mismatch": "A confirmação não coincide com a nova palavra-passe.",
  "settings.password.error.generic": "Não foi possível alterar a palavra-passe. Tenta novamente.",
  "settings.accounts.title": "Contas por casa de apostas",
  "settings.accounts.desc":
    "Regista as tuas contas em cada casa (podes ter várias na mesma casa). Depois associa apostas a cada conta e filtra o painel e a lista por conta.",
  "settings.accounts.count": { one: "{n} conta", other: "{n} contas" },
  "settings.accounts.betCount": {
    one: "1 aposta associada",
    other: "{n} apostas associadas",
  },
  "settings.accounts.new": "Nova conta",
  "settings.accounts.add": "Adicionar conta",
  "settings.accounts.addShort": "Adicionar",
  "settings.accounts.added": "Conta adicionada",
  "settings.accounts.updated": "Conta atualizada",
  "settings.accounts.deleted": "Conta apagada",
  "settings.accounts.empty": "Ainda não tens contas registadas.",
  "settings.accounts.emptyLong":
    "Ainda não tens contas registadas. As apostas sem conta continuam a funcionar normalmente.",
  "settings.accounts.nameRequired": "Dá um nome à conta.",
  "settings.accounts.namePlaceholder": "Nome da conta",
  "settings.accounts.labelPlaceholder": "Etiqueta (ex.: Conta principal)",
  "settings.accounts.labelPlaceholderLong": "Nome da conta (ex.: Conta principal)",
  "settings.accounts.usernamePlaceholder": "Username na casa (opcional)",
  "settings.accounts.usernamePlaceholderShort": "Username (opcional)",
  "settings.accounts.usernameHint":
    "O username com que inicias sessão na casa. A extensão usa-o para encaminhar as apostas importadas.",
  "settings.accounts.usernameHintLong":
    "O username com que inicias sessão na casa. A extensão usa-o para encaminhar as apostas importadas para esta conta.",
  "settings.accounts.usernameAria": "Username na casa",
  "settings.accounts.bookmakerAria": "Casa de apostas",
  "settings.accounts.renameTitle": "Renomear “{label}”",
  "settings.accounts.rename": "Renomear conta",
  "settings.accounts.renameAria": "Renomear {label}",
  "settings.accounts.deleteTitle": "Apagar conta",
  "settings.accounts.deleteAria": "Apagar {label}",
  "settings.accounts.deleteConfirm": "Apagar?",
  "settings.accounts.deleteConfirmWithBets":
    "As {n} apostas ficam sem conta. Apagar?",
  "settings.accounts.deleteHint":
    "Apagar uma conta não apaga as apostas, ficam apenas \"sem conta\", associadas à casa.",

  // ----------------------------------------------------------------
  // Configurações: banca (depósitos e levantamentos)
  // ----------------------------------------------------------------
  "dashboard.bankroll.title": "Banca",
  "dashboard.bankroll.available": "Disponível",
  "dashboard.bankroll.exposure": "Em jogo",
  "dashboard.bankroll.roi": "ROI da banca",
  "dashboard.bankroll.drawdown": "Queda máxima",
  "dashboard.bankroll.chartTitle": "Evolução da banca",
  "dashboard.bankroll.chartDesc": "Depósitos, levantamentos e o resultado das apostas ao longo do tempo.",

  "settings.bankroll.title": "Banca",
  "settings.bankroll.desc":
    "Regista só o dinheiro que entra e sai das casas. O efeito das apostas no saldo é calculado a partir do teu histórico.",
  "settings.bankroll.balance": "Saldo",
  "settings.bankroll.deposited": "Depositado",
  "settings.bankroll.withdrawn": "Levantado",
  "settings.bankroll.available": "Disponível",
  "settings.bankroll.kindDeposit": "Depósito",
  "settings.bankroll.kindWithdrawal": "Levantamento",
  "settings.bankroll.kindAdjustment": "Ajuste",
  "settings.bankroll.kindAria": "Tipo de movimento",
  "settings.bankroll.amountPlaceholder": "Valor",
  "settings.bankroll.amountAria": "Valor do movimento",
  "settings.bankroll.dateAria": "Data do movimento",
  "settings.bankroll.notePlaceholder": "Nota (opcional)",
  "settings.bankroll.noteAria": "Nota do movimento",
  "settings.bankroll.addShort": "Registar",
  "settings.bankroll.empty": "Ainda não registaste nenhum movimento.",
  "settings.bankroll.deleteConfirm": "Apagar?",
  "settings.bankroll.hint":
    "O ajuste serve para o que a conta automática não vê: bónus, correções ou apostas marcadas como ignoradas.",

  // ----------------------------------------------------------------
  // CLV (Closing Line Value): a odd apanhada contra a odd de fecho.
  // Ver src/lib/clv.ts para as regras de quem entra na conta.
  // ----------------------------------------------------------------
  "clv.title": "CLV",
  "clv.titleLong": "Valor da linha de fecho",
  "clv.avg": "CLV médio",
  "clv.weighted": "CLV ponderado",
  "clv.beatRate": "Bateu a linha",
  "clv.money": "CLV em dinheiro",
  "clv.coverage": "Cobertura",
  "clv.coverageValue": "{tracked} de {eligible}",
  "clv.chartTitle": "CLV acumulado",
  "clv.chartDesc":
    "O valor esperado acumulado das tuas apostas medido contra a linha de fecho.",
  "clv.noVig": "CLV sem margem",
  "clv.noVigValue": "{n} · {pct}",
  "clv.locked.title": "O CLV faz parte da subscrição",
  "clv.locked.desc": "A odd de fecho é apanhada sozinha pouco antes do apito e diz-te se apostaste a um preço melhor do que o do mercado. É a única medida que separa a decisão da sorte.",
  "clv.locked.cta": "Ver subscrição",
  "clv.locked.short": "O CLV faz parte da subscrição",
  "billing.includes.clv": "CLV: a odd de fecho apanhada sozinha e a análise que mostra se bates o mercado",
  "clv.noVigHelp":
    "O mesmo CLV, mas contra a linha de fecho já sem a margem da casa. É a medida honesta e dá sempre um número mais baixo: a margem estava a inflacionar o CLV. Só conta as apostas em que o mercado completo estava disponível.",
  "clv.promo": "Promoções",
  "clv.promoValue": "{n} · {pct}",
  "clv.promoHelp":
    "Boosts, odds turbo e missões ficam de fora das médias: uma aposta turbinada é boa aposta por causa do boost, por isso o CLV dela não diz se estás num bom caminho. Esta linha mede a outra pergunta - quanto valeram as promoções, ao preço que a casa deu. O CLV da escolha, medido pela odd de antes do boost, está no detalhe de cada aposta.",
  "clv.byBookmaker": "CLV por casa",
  "clv.help":
    "A odd de fecho é usada tal como a registas, com a margem da casa incluída - por isso estes números pecam por defeito. O que interessa é a tendência e a comparação entre casas.",
  "clv.empty.title": "Ainda não há CLV para mostrar",
  "clv.empty.desc":
    "Regista a odd de fecho das tuas apostas (a última odd antes de o jogo começar) e a app diz-te se estás a apanhar melhores preços do que o mercado - sem esperar pelos resultados.",

  // Odd de fecho: campo do formulário e detalhe da aposta
  "clv.closingOdd": "Odd de fecho",
  "clv.closingOddShort": "Fecho",
  "clv.closingOddAria": "Odd de fecho da aposta",
  "clv.closingOddHint": "A última odd antes de o evento começar.",

  // Odd original: o preço de antes do boost
  "clv.originalOdd": "Odd original (antes do boost)",
  "clv.originalOddShort": "Original",
  "clv.originalOddAria": "Odd desta perna antes do boost",
  "clv.originalOddHint":
    "Só para odds turbinadas: a odd que a casa dava antes do boost. É contra ela que o CLV é medido - a turbinada está acima do mercado por construção. Vazio quando não houve boost.",
  "clv.boostedNote":
    "Medido sobre a odd original @{original}, turbinada para @{boosted}. Como é uma promoção, fica fora das médias.",

  // Caixa de entrada: preencher as odds em falta
  "clv.fill.title": "Preencher odds de fecho",
  "clv.fill.desc":
    "Eventos que já começaram e ainda não têm odd de fecho registada. Escreve a odd e carrega em Enter.",
  "clv.fill.cta": {
    one: "Preencher {n} odd de fecho",
    other: "Preencher {n} odds de fecho",
  },
  "clv.fill.pending": {
    one: "{n} por preencher",
    other: "{n} por preencher",
  },
  "clv.fill.legProgress": "{done}/{total} pernas",
  "clv.fill.pendingLegs": {
    one: "{n} perna por preencher",
    other: "{n} pernas por preencher",
  },
  "clv.fill.empty": "Não há odds de fecho por preencher. Bom trabalho.",
  "clv.fill.oddTaken": "Apanhada",
  "clv.fill.saved": "Guardada",
  "clv.fill.close": "Fechar",

  // Filtro e ordenação
  "clv.filter.all": "CLV: todas",
  "clv.filter.tracked": "Com odd de fecho",
  "clv.filter.missing": "Por preencher",
  "clv.filterAria": "Filtrar por odd de fecho",
  "bets.sort.clv": "CLV",

  // ----------------------------------------------------------------
  // Configurações: registo de alterações (auditoria)
  // ----------------------------------------------------------------
  "settings.audit.title": "Registo de alterações",
  "settings.audit.desc": "Registo detalhado de operações efetuadas nesta sessão",
  "settings.audit.count": {
    one: "{n} registo nesta sessão",
    other: "{n} registos nesta sessão",
  },
  "settings.audit.empty": "Sem alterações nesta sessão.",

  // ----------------------------------------------------------------
  // Configurações: dados (exportar / importar)
  // ----------------------------------------------------------------
  "settings.data.title": "Dados",
  "settings.data.cardTitle": "Cópia de segurança, importar e exportar",
  "settings.data.desc":
    "Mantém os teus dados de apostas seguros. Descarrega backups completos em formato JSON ou exporta as tuas apostas para análise externa em folhas de cálculo Excel/CSV.",

  "settings.export.title": "Exportar ficheiros",
  "settings.export.desc": "Exporta tabelas estruturadas compatíveis ou cópias completas.",
  "settings.export.csv.title": "Exportar CSV",
  "settings.export.csv.desc": "Todas as apostas em formato CSV",
  "settings.export.csvButton": "Descarregar CSV (.csv)",
  "settings.export.backup.title": "Backup completo (JSON)",
  "settings.export.backup.desc": "Apostas + banca + preferências",
  "settings.export.backupButton": "Descarregar backup JSON",
  "settings.export.empty": "Sem apostas para exportar",
  "settings.export.emptyToast": "Não há apostas para exportar.",

  "settings.import.title": "Importar ficheiro",
  "settings.import.desc": "Backup JSON ou CSV",
  "settings.import.cardTitle": "Restaurar / importar",
  "settings.import.cardDesc":
    "Sincroniza e restaura backups antigos arrastando o teu ficheiro.",
  "settings.import.choose": "Escolher ficheiro (.json, .csv)",

  // ----------------------------------------------------------------
  // Configurações: zona perigosa
  // ----------------------------------------------------------------
  "settings.danger.title": "Zona perigosa",

  "settings.demo.title": "Repor dados de demonstração",
  "settings.demo.desc": "Substitui tudo pelos dados de exemplo",
  "settings.demo.button": "Carregar dados de demonstração",
  "settings.demo.confirmTitle": "Repor dados de demonstração?",
  "settings.demo.confirmDesc":
    "As tuas apostas atuais serão substituídas pelos dados de exemplo. Esta ação não pode ser desfeita.",
  "settings.demo.sure": "Substituir dados atuais?",
  "settings.demo.confirm": "Repor",
  "settings.demo.yes": "Sim, repor demonstração",
  "settings.demo.done": "Dados de demonstração repostos",

  "settings.clear.title": "Apagar todos os dados",
  "settings.clear.desc": "Remove todas as apostas da base de dados",
  "settings.clear.button": "Limpar todos os dados",
  "settings.clear.confirmTitle": "Apagar todos os dados?",
  "settings.clear.confirmDesc":
    "Todas as apostas serão removidas permanentemente da base de dados. Considera exportar um backup primeiro.",
  "settings.clear.sure": "Tens a certeza absoluta?",
  "settings.clear.confirm": "Apagar tudo",
  "settings.clear.yes": "Sim, apagar tudo",
  "settings.clear.done": "Dados apagados",

  // ----------------------------------------------------------------
  // Configurações: sobre / atualizações
  // ----------------------------------------------------------------
  "settings.about.title": "Sobre",
  "settings.about.version": "Versão do frontend",
  "settings.about.checking": "A verificar...",
  "settings.about.checkUpdate": "Verificar atualização",
  "settings.about.checkUpdateDesc": "Procura um bundle novo no servidor",
  "settings.about.checkDone":
    "Verificação concluída, aplica no próximo arranque se houver novidade.",

  // ----------------------------------------------------------------
  // Subscrição (BetTrackr Pro)
  // ----------------------------------------------------------------
  "billing.title": "Subscrição",
  "billing.planName": "BetTrackr Pro",
  "billing.perMonth": "{price} por mês",
  "billing.loading": "A verificar a subscrição...",
  "billing.state.active": "Ativa",
  "billing.state.trial": "Período experimental",
  "billing.state.admin": "Acesso de administrador",
  "billing.state.founder": "Acesso de fundador",
  "billing.state.botuser": "Acesso de utilizador do bot",
  "billing.state.pastDue": "Pagamento em atraso",
  "billing.state.none": "Sem subscrição",
  "billing.sourceManual": "Oferecida pela equipa",
  "billing.renewsOn": "Renova a {date}",
  "billing.accessUntil": "Acesso até {date}",
  "billing.noEndDate": "Sem data de fim",
  "billing.cancelScheduled": "Cancelada, o acesso mantém-se até {date}.",
  "billing.cancelScheduledNoDate": "Cancelada, não volta a renovar.",
  "billing.trialEndsOn": "O período experimental acaba a {date}.",
  "billing.trialDaysLeft": { one: "Falta {count} dia.", other: "Faltam {count} dias." },
  "billing.trialOver": "O período experimental terminou.",
  "billing.subscribeFor": "Subscrever por {price}/mês",
  "billing.manage": "Gerir subscrição",
  "billing.opening": "A abrir...",
  "billing.unavailable":
    "Os pagamentos ainda não estão disponíveis. Fala connosco para ativarmos a tua conta.",
  "billing.checkoutError": "Não foi possível iniciar o pagamento.",
  "billing.portalError": "Não foi possível abrir a gestão da subscrição.",
  "billing.checkoutSuccess": "Subscrição ativa. Obrigado!",
  "billing.checkoutCancelled": "Pagamento cancelado, não foi cobrado nada.",
  "billing.nativeNotice": "O pagamento abre no browser; volta à app quando terminares.",
  "billing.includesTitle": "O que inclui",
  "billing.includes.screenshot": "Ler boletins a partir de um screenshot",
  "billing.includes.insights": "Dicas diárias e avaliação de apostas por IA",
  "billing.includes.extension": "Extensão de browser para importar da Betclic e da Betano",
  "billing.freeNote": "Registar apostas à mão, o painel e o social continuam grátis.",
  "billing.locked.title": "Isto faz parte do BetTrackr Pro",
  "billing.locked.body": "As funcionalidades de IA e a extensão precisam de subscrição ativa.",
  "billing.refresh": "Já subscrevi",
  "billing.alreadySubscribed": "Esta conta já tem uma subscrição ativa.",
  "billing.noCustomer": "Ainda não há nenhum pagamento associado a esta conta.",

  // ----------------------------------------------------------------
  // Painel de gestão (administradores)
  // ----------------------------------------------------------------
  "nav.admin": "Gestão",
  "footer.admin": "Gestão",
  "nav.bot": "Bot Betclic",
  "footer.bot": "Bot",
  "bot.title": "Bot da Betclic",
  "bot.subtitle": "Importação automática das apostas da Betclic (privado).",
  "bot.lastSuccess": "Última importação com sucesso",
  "bot.imported30d": "Importadas (30 dias)",
  "bot.failures30d": "Falhas (30 dias)",
  "bot.never": "ainda sem passagens",
  "bot.recentRuns": "Passagens recentes",
  "bot.ok": "OK",
  "bot.failed": "Falhou",
  "bot.read": "lidas",
  "bot.imported": "importadas",
  "bot.duration": "duração",
  "bot.empty": "O bot ainda não reportou nenhuma passagem. Corre-o em casa (ver bot/README.md).",
  "bot.showMore": "Ver mais ({n})",
  "bot.showLess": "Ver menos",
  "bot.runDetails": "Detalhes",
  "bot.runLess": "Menos",
  "bot.runStarted": "Início",
  "bot.runDurationExact": "Duração exata",
  "bot.runReadImported": "Lidas / importadas",
  "bot.runRegistered": "Registado",
  "bot.runId": "ID da passagem",
  "bot.clv.title": "Passagens do agente de CLV",
  "bot.clv.empty": "O agente de CLV ainda não reportou nenhuma passagem. Só o faz a partir da versão com o heartbeat (npm run build:agent).",
  "bot.clv.missingTable": "Falta aplicar a migração db/migrations/026_clv_agent_runs.sql no Supabase.",
  "bot.clv.daily": "Odds do dia",
  "bot.clv.nothingToRead": "nada a ler · {n} por liquidar",
  "bot.clv.matches": "jogos",
  "bot.clv.read": "lidos",
  "bot.clv.written": "apostas escritas",
  "bot.clv.found": "encontrados",
  "bot.clv.withMarket": "com mercado",
  "bot.clv.saved": "gravados",
  "bot.clv.pending": "Por liquidar",
  "bot.clv.captureCounts": "Jogos / lidos / escritas",
  "bot.clv.dailyCounts": "Encontrados / com mercado / gravados",
  "bot.clv.stale.title": "O agente de CLV parou",
  "bot.clv.stale.body": "Não reporta desde {date}. Enquanto estiver parado, nenhuma aposta recebe odd de fecho.",
  "bot.clv.stale.hint": "No telemóvel, corre o bot/termux/religar-bot.sh: volta a ligar o cron, corre uma passagem do agente e diz porque é que parou.",
  "bot.refresh": "Atualizar",
  "bot.loadError": "Não foi possível ler o estado do bot.",
  "bot.act.subtitle": "Entrega ao bot um token de contexto da Betclic (válido ~2 horas). O bot renova-se sozinho a partir daí; só volta aqui se ficar parado mais de 2 horas.",
  "bot.act.active": "Ativo",
  "bot.act.expired": "Token expirado — reativa",
  "bot.act.inactive": "Por ativar",
  "bot.act.expires": "expira",
  "bot.act.captureBtn": "Capturar token da extensão",
  "bot.act.orPaste": "ou colar à mão",
  "bot.act.pastePlaceholder": "Cola aqui o token da Betclic (eyJ...)",
  "bot.act.submit": "Ativar",
  "bot.act.deactivate": "Desativar",
  "bot.act.saved": "Bot ativado. O token foi guardado cifrado.",
  "bot.act.deactivated": "Bot desativado.",
  "bot.act.errGeneric": "Não foi possível ativar. Tenta outra vez.",
  "bot.act.errNoToken": "A extensão não devolveu token. Abre a Betclic e o teu histórico de apostas primeiro, depois tenta de novo.",
  "bot.act.serverOff": "A ativação não está configurada no servidor (falta a chave BOT_CTX_KEY/JWT_SECRET). Corre o bot com o BETCLIC_CONTEXT_TOKEN à mão até estar.",
  "bot.act.noAccounts": "Ainda não tens nenhuma conta Betclic. Cria uma nas contas por casa (Definições) e volta aqui — ativas o bot uma vez por conta.",
  "bot.act.hide": "Esconder cartão",
  "bot.act.unhide": "Repor cartão",
  "bot.act.hiddenSection": "Contas escondidas ({n})",
  "bot.act.allHidden": "Escondeste todos os cartões. Usa «Contas escondidas» abaixo para os repor.",
  "bot.act.howTitle": "Como ativar",
  "bot.act.stepDesktop1": "Instala a extensão BetTrackr e inicia sessão na Betclic no mesmo browser.",
  "bot.act.stepDesktop2": "Inicia sessão na Betclic com a conta deste cartão e abre o histórico de apostas dela (isso faz a extensão captar o token dessa conta).",
  "bot.act.stepDesktop3": "Volta aqui e carrega em «Capturar token da extensão» no cartão dessa conta. Repete quando o estado mostrar expirado.",
  "bot.act.stepMobile1": "No telemóvel, inicia sessão na Betclic com a conta deste cartão e abre o histórico de apostas dela.",
  "bot.act.stepMobile2": "Copia o token de acesso (o mesmo Bearer que a app usa) e cola-o no campo acima.",
  "bot.act.stepMobile3": "Carrega em «Ativar». O bot que corre no Termux (crontab, ver bot/README.md) puxa-o na próxima passagem.",

  // Notificações: a página vive na Gestão (/admin?view=notifications) e o
  // aviso de bot parado aparece também no topo do painel do bot.
  "notif.title": "Notificações",
  "notif.subtitle": "Avisos que precisam da tua atenção, como o bot da Betclic parado.",
  "notif.back": "Voltar à gestão",
  "notif.refresh": "Atualizar",
  "notif.empty": "Sem notificações. Se o bot da Betclic parar, o aviso aparece aqui.",
  "notif.loadError": "Não foi possível carregar as notificações.",
  "notif.new": "Nova",
  "notif.open": "Em aberto",
  "notif.resolvedAt": "Resolvido a {date}",
  "notif.unknown": "Notificação",
  "notif.openBot": "Abrir o painel do bot",
  "notif.botStalled.title": "O bot da Betclic parou",
  "notif.botStalled.failing": "O bot continua a correr, mas não importa com sucesso desde {date}.",
  "notif.botStalled.failingNever": "O bot está a correr, mas ainda não teve nenhuma passagem com sucesso.",
  "notif.botStalled.silent": "O bot não reporta desde {date}.",
  "notif.botStalled.lastError": "Último erro",
  "notif.botStalled.hintFailing": "Se o erro fala de token de contexto, a sessão da Betclic expirou: reativa cada conta no painel do bot e a passagem seguinte recupera.",
  "notif.botStalled.hintSilent": "O telemóvel pode ter parado o Termux: corre lá o bot/termux/religar-bot.sh.",
  "notif.clvStalled.title": "O agente de CLV parou",
  "notif.clvStalled.failing": "O agente continua a correr, mas não tem uma passagem com sucesso desde {date}.",
  "notif.clvStalled.failingNever": "O agente está a correr, mas ainda não teve nenhuma passagem com sucesso.",
  "notif.clvStalled.silent": "O agente não reporta desde {date}. Enquanto estiver parado, nenhuma aposta recebe odd de fecho.",
  "notif.clvStalled.hintFailing": "Vê o erro nas passagens do agente, no painel do bot. Se a Betclic recusa as leituras (http-403), é o IP de casa que está bloqueado.",
  "notif.clvStalled.hintSilent": "No telemóvel, corre o bot/termux/religar-bot.sh: volta a ligar o cron e diz porque é que o agente parou.",
  "notif.push.web": "Os alertas push chegam à app Android.",
  "notif.push.serverOff": "Push por configurar no servidor (falta o FCM_SERVICE_ACCOUNT): os alertas ficam só nesta página.",
  "notif.push.on": "Push ativo neste telemóvel.",
  "notif.push.denied": "As notificações do BetTrackr estão bloqueadas neste telemóvel. Permite-as nas definições do Android.",
  "notif.push.needsApk": "Esta instalação ainda não recebe push: instala o APK novo.",
  "notif.push.pending": "A ligar o push neste telemóvel...",
  "notif.channel.name": "Alertas do bot",
  "notif.channel.description": "Avisa quando o bot da Betclic deixa de importar.",
  "admin.title": "Gestão",
  "admin.subtitle": "Contas, papéis e subscrições",
  "admin.loading": "A carregar...",
  "admin.error": "Não foi possível falar com o servidor.",
  "admin.retry": "Tentar novamente",
  "admin.metric.users": "Contas",
  "admin.metric.entitled": "Com acesso",
  "admin.metric.paying": "A pagar",
  "admin.metric.granted": "Ofertas",
  "admin.metric.trial": "Em experiência",
  "admin.metric.pastDue": "Em atraso",
  "admin.metric.mrr": "Receita mensal",
  "admin.metric.newUsers": "Novas (30 dias)",
  "admin.metric.bets": "Apostas",
  "admin.metric.admins": "Administradores",
  "admin.users.title": "Utilizadores",
  "admin.users.searchPlaceholder": "Procurar por nome ou email",
  "admin.users.empty": "Nenhuma conta encontrada.",
  "admin.users.joined": "Registou-se a {date}",
  "admin.users.betsCount": { one: "{count} aposta", other: "{count} apostas" },
  "admin.users.showing": "{shown} de {total}",
  "admin.users.previous": "Anteriores",
  "admin.users.next": "Seguintes",
  "admin.filter.all": "Todos",
  "admin.filter.entitled": "Com acesso",
  "admin.filter.blocked": "Sem acesso",
  "admin.filter.paying": "A pagar",
  "admin.filter.granted": "Ofertas",
  "admin.filter.trial": "Em experiência",
  "admin.filter.admins": "Administradores",
  "admin.access.admin": "Administrador",
  "admin.access.subscription": "Subscrição",
  "admin.access.trial": "Experiência",
  "admin.access.role": "Utilizador do bot",
  "admin.access.none": "Sem acesso",
  "admin.role.founder": "Fundador",
  // Perfil de um membro visto do painel (só o fundador).
  "admin.profile.open": "Ver perfil",
  "admin.profile.subtitle": "Membro",
  "admin.action.promote": "Tornar administrador",
  "admin.action.demote": "Retirar administrador",
  "admin.action.grant": "Oferecer subscrição",
  "admin.action.revoke": "Retirar subscrição",
  "admin.revoke.title": "Retirar a subscrição a {user}?",
  "admin.revoke.bodyManual":
    "A conta perde já o acesso às funcionalidades pagas. Podes voltar a oferecer-lhe subscrição a seguir.",
  "admin.revoke.bodyPaid":
    "Isto cancela já a subscrição no Stripe: a conta perde o acesso e deixa de ser cobrada. Não devolve o dinheiro já pago. Os reembolsos fazem-se no Stripe.",
  "admin.action.trial": "Alterar experiência",
  "admin.action.delete": "Apagar conta",
  "admin.action.close": "Fechar",
  "admin.grant.title": "Oferecer subscrição a {user}",
  "admin.grant.months": "Meses",
  "admin.grant.forever": "0 = sem data de fim",
  "admin.grant.note": "Nota (opcional)",
  "admin.grant.notePlaceholder": "Ex.: pagou por transferência",
  "admin.grant.submit": "Conceder",
  "admin.trial.title": "Período experimental de {user}",
  "admin.trial.days": "Dias a partir de hoje",
  "admin.trial.hint": "0 termina a experiência já.",
  "admin.trial.submit": "Guardar",
  "admin.delete.title": "Apagar {user}?",
  "admin.delete.body":
    "A conta e todas as apostas são removidas e a subscrição no Stripe, se houver, é cancelada já, sem reembolso. Não há maneira de voltar atrás.",
  "admin.delete.confirm": "Apagar definitivamente",
  "admin.cancel": "Cancelar",
  "admin.saving": "A guardar...",
  "admin.audit.title": "Registo de alterações",
  "admin.audit.empty": "Ainda não há alterações registadas.",
  "admin.audit.action.role.update": "{admin} mudou o papel de {user}",
  "admin.audit.action.trial.update": "{admin} alterou a experiência de {user}",
  "admin.audit.action.subscription.grant": "{admin} ofereceu subscrição a {user}",
  "admin.audit.action.subscription.revoke": "{admin} revogou a subscrição de {user}",
  "admin.audit.action.user.delete": "{admin} apagou a conta {user}",
  "admin.audit.action.unknown": "{admin}: {action} ({user})",

  // ----------------------------------------------------------------
  // Registo de alterações da sessão (ver src/lib/auditDisplay.ts)
  //
  // O registo guarda CHAVE + variáveis, não a frase: a lista vive em memória
  // durante toda a sessão e tem de mudar de língua com o resto da app.
  // ----------------------------------------------------------------
  "audit.action.system": "Sistema",
  "audit.action.betAdd": "Aposta adicionada",
  "audit.action.betUpdate": "Aposta editada",
  "audit.action.betIgnore": "Aposta ignorada",
  "audit.action.betRestore": "Aposta reposta",
  "audit.action.closingOdd": "Odd de fecho",
  "audit.action.betDelete": "Aposta apagada",
  "audit.action.betDuplicate": "Apostas duplicadas",
  "audit.action.preferences": "Preferências",
  "audit.action.clearData": "Dados limpos",
  "audit.action.resetData": "Dados repostos",
  "audit.action.import": "Importação",
  "audit.action.unknown": "{action}",

  "audit.session.start": "Sessão iniciada.",
  "audit.bet.add": "Aposta no evento \"{event}\" registada com stake de {stake}.",
  "audit.bet.update": "Aposta #{id} editada e recalculada (lucro: {profit}).",
  "audit.bet.ignore": "Aposta #{id} ignorada (excluída das estatísticas).",
  "audit.bet.restore": "Aposta #{id} reposta nas estatísticas.",
  "audit.bet.closingOdd": "Aposta #{id}: odd de fecho {odd}.",
  "audit.bet.closingOddRemoved": "Aposta #{id}: odd de fecho removida.",
  "audit.bet.delete": "Aposta no evento \"{event}\" apagada com sucesso.",
  "audit.bet.duplicate": {
    one: "{n} aposta duplicada com sucesso.",
    other: "{n} apostas duplicadas com sucesso.",
  },
  "audit.preferences": "Preferências gerais da aplicação atualizadas.",
  "audit.data.clear": "Dados removidos da base de dados.",
  "audit.data.reset": "Dados de demonstração originais repostos com sucesso.",
  "audit.bankroll.import": {
    one: "{n} movimento importado para a banca a partir do backup.",
    other: "{n} movimentos importados para a banca a partir do backup.",
  },
  "audit.import.empty": "Nenhum boletim de aposta importado (lista vazia).",
  "audit.import.allExisting": "Nenhum novo boletim importado (todos já existiam).",
  "audit.import.synced": {
    one: "Sincronizado {n} novo boletim de aposta via importação de ficheiro.",
    other: "Sincronizados {n} novos boletins de aposta via importação de ficheiro.",
  },

  // ----------------------------------------------------------------
  // Importação de ficheiros (ver src/lib/dataTransfer.ts)
  // ----------------------------------------------------------------
  "transfer.backupImported": "Backup importado com sucesso!",
  "transfer.backupWithBankroll": {
    one: "Backup importado com sucesso (apostas e 1 movimento da banca)!",
    other: "Backup importado com sucesso (apostas e {n} movimentos da banca)!",
  },
  "transfer.nothingNew": "Nada de novo para importar: já tinhas tudo o que está neste ficheiro.",
  "transfer.betsImported": "Apostas importadas com sucesso!",
  "transfer.betsImportedCount": {
    one: "1 aposta importada com sucesso!",
    other: "{n} apostas importadas com sucesso!",
  },

  // ----------------------------------------------------------------
  // Erros de API (ver src/lib/apiError.ts)
  //
  // Uma frase por operação, partilhada pelo desktop e pelo mobile. Estas
  // ganham sempre ao texto que o servidor devolve, que está em português
  // fixo e por isso não serve para quem tem a app noutra língua.
  // ----------------------------------------------------------------
  "errors.generic": "Ocorreu um erro inesperado.",
  "errors.session": "Sessão expirada. Inicia sessão novamente.",

  "errors.auth.register": "Não foi possível criar a conta.",
  "errors.auth.login": "Não foi possível iniciar sessão.",
  "errors.auth.me": "Não foi possível obter os dados da conta.",
  "errors.auth.password": "Não foi possível alterar a palavra-passe.",

  "errors.bets.list": "Não foi possível obter as apostas.",
  "errors.bets.create": "Não foi possível criar a aposta.",
  "errors.bets.import": "Não foi possível importar as apostas.",
  "errors.bets.update": "Não foi possível atualizar a aposta.",
  "errors.bets.ignore": "Não foi possível ignorar a aposta.",
  "errors.bets.closingOdd": "Não foi possível gravar a odd de fecho.",
  "errors.bets.delete": "Não foi possível apagar a aposta.",
  "errors.bets.deleteAll": "Não foi possível apagar as apostas.",

  "errors.social.search": "Não foi possível procurar utilizadores.",
  "errors.social.friends": "Não foi possível obter os amigos.",
  "errors.social.requests": "Não foi possível obter os pedidos.",
  "errors.social.send": "Não foi possível enviar o pedido.",
  "errors.social.accept": "Não foi possível aceitar o pedido.",
  "errors.social.removeRequest": "Não foi possível remover o pedido.",
  "errors.social.removeFriend": "Não foi possível remover a amizade.",
  "errors.social.friendBets": "Não foi possível obter as apostas do amigo.",

  "errors.bankroll.list": "Não foi possível obter os movimentos da banca.",
  "errors.bankroll.create": "Não foi possível registar o movimento.",
  "errors.bankroll.update": "Não foi possível editar o movimento.",
  "errors.bankroll.delete": "Não foi possível apagar o movimento.",

  "errors.accounts.list": "Não foi possível obter as contas.",
  "errors.accounts.create": "Não foi possível criar a conta.",
  "errors.accounts.rename": "Não foi possível renomear a conta.",
  "errors.accounts.delete": "Não foi possível apagar a conta.",

  "errors.settings.load": "Não foi possível obter as definições.",
  "errors.settings.save": "Não foi possível guardar as definições.",

  "errors.admin.request": "Não foi possível falar com o servidor.",
  "errors.admin.profile": "Não foi possível abrir o perfil deste membro.",

  "errors.billing.status": "Não foi possível obter o estado da subscrição.",
  "errors.billing.request": "Não foi possível falar com o serviço de pagamentos.",

  "errors.transfer.readFile": "Não foi possível ler o ficheiro. Verifica se é um ficheiro válido.",
  "errors.transfer.format": "Formato de ficheiro inválido.",
  "errors.transfer.emptyCsv": "O ficheiro CSV está vazio.",
  "errors.transfer.csvColumns": "Formato de CSV inválido. Faltam as colunas obrigatórias DATE, GAME, STAKE, ODDS.",
  "errors.transfer.incomplete":
    "Nem tudo foi importado. Se voltares a importar o mesmo ficheiro, o que já entrou não se repete.",
  "errors.transfer.noRows": "Nenhuma linha de aposta válida foi encontrada.",
} satisfies Record<string, Entry>;

export type TKey = keyof typeof PT;

// extension/src/closing-odds.js
// Decide QUANDO ler a odd de fecho e O QUE gravar. Módulo puro - sem chrome.*
// e sem rede - para ser testado como os mappers já são (test/extension).
//
// O problema que resolve: a odd de fecho é a última antes de o jogo começar, e
// ninguém a vai escrever à mão para centenas de apostas. A extensão já tem
// sessão na Betclic; falta-lhe saber a que horas acordar e qual das leituras
// que fez é a boa.
//
// Três decisões que valem a pena estar escritas:
//
//  * Só se lê ANTES do apito. Depois do apito o mercado está suspenso e o
//    preço que viesse não seria linha de fecho nenhuma - seria lixo com ar de
//    dado. Por isso uma leitura tardia é deitada fora, não guardada.
//
//  * Guarda-se UMA leitura por perna, a mais recente. Como só entram leituras
//    de antes do apito, a mais recente é sempre a melhor - não é preciso um
//    histórico, que só encheria o chrome.storage.
//
//  * Regista-se quantos minutos antes do apito a leitura foi feita. Uma linha
//    apanhada a 2 minutos vale muito mais do que uma de 6 horas antes, e o
//    utilizador tem direito a saber qual das duas está a ver - sobretudo
//    porque o Chrome pode estar fechado à hora do jogo.

// A MESMA janela do servidor (lib/clvCapture.ts): abre a 30 minutos do apito e
// FECHA a 5. Antes isto acordava aos 2 minutos e aceitava leituras de ate 48h
// antes - o que dava duas capturas incompativeis a lutar pela mesma perna, com
// a pior a ganhar. Na Betclic as odds descem muito nos ultimos minutos, e uma
// linha apanhada ai inflaciona o CLV de toda a gente.
export const CAPTURE_WINDOW_MIN = 30;
export const CAPTURE_CUTOFF_MIN = 5;

// Mantido so por compatibilidade com quem ainda o importe.
export const SNAPSHOT_LEAD_MINUTES = CAPTURE_CUTOFF_MIN;

/** Até onde olhamos para a frente. Mais do que isto é ruído. */
export const SNAPSHOT_WINDOW_HOURS = 48;

/** Chave de uma perna no armazenamento: a aposta mais o índice. */
export function legKeyOf(importKey, index) {
  return `${importKey}#${index}`;
}

/**
 * Aceita ISO ("2026-08-29T20:45:00Z") e o formato da app
 * ("2026-08-29 20:45"). O replace do espaço por "T" é o mesmo remendo que a
 * app usa - sem ele o Safari devolve Invalid Date. Devolve null no que não dá.
 */
export function toEpoch(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string" || value.trim() === "") return null;
  const parsed = new Date(value.trim().replace(" ", "T")).getTime();
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * As pernas que ainda vale a pena vigiar: aposta por liquidar e jogo antes do
 * corte, por longe que esteja. É por esta lista que se marca o alarme. Uma
 * perna que já tenha odd de fecho está feita.
 */
export function watchedLegsFrom(bets, now = Date.now()) {
  const legs = [];

  for (const bet of bets || []) {
    if (!bet || bet.status !== "POR_LIQUIDAR" || bet.isIgnored) continue;
    const importKey = bet.importKey || bet.metadata?.importKey;
    if (!importKey) continue;

    const selections = bet.selections || [];
    selections.forEach((selection, index) => {
      if (!selection) return;
      if (selection.closingOdd) return; // já está
      const startsAt = toEpoch(selection.startsAt);
      if (startsAt === null) return; // sem apito não se sabe quando ler
      // Depois dos 5 minutos o preco ja esta a desabar e nao serve de linha
      // de fecho.
      if (startsAt - now <= CAPTURE_CUTOFF_MIN * 60 * 1000) return;

      legs.push({
        importKey,
        betId: bet.id,
        index,
        startsAt,
        oddTaken: Number(selection.odd) || 0,
        event: selection.event || "",
        // Ids da Betclic: o do jogo constrói o URL, o da seleção encontra o
        // preço lá dentro. Sem eles não há como ler nada.
        matchId: selection.sourceRef?.matchId,
        selectionId: selection.sourceRef?.selectionId,
      });
    });
  }

  return legs;
}

/** Das vigiadas, as que se podem ler JA: antes dos 30 minutos e cedo. */
export function pendingLegsFrom(bets, now = Date.now()) {
  const horizon = now + CAPTURE_WINDOW_MIN * 60 * 1000;
  return watchedLegsFrom(bets, now).filter((leg) => leg.startsAt <= horizon);
}

/** Rota SSR atual da página de jogo da Betclic. */
export function betclicMatchPath(matchId, event) {
  const slug = String(event || "evento")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " e ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "evento";
  return `/futebol-sfootball/evento-c0/${slug}-m${encodeURIComponent(matchId)}`;
}

/**
 * Quando acordar: o apito mais próximo menos SNAPSHOT_LEAD_MINUTES. Devolve
 * null quando não há nada a vigiar.
 *
 * Um jogo cujo instante de leitura já passou (o Chrome esteve fechado) não
 * puxa o alarme para o passado - vale a pena ler já, por isso devolve `now`.
 */
export function nextWakeUp(legs, now = Date.now()) {
  const abre = CAPTURE_WINDOW_MIN * 60 * 1000;
  const fecha = CAPTURE_CUTOFF_MIN * 60 * 1000;
  let earliest = null;

  for (const leg of legs || []) {
    const faltam = leg.startsAt - now;
    if (faltam <= fecha) continue; // janela ja fechada para esta perna

    // Antes de a janela abrir, acordar quando abrir. Ja dentro dela, voltar
    // daqui a cinco minutos - cada leitura substitui a anterior, por isso a
    // ultima antes do corte e a que fica.
    const at = faltam > abre ? leg.startsAt - abre : now + 5 * 60 * 1000;
    if (earliest === null || at < earliest) earliest = at;
  }

  return earliest;
}

/** Minutos entre a leitura e o apito. null quando falta uma das datas. */
export function leadMinutes(capturedAt, startsAt) {
  const captured = toEpoch(capturedAt);
  const kickoff = toEpoch(startsAt);
  if (captured === null || kickoff === null) return null;
  return Math.round((kickoff - captured) / 60000);
}

/**
 * A leitura nova entra? Só se for ANTES do apito e mais recente do que a que
 * já lá está. Guardar uma leitura de depois do apito seria guardar lixo com ar
 * de dado; guardar uma mais antiga só pioraria a que já temos.
 */
export function acceptSnapshot(existing, candidate, startsAt) {
  const kickoff = toEpoch(startsAt);
  const at = toEpoch(candidate?.at);
  const odd = Number(candidate?.odd);

  if (kickoff === null || at === null) return false;
  if (!Number.isFinite(odd) || odd <= 1) return false;

  // A leitura tem de cair DENTRO da janela. Uma de quatro horas antes nao e
  // linha de fecho, e uma do ultimo minuto e o preco ja a desabar.
  const faltam = kickoff - at;
  if (faltam <= CAPTURE_CUTOFF_MIN * 60 * 1000) return false;
  if (faltam > CAPTURE_WINDOW_MIN * 60 * 1000) return false;

  const previous = toEpoch(existing?.at);
  if (previous !== null && previous >= at) return false;

  return true;
}

/**
 * A aposta já pode ser escrita no BetTrackr? Só quando TODAS as pernas têm
 * leitura e todos os jogos já começaram - antes disso ainda pode aparecer uma
 * leitura melhor. Faltando uma perna devolve null: meia múltipla não dá meia
 * linha de fecho, e o boletim fica para preenchimento à mão.
 *
 * Devolve o corpo do PATCH /api/bets/:id/closing-odd, com a marca de qualidade
 * da leitura mais antiga - a pior perna manda, que é o honesto.
 */
export function readyToWrite(bet, snapshots, now = Date.now()) {
  const importKey = bet?.importKey || bet?.metadata?.importKey;
  const selections = bet?.selections || [];
  if (!importKey || selections.length === 0) return null;

  const legs = [];
  let worstLead = null;
  let capturedAt = null;

  for (let index = 0; index < selections.length; index++) {
    const selection = selections[index];
    const startsAt = toEpoch(selection?.startsAt);
    if (startsAt === null || startsAt > now) return null; // ainda pode melhorar

    const snapshot = snapshots?.[legKeyOf(importKey, index)];
    const odd = Number(snapshot?.odd);
    if (!Number.isFinite(odd) || odd <= 1) return null; // perna sem leitura

    const lead = leadMinutes(snapshot.at, selection.startsAt);
    if (lead !== null && (worstLead === null || lead > worstLead)) {
      worstLead = lead;
      capturedAt = snapshot.at;
    }

    legs.push({
      index,
      closingOdd: odd,
      // A justa vai a par da crua, quando o mercado completo deu para confiar.
      // O servidor RE-VALIDA na mesma; isto so evita uma segunda ida a Betclic.
      ...(Number(snapshot.noVig) > 1
        ? { closingOddNoVig: Number(snapshot.noVig), closingOddMargin: Number(snapshot.margin) }
        : {}),
    });
  }

  return {
    legs,
    source: "betclic",
    ...(capturedAt ? { capturedAt } : {}),
    ...(worstLead !== null ? { leadMinutes: worstLead } : {}),
  };
}

/**
 * Colhe os preços de um `ng-state` da Betclic: o JSON que a página do jogo
 * traz embebido no HTML (o transfer state do Angular), já com as respostas
 * gRPC descodificadas lá dentro.
 *
 * É a razão de não precisarmos de gRPC nem de raspar o DOM: as odds estão ali
 * em JSON, indexadas pelo MESMO id de seleção que a API de apostas devolve.
 * Os botões de odd da página não têm id nenhum, por isso ler o DOM obrigaria a
 * casar por texto do mercado - frágil e dependente do idioma.
 *
 * Devolve um Map de id-da-seleção (texto) -> odd.
 */
export function collectSelectionOdds(state) {
  const out = new Map();

  const visita = (node, depth) => {
    // O estado é grande e fundo; o limite evita um ciclo patológico se a
    // Betclic mudar a forma sem avisar. A 14 ficavam 12 preços de fora -
    // os que vivem no fundo do `selectionMatrix` - e uma perna apostada
    // num deles não tinha odd de fecho nenhuma.
    if (!node || typeof node !== "object" || depth > 18) return;
    if (Array.isArray(node)) {
      for (const item of node) visita(item, depth + 1);
      return;
    }
    const odd = Number(node.odds);
    if (node.id != null && Number.isFinite(odd) && odd > 1) {
      out.set(String(node.id), odd);
    }
    for (const key of Object.keys(node)) visita(node[key], depth + 1);
  };

  visita(state, 0);
  return out;
}

/** Extrai o bloco ng-state do HTML da página do jogo. null se não estiver lá. */
/**
 * Abaixo disto faltam seleções à página: a margem daria negativa e a
 * "correção" inventava odds mais altas do que as reais.
 */
const OVERROUND_MIN = 1.005;

/**
 * O crivo mede a margem POR SAÍDA. Cópia fiel do lib/betclicOdds.ts - a
 * explicação e as medições estão lá, e o teste de paridade em
 * test/server/betclic-odds.test.ts falha se as duas divergirem.
 */
const MARGEM_MIN_POR_SAIDA = 0.015;
const MARGEM_MAX_POR_SAIDA = 0.15;
const OVERROUND_TETO = 2;

/** O menor número de seleções que ainda faz um mercado. */
const MIN_SELECTIONS = 2;

/** A soma das probabilidades é de um mercado exclusivo e completo? */
export function somaPlausivel(overround, n) {
    if (n < MIN_SELECTIONS) return false;
    if (overround < OVERROUND_MIN || overround > OVERROUND_TETO) return false;
    const porSaida = (overround - 1) / n;
    return porSaida >= MARGEM_MIN_POR_SAIDA && porSaida <= MARGEM_MAX_POR_SAIDA;
}

/**
 * Os mercados de confiança da página, indexados por id de seleção.
 *
 * O agrupamento é pelo `betslipMarketId` - o id de mercado da PRÓPRIA casa,
 * que vem em todas as seleções (medido: 413 preços numa página de futebol,
 * zero sem ele). Um grupo assim é um mercado por definição, e não uma
 * suposição nossa a partir da forma da página.
 *
 * Antes o crivo era estar num array `mainSelections`. Era estrutural e seguro,
 * mas apanhava só o mercado principal: na mesma página, 3 preços em 401. Tudo
 * o que as pessoas apostam a sério - Acima/Abaixo, Ambas Marcam, handicaps,
 * partes - vive em `selectionMatrix`, que nunca era olhado. Resultado: quase
 * nenhuma perna ficava com a margem removida e o CLV mostrado continuava a
 * ser a odd crua, inflacionada pela margem.
 *
 * O agrupamento pelo id da casa também é MAIS seguro do que ler cartões soltos.
 * A Betclic parte um mercado de marcadores em dois cartões, um por equipa; cada
 * metade tem uma soma sem sentido e uma delas chegou a cair na banda plausível
 * por acaso (6.5%, com 21 seleções). Juntas pelo id do mercado dão 588% e são
 * recusadas, que é o que deviam ser.
 *
 * O crivo da soma é o mesmo `marketFrom` que o servidor aplica ao que o agente
 * lhe manda: uma decisão, um sítio.
 */
export function collectMarkets(state) {
    // betslipMarketId -> as seleções que a casa lhe atribui.
    const grupos = new Map();
    const vistos = new Set();

    const visita = (node, depth) => {
        // Fundo o bastante para chegar ao `selectionMatrix`, que vive quatro
        // níveis abaixo dos mercados simples. A 14 ficavam 12 preços de fora e,
        // pior, um mercado podia vir cortado a meio - e meio mercado dá uma
        // margem errada, que é pior do que margem nenhuma.
        if (!node || typeof node !== "object" || depth > 18) return;
        if (Array.isArray(node)) {
            for (const item of node) visita(item, depth + 1);
            return;
        }

        const odd = Number(node.odds);
        if (node.id != null && node.betslipMarketId != null && Number.isFinite(odd) && odd > 1) {
            const id = String(node.id);
            // A mesma seleção aparece em mais do que um sítio da página; conta uma vez.
            if (!vistos.has(id)) {
                vistos.add(id);
                const chave = String(node.betslipMarketId);
                const grupo = grupos.get(chave);
                if (grupo) {
                    grupo.ids.push(id);
                    grupo.odds.push(odd);
                } else {
                    grupos.set(chave, { ids: [id], odds: [odd] });
                }
            }
        }

        for (const key of Object.keys(node)) visita(node[key], depth + 1);
    };

    visita(state, 0);

    const out = new Map();
    for (const { ids, odds } of grupos.values()) {
        const market = marketFrom(ids, odds);
        if (!market) continue;
        for (const id of ids) out.set(id, market);
    }
    return out;
}

/**
 * Reconstroi um mercado a partir de ids e odds soltos, aplicando o MESMO crivo
 * do collectMarkets. Existe para o servidor nunca ter de acreditar na margem
 * que o agente residencial lhe manda: o agente traz os precos, o servidor
 * decide se aquilo e um mercado completo. Devolve null quando nao e de confiar.
 */
export function marketFrom(ids, odds) {
    if (!Array.isArray(ids) || !Array.isArray(odds)) return null;
    if (ids.length !== odds.length || odds.length < MIN_SELECTIONS) return null;
    const limpas = [];
    for (const o of odds) {
        const n = Number(o);
        if (!Number.isFinite(n) || n <= 1) return null;
        limpas.push(n);
    }
    const overround = limpas.reduce((soma, o) => soma + 1 / o, 0);
    if (!somaPlausivel(overround, limpas.length)) return null;
    return { odds: limpas, overround };
}

/**
 * A odd justa, sem a margem: `odd x soma_das_probabilidades`.
 *
 * De-vig multiplicativo, que reparte a margem proporcionalmente à
 * probabilidade. É transparente e não precisa de iterações; para mercados de
 * duas vias é praticamente ótimo. Em três vias corrige o favorito a mais (as
 * casas carregam mais margem nos azarões), e aí o método de Shin ou o da
 * potência seriam melhores - fica como afinação para quando houver margens
 * gravadas que cheguem para comparar.
 */
export function devig(odd, market) {
    if (!market) return null;
    if (!Number.isFinite(odd) || odd <= 1) return null;
    const justa = odd * market.overround;
    if (!Number.isFinite(justa) || justa <= 1) return null;
    return {
        odd: Number(justa.toFixed(3)),
        marginPct: Number(((market.overround - 1) * 100).toFixed(2)),
    };
}

export function parseNgState(html) {
  if (typeof html !== "string") return null;
  const match = html.match(
    /<script\b[^>]*\bid=["']ng-state["'][^>]*>([\s\S]*?)<\/script>/i,
  );
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch (_) {
    return null;
  }
}

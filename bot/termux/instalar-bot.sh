#!/data/data/com.termux/files/usr/bin/bash
# instalar-bot.sh - põe o bot da Betclic a correr num telemóvel novo (Termux).
#
#   bash ~/storage/downloads/instalar-bot.sh
#
# Antes, nas Transferências do telemóvel (vindos do PC):
#   - bot.mjs           o dist/bot.mjs do 'npm run build:bot'
#   - religar-bot.sh    e o atualizar-bot.sh, de bot/termux/
#   - token.txt         só o token do BetTrackr da tua conta (se faltar, pede-se
#                       aqui para o colares)
#
# O que faz:
#   1. Instala o Node, o cronie e o curl.
#   2. Põe o bot e os dois scripts em ~/bettrackr/bot.
#   3. Cria o bot.env (modo 600): uma passphrase nova para os cofres, o token do
#      token.txt (que apaga a seguir) e o BOT_DIR. Um bot.env que já lá esteja
#      fica como está - trocar a passphrase deixava os cofres por abrir.
#   4. Cria o run.sh que o cron chama de 30 em 30 minutos.
#   5. Passa ao religar-bot.sh: wake lock, crond, a linha no crontab, o arranque
#      do Termux:Boot e uma primeira passagem com diagnóstico.
#
# Na primeira passagem o bot cria uma passkey por conta Betclic com o token que o
# painel /bot tiver dessa conta - o de uma ativação ou o que o bot antigo lá
# deixou na última passagem. Pode correr-se outra vez sem estragar nada.

set -u

verde() { printf '\033[32m✔\033[0m %s\n' "$*"; }
aviso() { printf '\033[33m!\033[0m %s\n' "$*"; }
erro() { printf '\033[31m✘\033[0m %s\n' "$*"; }
diz() { printf '%s\n' "$*"; }

case "${PREFIX:-}" in
  *com.termux*) ;;
  *) erro "Isto é para correr dentro do Termux."; exit 1 ;;
esac

DIR="$HOME/bettrackr/bot"
# Os ficheiros vêm de onde está este script - normalmente as Transferências.
ORIGEM="$(cd "$(dirname "$0")" && pwd)"
if [ "$ORIGEM" = "$DIR" ]; then
  erro "Corre-o a partir das Transferências, não de $DIR."
  exit 1
fi
# O que prova que o bot.mjs é a versão nova (devolve o token renovado ao servidor).
MARCA_BOT='source: "bot"'

# O mais recente de um nome. Um browser que já tenha o ficheiro grava o novo
# como "bot (1).mjs", daí o padrão largo.
recente() { ls -t "$ORIGEM"/$1 2>/dev/null | head -n 1; }

# ------------------------------------------------------------------
# 1. Pacotes
# ------------------------------------------------------------------
FALTA=""
command -v node >/dev/null 2>&1 || FALTA="$FALTA nodejs"
command -v crond >/dev/null 2>&1 || FALTA="$FALTA cronie"
command -v curl >/dev/null 2>&1 || FALTA="$FALTA curl"
if [ -n "$FALTA" ]; then
  diz "A instalar:$FALTA ..."
  # shellcheck disable=SC2086
  if ! pkg install -y $FALTA; then
    erro "A instalação falhou. Corre 'pkg update && pkg upgrade' e repete."
    exit 1
  fi
fi
verde "Node $(node --version), cron e curl instalados."

# ------------------------------------------------------------------
# 2. O bot e os scripts
# ------------------------------------------------------------------
mkdir -p "$DIR"

BOT_NOVO="$(recente 'bot*.mjs')"
if [ -n "$BOT_NOVO" ]; then
  if ! grep -qF "$MARCA_BOT" "$BOT_NOVO"; then
    erro "O $(basename "$BOT_NOVO") das Transferências é uma versão antiga. Faz 'npm run build:bot' no PC e traz o dist/bot.mjs."
    exit 1
  fi
  if ! node --check "$BOT_NOVO" >/dev/null 2>&1; then
    erro "O Node recusa o $(basename "$BOT_NOVO") (cópia cortada?). Volta a passá-lo."
    exit 1
  fi
  cp "$BOT_NOVO" "$DIR/bot.mjs"
  verde "Bot em $DIR/bot.mjs"
elif [ -f "$DIR/bot.mjs" ]; then
  verde "Sem bot.mjs nas Transferências - fica o que já está em $DIR."
else
  erro "Falta o bot.mjs nas Transferências ($ORIGEM)."
  diz "   No PC: npm run build:bot, e passa o dist/bot.mjs para o telemóvel."
  exit 1
fi

for s in religar-bot atualizar-bot; do
  f="$(recente "$s*.sh")"
  if [ -n "$f" ]; then
    # Um .sh que tenha passado por um editor do Windows vem com CRLF, e o bash
    # do Termux não o corre.
    tr -d '\r' < "$f" > "$DIR/$s.sh"
    chmod 700 "$DIR/$s.sh"
    verde "$s.sh em $DIR"
  elif [ ! -f "$DIR/$s.sh" ]; then
    if [ "$s" = "religar-bot" ]; then
      erro "Falta o religar-bot.sh nas Transferências - é ele que liga o cron."
      exit 1
    fi
    aviso "Sem atualizar-bot.sh: só faz falta para as atualizações futuras."
  fi
done

# ------------------------------------------------------------------
# 3. bot.env
# ------------------------------------------------------------------
ENV="$DIR/bot.env"
if [ -f "$ENV" ]; then
  verde "O bot.env já existe - fica como está."
else
  TF="$(recente 'token*.txt')"
  TOKEN=""
  [ -n "$TF" ] && TOKEN="$(tr -d "\r\n\t \"'" < "$TF")"
  if [ -z "$TOKEN" ]; then
    diz "Cola o token do BetTrackr (toque longo no ecrã > Paste) e carrega Enter:"
    read -r TOKEN
    TOKEN="$(printf '%s' "$TOKEN" | tr -d "\r\n\t \"'")"
  fi
  # Um JWT são três pedaços separados por pontos.
  case "$TOKEN" in
    ?*.?*.?*) ;;
    *) erro "Isso não parece o token do BetTrackr (um eyJ... com dois pontos)."; exit 1 ;;
  esac
  CHAVE="$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")"
  (
    umask 077
    cat > "$ENV" <<EOF
BETCLIC_BOT_KEY=$CHAVE
BETTRACKR_BASE=https://bettrackr.dev
BETTRACKR_TOKEN=$TOKEN
BOT_DIR=$DIR
EOF
  )
  chmod 600 "$ENV"
  [ -n "$TF" ] && rm -f "$TF"
  verde "bot.env criado com uma passphrase nova para os cofres."
fi

# ------------------------------------------------------------------
# 4. run.sh
# ------------------------------------------------------------------
# Caminhos escritos por extenso: o religar-bot.sh e o atualizar-bot.sh leem este
# ficheiro para dar com o bot.mjs e o bot.log.
cat > "$DIR/run.sh" <<EOF
#!/data/data/com.termux/files/usr/bin/bash
# Chamado pelo cron de 30 em 30 minutos. Criado pelo instalar-bot.sh.
cd $DIR || exit 1
set -a; . ./bot.env; set +a
node bot.mjs --once >> bot.log 2>&1
EOF
chmod 700 "$DIR/run.sh"
verde "run.sh em $DIR"

# ------------------------------------------------------------------
# 5. Cron, wake lock, arranque e a primeira passagem
# ------------------------------------------------------------------
diz ""
diz "── A passar ao religar-bot.sh ──"
BOT_CMD="bash $DIR/run.sh" bash "$DIR/religar-bot.sh"

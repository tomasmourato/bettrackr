# Graph Report - bot-clv-vps-portugal-63ef3b  (2026-12-22)

## Corpus Check
- 291 files · ~324,929 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2047 nodes · 5106 edges · 168 communities (92 shown, 46 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 64 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `81734fff`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bankroll.ts
- background.js
- instalar.sh
- dependencies
- devDependencies
- insightsRoutes.ts
- mapper.js
- compilerOptions
- host_permissions
- popup.js
- Bookmaker and BetTrackr Session Status
- React Application Mount Point
- botWatch.ts
- marco0.ts
- MobileImport.tsx
- clvRoutes.ts
- MobileBets.tsx
- Bookmaker Import Actions
- inject-betano.js
- backStack.ts
- Sports Betting Analytics
- BetTrackr PWA Icon
- mapper-solverde.js
- inject.js
- bettrackr-identity.js
- adminRoutes.ts
- content-bettrackr.js
- Bet
- server.ts
- importers.test.js
- users
- content-betclic.js
- check-i18n.mjs
- vite.config.ts
- mapper-betano.js
- authApi.ts
- 009_daily_insights.sql
- Extension Usage Instructions
- Pre-Mount Theme Bootstrap
- Paginated Bookmaker Bet Reading
- Betano Import Integration
- Betclic Import Integration
- Bookmaker-Specific Bet Mappers
- Bet Deduplication and Settlement Updates
- No Embedded Session Credentials
- Automated Access Terms Limitation
- types.ts
- vault.ts
- BotPanel.tsx
- MobileAdmin.tsx
- Settings.tsx
- authFetch
- src/index.ts
- softAuthenticator.ts
- recon-markets.mjs
- liveUpdate.ts
- MobileInsights.tsx
- sync.ts
- dataTransfer.ts
- useI18n
- betclicOdds.ts
- clv-agent.ts
- parseJsonResponse
- BetsManager.tsx
- O bot completo (Metade A)
- AuthenticatedRequest
- compilerOptions
- betStatus.ts
- botRoutes.ts
- NotificationsPanel.tsx
- bot/package.json
- BetTrackr Application Stack
- Authenticated Bets API
- Gemini Screenshot Bet Extraction
- JWT Authentication
- PostgreSQL as the Single Source of Truth
- Dashboard Improvements
- Extension Import Improvements
- Gemini Multi-Bet Import Request
- Language Options
- Manual Import Improvements
- BetTrackr Product Backlog
- App.tsx
- TKey
- isNativeApp
- billingRoutes.ts
- Toast.tsx
- gen-icons.mjs
- ExampleInstrumentedTest.java
- atualizar-bot.sh
- authMiddleware.ts
- betsRoutes.ts
- MainActivity.java
- capacitor.config.ts
- haptics.ts
- make-admin.mjs
- AGENTS.md
- BetclicImport.tsx
- Dashboard.tsx
- bankrollApi.ts
- useBetForm.ts
- MobileApp.tsx
- longPress.ts
- @capacitor/cli
- closing-odds.js
- pool.ts
- esbuild
- tailwindcss
- @tailwindcss/vite
- apiError
- @types/bun
- @types/express
- betclicGrpc.ts
- daily_insights
- @types/jsonwebtoken
- MobileDashboard.tsx
- @types/react
- typescript
- Pressable
- vite
- religar-bot.sh
- ui/index.ts
- bookie_accounts
- ref_node_assert
- @vitejs/plugin-react
- 026_clv_agent_runs.sql
- apiBase.ts
- betclic-session.test.js
- BetsManager
- safeNum
- 020_daily_odds.sql
- scripts
- index.tsx
- vercel.json
- package.json
- Q: Analyze last commit from remote mourato and merge while preserving cashout filtering and status behavior
- gradlew
- CLAUDE.md

## God Nodes (most connected - your core abstractions)
1. `useI18n()` - 105 edges
2. `authFetch()` - 65 edges
3. `parseJsonResponse()` - 63 edges
4. `apiError` - 62 edges
5. `Bet` - 58 edges
6. `isNativeApp()` - 40 edges
7. `messageOf()` - 39 edges
8. `TKey` - 33 edges
9. `safeNum()` - 31 edges
10. `App()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `lerJogo()` --calls--> `readMatchPage()`  [EXTRACTED]
  agent/clv-agent.ts → lib/betclicOdds.ts
- `lerCategorias()` --calls--> `categoriasDaPagina()`  [EXTRACTED]
  agent/clv-agent.ts → lib/betclicGrpc.ts
- `fetchMatch()` --calls--> `readMatchPage()`  [EXTRACTED]
  routes/clvRoutes.ts → lib/betclicOdds.ts
- `BotPanel()` --calls--> `lastCaptureRun()`  [EXTRACTED]
  src/components/BotPanel.tsx → lib/clvAgentHealth.ts
- `BotPanel()` --calls--> `clvAgentSilent()`  [EXTRACTED]
  src/components/BotPanel.tsx → lib/clvAgentHealth.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Extension Import Pipeline** — extension_readme_session_capture, extension_readme_bet_reading, extension_readme_bookie_mappers, extension_readme_deduplication_updates, extension_readme_bettrackr_api_delivery [EXTRACTED 1.00]
- **Sports Betting Tracking Motif** — public_pwa_192x192_betting_slip, public_pwa_192x192_soccer_ball, public_pwa_192x192_performance_bar_chart [INFERRED 0.85]
- **Sports Analytics Branding** — public_pwa_512x512_bettrackr_pwa_icon, public_pwa_512x512_football, public_pwa_512x512_performance_analytics, public_pwa_512x512_upward_trend, public_pwa_512x512_betting_ticket [INFERRED 0.95]

## Communities (168 total, 46 thin omitted)

### Community 0 - "bankroll.ts"
Cohesion: 0.26
Nodes (8): calculateBankroll(), countsTowardsBalance(), countsTowardsExposure(), dayOf(), Event, round2(), toTimestamp(), BankrollPoint

### Community 1 - "background.js"
Cohesion: 0.07
Nodes (52): accountsForBookmaker(), betanoRequestId(), betanoTokenWaiters, betPayload(), BETTRACKR_APP_URLS, closingOddsEnabled(), configForImport(), detectBookmakerUsernames() (+44 more)

### Community 2 - "instalar.sh"
Cohesion: 0.34
Nodes (13): aviso(), correr(), DEBIAN_FRONTEND, diz(), erro(), instalar_programa(), pedir_segredo(), servico_agente() (+5 more)

### Community 3 - "dependencies"
Cohesion: 0.04
Nodes (49): bcryptjs, @capacitor/android, @capacitor/app, @capacitor/camera, @capacitor/core, @capacitor/filesystem, @capacitor/haptics, @capacitor/keyboard (+41 more)

### Community 4 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, adm-zip, tsx, @types/node, @types/pg, @types/react-dom, vite-plugin-pwa, adm-zip (+5 more)

### Community 5 - "insightsRoutes.ts"
Cohesion: 0.06
Nodes (77): betClv(), betClvAtTakenPrice(), betClvNoVig(), ClvBet, ClvBetResult, clvDuplicateKey(), clvEntre(), ClvSelection (+69 more)

### Community 6 - "mapper.js"
Cohesion: 0.19
Nodes (18): refOf, amountOrNull(), betclicRef(), betclicSelectionResult(), calc(), cashoutReturn(), formatDateTime(), isCashoutResult() (+10 more)

### Community 7 - "compilerOptions"
Cohesion: 0.06
Nodes (33): agent, bootstrap.ts, bun, db, DOM, DOM.Iterable, lib, middleware (+25 more)

### Community 8 - "host_permissions"
Cohesion: 0.05
Nodes (40): action, default_icon, default_popup, default_title, background, service_worker, type, content_scripts (+32 more)

### Community 9 - "popup.js"
Cohesion: 0.05
Nodes (43): accountBox, accountChoices, accountHints, accountOptionsByKey, accountsBox, accountSelects, accountUser, applyDetectedUsernames() (+35 more)

### Community 12 - "botWatch.ts"
Cohesion: 0.10
Nodes (35): alertTabFor(), BotActivity, botAlertText(), CLV_AGENT_FAILING_AFTER_MS, CLV_ALERT_KIND, clvAgentAlertText(), ClvWatchSummary, formatDuration() (+27 more)

### Community 13 - "marco0.ts"
Cohesion: 0.13
Nodes (31): [cmd, arg], cmdBets(), cmdCleanup(), cmdEnrol(), cmdLogin(), cmdVaultImport(), KEY_FILE, load() (+23 more)

### Community 14 - "MobileImport.tsx"
Cohesion: 0.25
Nodes (15): ScreenshotImporter(), AVAILABLE_BOOKMAKERS, Bookmaker, bookmakerByName(), BOOKMAKERS, defaultFreebetTypeFor(), matchBookmaker(), matchStatus() (+7 more)

### Community 15 - "clvRoutes.ts"
Cohesion: 0.10
Nodes (29): betclicMatchPath(), devig(), leadMinutesFrom(), asArray(), BetRow, CAPTURE_CUTOFF_MIN, CAPTURE_WINDOW_MIN, curaDeHorario() (+21 more)

### Community 16 - "MobileBets.tsx"
Cohesion: 0.11
Nodes (18): ClvLockInline(), ClvLockPanel(), ClvLockProps, BULK_MONEY_OPTIONS, BULK_STATUS_OPTIONS, CLV_OPTIONS, formatDay(), KeyOption (+10 more)

### Community 18 - "inject-betano.js"
Cohesion: 0.31
Nodes (9): emitIdentity(), fetchCustomerIdFromApi(), fetchUsernameFromBalance(), headersToObject(), isBetanoRequest(), maybeCaptureIdentityFromResponse(), readInitialStateIdentity(), rememberHeaders() (+1 more)

### Community 19 - "backStack.ts"
Cohesion: 0.23
Nodes (9): BackEntry, push(), remove(), stack, useBackHandler(), BottomSheet(), BottomSheetProps, SheetPage() (+1 more)

### Community 20 - "Sports Betting Analytics"
Cohesion: 0.70
Nodes (5): Betting Slip, Performance Bar Chart, Soccer Ball, Sports Betting Analytics, Sports Betting Analytics App Icon

### Community 21 - "BetTrackr PWA Icon"
Cohesion: 0.50
Nodes (5): Betting Ticket, BetTrackr PWA Icon, Football, Performance Analytics, Upward Trend

### Community 22 - "mapper-solverde.js"
Cohesion: 0.31
Nodes (12): runSolverdeImport(), flattenSelections(), formatDateTime(), isCashoutStatus(), mapSolverdeBet(), mapSolverdeBets(), mapStatus(), normalize() (+4 more)

### Community 23 - "inject.js"
Cohesion: 0.32
Nodes (4): looksLikeBetsApi(), looksLikeIdentityApi(), report(), sniffIdentity()

### Community 24 - "bettrackr-identity.js"
Cohesion: 0.46
Nodes (5): cleanBaseUrl(), cleanUserId(), responseError(), runAfterBettrackrVerification(), verifyBettrackrIdentity()

### Community 25 - "adminRoutes.ts"
Cohesion: 0.12
Nodes (24): accessFromRow(), AccessSource, asDate(), ENTITLED_SQL, hasBotAccess(), iso(), isStaff(), loadAccess() (+16 more)

### Community 27 - "Bet"
Cohesion: 0.27
Nodes (13): BetsManagerProps, BookieAccountsCardProps, DashboardProps, ScreenshotImporterProps, SettingsProps, MobileBetsProps, MobileDashboardProps, MobileImportProps (+5 more)

### Community 28 - "server.ts"
Cohesion: 0.07
Nodes (15): Bucket, rateLimit(), ref_node_child_process, ref_node_util, router, router, router, router (+7 more)

### Community 29 - "importers.test.js"
Cohesion: 0.18
Nodes (16): createSixMonthWindows(), EARLIEST_HISTORY, fetchBetanoHistory(), fetchPages(), fetchBetclicHistory(), comparableExisting(), importedBetChanged(), importKeyOf() (+8 more)

### Community 30 - "users"
Cohesion: 0.11
Nodes (18): friendships, bookie_accounts, admin_audit_log, subscriptions, bankroll_movements, bookie_accounts, bot_runs, bot_context_tokens (+10 more)

### Community 32 - "content-betclic.js"
Cohesion: 0.60
Nodes (5): announceBetclicPage(), betclicLoggedIn(), captureBetclicUsername(), extensionAlive(), extractBetclicUsername()

### Community 34 - "check-i18n.mjs"
Cohesion: 0.08
Nodes (23): ref_node_fs, ref_node_path, ref_node_url, distDir, EXCLUDE, root, versionFile, zipFile (+15 more)

### Community 36 - "mapper-betano.js"
Cohesion: 0.24
Nodes (16): runBetanoImport(), waitForBetanoTokens(), betanoRef(), CASHOUT_STATUS_TOKENS, dateTime(), flattenSelections(), isBetanoCashout(), mapBetanoBet() (+8 more)

### Community 37 - "authApi.ts"
Cohesion: 0.10
Nodes (27): AppProps, AccountPanel(), AccountPanelProps, AuthPage(), handleSubmit(), AuthPageProps, Mode, ERROR_KEYS (+19 more)

### Community 48 - "types.ts"
Cohesion: 0.15
Nodes (11): ref_bun_test, FilteredBetsSummary(), FilteredBetsSummaryProps, makeInitialLogs(), useAuditLog(), AuditDetail, DashboardStats, FilteredBetsSummary (+3 more)

### Community 49 - "vault.ts"
Cohesion: 0.23
Nodes (12): decryptFromFile(), deriveKey(), encryptToFile(), readPassphrase(), saveSession(), saveVault(), SessionState, VaultContents (+4 more)

### Community 50 - "BotPanel.tsx"
Cohesion: 0.14
Nodes (19): ActivationBadge(), ActivationCard(), BotMode, BotPanel(), ClvAgentStaleBanner(), isBetclic(), loadHiddenAccounts(), RunCard() (+11 more)

### Community 51 - "MobileAdmin.tsx"
Cohesion: 0.11
Nodes (41): AdminDashboard(), AdminDashboardProps, DeleteDialog(), GrantDialog(), RevokeDialog(), TONE, TrialDialog(), NotificationsPanel() (+33 more)

### Community 52 - "Settings.tsx"
Cohesion: 0.19
Nodes (20): BankrollCard(), BankrollCardProps, KINDS, todayKey(), BookieAccountsCard(), Settings(), ACTION_KEYS, auditAction() (+12 more)

### Community 53 - "authFetch"
Cohesion: 0.27
Nodes (17): useBets(), authFetch(), SessionExpiredError, ApiBetRow, createBet(), createBets(), deleteAllBets(), deleteBet() (+9 more)

### Community 54 - "src/index.ts"
Cohesion: 0.17
Nodes (24): deleteContextToken(), fetchFreshToken(), heartbeat(), pushContextToken(), AccountRuntime, Credential, discoverLocalAccounts(), enrolAndSave() (+16 more)

### Community 55 - "softAuthenticator.ts"
Cohesion: 0.18
Nodes (20): AssertionResult, buildAttestationObject(), buildAuthData(), buildClientDataJSON(), cborBytes(), cborHead(), cborInt(), cborNint() (+12 more)

### Community 56 - "recon-markets.mjs"
Cohesion: 0.25
Nodes (12): aceite(), args, fixtureOut, grupos(), htmlFile, listagemDeJogos(), listar, main() (+4 more)

### Community 57 - "liveUpdate.ts"
Cohesion: 0.12
Nodes (11): ErrorBoundary, Props, State, storedLanguage(), initLiveUpdate(), procurarAtualizacao(), VersaoRemota, hideSplashScreen() (+3 more)

### Community 58 - "MobileInsights.tsx"
Cohesion: 0.11
Nodes (28): AIInsights(), AIInsightsProps, AiProgress(), ConfidenceDots(), InsightsResponse, Pick, PickClv, toneClasses() (+20 more)

### Community 59 - "sync.ts"
Cohesion: 0.13
Nodes (25): fetchBetclicBets(), FetchBetsOptions, fetchPage(), Activation, BettrackrConfig, extractImportKey(), fetchActivations(), HeartbeatPayload (+17 more)

### Community 60 - "dataTransfer.ts"
Cohesion: 0.13
Nodes (13): BANKROLL_KINDS, buildBetsCSV(), deliverTextFile(), exportBetsCSV(), importBetsFromFile(), parseCSVRow(), sanitizeBankrollMovements(), runImport() (+5 more)

### Community 61 - "useI18n"
Cohesion: 0.21
Nodes (12): ClvRunRow(), RunRow(), useRunFormat(), EnabledBookmakersCard(), EnabledBookmakersCardProps, FreebetAsterisk(), PasswordCard(), PasswordCardProps (+4 more)

### Community 62 - "betclicOdds.ts"
Cohesion: 0.15
Nodes (20): collectMarkets(), collectSelectionOdds(), FairOdd, findCompetition(), findKickoffUtc(), findMatchNode(), kickoffMs(), lisbonOffsetMs() (+12 more)

### Community 63 - "clv-agent.ts"
Cohesion: 0.19
Nodes (21): betclicPath(), bettrackr(), correr(), descobrirJogos(), dorme(), hojeEmLisboa(), lerCategorias(), lerJogo() (+13 more)

### Community 64 - "parseJsonResponse"
Cohesion: 0.34
Nodes (16): Social(), SocialProps, parseJsonResponse(), acceptFriendRequest(), fetchFriendBets(), listFriends(), listRequests(), removeFriend() (+8 more)

### Community 65 - "BetsManager.tsx"
Cohesion: 0.15
Nodes (13): BULK_MONEY_OPTIONS, BULK_STATUS_OPTIONS, SortDirection, SortField, FiltersBar(), FiltersBarProps, useUrlFilterSync(), UseUrlFilterSyncOptions (+5 more)

### Community 66 - "O bot completo (Metade A)"
Cohesion: 0.08
Nodes (23): 0. Preparar, 1. Mover a chave para o cofre cifrado, 1. Obter o teu Bearer token da Betclic, 2. Registar a passkey de teste, 2. Uma passagem em dry-run (nao envia nada, so imprime), 3. A serio: enviar para o BetTrackr, 3. Entrar com ela — a pergunta do teste, 4. A correr sozinho de 30 em 30 min (telemovel / Termux, como o CLV) (+15 more)

### Community 67 - "AuthenticatedRequest"
Cohesion: 0.21
Nodes (8): CAMPOS_DA_METADATA, CAMPOS_DA_PERNA, comClvSeEntitled(), semClv(), AccessState, AccessRequest, AuthenticatedRequest, router

### Community 68 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, esModuleInterop, lib, module, moduleResolution, noEmit, skipLibCheck, strict (+7 more)

### Community 69 - "betStatus.ts"
Cohesion: 0.27
Nodes (10): CASHOUT_TOKENS, compactStatusToken(), hasCashoutSignal(), isCashoutStatusValue(), normalizeBetStatus(), parseBetMetadata(), STATUS_ALIASES, statusToken() (+2 more)

### Community 70 - "botRoutes.ts"
Cohesion: 0.23
Nodes (8): activationConfigured(), activationKeyMaterial(), decryptToken(), deriveKey(), encryptToken(), resolveBotAlert(), router, ORIG

### Community 71 - "NotificationsPanel.tsx"
Cohesion: 0.12
Nodes (19): BOT_STALL_KEYS, BotAlertBanner(), CARD, NotificationItem(), NotificationsMode, PushStatus(), STALL_KEYS, StalledBody() (+11 more)

### Community 72 - "bot/package.json"
Cohesion: 0.17
Nodes (11): description, name, private, scripts, marco0, once, start, test (+3 more)

### Community 84 - "App.tsx"
Cohesion: 0.08
Nodes (40): App(), DesktopApp, BrandMark(), DashboardBetsFilters, AdminDashboard, AIInsights, BetsManager, BotPanel (+32 more)

### Community 85 - "TKey"
Cohesion: 0.31
Nodes (7): StallKeys, LocalizedError, ImportResult, TVars, TKey, SubscriptionDisplay, NavItem

### Community 86 - "isNativeApp"
Cohesion: 0.15
Nodes (26): INCLUDED, PaywallNotice(), PaywallNoticeProps, INCLUDED, SubscriptionCard(), SubscriptionCardProps, TONE_BADGE, ERROR_KEYS (+18 more)

### Community 87 - "billingRoutes.ts"
Cohesion: 0.24
Nodes (13): accessEndsAt(), cancelStripeSubscription(), ensureCustomer(), getStripe(), isEnding(), isStripeConfigured(), periodEndOf(), priceOf() (+5 more)

### Community 88 - "Toast.tsx"
Cohesion: 0.25
Nodes (8): notifyHaptic(), ACCENT, ICONS, ToastApi, ToastContext, ToastKind, ToastProvider(), ToastState

### Community 89 - "gen-icons.mjs"
Cohesion: 0.18
Nodes (8): ref_fs, ref_path, ref_png_to_ico, ref_sharp, ref_url, base, master, repoRoot

### Community 90 - "ExampleInstrumentedTest.java"
Cohesion: 0.24
Nodes (8): ExampleInstrumentedTest, ExampleUnitTest, androidx.test.ext.junit.runners.AndroidJUnit4, assert, context, instrumentationregistry, org.junit.runner.RunWith, org.junit.Test

### Community 91 - "atualizar-bot.sh"
Cohesion: 0.38
Nodes (11): aviso(), buscar(), correr(), diz(), erro(), expande(), ficheiros_de(), sem_horario() (+3 more)

### Community 92 - "authMiddleware.ts"
Cohesion: 0.12
Nodes (13): authenticatedUserFromRequest(), authenticateToken(), cookieValue(), getJwtSecret(), SESSION_COOKIE, tokenFromRequest(), getJwtSecret(), KNOWN_CLIENTS (+5 more)

### Community 93 - "betsRoutes.ts"
Cohesion: 0.15
Nodes (13): BET_SELECT_COLUMNS, asSelections(), CLOSING_ODD_META_KEYS, combineClosingOdds(), legKey(), ownsClosingOdds(), parseBetPayload(), ParsedPayload (+5 more)

### Community 96 - "haptics.ts"
Cohesion: 0.22
Nodes (9): haptics(), ImpactWeight, NotificationKind, selectionHaptic(), PullToRefresh(), PullToRefreshProps, SwipeableRow(), SwipeableRowProps (+1 more)

### Community 97 - "make-admin.mjs"
Cohesion: 0.33
Nodes (5): botuser, founder, isLocalDb, pool, remove

### Community 99 - "BetclicImport.tsx"
Cohesion: 0.19
Nodes (15): BetclicImport(), BetclicImportProps, EXTENSION_BOOKIE_KEYS, EXTENSION_BOOKIES, importSummary(), InstallSteps(), loadAccountChoices(), AllSourcesImportResult (+7 more)

### Community 101 - "Dashboard.tsx"
Cohesion: 0.15
Nodes (23): FilterDropdown(), FilterDropdownOption, FilterDropdownProps, calendarDaysFor(), EMPTY_TIMEFRAME_FILTER, formatDateKey(), fromLocalDateKey(), isTimeframe() (+15 more)

### Community 102 - "bankrollApi.ts"
Cohesion: 0.36
Nodes (10): useBankroll(), ApiMovementRow, BankrollMovementInput, createMovement(), deleteMovement(), fetchMovements(), mapMovementFromApi(), updateMovement() (+2 more)

### Community 104 - "useBetForm.ts"
Cohesion: 0.21
Nodes (14): ClosingOddsModal(), ClosingOddsModalProps, describeLeg(), legKey(), FormSelection, nowLocal(), useBetForm(), combineFormOdds() (+6 more)

### Community 105 - "MobileApp.tsx"
Cohesion: 0.15
Nodes (14): MobileApp, AccountSheet(), runTopBackHandler(), useAndroidBackButton(), MobileAdmin, MobileBets, MobileBot, MobileDashboard (+6 more)

### Community 107 - "longPress.ts"
Cohesion: 0.12
Nodes (7): ref_node_test, createLongPressController(), LongPressController, LongPressOptions, TimerHandle, resolveSelectionDisplayResult(), EXPECTED_PT

### Community 109 - "closing-odds.js"
Cohesion: 0.13
Nodes (30): getSnapshots(), readCurrentOdds(), readMatchOdds(), runClosingOddsPass(), scheduleClosingOddsAlarm(), writeClosingOdd(), acceptSnapshot(), betclicMatchPath() (+22 more)

### Community 111 - "pool.ts"
Cohesion: 0.20
Nodes (6): connect(), getPool(), query(), Kind, router, VALID_KINDS

### Community 115 - "apiError"
Cohesion: 0.20
Nodes (18): useAccounts(), useSubscription(), ApiAccountRow, createAccount(), deleteAccount(), fetchAccounts(), mapAccountFromApi(), renameAccount() (+10 more)

### Community 118 - "betclicGrpc.ts"
Cohesion: 0.21
Nodes (15): lerCategoria(), bytesDe(), Campo, campos(), campoTexto(), categoriasDaPagina(), comoSelecao(), GRPC_HEADERS (+7 more)

### Community 133 - "MobileDashboard.tsx"
Cohesion: 0.12
Nodes (17): ClosingOddsSheet(), ClosingOddsSheetProps, describeLeg(), legKey(), MobileDashboard, MobileMemberProfile(), MobileMemberProfileProps, statusMeta() (+9 more)

### Community 137 - "Pressable"
Cohesion: 0.33
Nodes (5): ListGroup(), ListItem(), ListItemProps, Pressable(), PressableProps

### Community 140 - "religar-bot.sh"
Cohesion: 0.35
Nodes (10): aviso(), correr(), diz(), erro(), expande(), log_de(), log_em(), sem_horario() (+2 more)

### Community 142 - "ui/index.ts"
Cohesion: 0.21
Nodes (11): tapHaptic(), ChipGroup(), ChipGroupProps, FAB(), FABProps, ChipOption, FilterChips(), FilterChipsProps (+3 more)

### Community 152 - "apiBase.ts"
Cohesion: 0.17
Nodes (10): API_BASE, configured, UPDATE_BASES, readOverride(), shouldUseMobileUI(), UiOverride, useMobileUI(), exitNativeApp() (+2 more)

### Community 153 - "betclic-session.test.js"
Cohesion: 0.19
Nodes (13): BETCLIC_API_BASE, BETCLIC_TAB_URLS, decodeJwtPayload(), readBetclicTokenFn(), syncBetclicToken(), usableBetclicToken(), withTimeout(), b64() (+5 more)

### Community 154 - "BetsManager"
Cohesion: 0.28
Nodes (11): chave(), normalizeSport(), POR_CHAVE, SPORT_ALIASES, BetsManager(), hasBetsWithoutSport(), lacksSport(), listSports() (+3 more)

### Community 156 - "safeNum"
Cohesion: 0.39
Nodes (7): Dashboard(), MemberProfile(), MemberProfileProps, statusMeta(), normalizeSelections(), calculateDashboardStats(), safeNum()

### Community 179 - "scripts"
Cohesion: 0.14
Nodes (14): scripts, android:open, android:sync, build, build:agent, build:bot, check:i18n, clean (+6 more)

### Community 182 - "index.tsx"
Cohesion: 0.16
Nodes (22): EN, buildValue(), DICTS, I18nContext, I18nProvider(), I18nValue, interpolate(), pick() (+14 more)

### Community 195 - "vercel.json"
Cohesion: 0.20
Nodes (9): fra1, builds, crons, test, git, deploymentEnabled, regions, routes (+1 more)

### Community 210 - "package.json"
Cohesion: 0.33
Nodes (5): description, name, private, type, version

### Community 218 - "Q: Analyze last commit from remote mourato and merge while preserving cashout filtering and status behavior"
Cohesion: 0.40
Nodes (4): Answer, Outcome, Q: Analyze last commit from remote mourato and merge while preserving cashout filtering and status behavior, Source Nodes

### Community 221 - "gradlew"
Cohesion: 0.83
Nodes (3): gradlew script, die(), warn()

## Knowledge Gaps
- **509 isolated node(s):** `Trabalho`, `Tipo`, `Relatorio`, `LISTAGENS`, `KEY_FILE` (+504 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 698 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Bet` connect `Bet` to `parseJsonResponse`, `BetsManager.tsx`, `bankroll.ts`, `Dashboard.tsx`, `authApi.ts`, `insightsRoutes.ts`, `useBetForm.ts`, `MobileDashboard.tsx`, `MobileImport.tsx`, `dataTransfer.ts`, `types.ts`, `MobileBets.tsx`, `MobileAdmin.tsx`, `App.tsx`, `Settings.tsx`, `authFetch`, `BetsManager`, `safeNum`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Why does `useI18n()` connect `useI18n` to `MobileDashboard.tsx`, `MobileImport.tsx`, `MobileBets.tsx`, `BetsManager`, `Bet`, `safeNum`, `authApi.ts`, `types.ts`, `BotPanel.tsx`, `MobileAdmin.tsx`, `Settings.tsx`, `index.tsx`, `MobileInsights.tsx`, `parseJsonResponse`, `BetsManager.tsx`, `NotificationsPanel.tsx`, `isNativeApp`, `BetclicImport.tsx`, `Dashboard.tsx`, `useBetForm.ts`, `apiError`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Why does `combineClosingOdds()` connect `clvRoutes.ts` to `BetsManager.tsx`, `insightsRoutes.ts`, `useBetForm.ts`, `authFetch`, `BetsManager`, `dataTransfer.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **What connects `Trabalho`, `Tipo`, `Relatorio` to the rest of the system?**
  _509 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `background.js` be split into smaller, more focused modules?**
  _Cohesion score 0.06766917293233082 - nodes in this community are weakly interconnected._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.04081632653061224 - nodes in this community are weakly interconnected._
- **Should `insightsRoutes.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.056948798328108674 - nodes in this community are weakly interconnected._
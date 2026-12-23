# Graph Report - bot-clv-vps-portugal-14ceda  (2026-12-23)

## Corpus Check
- 300 files · ~332,361 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2113 nodes · 5348 edges · 168 communities (93 shown, 45 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 65 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4fc3737f`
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
- types.ts
- clvRoutes.ts
- MobileBets.tsx
- Bookmaker Import Actions
- inject-betano.js
- backStack.ts
- Sports Betting Analytics
- BetTrackr PWA Icon
- importers.test.js
- inject.js
- bettrackr-identity.js
- adminRoutes.ts
- content-bettrackr.js
- dataTransfer.ts
- server.ts
- import-utils.js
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
- DesktopApp.tsx
- vault.ts
- BotPanel.tsx
- MobileAdmin.tsx
- Settings.tsx
- betsApi.ts
- src/index.ts
- softAuthenticator.ts
- recon-markets.mjs
- MobileDashboard.tsx
- MobileInsights.tsx
- sync.ts
- App.tsx
- TKey
- betclicOdds.ts
- clv-agent.ts
- parseJsonResponse
- messageOf
- O bot completo (Metade A)
- clvVisibility.ts
- compilerOptions
- ref_bun_test
- botRoutes.ts
- useI18n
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
- navigation.ts
- useAuditLog.ts
- isNativeApp
- billingRoutes.ts
- adminApi.ts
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
- BetsManager
- BetsManager.tsx
- authFetch
- @capacitor/android
- MobileApp.tsx
- @capacitor/app
- @capacitor/haptics
- closing-odds.js
- @capacitor/share
- @capgo/capacitor-updater
- @google/genai
- jsonwebtoken
- src/lib/push.ts
- lucide-react
- react
- betclicGrpc.ts
- daily_insights
- apiBase.ts
- Bet
- selectionDisplayResult.ts
- pool.ts
- ui/index.ts
- FilteredBetsSummary.tsx
- religar-bot.sh
- importDedup.ts
- bookie_accounts
- ref_node_assert
- LongPressController
- 026_clv_agent_runs.sql
- initialData.ts
- betclic-session.test.js
- usePreferences.ts
- platform.ts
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
2. `authFetch()` - 66 edges
3. `parseJsonResponse()` - 64 edges
4. `apiError` - 63 edges
5. `Bet` - 63 edges
6. `isNativeApp()` - 40 edges
7. `messageOf()` - 39 edges
8. `TKey` - 34 edges
9. `safeNum()` - 34 edges
10. `BetsManager()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `lerJogo()` --calls--> `readMatchPage()`  [EXTRACTED]
  agent/clv-agent.ts → lib/betclicOdds.ts
- `lerCategorias()` --calls--> `cabecalhosDaPagina()`  [EXTRACTED]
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

## Communities (168 total, 45 thin omitted)

### Community 0 - "bankroll.ts"
Cohesion: 0.15
Nodes (15): amountText(), BankrollCard(), BankrollCardProps, KINDS, todayKey(), calculateBankroll(), countsTowardsBalance(), countsTowardsExposure() (+7 more)

### Community 1 - "background.js"
Cohesion: 0.07
Nodes (51): accountsForBookmaker(), betanoTokenWaiters, betPayload(), BETTRACKR_APP_URLS, closingOddsEnabled(), configForImport(), detectBookmakerUsernames(), ensureBetanoHistoryTab() (+43 more)

### Community 2 - "instalar.sh"
Cohesion: 0.34
Nodes (13): aviso(), correr(), DEBIAN_FRONTEND, diz(), erro(), instalar_programa(), pedir_segredo(), servico_agente() (+5 more)

### Community 3 - "dependencies"
Cohesion: 0.06
Nodes (31): bcryptjs, @capacitor/camera, @capacitor/core, @capacitor/filesystem, @capacitor/keyboard, @capacitor/push-notifications, @capacitor/splash-screen, @capacitor/status-bar (+23 more)

### Community 4 - "devDependencies"
Cohesion: 0.06
Nodes (35): @capacitor/cli, esbuild, devDependencies, adm-zip, @capacitor/cli, esbuild, tailwindcss, @tailwindcss/vite (+27 more)

### Community 5 - "insightsRoutes.ts"
Cohesion: 0.06
Nodes (79): betClv(), betClvAtTakenPrice(), betClvNoVig(), ClvBet, ClvBetResult, clvDuplicateKey(), clvEntre(), ClvSelection (+71 more)

### Community 6 - "mapper.js"
Cohesion: 0.26
Nodes (15): amountOrNull(), betclicRef(), betclicSelectionResult(), calc(), cashoutReturn(), formatDateTime(), isCashoutResult(), mapBet() (+7 more)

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

### Community 14 - "types.ts"
Cohesion: 0.16
Nodes (26): ScreenshotImporter(), FormSelection, FormMoney, combineFormOdds(), FormSelectionRow, mergeSelection(), AVAILABLE_BOOKMAKERS, Bookmaker (+18 more)

### Community 15 - "clvRoutes.ts"
Cohesion: 0.10
Nodes (28): betclicMatchPath(), devig(), leadMinutesFrom(), MatchPage, asArray(), BetRow, CAPTURE_CUTOFF_MIN, CAPTURE_WINDOW_MIN (+20 more)

### Community 16 - "MobileBets.tsx"
Cohesion: 0.08
Nodes (23): BetsManagerProps, ClvLockInline(), ClvLockPanel(), ClvLockProps, BetFormDefaults, BetSelectionAction, betSelectionReducer(), BetSelectionState (+15 more)

### Community 18 - "inject-betano.js"
Cohesion: 0.31
Nodes (9): emitIdentity(), fetchCustomerIdFromApi(), fetchUsernameFromBalance(), headersToObject(), isBetanoRequest(), maybeCaptureIdentityFromResponse(), readInitialStateIdentity(), rememberHeaders() (+1 more)

### Community 19 - "backStack.ts"
Cohesion: 0.25
Nodes (8): BackEntry, push(), remove(), stack, useBackHandler(), BottomSheet(), BottomSheetProps, SheetPage()

### Community 20 - "Sports Betting Analytics"
Cohesion: 0.70
Nodes (5): Betting Slip, Performance Bar Chart, Soccer Ball, Sports Betting Analytics, Sports Betting Analytics App Icon

### Community 21 - "BetTrackr PWA Icon"
Cohesion: 0.50
Nodes (5): Betting Ticket, BetTrackr PWA Icon, Football, Performance Analytics, Upward Trend

### Community 22 - "importers.test.js"
Cohesion: 0.16
Nodes (20): createSixMonthWindows(), EARLIEST_HISTORY, fetchBetanoHistory(), fetchPages(), mapBetclicBet, flattenSelections(), formatDateTime(), isCashoutStatus() (+12 more)

### Community 23 - "inject.js"
Cohesion: 0.32
Nodes (4): looksLikeBetsApi(), looksLikeIdentityApi(), report(), sniffIdentity()

### Community 24 - "bettrackr-identity.js"
Cohesion: 0.46
Nodes (5): cleanBaseUrl(), cleanUserId(), responseError(), runAfterBettrackrVerification(), verifyBettrackrIdentity()

### Community 25 - "adminRoutes.ts"
Cohesion: 0.10
Nodes (29): BET_SELECT_COLUMNS, accessFromRow(), AccessSource, AccessState, asDate(), ENTITLED_SQL, hasBotAccess(), iso() (+21 more)

### Community 27 - "dataTransfer.ts"
Cohesion: 0.11
Nodes (18): LocalizedError, BANKROLL_KINDS, buildBetsCSV(), importBetsFromFile(), ImportResult, parseCSV(), readCSV(), sanitizeBankrollMovements() (+10 more)

### Community 28 - "server.ts"
Cohesion: 0.07
Nodes (16): Bucket, rateLimit(), ref_node_child_process, ref_node_util, router, router, router, router (+8 more)

### Community 29 - "import-utils.js"
Cohesion: 0.50
Nodes (7): comparableExisting(), importedBetChanged(), importKeyOf(), indexExistingBets(), metadataOf(), reconcileImportedBets(), stable()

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
Cohesion: 0.18
Nodes (19): betanoRequestId(), fetchBetanoBets(), requestBetanoPage(), runBetanoImport(), waitForBetanoTokens(), betanoRef(), CASHOUT_STATUS_TOKENS, dateTime() (+11 more)

### Community 37 - "authApi.ts"
Cohesion: 0.13
Nodes (24): AccountPanel(), AccountPanelProps, handleSubmit(), ERROR_KEYS, MIN_PASSWORD_LENGTH, apiUrl(), AuthError, changePassword() (+16 more)

### Community 48 - "DesktopApp.tsx"
Cohesion: 0.12
Nodes (15): DesktopApp, AuthPage(), AuthPageProps, Mode, BrandMark(), AdminDashboard, AIInsights, BetsManager (+7 more)

### Community 49 - "vault.ts"
Cohesion: 0.23
Nodes (12): decryptFromFile(), deriveKey(), encryptToFile(), readPassphrase(), saveSession(), saveVault(), SessionState, VaultContents (+4 more)

### Community 50 - "BotPanel.tsx"
Cohesion: 0.14
Nodes (19): ActivationBadge(), ActivationCard(), BotMode, BotPanel(), ClvAgentStaleBanner(), isBetclic(), loadHiddenAccounts(), RunCard() (+11 more)

### Community 51 - "MobileAdmin.tsx"
Cohesion: 0.15
Nodes (19): AdminDashboard(), AdminDashboardProps, DeleteDialog(), GrantDialog(), RevokeDialog(), TONE, TrialDialog(), ACCESS_KEY (+11 more)

### Community 52 - "Settings.tsx"
Cohesion: 0.15
Nodes (31): BetclicImportProps, BookieAccountsCard(), BookieAccountsCardProps, PaywallNoticeProps, Settings(), SettingsProps, SubscriptionCardProps, ACTION_KEYS (+23 more)

### Community 53 - "betsApi.ts"
Cohesion: 0.19
Nodes (23): combineClosingOdds(), validClosingOdd(), useBets(), ApiBetRow, betBatches(), createBet(), createBets(), deleteAllBets() (+15 more)

### Community 54 - "src/index.ts"
Cohesion: 0.16
Nodes (25): deleteContextToken(), fetchActivations(), fetchFreshToken(), heartbeat(), pushContextToken(), AccountRuntime, Credential, discoverLocalAccounts() (+17 more)

### Community 55 - "softAuthenticator.ts"
Cohesion: 0.18
Nodes (20): AssertionResult, buildAttestationObject(), buildAuthData(), buildClientDataJSON(), cborBytes(), cborHead(), cborInt(), cborNint() (+12 more)

### Community 56 - "recon-markets.mjs"
Cohesion: 0.25
Nodes (12): aceite(), args, fixtureOut, grupos(), htmlFile, listagemDeJogos(), listar, main() (+4 more)

### Community 57 - "MobileDashboard.tsx"
Cohesion: 0.14
Nodes (19): chave(), normalizeSport(), POR_CHAVE, SPORT_ALIASES, hasBetsWithoutSport(), lacksSport(), listSports(), matchesSportFilter() (+11 more)

### Community 58 - "MobileInsights.tsx"
Cohesion: 0.11
Nodes (29): AIInsights(), AIInsightsProps, AiProgress(), ConfidenceDots(), InsightsResponse, Pick, PickClv, toneClasses() (+21 more)

### Community 59 - "sync.ts"
Cohesion: 0.12
Nodes (26): fetchBetclicBets(), FetchBetsOptions, fetchPage(), Activation, BettrackrConfig, extractImportKey(), HeartbeatPayload, KnownBet (+18 more)

### Community 60 - "App.tsx"
Cohesion: 0.28
Nodes (9): App(), useLanguageSync(), useTheme(), getStoredUser(), isAuthenticated(), updateLanguage(), AppTab, tabFromPath() (+1 more)

### Community 61 - "TKey"
Cohesion: 0.11
Nodes (22): BetclicImport(), EXTENSION_BOOKIE_KEYS, EXTENSION_BOOKIES, importSummary(), InstallSteps(), loadAccountChoices(), EnabledBookmakersCard(), EnabledBookmakersCardProps (+14 more)

### Community 62 - "betclicOdds.ts"
Cohesion: 0.16
Nodes (19): collectMarkets(), collectSelectionOdds(), FairOdd, findCompetition(), findKickoffUtc(), findMatchNode(), kickoffMs(), lisbonOffsetMs() (+11 more)

### Community 63 - "clv-agent.ts"
Cohesion: 0.19
Nodes (21): betclicPath(), bettrackr(), correr(), descobrirJogos(), dorme(), hojeEmLisboa(), lerCategorias(), lerJogo() (+13 more)

### Community 64 - "parseJsonResponse"
Cohesion: 0.34
Nodes (16): Social(), SocialProps, parseJsonResponse(), acceptFriendRequest(), fetchFriendBets(), listFriends(), listRequests(), removeFriend() (+8 more)

### Community 65 - "messageOf"
Cohesion: 0.33
Nodes (10): useAccounts(), useSubscription(), ApiAccountRow, createAccount(), deleteAccount(), fetchAccounts(), mapAccountFromApi(), renameAccount() (+2 more)

### Community 66 - "O bot completo (Metade A)"
Cohesion: 0.08
Nodes (23): 0. Preparar, 1. Mover a chave para o cofre cifrado, 1. Obter o teu Bearer token da Betclic, 2. Registar a passkey de teste, 2. Uma passagem em dry-run (nao envia nada, so imprime), 3. A serio: enviar para o BetTrackr, 3. Entrar com ela — a pergunta do teste, 4. A correr sozinho de 30 em 30 min (telemovel / Termux, como o CLV) (+15 more)

### Community 67 - "clvVisibility.ts"
Cohesion: 0.38
Nodes (4): CAMPOS_DA_METADATA, CAMPOS_DA_PERNA, comClvSeEntitled(), semClv()

### Community 68 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, esModuleInterop, lib, module, moduleResolution, noEmit, skipLibCheck, strict (+7 more)

### Community 69 - "ref_bun_test"
Cohesion: 0.22
Nodes (11): ref_bun_test, CASHOUT_TOKENS, compactStatusToken(), hasCashoutSignal(), isCashoutStatusValue(), normalizeBetStatus(), parseBetMetadata(), STATUS_ALIASES (+3 more)

### Community 70 - "botRoutes.ts"
Cohesion: 0.23
Nodes (8): activationConfigured(), activationKeyMaterial(), decryptToken(), deriveKey(), encryptToken(), resolveBotAlert(), router, ORIG

### Community 71 - "useI18n"
Cohesion: 0.12
Nodes (23): ClvRunRow(), RunRow(), useRunFormat(), FreebetAsterisk(), BOT_STALL_KEYS, BotAlertBanner(), CARD, NotificationItem() (+15 more)

### Community 72 - "bot/package.json"
Cohesion: 0.17
Nodes (11): description, name, private, scripts, marco0, once, start, test (+3 more)

### Community 84 - "navigation.ts"
Cohesion: 0.24
Nodes (10): ADMIN_NAV_ITEM, BOT_NAV_ITEM, canSeeAdmin(), canSeeBot(), NAV_ITEMS, navItemsFor(), NOTIFICATIONS_VIEW_SEARCH, StoredUser (+2 more)

### Community 85 - "useAuditLog.ts"
Cohesion: 0.67
Nodes (3): makeInitialLogs(), useAuditLog(), AuditDetail

### Community 86 - "isNativeApp"
Cohesion: 0.16
Nodes (23): INCLUDED, PaywallNotice(), INCLUDED, SubscriptionCard(), TONE_BADGE, ERROR_KEYS, useBillingActions(), CheckoutOutcome (+15 more)

### Community 87 - "billingRoutes.ts"
Cohesion: 0.12
Nodes (22): accessEndsAt(), cancelAllSubscriptions(), cancelStripeSubscription(), ensureCustomer(), FINISHED_STATUSES, getStripe(), isEnding(), isFinishedStatus() (+14 more)

### Community 88 - "adminApi.ts"
Cohesion: 0.26
Nodes (18): useAdminPanel(), AdminAuditEntry, AdminOverview, AdminUser, AdminUserFilter, AdminUsersPage, call(), deleteUser() (+10 more)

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
Cohesion: 0.11
Nodes (24): asSelections(), CLOSING_ODD_LEG_KEYS, CLOSING_ODD_META_KEYS, closingOddUntouched(), combineClosingOdds(), dbErrorMessage(), forViewer(), handleBatch() (+16 more)

### Community 96 - "haptics.ts"
Cohesion: 0.11
Nodes (20): haptics(), ImpactWeight, NotificationKind, notifyHaptic(), tapHaptic(), FAB(), FABProps, ChipOption (+12 more)

### Community 97 - "make-admin.mjs"
Cohesion: 0.33
Nodes (5): botuser, founder, isLocalDb, pool, remove

### Community 99 - "BetsManager"
Cohesion: 0.28
Nodes (12): BetsManager(), useBetForm(), formMoneyOf(), formOdd(), untouchedReturns(), withoutCashoutSignal(), localDay(), localMinute() (+4 more)

### Community 101 - "BetsManager.tsx"
Cohesion: 0.11
Nodes (34): BULK_MONEY_OPTIONS, BULK_STATUS_OPTIONS, SortDirection, SortField, Dashboard(), DashboardBetsFilters, FilterDropdown(), FilterDropdownOption (+26 more)

### Community 102 - "authFetch"
Cohesion: 0.22
Nodes (19): useBankroll(), useNotifications(), fetchMemberBets(), apiError, authFetch(), ApiMovementRow, createMovement(), deleteMovement() (+11 more)

### Community 105 - "MobileApp.tsx"
Cohesion: 0.15
Nodes (13): MobileApp, runTopBackHandler(), exitNativeApp(), setThemeColorMeta(), useAndroidBackButton(), useNativeChrome(), MobileAdmin, MobileBets (+5 more)

### Community 109 - "closing-odds.js"
Cohesion: 0.13
Nodes (31): getSnapshots(), readCurrentOdds(), readMatchOdds(), runClosingOddsPass(), scheduleClosingOddsAlarm(), writeClosingOdd(), acceptSnapshot(), betclicMatchPath() (+23 more)

### Community 115 - "src/lib/push.ts"
Cohesion: 0.21
Nodes (9): PushStatus(), usePushNotifications(), forgetPushDevice(), getPushPermission(), loadPlugin(), PUSH_RECEIVED_EVENT, PushPermission, startPush() (+1 more)

### Community 118 - "betclicGrpc.ts"
Cohesion: 0.21
Nodes (15): lerCategoria(), bytesDe(), cabecalhosDaPagina(), Campo, campos(), campoTexto(), comoSelecao(), GRPC_HEADERS (+7 more)

### Community 131 - "apiBase.ts"
Cohesion: 0.21
Nodes (7): API_BASE, configured, UPDATE_BASES, initLiveUpdate(), procurarAtualizacao(), VersaoRemota, hideSplashScreen()

### Community 133 - "Bet"
Cohesion: 0.14
Nodes (22): ClosingOddsModal(), ClosingOddsModalProps, describeLeg(), legKey(), DashboardProps, MemberProfile(), MemberProfileProps, statusMeta() (+14 more)

### Community 135 - "selectionDisplayResult.ts"
Cohesion: 0.18
Nodes (7): ref_node_test, createLongPressController(), LongPressOptions, TimerHandle, resolveSelectionDisplayResult(), SelectionDisplayResult, EXPECTED_PT

### Community 136 - "pool.ts"
Cohesion: 0.20
Nodes (6): connect(), getPool(), query(), Kind, router, VALID_KINDS

### Community 137 - "ui/index.ts"
Cohesion: 0.15
Nodes (16): selectionHaptic(), ChipGroup(), ChipGroupProps, ListGroup(), ListItem(), ListItemProps, MobileCard(), SectionHeader() (+8 more)

### Community 138 - "FilteredBetsSummary.tsx"
Cohesion: 0.36
Nodes (4): FilteredBetsSummary(), FilteredBetsSummaryProps, calculateFilteredBetsSummary(), selectBetsForFinancialSummary()

### Community 140 - "religar-bot.sh"
Cohesion: 0.35
Nodes (10): aviso(), correr(), diz(), erro(), expande(), log_de(), log_em(), sem_horario() (+2 more)

### Community 142 - "importDedup.ts"
Cohesion: 0.60
Nodes (5): bucketOf(), importKeyOf(), instantOf(), onlyNewBets(), sameBet()

### Community 152 - "initialData.ts"
Cohesion: 0.50
Nodes (4): AppProps, InitialAppData, Window, StoredUser

### Community 153 - "betclic-session.test.js"
Cohesion: 0.19
Nodes (13): BETCLIC_API_BASE, BETCLIC_TAB_URLS, decodeJwtPayload(), readBetclicTokenFn(), syncBetclicToken(), usableBetclicToken(), withTimeout(), b64() (+5 more)

### Community 154 - "usePreferences.ts"
Cohesion: 0.60
Nodes (4): DEFAULT_PREFERENCES, detectLanguage(), loadPreferences(), usePreferences()

### Community 156 - "platform.ts"
Cohesion: 0.70
Nodes (4): readOverride(), shouldUseMobileUI(), UiOverride, useMobileUI()

### Community 179 - "scripts"
Cohesion: 0.14
Nodes (14): scripts, android:open, android:sync, build, build:agent, build:bot, check:i18n, clean (+6 more)

### Community 182 - "index.tsx"
Cohesion: 0.12
Nodes (25): ErrorBoundary, Props, State, storedLanguage(), EN, buildValue(), DICTS, I18nContext (+17 more)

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
- **514 isolated node(s):** `Trabalho`, `Tipo`, `Relatorio`, `LISTAGENS`, `KEY_FILE` (+509 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 710 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **45 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Bet` connect `Bet` to `parseJsonResponse`, `bankroll.ts`, `BetsManager`, `BetsManager.tsx`, `insightsRoutes.ts`, `dataTransfer.ts`, `FilteredBetsSummary.tsx`, `types.ts`, `importDedup.ts`, `MobileBets.tsx`, `MobileAdmin.tsx`, `Settings.tsx`, `betsApi.ts`, `navigation.ts`, `initialData.ts`, `MobileDashboard.tsx`, `adminApi.ts`, `App.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Why does `useI18n()` connect `useI18n` to `bankroll.ts`, `Bet`, `FilteredBetsSummary.tsx`, `types.ts`, `MobileBets.tsx`, `authApi.ts`, `DesktopApp.tsx`, `BotPanel.tsx`, `MobileAdmin.tsx`, `Settings.tsx`, `index.tsx`, `MobileDashboard.tsx`, `MobileInsights.tsx`, `TKey`, `parseJsonResponse`, `isNativeApp`, `adminApi.ts`, `BetsManager`, `BetsManager.tsx`, `authFetch`, `src/lib/push.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Why does `combineClosingOdds()` connect `betsApi.ts` to `BetsManager`, `insightsRoutes.ts`, `BetsManager.tsx`, `types.ts`, `clvRoutes.ts`, `dataTransfer.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **What connects `Trabalho`, `Tipo`, `Relatorio` to the rest of the system?**
  _514 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `background.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07017543859649122 - nodes in this community are weakly interconnected._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
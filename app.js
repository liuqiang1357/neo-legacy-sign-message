const READY_EVENT = "NEOLine.NEO.EVENT.READY";
const N3_READY_EVENT = "NEOLine.N3.EVENT.READY";
const ACCOUNT_CHANGED_EVENT = "NEOLine.NEO.EVENT.ACCOUNT_CHANGED";
const CONNECTED_EVENT = "NEOLine.NEO.EVENT.CONNECTED";
const DISCONNECTED_EVENT = "NEOLine.NEO.EVENT.DISCONNECTED";
const NETWORK_CHANGED_EVENT = "NEOLine.NEO.EVENT.NETWORK_CHANGED";
const NEO2_MAINNET_CHAIN_ID = 1;
const NEO2_CHAIN_NAME = "Neo2 MainNet";

const state = {
  neoline: null,
  neolineN3: null,
  provider: null,
  account: null,
  networkInfo: null,
  chainReady: false,
  latestResult: null,
};

const uiTextState = {
  status: null,
  chain: null,
  inline: null,
};

const elements = {
  statusDot: document.querySelector("#statusDot"),
  connectionTitle: document.querySelector("#connectionTitle"),
  connectionDetail: document.querySelector("#connectionDetail"),
  providerName: document.querySelector("#providerName"),
  networkName: document.querySelector("#networkName"),
  accountAddress: document.querySelector("#accountAddress"),
  connectButton: document.querySelector("#connectButton"),
  connectButtonText: document.querySelector("#connectButtonText"),
  switchNetworkButton: document.querySelector("#switchNetworkButton"),
  chainAlert: document.querySelector("#chainAlert"),
  chainAlertTitle: document.querySelector("#chainAlertTitle"),
  chainAlertDetail: document.querySelector("#chainAlertDetail"),
  switchAccountButton: document.querySelector("#switchAccountButton"),
  messageForm: document.querySelector("#messageForm"),
  messageInput: document.querySelector("#messageInput"),
  signButton: document.querySelector("#signButton"),
  inlineStatus: document.querySelector("#inlineStatus"),
  copyResultButton: document.querySelector("#copyResultButton"),
  openVerifyButton: document.querySelector("#openVerifyButton"),
  resultPublicKey: document.querySelector("#resultPublicKey"),
  resultSalt: document.querySelector("#resultSalt"),
  resultMessage: document.querySelector("#resultMessage"),
  resultData: document.querySelector("#resultData"),
  rawResult: document.querySelector("#rawResult"),
};

function t(key, params = {}) {
  return window.neoLegacyI18n?.t(key, params) || key;
}

function setStatus(kind, title, detail = "") {
  elements.statusDot.className = `status-dot ${kind}`;
  elements.connectionTitle.textContent = title;
  elements.connectionDetail.textContent = detail;
  uiTextState.status = null;
}

function setStatusKey(kind, titleKey, detailKey = "", params = {}) {
  uiTextState.status = { kind, titleKey, detailKey, params };
  elements.statusDot.className = `status-dot ${kind}`;
  elements.connectionTitle.textContent = t(titleKey, params);
  elements.connectionDetail.textContent = detailKey ? t(detailKey, params) : "";
}

function setStatusKeyWithDetail(kind, titleKey, detail = "") {
  uiTextState.status = { kind, titleKey, rawDetail: detail };
  elements.statusDot.className = `status-dot ${kind}`;
  elements.connectionTitle.textContent = t(titleKey);
  elements.connectionDetail.textContent = detail;
}

function setInlineStatus(message, kind = "") {
  elements.inlineStatus.textContent = message;
  elements.inlineStatus.className = `inline-status ${kind}`;
  uiTextState.inline = null;
}

function setInlineStatusKey(messageKey, kind = "", params = {}) {
  uiTextState.inline = { messageKey, kind, params };
  elements.inlineStatus.textContent = messageKey ? t(messageKey, params) : "";
  elements.inlineStatus.className = `inline-status ${kind}`;
}

function setInlineError(error) {
  uiTextState.inline = { error, kind: "error" };
  elements.inlineStatus.textContent = formatError(error);
  elements.inlineStatus.className = "inline-status error";
}

function setChainStatus(kind, title, detail = "") {
  elements.chainAlert.hidden = false;
  elements.chainAlert.className = `chain-alert ${kind}`;
  elements.chainAlertTitle.textContent = title;
  elements.chainAlertDetail.textContent = detail;
  uiTextState.chain = null;
}

function setChainStatusKey(kind, titleKey, detailKey = "", params = {}) {
  uiTextState.chain = { kind, titleKey, detailKey, params };
  elements.chainAlert.hidden = false;
  elements.chainAlert.className = `chain-alert ${kind}`;
  elements.chainAlertTitle.textContent = t(titleKey, params);
  elements.chainAlertDetail.textContent = detailKey ? t(detailKey, params) : "";
}

function clearChainStatus() {
  elements.chainAlert.hidden = true;
  elements.chainAlertTitle.textContent = "";
  elements.chainAlertDetail.textContent = "";
  uiTextState.chain = null;
}

function setEmptyResultText() {
  if (!state.latestResult) {
    elements.rawResult.textContent = t("sign.result.empty");
  }
}

function retranslateDynamicText() {
  if (uiTextState.status) {
    const { kind, titleKey, detailKey, params = {}, rawDetail } = uiTextState.status;
    elements.statusDot.className = `status-dot ${kind}`;
    elements.connectionTitle.textContent = t(titleKey, params);
    elements.connectionDetail.textContent = rawDetail ?? (detailKey ? t(detailKey, params) : "");
  }

  if (uiTextState.chain) {
    const { kind, titleKey, detailKey, params } = uiTextState.chain;
    elements.chainAlert.hidden = false;
    elements.chainAlert.className = `chain-alert ${kind}`;
    elements.chainAlertTitle.textContent = t(titleKey, params);
    elements.chainAlertDetail.textContent = detailKey ? t(detailKey, params) : "";
  }

  if (uiTextState.inline) {
    const { messageKey, kind, params, error } = uiTextState.inline;
    elements.inlineStatus.textContent = error ? formatError(error) : messageKey ? t(messageKey, params) : "";
    elements.inlineStatus.className = `inline-status ${kind}`;
  }

  renderState();
  setEmptyResultText();
}

function normalizeNetworkName(name) {
  return String(name || "").replace(/\s+/g, "").toLowerCase();
}

function isNeo2MainNet(info = state.networkInfo) {
  return info?.source === "neo2" && normalizeNetworkName(info.defaultNetwork) === "mainnet";
}

function describeNetwork(info = state.networkInfo) {
  if (!info) return t("network.notDetected");
  const networkName = info.defaultNetwork || "Unknown";

  if (info.source === "n3") {
    return info.chainId == null ? `N3 ${networkName}` : `N3 ${networkName} (chainId ${info.chainId})`;
  }

  return `Neo2 ${networkName}`;
}

function applyDetectedNetworkState() {
  state.chainReady = isNeo2MainNet();

  if (state.chainReady) {
    clearChainStatus();
    return;
  }

  if (state.networkInfo?.source === "neo2") {
    setChainStatusKey(
      "error",
      "sign.chain.neo2Unsupported.title",
      "sign.chain.neo2Unsupported.detail",
      { network: describeNetwork() },
    );
    return;
  }

  if (state.networkInfo?.source === "n3") {
    setChainStatusKey(
      "error",
      "sign.chain.n3.title",
      "sign.chain.n3.detail",
      { network: describeNetwork() },
    );
    return;
  }

  setChainStatusKey("warning", "sign.chain.default.title", "sign.chain.warning.detail");
}

function formatError(error) {
  if (window.neoLegacyI18n?.formatError) return window.neoLegacyI18n.formatError(error);
  if (!error) return t("shared.error.unknown");
  if (typeof error === "string") return error;

  const parts = [];
  if (error.type) parts.push(error.type);
  if (error.description) parts.push(error.description);
  if (error.message && !error.description) parts.push(error.message);
  if (error.data) {
    parts.push(typeof error.data === "string" ? error.data : JSON.stringify(error.data));
  }

  return parts.length > 0 ? parts.join(": ") : JSON.stringify(error);
}

function shorten(value, visible = 12) {
  if (!value || value.length <= visible * 2 + 3) return value || "-";
  return `${value.slice(0, visible)}...${value.slice(-visible)}`;
}

function formatAccountSummary(account) {
  const address = shorten(account?.address, 5);
  const label = account?.label?.trim();
  return label ? `${shorten(label, 4)} · ${address}` : address;
}

function createNeoLineInstance() {
  if (!window.NEOLine || typeof window.NEOLine.Init !== "function") {
    throw new Error(t("shared.error.neo2Unavailable"));
  }

  return new window.NEOLine.Init();
}

function createNeoLineN3Instance() {
  if (!window.NEOLineN3 || typeof window.NEOLineN3.Init !== "function") {
    throw new Error(t("sign.error.n3Unavailable"));
  }

  return new window.NEOLineN3.Init();
}

function waitForNeoLine(timeoutMs = 8000) {
  if (state.neoline) return Promise.resolve(state.neoline);

  try {
    state.neoline = createNeoLineInstance();
    bindDapiEvents();
    return Promise.resolve(state.neoline);
  } catch {
    // Continue with event-based initialization below.
  }

  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      window.removeEventListener(READY_EVENT, onReady);
      reject(new Error(t("shared.error.neo2Timeout")));
    }, timeoutMs);

    function onReady() {
      try {
        window.clearTimeout(timeoutId);
        state.neoline = createNeoLineInstance();
        bindDapiEvents();
        resolve(state.neoline);
      } catch (error) {
        reject(error);
      }
    }

    window.addEventListener(READY_EVENT, onReady, { once: true });
  });
}

function waitForNeoLineN3(timeoutMs = 8000) {
  if (state.neolineN3) return Promise.resolve(state.neolineN3);

  try {
    state.neolineN3 = createNeoLineN3Instance();
    return Promise.resolve(state.neolineN3);
  } catch {
    // Continue with event-based initialization below.
  }

  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      window.removeEventListener(N3_READY_EVENT, onReady);
      reject(new Error(t("sign.error.n3Unavailable")));
    }, timeoutMs);

    function onReady() {
      try {
        window.clearTimeout(timeoutId);
        state.neolineN3 = createNeoLineN3Instance();
        resolve(state.neolineN3);
      } catch (error) {
        reject(error);
      }
    }

    window.addEventListener(N3_READY_EVENT, onReady, { once: true });
  });
}

function bindDapiEvents() {
  if (!state.neoline || state.neoline.__messageSignerEventsBound) return;
  state.neoline.__messageSignerEventsBound = true;

  if (state.neoline.EVENT && typeof state.neoline.addEventListener === "function") {
    state.neoline.addEventListener(state.neoline.EVENT.ACCOUNT_CHANGED, updateAccountFromEvent);
    state.neoline.addEventListener(state.neoline.EVENT.CONNECTED, updateAccountFromEvent);
    state.neoline.addEventListener(state.neoline.EVENT.DISCONNECTED, () => {
      state.account = null;
      renderState();
      setStatusKey("ready", "sign.status.ready.title", "sign.status.ready.disconnectDetail");
    });
    if (state.neoline.EVENT.NETWORK_CHANGED) {
      state.neoline.addEventListener(state.neoline.EVENT.NETWORK_CHANGED, updateNeo2NetworkFromEvent);
    }
  }

  window.addEventListener(ACCOUNT_CHANGED_EVENT, (event) => updateAccountFromEvent(event.detail));
  window.addEventListener(CONNECTED_EVENT, (event) => updateAccountFromEvent(event.detail));
  window.addEventListener(DISCONNECTED_EVENT, () => {
    state.account = null;
    renderState();
  });
  window.addEventListener(NETWORK_CHANGED_EVENT, (event) => updateNeo2NetworkFromEvent(event.detail));
}

function updateAccountFromEvent(account) {
  if (!account || !account.address) return;
  state.account = account;
  renderState();
  setStatusKeyWithDetail("connected", "sign.status.connected.title", formatAccountSummary(account));
}

function updateNeo2NetworkFromEvent(network) {
  if (!network) return;
  state.networkInfo = { ...network, source: "neo2" };
  applyDetectedNetworkState();
  renderState();
}

function renderState() {
  elements.providerName.textContent = state.provider?.name || "-";
  elements.networkName.textContent = state.chainReady ? NEO2_CHAIN_NAME : describeNetwork();
  elements.accountAddress.textContent = state.account?.address || "-";
  elements.signButton.disabled = !state.neoline || !state.account || !state.chainReady;
  elements.switchAccountButton.disabled = !state.neoline;
  elements.switchNetworkButton.disabled = state.chainReady || (!state.neoline && !state.neolineN3);
  elements.connectButton.disabled = !state.neoline && Boolean(state.neolineN3);
  elements.connectButtonText.textContent = t(state.account ? "sign.action.reconnect" : "sign.action.connect");
}

async function refreshWalletInfo() {
  if (!state.neoline) return;

  const [providerResult, networksResult] = await Promise.allSettled([
    state.neoline.getProvider?.(),
    state.neoline.getNetworks?.(),
  ]);

  if (providerResult.status === "fulfilled") state.provider = providerResult.value;
  if (networksResult.status === "fulfilled" && networksResult.value) {
    state.networkInfo = { ...networksResult.value, source: "neo2" };
    applyDetectedNetworkState();
  }

  renderState();
}

async function refreshN3WalletInfo() {
  if (!state.neolineN3) return;

  const [providerResult, networksResult] = await Promise.allSettled([
    state.neolineN3.getProvider?.(),
    state.neolineN3.getNetworks?.(),
  ]);

  if (providerResult.status === "fulfilled") state.provider = providerResult.value;
  if (networksResult.status === "fulfilled" && networksResult.value) {
    state.networkInfo = { ...networksResult.value, source: "n3" };
    applyDetectedNetworkState();
  }

  renderState();
}

async function ensureNeo2MainNet() {
  if (state.chainReady) return;

  if (!state.neoline || typeof state.neoline.switchWalletNetwork !== "function") {
    throw new Error(t("sign.error.switchUnsupported"));
  }

  await state.neoline.switchWalletNetwork({ chainId: NEO2_MAINNET_CHAIN_ID });
  await refreshWalletInfo();

  if (!state.chainReady) {
    throw new Error(t("sign.error.currentNetwork", { network: describeNetwork() }));
  }

  renderState();
}

async function getNetworkSwitchProvider() {
  if (state.neoline) return state.neoline;
  if (state.neolineN3) return state.neolineN3;

  const [neo2Result, n3Result] = await Promise.allSettled([
    waitForNeoLine(1200),
    waitForNeoLineN3(1200),
  ]);

  if (neo2Result.status === "fulfilled") return neo2Result.value;
  if (n3Result.status === "fulfilled") return n3Result.value;

  throw new Error(t("shared.error.dapiNotDetected"));
}

async function switchToNeo2MainNet() {
  if (state.chainReady) {
    clearChainStatus();
    setInlineStatusKey("sign.inline.alreadyMainNet", "success");
    renderState();
    return;
  }

  elements.switchNetworkButton.disabled = true;
  setChainStatusKey("warning", "sign.chain.switching.title", "sign.chain.switching.detail");
  setInlineStatusKey("sign.inline.switching");

  try {
    const switchProvider = await getNetworkSwitchProvider();
    if (typeof switchProvider.switchWalletNetwork !== "function") {
      throw new Error(t("sign.error.switchUnsupported"));
    }

    await switchProvider.switchWalletNetwork({ chainId: NEO2_MAINNET_CHAIN_ID });

    if (switchProvider === state.neoline) {
      await refreshWalletInfo();
      if (!state.chainReady) {
        throw new Error(t("sign.error.currentNetwork", { network: describeNetwork() }));
      }

      clearChainStatus();
      setInlineStatusKey("sign.inline.switched", "success");
    } else {
      setInlineStatusKey("sign.inline.switchedReload", "success");
      window.setTimeout(() => window.location.reload(), 800);
    }
  } catch (error) {
    state.chainReady = false;
    setChainStatus("error", t("sign.chain.switchFailed.title"), formatError(error));
    setInlineError(error);
  } finally {
    renderState();
  }
}

async function connectWallet() {
  elements.connectButton.disabled = true;
  setInlineStatusKey("sign.inline.connecting");

  try {
    state.neoline = await waitForNeoLine();
    await refreshWalletInfo();
    setStatusKey("ready", "sign.status.ready.title", "sign.status.ready.checkingDetail");

    await ensureNeo2MainNet();
    state.account = await state.neoline.getAccount();
    await refreshWalletInfo();

    renderState();
    setStatusKeyWithDetail("connected", "sign.status.connected.title", formatAccountSummary(state.account));
    setInlineStatusKey("sign.inline.connected", "success");
  } catch (error) {
    state.chainReady = false;
    setChainStatus("error", t("sign.chain.switchFailed.title"), formatError(error));
    setStatus("error", t("sign.status.connectFailed.title"), formatError(error));
    setInlineError(error);
  } finally {
    elements.connectButton.disabled = false;
    renderState();
  }
}

function buildSignPayload() {
  const rawMessage = elements.messageInput.value;
  if (!rawMessage.trim()) {
    throw new Error(t("sign.error.messageRequired"));
  }

  return { message: rawMessage };
}

async function signMessage(event) {
  event.preventDefault();

  try {
    if (!state.neoline || !state.account) {
      await connectWallet();
    }

    if (!state.neoline || !state.account) return;

    const payload = buildSignPayload();
    elements.signButton.disabled = true;
    setInlineStatusKey("sign.inline.confirmingNetwork");

    try {
      await refreshWalletInfo();
      await ensureNeo2MainNet();
    } catch (error) {
      state.chainReady = false;
      setChainStatus("error", t("sign.chain.switchFailed.title"), formatError(error));
      throw error;
    }

    setInlineStatusKey("sign.inline.signing");

    const signedMessage = await state.neoline.signMessage(payload);
    state.latestResult = signedMessage;
    renderResult(signedMessage);
    setInlineStatusKey("sign.inline.signed", "success");
  } catch (error) {
    setInlineError(error);
  } finally {
    renderState();
  }
}

function renderResult(result) {
  elements.resultPublicKey.textContent = result.publicKey || "-";
  elements.resultSalt.textContent = result.salt || "";
  elements.resultMessage.textContent = result.message || "-";
  elements.resultData.textContent = result.data || "-";
  elements.rawResult.textContent = JSON.stringify(result, null, 2);
  elements.copyResultButton.disabled = false;
  elements.openVerifyButton.disabled = false;
}

async function copyLatestResult() {
  if (!state.latestResult) return;

  try {
    await navigator.clipboard.writeText(JSON.stringify(state.latestResult, null, 2));
    setInlineStatusKey("sign.inline.copied", "success");
  } catch (error) {
    setInlineError(error);
  }
}

function openVerifyPage() {
  if (!state.latestResult) return;
  localStorage.setItem("neoLegacySignatureResult", JSON.stringify(state.latestResult, null, 2));
  window.location.href = "./verify.html";
}

async function switchAccount() {
  if (!state.neoline || typeof state.neoline.switchWalletAccount !== "function") return;

  try {
    state.account = await state.neoline.switchWalletAccount();
    renderState();
    setStatusKeyWithDetail("connected", "sign.status.connected.title", formatAccountSummary(state.account));
    setInlineStatusKey("sign.inline.accountSwitched", "success");
  } catch (error) {
    setInlineError(error);
  }
}

function bindUiEvents() {
  elements.connectButton.addEventListener("click", connectWallet);
  elements.switchNetworkButton.addEventListener("click", switchToNeo2MainNet);
  elements.switchAccountButton.addEventListener("click", switchAccount);
  elements.messageForm.addEventListener("submit", signMessage);
  elements.copyResultButton.addEventListener("click", copyLatestResult);
  elements.openVerifyButton.addEventListener("click", openVerifyPage);
}

async function boot() {
  bindUiEvents();
  setStatusKey("warning", "sign.status.waiting.title", "sign.status.waiting.detail");
  setChainStatusKey("warning", "sign.chain.default.title", "sign.chain.default.detail");
  setEmptyResultText();

  const [neo2Result, n3Result] = await Promise.allSettled([
    waitForNeoLine(2500),
    waitForNeoLineN3(2500),
  ]);

  try {
    if (neo2Result.status !== "fulfilled") {
      throw neo2Result.reason;
    }

    state.neoline = neo2Result.value;
    await refreshWalletInfo();
    setStatusKey("ready", "sign.status.ready.title", "sign.status.ready.connectDetail");
    setInlineStatusKey(
      state.chainReady ? "sign.inline.detectedMainNet" : "sign.inline.networkNotMainNet",
      state.chainReady ? "success" : "error",
    );
  } catch {
    if (n3Result.status === "fulfilled") {
      state.neolineN3 = n3Result.value;
      await refreshN3WalletInfo();
      if (state.networkInfo?.source !== "n3") {
        state.networkInfo = { source: "n3", defaultNetwork: "Unknown" };
        applyDetectedNetworkState();
      }
      setStatusKey("error", "sign.status.notNeo2Dapi.title", "sign.status.notNeo2Dapi.detail");
      setInlineStatusKey("sign.inline.n3Dapi", "error");
    } else {
      setStatusKey("error", "sign.status.notDetected.title", "sign.status.notDetected.detail");
      setChainStatusKey("error", "sign.status.notNeo2Dapi.title", "sign.status.notNeo2Dapi.detail");
      setInlineStatusKey("sign.inline.neo2Missing", "error");
    }
  } finally {
    renderState();
  }
}

window.addEventListener("neoLegacyLanguageChange", retranslateDynamicText);

boot();

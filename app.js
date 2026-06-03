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

function setStatus(kind, title, detail = "") {
  elements.statusDot.className = `status-dot ${kind}`;
  elements.connectionTitle.textContent = title;
  elements.connectionDetail.textContent = detail;
}

function setInlineStatus(message, kind = "") {
  elements.inlineStatus.textContent = message;
  elements.inlineStatus.className = `inline-status ${kind}`;
}

function setChainStatus(kind, title, detail = "") {
  elements.chainAlert.hidden = false;
  elements.chainAlert.className = `chain-alert ${kind}`;
  elements.chainAlertTitle.textContent = title;
  elements.chainAlertDetail.textContent = detail;
}

function clearChainStatus() {
  elements.chainAlert.hidden = true;
  elements.chainAlertTitle.textContent = "";
  elements.chainAlertDetail.textContent = "";
}

function normalizeNetworkName(name) {
  return String(name || "").replace(/\s+/g, "").toLowerCase();
}

function isNeo2MainNet(info = state.networkInfo) {
  return info?.source === "neo2" && normalizeNetworkName(info.defaultNetwork) === "mainnet";
}

function describeNetwork(info = state.networkInfo) {
  if (!info) return "未检测到";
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
    setChainStatus(
      "error",
      "当前不是 Neo2 MainNet",
      `检测到 ${describeNetwork()}；本页只支持 Neo2 MainNet。`,
    );
    return;
  }

  if (state.networkInfo?.source === "n3") {
    setChainStatus(
      "error",
      "当前是 N3 网络",
      `检测到 ${describeNetwork()}；请切换到 Neo2 MainNet 后签名。`,
    );
    return;
  }

  setChainStatus("warning", "需要 Neo2 MainNet", "请确认 NeoLine 当前网络是 Neo2 MainNet。");
}

function formatError(error) {
  if (!error) return "Unknown error";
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
    throw new Error("NeoLine Neo2 dAPI is not available.");
  }

  return new window.NEOLine.Init();
}

function createNeoLineN3Instance() {
  if (!window.NEOLineN3 || typeof window.NEOLineN3.Init !== "function") {
    throw new Error("NeoLine N3 dAPI is not available.");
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
      reject(new Error("NeoLine Neo2 dAPI was not detected. Install NeoLine and reload."));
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
      reject(new Error("NeoLine N3 dAPI was not detected."));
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
      setStatus("ready", "NeoLine 已就绪", "钱包已断开，请重新连接账户。");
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
  setStatus("connected", "钱包已连接", formatAccountSummary(account));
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
  elements.connectButtonText.textContent = state.account ? "重新连接 NeoLine" : "连接 NeoLine";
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
    throw new Error("NeoLine provider does not expose switchWalletNetwork.");
  }

  await state.neoline.switchWalletNetwork({ chainId: NEO2_MAINNET_CHAIN_ID });
  await refreshWalletInfo();

  if (!state.chainReady) {
    throw new Error(`Current network is ${describeNetwork()}. Please switch to Neo2 MainNet.`);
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

  throw new Error("NeoLine dAPI was not detected.");
}

async function switchToNeo2MainNet() {
  if (state.chainReady) {
    clearChainStatus();
    setInlineStatus("当前已是 Neo2 MainNet。", "success");
    renderState();
    return;
  }

  elements.switchNetworkButton.disabled = true;
  setChainStatus("warning", "正在切换到 Neo2 MainNet", "请在 NeoLine 弹窗中确认网络切换。");
  setInlineStatus("正在请求 NeoLine 切换到 Neo2 MainNet...");

  try {
    const switchProvider = await getNetworkSwitchProvider();
    if (typeof switchProvider.switchWalletNetwork !== "function") {
      throw new Error("NeoLine provider does not expose switchWalletNetwork.");
    }

    await switchProvider.switchWalletNetwork({ chainId: NEO2_MAINNET_CHAIN_ID });

    if (switchProvider === state.neoline) {
      await refreshWalletInfo();
      if (!state.chainReady) {
        throw new Error(`Current network is ${describeNetwork()}. Please switch to Neo2 MainNet.`);
      }

      clearChainStatus();
      setInlineStatus("已切换到 Neo2 MainNet。", "success");
    } else {
      setInlineStatus("已请求切换到 Neo2 MainNet，页面将刷新以加载 Neo2 dAPI。", "success");
      window.setTimeout(() => window.location.reload(), 800);
    }
  } catch (error) {
    state.chainReady = false;
    setChainStatus("error", "未切换到 Neo2 MainNet", formatError(error));
    setInlineStatus(formatError(error), "error");
  } finally {
    renderState();
  }
}

async function connectWallet() {
  elements.connectButton.disabled = true;
  setInlineStatus("正在连接 NeoLine...");

  try {
    state.neoline = await waitForNeoLine();
    await refreshWalletInfo();
    setStatus("ready", "NeoLine 已就绪", "正在检查当前网络并连接账户。");

    await ensureNeo2MainNet();
    state.account = await state.neoline.getAccount();
    await refreshWalletInfo();

    renderState();
    setStatus("connected", "钱包已连接", formatAccountSummary(state.account));
    setInlineStatus("连接成功，可以签名消息。", "success");
  } catch (error) {
    state.chainReady = false;
    setChainStatus("error", "未切换到 Neo2 MainNet", formatError(error));
    setStatus("error", "连接失败", formatError(error));
    setInlineStatus(formatError(error), "error");
  } finally {
    elements.connectButton.disabled = false;
    renderState();
  }
}

function buildSignPayload() {
  const rawMessage = elements.messageInput.value;
  if (!rawMessage.trim()) {
    throw new Error("Message 不能为空。");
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
    setInlineStatus("正在确认 Neo2 MainNet...");

    try {
      await refreshWalletInfo();
      await ensureNeo2MainNet();
    } catch (error) {
      state.chainReady = false;
      setChainStatus("error", "未切换到 Neo2 MainNet", formatError(error));
      throw error;
    }

    setInlineStatus("正在请求 NeoLine 签名...");

    const signedMessage = await state.neoline.signMessage(payload);
    state.latestResult = signedMessage;
    renderResult(signedMessage);
    setInlineStatus("签名完成。", "success");
  } catch (error) {
    setInlineStatus(formatError(error), "error");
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
    setInlineStatus("签名结果已复制。", "success");
  } catch (error) {
    setInlineStatus(formatError(error), "error");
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
    setStatus("connected", "钱包已连接", formatAccountSummary(state.account));
    setInlineStatus("账户已切换。", "success");
  } catch (error) {
    setInlineStatus(formatError(error), "error");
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
    setStatus("ready", "NeoLine 已就绪", "请连接 Neo2 MainNet 账户。");
    setInlineStatus(
      state.chainReady ? "已检测到 Neo2 MainNet。" : "当前网络不是 Neo2 MainNet，请先切换。",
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
      setStatus("error", "当前不是 Neo2 dAPI", "检测到 NeoLine N3 dAPI，请切换到 Neo2 MainNet。");
      setInlineStatus("当前是 NeoLine N3 dAPI，不能直接签 Neo2 message。", "error");
    } else {
      setStatus("error", "未检测到 NeoLine", "安装 NeoLine 扩展后刷新页面。");
      setChainStatus("error", "未检测到 Neo2 dAPI", "本页需要 NeoLine Neo2 dAPI；如果钱包在 N3，请切换回 Neo2 MainNet 后刷新。");
      setInlineStatus("未检测到 NeoLine Neo2 dAPI。", "error");
    }
  } finally {
    renderState();
  }
}

boot();

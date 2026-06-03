const READY_EVENT = "NEOLine.NEO.EVENT.READY";
const ACCOUNT_CHANGED_EVENT = "NEOLine.NEO.EVENT.ACCOUNT_CHANGED";
const CONNECTED_EVENT = "NEOLine.NEO.EVENT.CONNECTED";
const DISCONNECTED_EVENT = "NEOLine.NEO.EVENT.DISCONNECTED";
const NETWORK_CHANGED_EVENT = "NEOLine.NEO.EVENT.NETWORK_CHANGED";

const CHAIN_NAMES = {
  1: "Neo2 MainNet",
  2: "Neo2 TestNet",
};

const state = {
  neoline: null,
  provider: null,
  account: null,
  network: null,
  selectedChainId: 1,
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
  switchAccountButton: document.querySelector("#switchAccountButton"),
  messageForm: document.querySelector("#messageForm"),
  messageInput: document.querySelector("#messageInput"),
  jsonMode: document.querySelector("#jsonMode"),
  signButton: document.querySelector("#signButton"),
  inlineStatus: document.querySelector("#inlineStatus"),
  copyResultButton: document.querySelector("#copyResultButton"),
  resultPublicKey: document.querySelector("#resultPublicKey"),
  resultSalt: document.querySelector("#resultSalt"),
  resultMessage: document.querySelector("#resultMessage"),
  resultData: document.querySelector("#resultData"),
  rawResult: document.querySelector("#rawResult"),
  networkButtons: document.querySelectorAll("[data-chain-id]"),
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

function createNeoLineInstance() {
  if (!window.NEOLine || typeof window.NEOLine.Init !== "function") {
    throw new Error("NeoLine Neo2 dAPI is not available.");
  }

  return new window.NEOLine.Init();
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
    state.neoline.addEventListener(state.neoline.EVENT.NETWORK_CHANGED, updateNetworkFromEvent);
  }

  window.addEventListener(ACCOUNT_CHANGED_EVENT, (event) => updateAccountFromEvent(event.detail));
  window.addEventListener(CONNECTED_EVENT, (event) => updateAccountFromEvent(event.detail));
  window.addEventListener(DISCONNECTED_EVENT, () => {
    state.account = null;
    renderState();
  });
  window.addEventListener(NETWORK_CHANGED_EVENT, (event) => updateNetworkFromEvent(event.detail));
}

function updateAccountFromEvent(account) {
  if (!account || !account.address) return;
  state.account = account;
  renderState();
  setStatus("connected", "钱包已连接", `${account.label || "NeoLine"} · ${shorten(account.address)}`);
}

function updateNetworkFromEvent(network) {
  if (!network) return;
  state.network = network;
  renderState();
}

function renderState() {
  elements.providerName.textContent = state.provider?.name || "-";
  elements.networkName.textContent =
    state.network?.defaultNetwork || CHAIN_NAMES[state.selectedChainId] || "-";
  elements.accountAddress.textContent = state.account?.address || "-";
  elements.signButton.disabled = !state.neoline || !state.account;
  elements.switchAccountButton.disabled = !state.neoline;
  elements.connectButtonText.textContent = state.account ? "重新连接 NeoLine" : "连接 NeoLine";
}

async function refreshWalletInfo() {
  if (!state.neoline) return;

  const [providerResult, networkResult] = await Promise.allSettled([
    state.neoline.getProvider?.(),
    state.neoline.getNetworks?.(),
  ]);

  if (providerResult.status === "fulfilled") state.provider = providerResult.value;
  if (networkResult.status === "fulfilled") state.network = networkResult.value;

  renderState();
}

async function switchSelectedNetwork() {
  if (!state.neoline || typeof state.neoline.switchWalletNetwork !== "function") return;
  await state.neoline.switchWalletNetwork({ chainId: state.selectedChainId });
  await refreshWalletInfo();
}

async function connectWallet() {
  elements.connectButton.disabled = true;
  setInlineStatus("正在连接 NeoLine...");

  try {
    state.neoline = await waitForNeoLine();
    await refreshWalletInfo();
    setStatus("ready", "NeoLine 已就绪", "正在请求切换到 Neo2 网络并连接账户。");

    await switchSelectedNetwork();
    state.account = await state.neoline.getAccount();
    await refreshWalletInfo();

    renderState();
    setStatus("connected", "钱包已连接", `${state.account.label || "NeoLine"} · ${shorten(state.account.address)}`);
    setInlineStatus("连接成功，可以签名消息。", "success");
  } catch (error) {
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

  if (!elements.jsonMode.checked) {
    return { message: rawMessage };
  }

  const parsed = JSON.parse(rawMessage);
  if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") {
    throw new Error("JSON mode requires a JSON object.");
  }

  return {
    message: JSON.stringify(parsed),
    isJsonObject: true,
  };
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

async function switchAccount() {
  if (!state.neoline || typeof state.neoline.switchWalletAccount !== "function") return;

  try {
    state.account = await state.neoline.switchWalletAccount();
    renderState();
    setStatus("connected", "钱包已连接", `${state.account.label || "NeoLine"} · ${shorten(state.account.address)}`);
    setInlineStatus("账户已切换。", "success");
  } catch (error) {
    setInlineStatus(formatError(error), "error");
  }
}

function selectNetwork(chainId) {
  state.selectedChainId = chainId;
  elements.networkButtons.forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.chainId) === chainId);
  });
  renderState();
}

function bindUiEvents() {
  elements.connectButton.addEventListener("click", connectWallet);
  elements.switchAccountButton.addEventListener("click", switchAccount);
  elements.messageForm.addEventListener("submit", signMessage);
  elements.copyResultButton.addEventListener("click", copyLatestResult);

  elements.networkButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      selectNetwork(Number(button.dataset.chainId));

      if (!state.neoline) return;

      try {
        setInlineStatus(`正在切换到 ${CHAIN_NAMES[state.selectedChainId]}...`);
        await switchSelectedNetwork();
        setInlineStatus(`已切换到 ${CHAIN_NAMES[state.selectedChainId]}。`, "success");
      } catch (error) {
        setInlineStatus(formatError(error), "error");
      }
    });
  });
}

async function boot() {
  bindUiEvents();
  selectNetwork(state.selectedChainId);

  try {
    state.neoline = await waitForNeoLine(2500);
    await refreshWalletInfo();
    setStatus("ready", "NeoLine 已就绪", "请选择 Neo2 网络并连接账户。");
    setInlineStatus("NeoLine dAPI 已加载。", "success");
  } catch {
    setStatus("error", "未检测到 NeoLine", "安装 NeoLine 扩展后刷新页面。");
    setInlineStatus("未检测到 NeoLine Neo2 dAPI。", "error");
  } finally {
    renderState();
  }
}

boot();

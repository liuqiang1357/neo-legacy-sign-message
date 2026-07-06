const LANGUAGE_STORAGE_KEY = "neoLegacyLanguage";

const translations = {
  zh: {
    "language.label": "语言",
    "language.zh": "中文",
    "language.en": "EN",
    "nav.label": "页面导航",
    "nav.sign": "签名",
    "nav.verify": "验签",
    "meta.provider": "钱包",
    "meta.chain": "链",
    "meta.account": "账户",
    "network.notDetected": "未检测到",
    "shared.actions.clear": "清空",
    "shared.error.unknown": "未知错误",
    "shared.error.neo2Unavailable": "NeoLine Neo2 dAPI 不可用。",
    "shared.error.neo2Timeout": "未检测到 NeoLine Neo2 dAPI。请安装 NeoLine 后刷新页面。",
    "shared.error.dapiNotDetected": "未检测到 NeoLine dAPI。",
    "shared.error.cancelled": "用户取消或拒绝了请求。",
    "sign.aria.walletStatus": "钱包状态",
    "sign.documentTitle": "Neo Legacy 消息签名",
    "sign.title": "Legacy 消息签名",
    "sign.panelEyebrow": "NeoLine Neo2 Legacy 钱包",
    "sign.panelTitle": "连接钱包并签名消息",
    "sign.status.waiting.title": "等待 NeoLine",
    "sign.status.waiting.detail": "请在安装 NeoLine 扩展的浏览器中打开此页面。",
    "sign.status.ready.title": "NeoLine 已就绪",
    "sign.status.ready.connectDetail": "请连接 Neo2 MainNet 账户。",
    "sign.status.ready.disconnectDetail": "钱包已断开，请重新连接账户。",
    "sign.status.ready.checkingDetail": "正在检查当前网络并连接账户。",
    "sign.status.connected.title": "钱包已连接",
    "sign.status.connectFailed.title": "连接失败",
    "sign.status.notNeo2Dapi.title": "当前不是 Neo2 dAPI",
    "sign.status.notNeo2Dapi.detail": "检测到 NeoLine N3 dAPI，请切换到 Neo2 MainNet。",
    "sign.status.notDetected.title": "未检测到 NeoLine",
    "sign.status.notDetected.detail": "安装 NeoLine 扩展后刷新页面。",
    "sign.action.connect": "连接 NeoLine",
    "sign.action.reconnect": "重新连接 NeoLine",
    "sign.action.switchAccount": "切换账户",
    "sign.action.switchNetwork": "切换到 Neo2 MainNet",
    "sign.chain.default.title": "需要 Neo2 MainNet",
    "sign.chain.default.detail": "如果 NeoLine 当前在 N3，请先切换到 Neo2 MainNet。",
    "sign.chain.warning.detail": "请确认 NeoLine 当前网络是 Neo2 MainNet。",
    "sign.chain.neo2Unsupported.title": "当前不是 Neo2 MainNet",
    "sign.chain.neo2Unsupported.detail": "检测到 {network}；本页只支持 Neo2 MainNet。",
    "sign.chain.n3.title": "当前是 N3 网络",
    "sign.chain.n3.detail": "检测到 {network}；请切换到 Neo2 MainNet 后签名。",
    "sign.chain.switching.title": "正在切换到 Neo2 MainNet",
    "sign.chain.switching.detail": "请在 NeoLine 弹窗中确认网络切换。",
    "sign.chain.switchFailed.title": "未切换到 Neo2 MainNet",
    "sign.form.message": "消息",
    "sign.form.placeholder": "输入要签名的消息",
    "sign.form.submit": "签名",
    "sign.inline.alreadyMainNet": "当前已是 Neo2 MainNet。",
    "sign.inline.switching": "正在请求 NeoLine 切换到 Neo2 MainNet...",
    "sign.inline.switched": "已切换到 Neo2 MainNet。",
    "sign.inline.switchedReload": "已请求切换到 Neo2 MainNet，页面将刷新以加载 Neo2 dAPI。",
    "sign.inline.connecting": "正在连接 NeoLine...",
    "sign.inline.connected": "连接成功，可以签名消息。",
    "sign.inline.confirmingNetwork": "正在确认 Neo2 MainNet...",
    "sign.inline.signing": "正在请求 NeoLine 签名...",
    "sign.inline.signed": "签名完成。",
    "sign.inline.copied": "签名结果已复制。",
    "sign.inline.accountSwitched": "账户已切换。",
    "sign.inline.detectedMainNet": "已检测到 Neo2 MainNet。",
    "sign.inline.networkNotMainNet": "当前网络不是 Neo2 MainNet，请先切换。",
    "sign.inline.n3Dapi": "当前是 NeoLine N3 dAPI，不能直接签 Neo2 message。",
    "sign.inline.neo2Missing": "未检测到 NeoLine Neo2 dAPI。",
    "sign.result.eyebrow": "签名结果",
    "sign.result.title": "签名结果",
    "sign.result.openVerify": "去验签",
    "sign.result.copyJson": "复制 JSON",
    "sign.result.publicKey": "公钥",
    "sign.result.salt": "Salt",
    "sign.result.message": "原始消息",
    "sign.result.data": "签名数据",
    "sign.result.rawLabel": "原始签名返回 JSON",
    "sign.result.empty": "尚未签名。",
    "sign.error.n3Unavailable": "NeoLine N3 dAPI 不可用。",
    "sign.error.switchUnsupported": "NeoLine 当前不支持 switchWalletNetwork。",
    "sign.error.currentNetwork": "当前网络是 {network}。请切换到 Neo2 MainNet。",
    "sign.error.messageRequired": "消息不能为空。",
    "verify.aria.status": "验签状态",
    "verify.documentTitle": "Neo Legacy 消息验签",
    "verify.title": "Legacy 消息验签",
    "verify.status.waiting.title": "等待 NeoLine",
    "verify.status.waiting.detail": "验签使用 NeoLine Neo2 dAPI 的 verifyMessage。",
    "verify.status.ready.title": "NeoLine 已就绪",
    "verify.status.ready.detail": "可以粘贴签名结果并验签。",
    "verify.status.notDetected.title": "未检测到 NeoLine",
    "verify.status.notDetected.detail": "安装 NeoLine 扩展后刷新页面。",
    "verify.panelEyebrow": "签名输入",
    "verify.panelTitle": "粘贴签名结果并验签",
    "verify.form.label": "签名结果 JSON",
    "verify.form.placeholder": "粘贴 signMessage 返回结果，例如 {\"publicKey\":\"...\",\"data\":\"...\",\"salt\":\"\",\"message\":\"Hello world\"}",
    "verify.form.submit": "验签",
    "verify.inline.verifying": "正在请求 NeoLine 验签...",
    "verify.inline.done": "验签完成。",
    "verify.inline.loaded": "NeoLine dAPI 已加载。",
    "verify.inline.neo2Missing": "未检测到 NeoLine Neo2 dAPI。",
    "verify.result.eyebrow": "验签结果",
    "verify.result.title": "验签结果",
    "verify.result.pending": "未验签",
    "verify.result.valid": "验签通过",
    "verify.result.invalid": "验签失败",
    "verify.error.invalidPublicKeyHex": "publicKey 不是有效的 hex。",
    "verify.error.invalidPublicKeyFormat": "publicKey 必须是 33-byte compressed 或 65-byte uncompressed 公钥。",
    "verify.error.missingJson": "请先粘贴签名结果 JSON。",
    "verify.error.notObject": "签名结果必须是 JSON object。",
    "verify.error.missingPublicKey": "签名结果缺少 publicKey。",
    "verify.error.missingData": "签名结果缺少 data。",
    "verify.error.missingMessage": "签名结果缺少 message。",
    "verify.error.verifyUnsupported": "NeoLine 当前不支持 verifyMessage。",
  },
  en: {
    "language.label": "Language",
    "language.zh": "中文",
    "language.en": "EN",
    "nav.label": "Page navigation",
    "nav.sign": "Sign",
    "nav.verify": "Verify",
    "meta.provider": "Provider",
    "meta.chain": "Chain",
    "meta.account": "Account",
    "network.notDetected": "Not detected",
    "shared.actions.clear": "Clear",
    "shared.error.unknown": "Unknown error",
    "shared.error.neo2Unavailable": "NeoLine Neo2 dAPI is not available.",
    "shared.error.neo2Timeout": "NeoLine Neo2 dAPI was not detected. Install NeoLine and reload.",
    "shared.error.dapiNotDetected": "NeoLine dAPI was not detected.",
    "shared.error.cancelled": "The user canceled or refused the dApp request.",
    "sign.aria.walletStatus": "Wallet status",
    "sign.documentTitle": "Neo Legacy Message Signer",
    "sign.title": "Legacy Sign Message",
    "sign.panelEyebrow": "NeoLine Neo2 Legacy Wallet",
    "sign.panelTitle": "Connect wallet and sign message",
    "sign.status.waiting.title": "Waiting for NeoLine",
    "sign.status.waiting.detail": "Open this page in a browser with the NeoLine extension installed.",
    "sign.status.ready.title": "NeoLine ready",
    "sign.status.ready.connectDetail": "Connect a Neo2 MainNet account.",
    "sign.status.ready.disconnectDetail": "Wallet disconnected. Reconnect an account.",
    "sign.status.ready.checkingDetail": "Checking the current network and connecting the account.",
    "sign.status.connected.title": "Wallet connected",
    "sign.status.connectFailed.title": "Connection failed",
    "sign.status.notNeo2Dapi.title": "Not Neo2 dAPI",
    "sign.status.notNeo2Dapi.detail": "Detected NeoLine N3 dAPI. Switch to Neo2 MainNet.",
    "sign.status.notDetected.title": "NeoLine not detected",
    "sign.status.notDetected.detail": "Install the NeoLine extension and reload.",
    "sign.action.connect": "Connect NeoLine",
    "sign.action.reconnect": "Reconnect NeoLine",
    "sign.action.switchAccount": "Switch account",
    "sign.action.switchNetwork": "Switch to Neo2 MainNet",
    "sign.chain.default.title": "Neo2 MainNet required",
    "sign.chain.default.detail": "If NeoLine is currently on N3, switch to Neo2 MainNet first.",
    "sign.chain.warning.detail": "Confirm that NeoLine is currently on Neo2 MainNet.",
    "sign.chain.neo2Unsupported.title": "Not Neo2 MainNet",
    "sign.chain.neo2Unsupported.detail": "Detected {network}; this page only supports Neo2 MainNet.",
    "sign.chain.n3.title": "Current network is N3",
    "sign.chain.n3.detail": "Detected {network}; switch to Neo2 MainNet before signing.",
    "sign.chain.switching.title": "Switching to Neo2 MainNet",
    "sign.chain.switching.detail": "Confirm the network switch in the NeoLine popup.",
    "sign.chain.switchFailed.title": "Not switched to Neo2 MainNet",
    "sign.form.message": "Message",
    "sign.form.placeholder": "Enter the message to sign",
    "sign.form.submit": "Sign",
    "sign.inline.alreadyMainNet": "Already on Neo2 MainNet.",
    "sign.inline.switching": "Requesting NeoLine to switch to Neo2 MainNet...",
    "sign.inline.switched": "Switched to Neo2 MainNet.",
    "sign.inline.switchedReload": "Switch requested. The page will reload to load the Neo2 dAPI.",
    "sign.inline.connecting": "Connecting NeoLine...",
    "sign.inline.connected": "Connected. You can sign messages.",
    "sign.inline.confirmingNetwork": "Confirming Neo2 MainNet...",
    "sign.inline.signing": "Requesting NeoLine signature...",
    "sign.inline.signed": "Signature complete.",
    "sign.inline.copied": "Signature result copied.",
    "sign.inline.accountSwitched": "Account switched.",
    "sign.inline.detectedMainNet": "Neo2 MainNet detected.",
    "sign.inline.networkNotMainNet": "Current network is not Neo2 MainNet. Switch first.",
    "sign.inline.n3Dapi": "NeoLine N3 dAPI is active and cannot sign Neo2 messages directly.",
    "sign.inline.neo2Missing": "NeoLine Neo2 dAPI was not detected.",
    "sign.result.eyebrow": "Signature Result",
    "sign.result.title": "Signature result",
    "sign.result.openVerify": "Verify",
    "sign.result.copyJson": "Copy JSON",
    "sign.result.publicKey": "Public key",
    "sign.result.salt": "Salt",
    "sign.result.message": "Original message",
    "sign.result.data": "Signed data",
    "sign.result.rawLabel": "Raw signature JSON",
    "sign.result.empty": "Not signed yet.",
    "sign.error.n3Unavailable": "NeoLine N3 dAPI is not available.",
    "sign.error.switchUnsupported": "NeoLine does not expose switchWalletNetwork.",
    "sign.error.currentNetwork": "Current network is {network}. Switch to Neo2 MainNet.",
    "sign.error.messageRequired": "Message cannot be empty.",
    "verify.aria.status": "Verification status",
    "verify.documentTitle": "Neo Legacy Message Verifier",
    "verify.title": "Legacy Verify Message",
    "verify.status.waiting.title": "Waiting for NeoLine",
    "verify.status.waiting.detail": "Verification uses NeoLine Neo2 dAPI verifyMessage.",
    "verify.status.ready.title": "NeoLine ready",
    "verify.status.ready.detail": "Paste a signature result and verify it.",
    "verify.status.notDetected.title": "NeoLine not detected",
    "verify.status.notDetected.detail": "Install the NeoLine extension and reload.",
    "verify.panelEyebrow": "Signature Input",
    "verify.panelTitle": "Paste signature result and verify",
    "verify.form.label": "Signature result JSON",
    "verify.form.placeholder": "Paste the signMessage result, for example {\"publicKey\":\"...\",\"data\":\"...\",\"salt\":\"\",\"message\":\"Hello world\"}",
    "verify.form.submit": "Verify",
    "verify.inline.verifying": "Requesting NeoLine verification...",
    "verify.inline.done": "Verification complete.",
    "verify.inline.loaded": "NeoLine dAPI loaded.",
    "verify.inline.neo2Missing": "NeoLine Neo2 dAPI was not detected.",
    "verify.result.eyebrow": "Verification Result",
    "verify.result.title": "Verification result",
    "verify.result.pending": "Not verified",
    "verify.result.valid": "Valid signature",
    "verify.result.invalid": "Invalid signature",
    "verify.error.invalidPublicKeyHex": "publicKey is not valid hex.",
    "verify.error.invalidPublicKeyFormat": "publicKey must be a 33-byte compressed or 65-byte uncompressed key.",
    "verify.error.missingJson": "Paste the signature result JSON first.",
    "verify.error.notObject": "The signature result must be a JSON object.",
    "verify.error.missingPublicKey": "The signature result is missing publicKey.",
    "verify.error.missingData": "The signature result is missing data.",
    "verify.error.missingMessage": "The signature result is missing message.",
    "verify.error.verifyUnsupported": "NeoLine does not expose verifyMessage.",
  },
};

let currentLanguage = normalizeLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY) || "zh");

function normalizeLanguage(language) {
  return language === "en" ? "en" : "zh";
}

function t(key, params = {}) {
  const template = translations[currentLanguage]?.[key] || translations.zh[key] || key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? ""));
}

function getLocalizedDapiError(error) {
  const type = String(error?.type || "").toUpperCase();
  const description = String(error?.description || error?.message || "");
  const normalizedDescription = description.toLowerCase();

  if (
    type === "CANCELED" ||
    type === "CANCELLED" ||
    (normalizedDescription.includes("user cancel") && normalizedDescription.includes("refuses"))
  ) {
    return t("shared.error.cancelled");
  }

  return "";
}

function formatError(error) {
  if (!error) return t("shared.error.unknown");
  if (typeof error === "string") return error;

  const localizedDapiError = getLocalizedDapiError(error);
  if (localizedDapiError) return localizedDapiError;

  const parts = [];
  if (error.type) parts.push(error.type);
  if (error.description) parts.push(error.description);
  if (error.message && !error.description) parts.push(error.message);
  if (error.data) {
    parts.push(typeof error.data === "string" ? error.data : JSON.stringify(error.data));
  }

  return parts.length > 0 ? parts.join(": ") : JSON.stringify(error);
}

function applyTranslations() {
  document.documentElement.lang = currentLanguage === "zh" ? "zh-CN" : "en";

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });

  document.querySelectorAll("[data-i18n-title]").forEach((element) => {
    element.title = t(element.dataset.i18nTitle);
  });

  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  });

  document.querySelectorAll("[data-lang-option]").forEach((button) => {
    const isActive = button.dataset.langOption === currentLanguage;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function setLanguage(language) {
  const nextLanguage = normalizeLanguage(language);
  if (nextLanguage === currentLanguage) return;

  currentLanguage = nextLanguage;
  localStorage.setItem(LANGUAGE_STORAGE_KEY, currentLanguage);
  applyTranslations();
  window.dispatchEvent(new CustomEvent("neoLegacyLanguageChange", { detail: { language: currentLanguage } }));
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-lang-option]");
  if (!button) return;
  setLanguage(button.dataset.langOption);
});

window.neoLegacyI18n = {
  applyTranslations,
  getLanguage: () => currentLanguage,
  setLanguage,
  formatError,
  t,
};

applyTranslations();

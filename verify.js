const READY_EVENT = "NEOLine.NEO.EVENT.READY";
const SAVED_SIGNATURE_KEY = "neoLegacySignatureResult";
const NEO2_ADDRESS_VERSION = 0x17;
const BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

const state = {
  neoline: null,
  provider: null,
  accountPreviewRequest: 0,
  verificationResult: null,
};

const uiTextState = {
  status: null,
  inline: null,
};

const elements = {
  statusDot: document.querySelector("#verifyStatusDot"),
  connectionTitle: document.querySelector("#verifyConnectionTitle"),
  connectionDetail: document.querySelector("#verifyConnectionDetail"),
  providerName: document.querySelector("#verifyProviderName"),
  accountAddress: document.querySelector("#verifyAccountAddress"),
  signatureJsonInput: document.querySelector("#signatureJsonInput"),
  clearSignatureButton: document.querySelector("#clearSignatureButton"),
  verifyForm: document.querySelector("#verifyForm"),
  verifyButton: document.querySelector("#verifyButton"),
  inlineStatus: document.querySelector("#verifyInlineStatus"),
  verificationResult: document.querySelector("#verificationResult"),
  verificationRawResult: document.querySelector("#verificationRawResult"),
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

function retranslateDynamicText() {
  if (uiTextState.status) {
    const { kind, titleKey, detailKey, params = {} } = uiTextState.status;
    elements.statusDot.className = `status-dot ${kind}`;
    elements.connectionTitle.textContent = t(titleKey, params);
    elements.connectionDetail.textContent = detailKey ? t(detailKey, params) : "";
  }

  if (uiTextState.inline) {
    const { messageKey, kind, params = {}, error } = uiTextState.inline;
    elements.inlineStatus.textContent = error ? formatError(error) : messageKey ? t(messageKey, params) : "";
    elements.inlineStatus.className = `inline-status ${kind}`;
  }

  renderVerificationResult(state.verificationResult);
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

function createNeoLineInstance() {
  if (!window.NEOLine || typeof window.NEOLine.Init !== "function") {
    throw new Error(t("shared.error.neo2Unavailable"));
  }

  return new window.NEOLine.Init();
}

function waitForNeoLine(timeoutMs = 8000) {
  if (state.neoline) return Promise.resolve(state.neoline);

  try {
    state.neoline = createNeoLineInstance();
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
        resolve(state.neoline);
      } catch (error) {
        reject(error);
      }
    }

    window.addEventListener(READY_EVENT, onReady, { once: true });
  });
}

function normalizeStringField(value) {
  if (value == null) return "";
  if (typeof value !== "string") return String(value);

  const trimmed = value.trim();
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      const parsed = JSON.parse(trimmed);
      return typeof parsed === "string" ? parsed : value;
    } catch {
      return value;
    }
  }

  return value;
}

function hexToBytes(hex) {
  const normalized = String(hex || "").replace(/^0x/i, "").replace(/\s+/g, "");
  if (!normalized || normalized.length % 2 !== 0 || !/^[\da-f]+$/i.test(normalized)) {
    throw new Error(t("verify.error.invalidPublicKeyHex"));
  }

  const bytes = new Uint8Array(normalized.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(normalized.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

function concatBytes(...parts) {
  const totalLength = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(totalLength);
  let offset = 0;

  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }

  return output;
}

function normalizePublicKey(publicKey) {
  const bytes = hexToBytes(publicKey);

  if (bytes.length === 33 && (bytes[0] === 0x02 || bytes[0] === 0x03)) {
    return bytes;
  }

  if (bytes.length === 65 && bytes[0] === 0x04) {
    const prefix = bytes[64] % 2 === 0 ? 0x02 : 0x03;
    return concatBytes(new Uint8Array([prefix]), bytes.slice(1, 33));
  }

  throw new Error(t("verify.error.invalidPublicKeyFormat"));
}

async function sha256(bytes) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
}

function rotateLeft(value, bits) {
  return ((value << bits) | (value >>> (32 - bits))) >>> 0;
}

function ripemd160(bytes) {
  const leftIndexes = [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8,
    3, 10, 14, 4, 9, 15, 8, 1, 2, 7, 0, 6, 13, 11, 5, 12,
    1, 9, 11, 10, 0, 8, 12, 4, 13, 3, 7, 15, 14, 5, 6, 2,
    4, 0, 5, 9, 7, 12, 2, 10, 14, 1, 3, 8, 11, 6, 15, 13,
  ];
  const rightIndexes = [
    5, 14, 7, 0, 9, 2, 11, 4, 13, 6, 15, 8, 1, 10, 3, 12,
    6, 11, 3, 7, 0, 13, 5, 10, 14, 15, 8, 12, 4, 9, 1, 2,
    15, 5, 1, 3, 7, 14, 6, 9, 11, 8, 12, 2, 10, 0, 4, 13,
    8, 6, 4, 1, 3, 11, 15, 0, 5, 12, 2, 13, 9, 7, 10, 14,
    12, 15, 10, 4, 1, 5, 8, 7, 6, 2, 13, 14, 0, 3, 9, 11,
  ];
  const leftRotations = [
    11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8,
    7, 6, 8, 13, 11, 9, 7, 15, 7, 12, 15, 9, 11, 7, 13, 12,
    11, 13, 6, 7, 14, 9, 13, 15, 14, 8, 13, 6, 5, 12, 7, 5,
    11, 12, 14, 15, 14, 15, 9, 8, 9, 14, 5, 6, 8, 6, 5, 12,
    9, 15, 5, 11, 6, 8, 13, 12, 5, 12, 13, 14, 11, 8, 5, 6,
  ];
  const rightRotations = [
    8, 9, 9, 11, 13, 15, 15, 5, 7, 7, 8, 11, 14, 14, 12, 6,
    9, 13, 15, 7, 12, 8, 9, 11, 7, 7, 12, 7, 6, 15, 13, 11,
    9, 7, 15, 11, 8, 6, 6, 14, 12, 13, 5, 14, 13, 13, 7, 5,
    15, 5, 8, 11, 14, 14, 6, 14, 6, 9, 12, 9, 12, 5, 15, 8,
    8, 5, 12, 9, 12, 5, 14, 6, 8, 13, 6, 5, 15, 13, 11, 11,
  ];
  const leftConstants = [0x00000000, 0x5a827999, 0x6ed9eba1, 0x8f1bbcdc, 0xa953fd4e];
  const rightConstants = [0x50a28be6, 0x5c4dd124, 0x6d703ef3, 0x7a6d76e9, 0x00000000];
  const bitLength = bytes.length * 8;
  const paddedLength = (((bytes.length + 8) >> 6) + 1) << 6;
  const padded = new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  for (let index = 0; index < 8; index += 1) {
    padded[padded.length - 8 + index] = Math.floor(bitLength / 2 ** (8 * index)) & 0xff;
  }

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;

  function f(round, x, y, z) {
    if (round <= 15) return x ^ y ^ z;
    if (round <= 31) return (x & y) | (~x & z);
    if (round <= 47) return (x | ~y) ^ z;
    if (round <= 63) return (x & z) | (y & ~z);
    return x ^ (y | ~z);
  }

  for (let offset = 0; offset < padded.length; offset += 64) {
    const words = new Uint32Array(16);
    for (let index = 0; index < 16; index += 1) {
      const wordOffset = offset + index * 4;
      words[index] =
        padded[wordOffset] |
        (padded[wordOffset + 1] << 8) |
        (padded[wordOffset + 2] << 16) |
        (padded[wordOffset + 3] << 24);
    }

    let al = h0;
    let bl = h1;
    let cl = h2;
    let dl = h3;
    let el = h4;
    let ar = h0;
    let br = h1;
    let cr = h2;
    let dr = h3;
    let er = h4;

    for (let round = 0; round < 80; round += 1) {
      const left =
        (rotateLeft(
          (al + f(round, bl, cl, dl) + words[leftIndexes[round]] + leftConstants[Math.floor(round / 16)]) >>> 0,
          leftRotations[round],
        ) +
          el) >>>
        0;
      al = el;
      el = dl;
      dl = rotateLeft(cl, 10);
      cl = bl;
      bl = left;

      const right =
        (rotateLeft(
          (ar + f(79 - round, br, cr, dr) + words[rightIndexes[round]] + rightConstants[Math.floor(round / 16)]) >>>
            0,
          rightRotations[round],
        ) +
          er) >>>
        0;
      ar = er;
      er = dr;
      dr = rotateLeft(cr, 10);
      cr = br;
      br = right;
    }

    const nextH0 = (h1 + cl + dr) >>> 0;
    h1 = (h2 + dl + er) >>> 0;
    h2 = (h3 + el + ar) >>> 0;
    h3 = (h4 + al + br) >>> 0;
    h4 = (h0 + bl + cr) >>> 0;
    h0 = nextH0;
  }

  const output = new Uint8Array(20);
  [h0, h1, h2, h3, h4].forEach((word, index) => {
    output[index * 4] = word & 0xff;
    output[index * 4 + 1] = (word >>> 8) & 0xff;
    output[index * 4 + 2] = (word >>> 16) & 0xff;
    output[index * 4 + 3] = (word >>> 24) & 0xff;
  });
  return output;
}

function base58Encode(bytes) {
  let value = 0n;
  for (const byte of bytes) {
    value = value * 256n + BigInt(byte);
  }

  let output = "";
  while (value > 0n) {
    const remainder = value % 58n;
    output = BASE58_ALPHABET[Number(remainder)] + output;
    value /= 58n;
  }

  for (const byte of bytes) {
    if (byte !== 0) break;
    output = `1${output}`;
  }

  return output || "1";
}

async function base58CheckEncode(version, payload) {
  const versionedPayload = concatBytes(new Uint8Array([version]), payload);
  const checksum = (await sha256(await sha256(versionedPayload))).slice(0, 4);
  return base58Encode(concatBytes(versionedPayload, checksum));
}

async function deriveNeo2AddressFromPublicKey(publicKey) {
  const normalizedPublicKey = normalizePublicKey(publicKey);
  const verificationScript = concatBytes(new Uint8Array([0x21]), normalizedPublicKey, new Uint8Array([0xac]));
  const scriptHash = ripemd160(await sha256(verificationScript));
  return base58CheckEncode(NEO2_ADDRESS_VERSION, scriptHash);
}

function parseSignatureJson() {
  const raw = elements.signatureJsonInput.value.trim();
  if (!raw) {
    throw new Error(t("verify.error.missingJson"));
  }

  const signature = JSON.parse(raw);
  if (!signature || Array.isArray(signature) || typeof signature !== "object") {
    throw new Error(t("verify.error.notObject"));
  }

  return {
    publicKey: normalizeStringField(signature.publicKey).trim(),
    data: normalizeStringField(signature.data).trim(),
    salt: normalizeStringField(signature.salt),
    message: normalizeStringField(signature.message),
  };
}

function getVerificationPayload() {
  const signature = parseSignatureJson();

  if (!signature.publicKey) throw new Error(t("verify.error.missingPublicKey"));
  if (!signature.data) throw new Error(t("verify.error.missingData"));
  if (!signature.message) throw new Error(t("verify.error.missingMessage"));

  return {
    message: `${signature.salt}${signature.message}`,
    data: signature.data,
    publicKey: signature.publicKey,
  };
}

async function updateAccountPreview() {
  const requestId = (state.accountPreviewRequest += 1);

  try {
    const signature = parseSignatureJson();
    const account = await deriveNeo2AddressFromPublicKey(signature.publicKey);
    if (requestId === state.accountPreviewRequest) {
      elements.accountAddress.textContent = account || "-";
    }
  } catch {
    if (requestId === state.accountPreviewRequest) {
      elements.accountAddress.textContent = "-";
    }
  }
}

function renderVerificationResult(result) {
  if (!result) {
    elements.verificationResult.className = "verification-result";
    const badge = elements.verificationResult.querySelector(".verification-badge");
    badge.className = "verification-badge pending";
    badge.textContent = t("verify.result.pending");
    elements.verificationRawResult.textContent = "-";
    return;
  }

  const matched = Boolean(result?.result ?? result);
  const badge = elements.verificationResult.querySelector(".verification-badge");
  elements.verificationResult.classList.toggle("valid", matched);
  elements.verificationResult.classList.toggle("invalid", !matched);
  badge.className = `verification-badge ${matched ? "valid" : "invalid"}`;
  badge.textContent = t(matched ? "verify.result.valid" : "verify.result.invalid");
  elements.verificationRawResult.textContent = JSON.stringify(result, null, 2);
}

async function refreshProviderInfo() {
  if (!state.neoline || typeof state.neoline.getProvider !== "function") return;
  state.provider = await state.neoline.getProvider();
  elements.providerName.textContent = state.provider?.name || "-";
}

async function verifyMessage(event) {
  event.preventDefault();
  elements.verifyButton.disabled = true;

  try {
    const payload = getVerificationPayload();
    await updateAccountPreview();
    setInlineStatusKey("verify.inline.verifying");
    state.neoline = await waitForNeoLine();
    await refreshProviderInfo();

    if (typeof state.neoline.verifyMessage !== "function") {
      throw new Error(t("verify.error.verifyUnsupported"));
    }

    const result = await state.neoline.verifyMessage(payload);
    const matched = Boolean(result?.result ?? result);
    state.verificationResult = result;
    renderVerificationResult(result);
    setInlineStatusKey("verify.inline.done", matched ? "success" : "error");
  } catch (error) {
    setInlineError(error);
  } finally {
    elements.verifyButton.disabled = false;
  }
}

function clearSignature() {
  elements.signatureJsonInput.value = "";
  state.accountPreviewRequest += 1;
  elements.accountAddress.textContent = "-";
  state.verificationResult = null;
  renderVerificationResult(null);
  setInlineStatus("");
  localStorage.removeItem(SAVED_SIGNATURE_KEY);
}

function loadSavedSignature() {
  const savedSignature = localStorage.getItem(SAVED_SIGNATURE_KEY);
  if (!savedSignature) return;

  elements.signatureJsonInput.value = savedSignature;
  updateAccountPreview();
}

function bindUiEvents() {
  elements.clearSignatureButton.addEventListener("click", clearSignature);
  elements.signatureJsonInput.addEventListener("input", updateAccountPreview);
  elements.verifyForm.addEventListener("submit", verifyMessage);
}

async function boot() {
  bindUiEvents();
  loadSavedSignature();
  setStatusKey("warning", "verify.status.waiting.title", "verify.status.waiting.detail");
  renderVerificationResult(null);

  try {
    state.neoline = await waitForNeoLine(2500);
    await refreshProviderInfo();
    setStatusKey("ready", "verify.status.ready.title", "verify.status.ready.detail");
    setInlineStatusKey("verify.inline.loaded", "success");
  } catch {
    setStatusKey("error", "verify.status.notDetected.title", "verify.status.notDetected.detail");
    setInlineStatusKey("verify.inline.neo2Missing", "error");
  }
}

window.addEventListener("neoLegacyLanguageChange", retranslateDynamicText);

boot();

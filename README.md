# Neo Legacy Message Signer

一个零依赖静态网页，用 NeoLine 的 Neo2 dAPI 连接 Neo Legacy 钱包并调用 `signMessage`，也可以粘贴签名结果调用 `verifyMessage` 验签。

## 使用

```sh
npm start
```

然后在安装了 NeoLine 扩展的钱包浏览器里打开：

```text
http://localhost:4173
```

页面会等待 `NEOLine.NEO.EVENT.READY`，使用 `new NEOLine.Init()` 接入 Neo2 dAPI。页面会先通过 `getNetworks()` 检测当前网络；如果已经是 Neo2 MainNet，就不会请求切换。只有检测到不是 Neo2 MainNet 时，才会提示并请求切换：

```js
neoline.switchWalletNetwork({ chainId: 1 });
```

如果页面只检测到 NeoLine N3 dAPI，会显示明显的 Neo2 MainNet 提示，并提供切换按钮。切换成功后页面会刷新，以便重新加载 Neo2 dAPI。

然后通过 `getAccount()` 请求连接账户，并调用：

```js
neoline.signMessage({ message });
```

验签页面：

```text
http://localhost:4173/verify.html
```

验签只需要粘贴 `signMessage` 返回的 JSON。页面会读取 `publicKey`、`data`、`salt`、`message`，并按 NeoLine 文档把 `salt + message` 传给：

```js
neoline.verifyMessage({ message, data, publicKey });
```

验签页会用 `publicKey` 本地推导 Neo2 account 地址：构造 Neo Legacy 单签验证脚本 `21 + publicKey + ac`，对脚本做 `HASH160`，再用地址版本 `0x17` 做 Base58Check 编码。

NeoLine 文档：

- https://neoline.io/dapi/#signMessage
- https://neoline.io/dapi/#verifyMessage

# Neo Legacy Message Signer

一个零依赖静态网页，用 NeoLine 的 Neo2 dAPI 连接 Neo Legacy 钱包并调用 `signMessage`。

## 使用

```sh
npm start
```

然后在安装了 NeoLine 扩展的钱包浏览器里打开：

```text
http://localhost:4173
```

页面会等待 `NEOLine.NEO.EVENT.READY`，通过 `getAccount()` 请求连接账户，并调用：

```js
neoline.signMessage({ message });
```

NeoLine 文档：https://neoline.io/dapi/#signMessage

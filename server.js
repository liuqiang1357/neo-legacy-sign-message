const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const port = Number(process.env.PORT || 4173);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

const publicFiles = new Map([
  ["/index.html", "index.html"],
  ["/verify.html", "verify.html"],
  ["/styles.css", "styles.css"],
  ["/i18n.js", "i18n.js"],
  ["/app.js", "app.js"],
  ["/verify.js", "verify.js"],
]);

function getPublicFile(pathname) {
  if (pathname.includes("\0")) return null;

  const segments = pathname.split("/");
  if (segments.includes("..")) return null;

  const normalizedPath = path.posix.normalize(pathname);
  const route = normalizedPath === "/" ? "/index.html" : normalizedPath;
  return publicFiles.get(route) || null;
}

function sendFile(response, filePath) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500, {
        "content-type": "text/plain; charset=utf-8",
      });
      response.end(error.code === "ENOENT" ? "Not found" : "Server error");
      return;
    }

    response.writeHead(200, {
      "content-type": mimeTypes[path.extname(filePath)] || "application/octet-stream",
      "cache-control": "no-store",
    });
    response.end(content);
  });
}

const server = http.createServer((request, response) => {
  const rawPath = request.url.split(/[?#]/, 1)[0];
  let pathname;

  try {
    pathname = decodeURIComponent(rawPath);
  } catch {
    response.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }

  const requestedFile = getPublicFile(pathname);

  if (!requestedFile) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const filePath = path.join(root, requestedFile);
  sendFile(response, filePath);
});

server.listen(port, () => {
  console.log(`Neo Legacy Message Signer running at http://localhost:${port}`);
});

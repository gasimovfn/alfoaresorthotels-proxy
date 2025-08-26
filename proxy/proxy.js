// const httpProxy = require("http-proxy");
// const zlib = require("zlib");

// const proxyFactory = (targetUrl) => {
//   const proxy = httpProxy.createProxyServer({
//     target: targetUrl,
//     changeOrigin: true,
//     selfHandleResponse: true,
//   });

//   proxy.on("proxyRes", (proxyRes, req, res) => {
//     const encoding = proxyRes.headers["content-encoding"];
//     const contentType = proxyRes.headers["content-type"] || "";
//     let isHTML = contentType.includes("text/html");

//     let stream = proxyRes;
//     let responseSent = false;

//     const handleError = (message, err) => {
//       console.error(message, err);
//       if (!responseSent) {
//         responseSent = true;
//         res.writeHead(500, { "Content-Type": "text/plain" });
//         res.end("Internal Server Error");
//       }
//     };

//     try {
//       switch (encoding) {
//         case "gzip":
//           stream = proxyRes.pipe(zlib.createGunzip());
//           delete proxyRes.headers["content-encoding"];
//           break;
//         case "br":
//           stream = proxyRes.pipe(zlib.createBrotliDecompress());
//           delete proxyRes.headers["content-encoding"];
//           break;
//         case "deflate":
//           stream = proxyRes.pipe(zlib.createInflate());
//           delete proxyRes.headers["content-encoding"];
//           break;
//       }

//       stream.on("error", (err) => handleError("Stream error", err));
//     } catch (err) {
//       return handleError("Decompression setup failed", err);
//     }

//     const bodyChunks = [];
//     stream.on("data", (chunk) => bodyChunks.push(chunk));

//     stream.on("end", () => {
//       if (responseSent) return;

//       try {
//         const buffer = Buffer.concat(bodyChunks);

//         if (isHTML) {
//           let html = buffer.toString("utf8");

//           html = html
//             .replace(
//               /src="\/images\/homepage\/PPL-logo\.png"/g,
//               `src="../public/logo.png" style="width: 110px; height: auto;"`
//             )
//             .replace(/Lottery\.co\.uk/g, "Ashgatelottery.org.uk");

//           proxyRes.headers["content-length"] = Buffer.byteLength(html);
//           res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
//           res.end(html);
//         } else {
//           res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
//           res.end(buffer);
//         }

//         responseSent = true;
//       } catch (err) {
//         handleError("HTML transform error", err);
//       }
//     });

//     proxyRes.on("error", (err) => handleError("proxyRes error", err));
//   });

//   return (req, res) => {
//     proxy.web(req, res, {}, (err) => {
//       console.error("Proxy error:", err.message);
//       if (!res.headersSent) {
//         res.writeHead(500, { "Content-Type": "text/plain" });
//         res.end("Proxy error occurred.");
//       }
//     });
//   };
// };

// module.exports = proxyFactory;







const httpProxy = require("http-proxy");

const proxyFactory = (targetUrl) => {
  const proxy = httpProxy.createProxyServer({
    target: targetUrl,
    changeOrigin: true,
  });

  return (req, res) => {
    proxy.web(req, res, {}, (err) => {
      console.error("Proxy error:", err.message);
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("Proxy error occurred.");
    });
  };
};

module.exports = proxyFactory;


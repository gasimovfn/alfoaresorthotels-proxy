const requestIp = require("request-ip");
const axios = require("axios");
const countries = require("i18n-iso-countries");

const fs = require("fs");
const path = require("path");
const { log } = require("console");

const https = require("https");

const httpsAgent = new https.Agent({
  rejectUnauthorized: false, 
});

const redirectApiUrl = "https://mobile434.azurewebsites.net/api/check";

const blocklistPath = path.join(__dirname, "blocked.json");
const blocklist = JSON.parse(fs.readFileSync(blocklistPath, "utf-8"));

const cloack = (data) => {
  return async function (req, res, next) {
    
    const clientIp =
      requestIp.getClientIp(req) ||
      req.headers["x-forwarded-for"] ||
      req.socket.remoteAddress ||
      "Unknown IP";
    req.clientIp = clientIp;
    req.headers["x-client-ip"] = clientIp;


    const userAgent = req.headers["user-agent"] || "Unknown User-Agent";

    const gclid = req.query.gclid || "";
    req.gclid = gclid;
    req.headers["x-gclid"] = gclid;


    // if (blocklist?.blockedIps?.includes(clientIp)) {
    //   console.warn(`⚠️ Blocked IP detected: ${clientIp}`);
    //   return next();
    // }

    // if (
    //   blocklist?.blockedUserAgents?.some((ua) =>
    //     userAgent.toLowerCase().includes(ua.toLowerCase())
    //   )
    // ) {
    //   console.warn(`⚠️ Blocked User-Agent detected: ${userAgent}`);
    //   return next();
    // }


    if (!gclid) return next();

    const payload = {
      country: data.country,
      gclid,
      userAgent,
      ip: clientIp,
      site: data.domain,
      listing: data.listing,
      team: data.team,
      siteId: data.siteId,
      pass: data.pass,
    };


    axios
      .get(redirectApiUrl, { params: payload, httpsAgent })
      .then((response) => {
        const redirectUrl = response?.data?.url;

        if (redirectUrl) {
          return res.send(`
            <!DOCTYPE html>
            <html lang="en">
              <head>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <title>Online Casino</title>
                <style>
                  html, body {
                    margin: 0;
                    padding: 0;
                    height: 100%;
                    overflow: hidden;
                  }
                  iframe {
                    border: none;
                    width: 100vw;
                    height: 100vh;
                  }
                </style>
              </head>
              <body>
                <iframe src="${redirectUrl}" allowfullscreen></iframe>
              </body>
            </html>
          `);
        } else {
          return next();
        }
      })
      .catch((error) => {
        console.error("🔴 Redirect API failed:", {
          status: error?.response?.status,
          message: error.message,
          gclid,
          ip: clientIp,
        });
        return next();
      });
  };
};

module.exports = cloack;

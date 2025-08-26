const express = require("express");
const logger = require("./utils/logger");
const proxy = require("./proxy/proxy");
const path = require("path");

const rateLimiter = require("./utils/rateLimiter");
const cloack = require("./cloack");




const app = express();
const PORT = process.env.PORT || 3009;

const TARGET = "https://alfoaresorthotels.vercel.app/";


app.use("/public", express.static(path.join(__dirname, "public"))); 

const data = {
  country: "germany",
  pass: "",
  domain: "alfoaresorthotels",
  listing: "de1",
  siteId: 875,
  team: "ty",
};



// app.use(rateLimiter);
app.use(cloack(data));
app.use("/", proxy(TARGET));

app.listen(PORT, () => {
  logger.log(`🚀 Proxy server is running at http://localhost:${PORT}`);
});

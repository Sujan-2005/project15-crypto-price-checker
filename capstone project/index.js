const express = require("express");
const axios = require("axios");
const path = require("path");

const app = express();
const PORT = 3000;

// View engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Static files (CSS)
app.use(express.static(path.join(__dirname, "public")));

// To read form data (POST)
app.use(express.urlencoded({ extended: true }));

// Hardcoded coin mapping: symbol -> CoinPaprika ID
const COINS = {
  BTC: "btc-bitcoin",
  ETH: "eth-ethereum",
  DOGE: "doge-dogecoin",
  XRP: "xrp-xrp",
};

// Supported fiat currencies (CoinPaprika usually returns USD, etc.)
const FIATS = ["USD", "INR", "EUR"];

// Home route
app.get("/", (req, res) => {
  res.render("index", {
    coins: Object.keys(COINS),
    fiats: FIATS,
    result: null,
    error: null,
  });
});

// Handle form submit
app.post("/price", async (req, res) => {
  const { symbol, fiat } = req.body;

  const coinId = COINS[symbol];
  const chosenFiat = fiat || "USD";

  if (!coinId) {
    return res.render("index", {
      coins: Object.keys(COINS),
      fiats: FIATS,
      result: null,
      error: "Unsupported coin symbol.",
    });
  }

  try {
    const url = `https://api.coinpaprika.com/v1/tickers/${coinId}`;
    const response = await axios.get(url);

    const data = response.data;
    const quotes = data.quotes;

    // Fallback to USD if chosen fiat not available
    const fiatQuote = quotes[chosenFiat] || quotes.USD;

    const result = {
      name: data.name,
      symbol: data.symbol,
      fiat: chosenFiat,
      price: fiatQuote.price,
      percentChange24h: fiatQuote.percent_change_24h,
      marketCap: fiatQuote.market_cap,
      volume24h: fiatQuote.volume_24h,
    };

    res.render("index", {
      coins: Object.keys(COINS),
      fiats: FIATS,
      result,
      error: null,
    });
  } catch (err) {
    console.error("Error fetching price:", err.message);

    res.render("index", {
      coins: Object.keys(COINS),
      fiats: FIATS,
      result: null,
      error: "Could not fetch price data. Please try again later.",
    });
  }
});

// 404 route
app.use((req, res) => {
  res.status(404).render("error", { message: "Page not found" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

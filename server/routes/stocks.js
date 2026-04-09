import { Router } from "express";
import YahooFinance from "yahoo-finance2";
import { predictNextLinear } from "../services/linearRegression.js";

const yahooFinance = new YahooFinance({
  suppressNotices: ["ripHistorical"],
});
const router = Router();

const SYMBOL_RE = /^[A-Z0-9.\-^]+$/;

router.get("/:symbol/predict", async (req, res) => {
  const raw = String(req.params.symbol ?? "").trim().toUpperCase();
  if (!raw || !SYMBOL_RE.test(raw)) {
    return res.status(400).json({ error: "Invalid ticker symbol" });
  }

  const days = Math.min(
    120,
    Math.max(20, Number.parseInt(String(req.query.days ?? "60"), 10) || 60)
  );

  const period2 = new Date();
  const period1 = new Date();
  period1.setDate(period1.getDate() - Math.ceil(days * 2));

  const period1s = period1.toISOString().slice(0, 10);
  const period2s = period2.toISOString().slice(0, 10);

  try {
    const chart = await yahooFinance.chart(raw, {
      period1: period1s,
      period2: period2s,
      interval: "1d",
    });

    const quotes = chart?.quotes;
    if (!Array.isArray(quotes) || quotes.length === 0) {
      return res
        .status(404)
        .json({ error: "No price history found for this symbol" });
    }

    const sorted = [...quotes].sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );
    const slice = sorted.slice(-days);

    const points = [];
    for (const q of slice) {
      const v = q.adjclose ?? q.close;
      if (typeof v === "number" && !Number.isNaN(v)) {
        points.push({
          date: new Date(q.date).toISOString().slice(0, 10),
          close: v,
        });
      }
    }

    if (points.length < 10) {
      return res.status(404).json({ error: "Not enough trading days in range" });
    }

    const closes = points.map((p) => p.close);
    const model = predictNextLinear(closes);
    const last = points[points.length - 1];

    const tail = points.slice(-14);

    return res.json({
      symbol: raw,
      currency: chart?.meta?.currency ?? null,
      lastDate: last.date,
      lastClose: last.close,
      predictedNextClose: model.predicted,
      slope: model.slope,
      rSquared: model.rSquared,
      tradingDays: points.length,
      recent: tail,
      disclaimer:
        "Educational demo only: a simple linear fit on past closes is not a reliable forecast. Not financial advice.",
    });
  } catch (err) {
    const msg = err?.message || String(err);
    console.error("stocks/predict:", msg);
    return res.status(502).json({
      error: "Could not load market data. Check the symbol or try again later.",
    });
  }
});

export default router;

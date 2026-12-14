# Fixed Coupon Note (FCN) simulator

An interactive dashboard for worst-of Fixed Coupon Notes. Change the note's terms and a client-side Monte Carlo simulation (correlated geometric Brownian motion) updates the expected return, early-exit and loss probabilities, payoff diagram, sample price paths, outcome split and coupon schedule.

It has two views:

- **Customer**: plain-English labels, a "how this note works" walkthrough using the current terms, results described "out of 100", a "how to read this" note on every chart, a risk notice and a glossary.
- **Advisor**: technical terms, percentile statistics, P(KO) per observation date, model assumptions (drift, path count) and methodology.

Built with React 18, Vite, Tailwind CSS and Recharts. No backend: everything runs in the browser.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # engine unit tests (Vitest)
npm run build      # production build in dist/
npm run preview    # serve the production build
```

## Deploy to GitHub Pages

1. Create a GitHub repository and push this project to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "FCN simulator"
   git branch -M main
   git remote add origin https://github.com/<your-user>/<your-repo>.git
   git push -u origin main
   ```
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` runs on every push to `main`: it installs dependencies, runs the tests, builds, and publishes `dist/`. The site appears at `https://<your-user>.github.io/<your-repo>/`.

`vite.config.js` uses `base: './'`, so the build works under any repository name without changes.

## Project structure

```
src/
  engine/simulate.js        Monte Carlo engine and payoff curve (pure JS, no React)
  engine/simulate.test.js   Unit tests for the engine
  config/content.js         Defaults, scenario presets, tooltip text, plain-English hints, glossary, colours
  lib/format.js             Number formatting helpers
  components/
    ui.jsx                  Shared controls: slider field, segmented control, panels, KPI card, tooltip
    Header.jsx              Title, Customer/Advisor switch, preset menu, re-run button
    ControlPanel.jsx        The 10 note parameters (+ model assumptions in advisor view)
    Explainer.jsx           "How this note works, in plain English"
    Verdict.jsx             "What this means for you" (100-square outcome grid)
    KpiRow.jsx              KPI cards and advisor percentile strip
    PathChart.jsx           30 sample worst-of paths with barrier lines
    PayoffChart.jsx         Payoff at maturity
    OutcomePanel.jsx        Outcome split and return histogram
    CouponSchedule.jsx      Coupon calendar
    InfoSections.jsx        Risk notice, glossary, methodology
  App.jsx                   State, debounced simulation, layout
  main.jsx, index.css       Entry point and global styles
```

## Model

- Each stock follows GBM with daily steps (21 per month), a common volatility σ and drift μ. Shocks are correlated with a Cholesky factor of the equicorrelation matrix; correlations below the valid minimum for the basket size (−1/(n−1)) are raised to it and flagged.
- On each observation date the fixed coupon (notional × rate × period) is paid. Before maturity, if the worst stock is at or above the knock-out barrier, the note ends with 100% principal.
- At maturity, if knock-in occurred (any daily close below the barrier for American; the final close for European) and the worst stock is below strike, redemption is notional × final ÷ strike; otherwise 100% principal.
- Not modelled: discounting, dividends, issuer credit risk, fees, taxes and volatility skew.

The same random seed is reused when inputs change so comparisons are like-for-like; **Run new simulation** draws a new seed.

## Disclaimer

For education and illustration only. The output is a simulation, not a forecast, a price or investment advice.

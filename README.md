# Sector Picks Explorer

An interactive page showing three US large-cap picks in each of the 11 sectors, with diversification rules, sliders and five scenarios. Plain HTML, CSS and JavaScript: no build step or dependencies.

**All scores and return assumptions are made up.** Companies and tickers are real. Nothing comes from a broker or research provider, and nothing here is investment advice.

## Run it
Open `index.html` in a browser.

## Publish it
1. Make the repository public: **Settings > General > Danger Zone > Change visibility**.
2. Go to **Settings > Pages**, choose **Deploy from a branch**, pick the branch and `/ (root)`, and save.

## Files
- `js/data.js`: companies, illustrative scores, approximate benchmark weights and scenarios
- `js/engine.js`: scoring, industry limits, weights and returns
- `js/app.js`: sliders, cards and charts
- `test/engine.test.js`: run with `node --test`

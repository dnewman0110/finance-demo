/* ILLUSTRATIVE DATA. Companies and tickers are real; every score, premium and
   return assumption below is made up for this demo. Nothing here comes from any
   broker, research provider or market data feed. Benchmark sector weights are
   rounded approximations of a US large-cap index, not live figures. */
(function (root) {
  // [ticker, company, industry group, broker, valuation, value, growth, quality, momentum]
  const U = {
    'Technology': { bench: 33, stocks: [
      ['NVDA','Nvidia','Semiconductors',93,68,28,97,92,85],
      ['AVGO','Broadcom','Semiconductors',90,66,30,88,84,82],
      ['AMD','AMD','Semiconductors',80,60,32,86,64,74],
      ['MU','Micron','Semiconductors',84,64,40,84,58,88],
      ['MSFT','Microsoft','Software',88,78,45,80,96,58],
      ['ORCL','Oracle','Software',72,58,42,78,58,52],
      ['CRM','Salesforce','Software',66,80,68,58,74,32],
      ['NOW','ServiceNow','Software',78,62,30,84,82,40],
      ['AAPL','Apple','Hardware',74,56,34,50,94,62],
      ['ANET','Arista Networks','Hardware',82,68,30,85,90,66],
      ['CSCO','Cisco','Hardware',70,74,66,42,80,64],
      ['IBM','IBM','IT services',58,60,56,42,66,60],
      ['ACN','Accenture','IT services',54,76,74,40,84,24]] },
    'Financials': { bench: 13.5, stocks: [
      ['BAC','Bank of America','Banks',80,74,76,50,64,66],
      ['WFC','Wells Fargo','Banks',82,70,74,52,62,68],
      ['V','Visa','Payments',84,76,42,70,97,46],
      ['MA','Mastercard','Payments',86,72,36,74,96,50],
      ['BRK.B','Berkshire Hathaway','Insurance',66,72,68,40,90,48],
      ['PGR','Progressive','Insurance',72,78,60,66,86,34],
      ['CB','Chubb','Insurance',74,75,74,48,82,52],
      ['MS','Morgan Stanley','Capital markets',78,62,58,60,72,74],
      ['BLK','BlackRock','Capital markets',76,64,52,62,82,58],
      ['SPGI','S&P Global','Capital markets',79,69,40,68,92,44]] },
    'Communication Services': { bench: 10.5, stocks: [
      ['GOOGL','Alphabet','Interactive media',89,82,58,78,95,84],
      ['META','Meta Platforms','Interactive media',87,80,56,82,90,56],
      ['NFLX','Netflix','Entertainment',80,58,28,80,84,50],
      ['DIS','Walt Disney','Entertainment',74,72,68,54,62,48],
      ['TMUS','T-Mobile US','Telecom',79,70,54,64,78,46],
      ['VZ','Verizon','Telecom',58,72,88,22,62,50],
      ['T','AT&T','Telecom',68,70,82,32,60,54],
      ['CMCSA','Comcast','Cable',44,74,92,18,64,26]] },
    'Consumer Discretionary': { bench: 10.5, stocks: [
      ['AMZN','Amazon','Online retail',92,76,46,82,84,62],
      ['HD','Home Depot','Specialty retail',70,68,52,42,86,44],
      ['LOW',"Lowe's",'Specialty retail',74,72,60,44,82,50],
      ['TJX','TJX Companies','Specialty retail',80,66,40,60,90,72],
      ['MCD',"McDonald's",'Restaurants & travel',72,64,50,44,90,48],
      ['BKNG','Booking Holdings','Restaurants & travel',78,80,58,70,88,50],
      ['MAR','Marriott','Restaurants & travel',70,58,42,60,78,62],
      ['TSLA','Tesla','Autos',52,30,8,78,54,64],
      ['GM','General Motors','Autos',70,78,94,38,50,76],
      ['NKE','Nike','Apparel',62,56,46,40,72,24]] },
    'Health Care': { bench: 9.5, stocks: [
      ['LLY','Eli Lilly','Pharma',90,64,26,95,88,80],
      ['JNJ','Johnson & Johnson','Pharma',74,76,70,46,90,74],
      ['MRK','Merck','Pharma',66,80,84,40,82,48],
      ['ABBV','AbbVie','Pharma',78,68,60,58,76,68],
      ['AMGN','Amgen','Biotech',62,70,70,46,74,56],
      ['VRTX','Vertex','Biotech',76,71,48,72,90,48],
      ['ISRG','Intuitive Surgical','Medical devices',82,60,22,84,94,54],
      ['ABT','Abbott','Medical devices',77,70,54,60,86,42],
      ['BSX','Boston Scientific','Medical devices',84,62,38,82,76,40],
      ['UNH','UnitedHealth','Managed care',64,74,76,48,66,30],
      ['TMO','Thermo Fisher','Life science tools',79,72,54,60,86,56]] },
    'Industrials': { bench: 8.5, stocks: [
      ['GE','GE Aerospace','Aerospace & defense',88,66,26,84,86,84],
      ['RTX','RTX','Aerospace & defense',80,68,54,62,72,80],
      ['LMT','Lockheed Martin','Aerospace & defense',60,76,74,36,78,50],
      ['CAT','Caterpillar','Machinery',74,64,50,60,80,86],
      ['DE','Deere','Machinery',72,70,58,50,78,52],
      ['ETN','Eaton','Electrical equipment',85,67,36,80,84,66],
      ['GEV','GE Vernova','Electrical equipment',86,56,14,94,66,88],
      ['CSX','CSX','Transport',68,69,62,44,76,58],
      ['UPS','UPS','Transport',50,73,86,20,66,30],
      ['WM','Waste Management','Commercial services',76,68,48,58,84,40]] },
    'Consumer Staples': { bench: 5, stocks: [
      ['WMT','Walmart','Retail',84,54,24,62,84,72],
      ['COST','Costco','Retail',80,48,14,68,94,46],
      ['KO','Coca-Cola','Beverages',80,70,54,46,92,56],
      ['PEP','PepsiCo','Beverages',62,76,74,32,84,40],
      ['PG','Procter & Gamble','Household products',72,73,58,38,94,34],
      ['CL','Colgate-Palmolive','Household products',66,72,62,38,88,32],
      ['PM','Philip Morris Intl','Tobacco',82,72,56,68,84,58],
      ['MO','Altria','Tobacco',52,76,88,20,74,54],
      ['MDLZ','Mondelez','Packaged food',74,72,70,44,72,34]] },
    'Energy': { bench: 3, stocks: [
      ['XOM','ExxonMobil','Integrated oil',82,72,72,46,82,62],
      ['CVX','Chevron','Integrated oil',78,74,74,46,78,58],
      ['COP','ConocoPhillips','Exploration & production',80,78,80,46,76,44],
      ['EOG','EOG Resources','Exploration & production',70,79,82,40,82,40],
      ['SLB','SLB','Oilfield services',72,74,76,46,70,42],
      ['WMB','Williams','Pipelines',81,64,44,70,76,66],
      ['KMI','Kinder Morgan','Pipelines',68,66,62,48,66,56],
      ['VLO','Valero','Refining',72,70,76,34,66,74],
      ['MPC','Marathon Petroleum','Refining',76,71,78,38,68,72]] },
    'Utilities': { bench: 2.5, stocks: [
      ['NEE','NextEra Energy','Electric utilities',82,70,52,68,80,60],
      ['SO','Southern Company','Electric utilities',70,66,58,46,74,52],
      ['DUK','Duke Energy','Electric utilities',68,70,66,42,72,54],
      ['CEG','Constellation Energy','Power producers',83,58,24,84,78,66],
      ['VST','Vistra','Power producers',84,66,40,86,62,60],
      ['SRE','Sempra','Gas & multi-utility',74,70,64,56,68,58],
      ['ATO','Atmos Energy','Gas & multi-utility',66,68,56,54,80,60],
      ['AWK','American Water Works','Water',58,64,56,48,76,36]] },
    'Materials': { bench: 2, stocks: [
      ['LIN','Linde','Industrial gases',84,68,44,56,94,48],
      ['APD','Air Products','Industrial gases',62,66,58,42,64,38],
      ['SHW','Sherwin-Williams','Chemicals & coatings',76,64,38,54,88,42],
      ['ECL','Ecolab','Chemicals & coatings',75,63,36,60,86,52],
      ['FCX','Freeport-McMoRan','Metals & mining',80,68,62,66,60,60],
      ['NEM','Newmont','Metals & mining',76,74,72,56,66,86],
      ['NUE','Nucor','Metals & mining',72,70,74,44,68,62],
      ['VMC','Vulcan Materials','Construction materials',78,62,34,64,80,58],
      ['MLM','Martin Marietta','Construction materials',77,64,36,62,80,60]] },
    'Real Estate': { bench: 2, stocks: [
      ['PLD','Prologis','Industrial property',80,72,54,60,86,62],
      ['EQIX','Equinix','Data centers',82,68,38,74,80,44],
      ['DLR','Digital Realty','Data centers',74,60,38,68,70,48],
      ['AMT','American Tower','Cell towers',78,74,62,56,78,36],
      ['CCI','Crown Castle','Cell towers',50,68,72,24,56,34],
      ['WELL','Welltower','Senior housing',84,58,18,86,76,82],
      ['SPG','Simon Property','Retail property',70,71,70,42,78,64],
      ['O','Realty Income','Retail property',60,73,78,34,74,50],
      ['MAA','Mid-America Apartment','Residential',62,70,72,34,76,32]] }
  };

  const zero = { value: 0, growth: 0, quality: 0, momentum: 0 };
  // sectorRet / groupRet: made-up 12-month returns (%). factorRet: made-up extra
  // return (%) for a stock scoring 100 rather than 50 on that style.
  const SCENARIOS = [
    { id: 'base', name: 'Base case', text: 'Steady growth and inflation. Neutral sector weights and no style tilt: this is the recommended starting point.',
      blend: 50, tilts: zero, sectors: {},
      sectorRet: { 'Technology': 10,'Financials': 8,'Communication Services': 9,'Consumer Discretionary': 8,'Health Care': 7,'Industrials': 8,'Consumer Staples': 5,'Energy': 5,'Utilities': 6,'Materials': 6,'Real Estate': 5 },
      groupRet: {}, factorRet: { value: 0.5, growth: 1, quality: 1.5, momentum: 0.5 } },
    { id: 'soft', name: 'Soft landing', text: 'Inflation cools, rates ease and growth holds. Leans into growth, financials and cyclicals.',
      blend: 60, tilts: { value: 0, growth: 5, quality: 0, momentum: 3 },
      sectors: { 'Financials': 2, 'Consumer Discretionary': 1.5, 'Industrials': 1, 'Consumer Staples': -2, 'Utilities': -1 },
      sectorRet: { 'Technology': 16,'Financials': 16,'Communication Services': 14,'Consumer Discretionary': 17,'Health Care': 8,'Industrials': 15,'Consumer Staples': 4,'Energy': 6,'Utilities': 5,'Materials': 11,'Real Estate': 12 },
      groupRet: {}, factorRet: { value: 1, growth: 3, quality: 0, momentum: 2 } },
    { id: 'recession', name: 'Recession', text: 'Earnings fall and credit tightens. Leans into quality, staples, health care and utilities.',
      blend: 35, tilts: { value: 2, growth: 0, quality: 8, momentum: 0 },
      sectors: { 'Consumer Staples': 4, 'Health Care': 4, 'Utilities': 2, 'Consumer Discretionary': -4, 'Industrials': -2.5, 'Financials': -3 },
      sectorRet: { 'Technology': -22,'Financials': -25,'Communication Services': -18,'Consumer Discretionary': -27,'Health Care': -8,'Industrials': -23,'Consumer Staples': -4,'Energy': -24,'Utilities': -5,'Materials': -21,'Real Estate': -17 },
      groupRet: {}, factorRet: { value: 1, growth: -3, quality: 6, momentum: -2 } },
    { id: 'rates', name: 'Rates stay high', text: 'Sticky inflation keeps borrowing costs up. Leans into value, energy and financials, away from rate-sensitive sectors.',
      blend: 35, tilts: { value: 6, growth: 0, quality: 3, momentum: 0 },
      sectors: { 'Energy': 2.5, 'Financials': 3, 'Real Estate': -1.5, 'Utilities': -1.5, 'Technology': -3 },
      sectorRet: { 'Technology': 0,'Financials': 7,'Communication Services': 1,'Consumer Discretionary': -4,'Health Care': 3,'Industrials': 2,'Consumer Staples': 2,'Energy': 13,'Utilities': -7,'Materials': 3,'Real Estate': -12 },
      groupRet: {}, factorRet: { value: 4, growth: -4, quality: 3, momentum: 0 } },
    { id: 'ai', name: 'AI spending slump', text: 'Large tech buyers cut AI budgets. Hits chips, networking, data centers and power suppliers hardest.',
      blend: 30, tilts: { value: 5, growth: 0, quality: 4, momentum: 0 },
      sectors: { 'Technology': -8, 'Health Care': 3, 'Consumer Staples': 2.5, 'Financials': 2.5 },
      sectorRet: { 'Technology': -14,'Financials': 1,'Communication Services': -8,'Consumer Discretionary': -4,'Health Care': 5,'Industrials': -3,'Consumer Staples': 5,'Energy': -3,'Utilities': 0,'Materials': -3,'Real Estate': 1 },
      groupRet: { 'Semiconductors': -38, 'Hardware': -16, 'Software': -9, 'IT services': 0, 'Data centers': -18, 'Power producers': -28, 'Electrical equipment': -22 },
      factorRet: { value: 3, growth: -4, quality: 2, momentum: -5 } }
  ];

  const SECTORS = Object.keys(U).map(name => ({ name, bench: U[name].bench,
    stocks: U[name].stocks.map(([ticker, company, group, broker, valuation, value, growth, quality, momentum]) =>
      ({ ticker, company, group, sector: name, broker, valuation, value, growth, quality, momentum })) }));
  const api = { SECTORS, SCENARIOS };
  if (typeof module !== 'undefined') module.exports = api; else root.DATA = api;
})(this);

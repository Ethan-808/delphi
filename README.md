# Delphi

Open site/index.html in a browser. The site is static and works offline except for outbound filing links. Serve the contents of site/ as the website. Keep the collector and tests outside that directory.

## Data boundaries

The default view contains 19 selected 2024–26 announcements. The rows in site/records.js are reviewed entries, each backed by an SEC exhibit or filing. The date is the press announcement date, not an EDGAR acceptance timestamp. The snapshot is unsuitable for trading, forecasting, market share estimates or point-in-time backtests. Values mix bases. Use the export for the exact basis and USD millions. The second dataset is synthetic.

The filing inbox on Transactions is a discovery queue independent of the historical sample and date controls. It contains two examples until the first refresh. The collector reads SEC quarterly master indexes, initially looking back 35 days. It rescans a five-day overlap on subsequent runs. S-1 and S-4 registrations, amendments and preliminary and definitive merger proxies include non-tech issuers. 8-K coverage is limited to the CIKs in WATCH. No filing is assumed to represent a completed IPO or acquisition. Distinct filings are retained by accession. The inbox is append-only, so resolve corrections manually.

## Running the pipeline

Use Python 3.10 or newer with a timezone database. Run python3 -m unittest test_collect. Set SEC_USER_AGENT in the environment to an identifying project or organization name and monitored contact email, then run python3 collect.py. Check the filing inbox and its last scan date. SEC index availability can lag. A failed request or invalid response aborts before the snapshot is replaced. Review https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data for access guidance.

For GitHub Actions, preserve the hidden .github directory at the repository root. Set SEC_USER_AGENT as an Actions secret. The workflow needs permission to write site/filings.js on the default branch. Set GitHub Pages to GitHub Actions. Dispatch Publish Delphi and refresh EDGAR once, inspect the result, and check the next scheduled run at 10:24 UTC. The workflow publishes only site/. Pushes to main publish the existing snapshot. Scheduled and manual runs collect filings, test and publish the updated snapshot.

## Reviewing candidates

Open each filing and check whether it describes a new definitive agreement. Compare the parties, agreement date and terms against existing entries. Combine duplicate announcements and subsequent amendments under the same event. Do not add a closing as a second deal. Review the consideration basis, sector and evidence. Use null for unverified aggregate prices. Record any known per-share terms in the basis field. Add explicit accession links to crosswalk for supporting documents. The reviewed timeline runs through December 26, 2026. Expand the date limits and test the comparison windows before adding later announcements. Only curated entries should be added to records.js. Do not copy untrusted filing HTML into the static site.

The JavaScript tests in test_ui.cjs use mocked DOM and WebGL interfaces. Run MULTI=1 node test_ui.cjs from the project root. These tests do not verify the GPU output or visual layout.

## Filing research

Run python3 analyze.py after collection with SEC_USER_AGENT set in the environment. It creates site/research.js, keyed by filing path. Scheduled and manual builds resume incomplete downloads. Rule changes require rebuilding the cache. The snapshot retains counts, short excerpts and source identifiers. Keep the contact in the Actions secret.

Signals compares paired reports as of the selected filing date. Read site/intelligence.js for the exact sign test, multiple testing adjustment, concept similarity and historical replay. Inspect individual sources before interpreting changes. The retrospective watchlist and selected transactions are unsuitable for measuring predictive accuracy. Agreement cues never create deals automatically.

Run python3 -m unittest test_collect test_analyze, node test_intelligence.cjs and node test_ui.cjs with both generated snapshots present.

## Expanded coverage

The fixed ticker list in universe.py resolves once to SEC identifiers in site/coverage.js. The automatic daily job indexes Item 2.01 filings from each issuer’s recent SEC submissions in site/events.js and incrementally extracts text into site/research.js. The archive is separate from reviewed announcements. Recent comparable report pairs are prioritized during backfill. All four data files and the reviewed records are public. Never put credentials or investor notes in them.

site/proxies.js contains a separate historical DEFM14A index across all industries from 2020. Run python3 proxies.py before analyze.py for a new local build. The coverage mapping is pinned to CIKs so ticker changes require manual review. The filing archive counts accessions, including multiple filings for a single transaction. Text coverage grows incrementally as processing time permits.

## Annual profiles

The scheduled workflow runs annual.py after collection. It checks SEC submissions for the latest 10-K, 20-F or 40-F by issuer. Each site/annual/<CIK>.json file retains dated source links and available short excerpts. Reports are fetched by the Companies page only when selected. A new filing is appended to the cache, so earlier as-of views can continue to use the prior snapshot. The first run does not reconstruct previous years. 40-F reports are linked without automatic excerpts.

Industry groups for screening and matched peer calculations are defined in site/company.js. Test each new ticker against that mapping with node test_ui.cjs. Run python3 -m unittest test_annual for extraction tests.

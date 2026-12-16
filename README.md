<div align="center">

<img src="docs/banner.svg" alt="FoodLoop, Food Waste Zero: forecast surplus food, list it, match it and deliver it" width="100%" />

<br />

[![Live website](https://img.shields.io/badge/Live_website-open_FoodLoop-1e523a?style=for-the-badge&logo=vercel&logoColor=white)](https://foodloop-beta.vercel.app)
[![Documentation](https://img.shields.io/badge/Docs-models,_data_&_AI-d97706?style=for-the-badge&logo=readthedocs&logoColor=white)](https://foodloop-beta.vercel.app/docs)
[![Health](https://img.shields.io/badge/Health-check-2a9d8f?style=for-the-badge&logo=statuspage&logoColor=white)](https://foodloop-beta.vercel.app/api/health)
[![How to use](https://img.shields.io/badge/How_to_use-step_by_step_guide-e9c46a?style=for-the-badge&logo=readthedocs&logoColor=black)](HOW_TO_USE.md)

![Next.js 15](https://img.shields.io/badge/Next.js_15-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React_19-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![SQLite + Turso](https://img.shields.io/badge/SQLite_+_Turso-003B57?style=flat-square&logo=sqlite&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?style=flat-square&logo=scikitlearn&logoColor=white)
![DuckDB](https://img.shields.io/badge/DuckDB-FFF000?style=flat-square&logo=duckdb&logoColor=black)
![Delta Lake](https://img.shields.io/badge/Delta_Lake-00ADD4?style=flat-square&logo=delta&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=flat-square&logo=langchain&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-000000?style=flat-square&logo=ollama&logoColor=white)
![MCP](https://img.shields.io/badge/MCP_servers-6B46C1?style=flat-square)
![n8n](https://img.shields.io/badge/n8n-EA4B71?style=flat-square&logo=n8n&logoColor=white)

Restaurants, markets and bakeries throw away food every day while food banks and shelters nearby run short.
FoodLoop **forecasts each donor's leftovers**, helps them **list the surplus in a minute**, uses AI to **pick the organization most likely to collect it in time**, and lets **volunteers** carry it there, with every step tracked until it is delivered.

**Donors · Recipients · Volunteers · Administrators — phone to desktop — free to use**

</div>

---

## 📊 At a glance

<div align="center">

| 🧠 AI models | 🔌 API endpoints | 🗄️ Database tables | 📄 Pages | 🧪 Automated checks | 🦙 Local LLMs tested |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **3** | **59** | **22** | **47** | **241** | **4** |
| forecast, risk, matching | every input checked with Zod | SQLite / Turso | public and per role | 190 end-to-end + 51 acceptance | through Ollama |

</div>

## 🧭 How a donation moves

```mermaid
flowchart LR
  F([📈 Forecast<br/>leftovers]) --> A[Available]
  A --> RQ[Requested]
  RQ -- donor accepts --> AC[Accepted]
  RQ -. donor declines .-> A
  AC --> S[Scheduled<br/>pickup]
  S --> C[Collected]
  C --> D([✅ Delivered])
```

Before delivery a donation can also end as **Cancelled**, **Expired** (past its safe-use time), **Rejected** or **Failed collection**. Any other move is refused by the server.

| | Step | Who | What happens |
| :-: | --- | --- | --- |
| 1 | **Forecast** | Donor | The AI predicts tomorrow's leftovers and their waste risk from the donor's own sales history |
| 2 | **List** | Donor | Food, quantity, storage, allergens, pickup window and safe-use deadline. "Quick fill with AI" can read a photo of a handwritten note |
| 3 | **Match** | System | Safety rules remove unsuitable organizations, then the AI ranks the rest and explains each match |
| 4 | **Request and accept** | Recipient → Donor | A verified organization requests it. Acceptance runs in a database transaction, so only one can win |
| 5 | **Collect** | Volunteer or recipient | Pickup is scheduled, collected and delivered, with a deadline alert if time runs short |
| 6 | **Impact** | Everyone | Food rescued, completed donations and success rates update on every dashboard |

Every status change is checked on the server and saved with who made it and when.

## 🚀 Try it

Open **[foodloop-beta.vercel.app](https://foodloop-beta.vercel.app)** and sign in with any demo account. The password for all of them is `Demo@1234`.

| Role | Email | Try this |
| --- | --- | --- |
| 🍽️ Donor (restaurant) | `donor@foodsphere.test` | **AI Surplus Forecast**, then list a donation and look at its **Recipient Matches** |
| 🛒 Donor (market) | `donor2@foodsphere.test` | **CSV Data Import** of sales history |
| 🏠 Recipient (verified) | `recipient@foodsphere.test` (also `recipient2@` and `recipient3@`) | **Recommended Matches**, request a donation, confirm delivery |
| ⏳ Recipient (waiting for verification) | `recipient4@foodsphere.test` | See what an unverified organization can and can't do |
| 🚲 Volunteer | `volunteer@foodsphere.test` | **Available Tasks**, take a pickup and mark it collected and delivered |
| 🛡️ Administrator | `admin@foodsphere.test` | Verify organizations, **ML Model Monitoring**, **Audit Logs** |

The demo data refreshes itself every night, so there are always open donations to try. The demo emails end in `@foodsphere.test` because FoodSphere AI is the project's domain.

## 📖 New here? Follow the how-to-use guide

**[`HOW_TO_USE.md`](HOW_TO_USE.md)** follows **one donation from start to finish** in 15 short steps, telling you **where to click and what to type** for every role:

| Part | Who | What happens |
| --- | --- | --- |
| 🛠️ **Setup (once)** | Recipient → Administrator → Donor → Administrator → Volunteer | Create the accounts, describe the kitchen and the restaurant, verify both |
| 📈 **Forecast and list** | Donor | **AI Surplus Forecast** → **Create Donation** with **Quick fill with AI** → **Publish Donation** |
| 🙋 **Request and accept** | Recipient → Donor | **View & request** → **Request Donation** → **Accept** |
| 🚲 **Collect and deliver** | Donor → Volunteer | **Schedule Collection** with a volunteer → **Accept task** → **Confirm pickup** → **Record delivery** |
| ✅ **Confirm** | Recipient | **Confirm Receipt** → the donation is **Delivered** |

It also covers what else each role can do, and ends with a **quick fixes** table for the usual problems: waiting for verification, empty matches late at night, pickup times after the deadline, and too many sign-in attempts.

## ✨ Features

### 🍽️ For donors (restaurants, markets, bakeries)

- **AI Surplus Forecast:** expected leftovers per item for the coming days, with an 80% range and a Low / Medium / High waste risk
- **List a donation in a minute**, or let **Quick fill with AI** read a photo of a handwritten note (OCR runs in the browser, and phone numbers are removed before anything is read)
- **Recipient Matches:** organizations ranked by the AI, each with the reasons it was chosen
- **Inventory and CSV import** of sales history, with row-by-row validation
- **Impact Analytics:** quantity donated, completion rate, recorded waste, monthly trends, top categories, and the AI's leftover estimate next to what really happened

### 🏠 For recipients (food banks, shelters, community kitchens)

- **Available Donations** as cards or on a map of Dhaka areas, with filters
- **Recommended Matches** for this organization, request in one click, and follow every request
- **Received Donations** and an **Impact Report** for funders
- Organizations are verified by an administrator before they can request food

### 🚲 For volunteers

- **Available Tasks** near them, **Assigned Collections** with the pickup window, and **Completed Deliveries**
- The exact pickup address and contact appear only once they are assigned to that collection

### 🛡️ For administrators

- **User Management** and **Verification Requests**: approve, reject or suspend, with a reason required for every rejection and suspension
- **Donation Management** with corrections that need a reason, and **Reported Issues** plus the public **Contact** inbox
- **ML Model Monitoring:** model versions, accuracy, confusion matrix, drift and failed predictions
- **Audit Logs** of every important action, and **Platform Settings** including the demo-data refresh

### 🙋 For everyone

- **Ask FoodLoop**, an AI assistant that answers from FoodLoop's own documents and cites them
- Notifications, coordination updates, food-safety and donation guidelines, and a public contact form that works without an account
- Password reset by email, and "sign out other devices" when the password changes

## 🤖 The AI inside

| | Feature | Model | Result on unseen data |
| :-: | --- | --- | --- |
| 📈 | **Leftover forecast** (how many units) | Gradient Boosting on the real Kaggle food-waste dataset | MAE **7.82 units**, R² **0.915** (average-only baseline: MAE 22.7) |
| 🚦 | **Waste risk** (Low / Medium / High) | Random Forest, 300 trees | Accuracy **71.2%** (always-"Low" baseline: 53.3%), ROC-AUC **0.859** |
| 🎯 | **Recipient matching** (will this delivery succeed?) | Gradient Boosting on a synthetic dataset, clearly labelled as such | Accuracy **81.1%**, ROC-AUC **0.877** |
| 💬 | **Ask FoodLoop** | Hybrid search (vectors + keywords), a knowledge graph and a LangGraph agent | **94%** of questions find the right source first; Mistral 7B answers **100%** correctly |
| 📷 | **Quick fill from photo** | Tesseract OCR in the browser + a rule-based extractor | Reads item, quantity and times from a note |

The models are trained in Python notebooks, exported to JSON and run inside the website in TypeScript, so the live site needs no Python. A test checks that TypeScript gives the same answers as scikit-learn, to 0.00001.

<details>
<summary><b>📈 Forecast and waste risk: how they were built</b></summary>

- **Data:** [`ml/waste/data/raw/food_waste_dataset.csv`](ml/waste/data/raw/food_waste_dataset.csv), 8,000 rows from Kaggle covering 4 business types and 6 food categories, with a [data dictionary](ml/waste/data/raw/data_dictionary.csv).
- **No peeking:** columns that would give the answer away (`Units_Sold`, `Remaining_Stock`, `Daily_Demand`, `Waste_Quantity`, `Waste_Reason`, `Donation_Made`) are removed. The data is split by date: 70% train, 15% validation, 15% test.
- **Preparation:** missing values are filled using the training data only. Outliers are kept and log-transformed. Engineered features cover expected demand, overstock and **spoilage** (the share of leftovers that usually spoil for that category, shelf life, temperature and weather, learned from past days only). Categories are one-hot encoded, and numbers are scaled for the linear and KNN models.
- **Choosing a model:** every candidate is tuned and compared over 5 rolling time periods. The test period is used once, at the end.
- **Leftover amount:** Gradient Boosting, MAE 7.82 units, R² 0.915, and the 80% range covers 81.4% of test days. A simple historical-average rule is about as strong (MAE 7.77), and the report says so.
- **Waste risk:** Random Forest, accuracy 71.2%, macro precision 0.690, recall 0.643, F1 0.660, ROC-AUC 0.859. XGBoost (70.9%) and LightGBM (70.6%) were also tried.
- **Why not higher:** waste depends on how many customers come that day, which nobody knows in the morning. Even a model told the real leftover amount would only reach about 88%. The data has no day-to-day pattern (autocorrelation ≈ 0), so history features don't help.
- **Notebook and charts:** [`ml/waste/01_waste_model.ipynb`](ml/waste/01_waste_model.ipynb) and [`ml/waste/reports/`](ml/waste/reports). Processed data: `ml/waste/data/processed/` (cleaned, model-ready, and the train / validation / test splits).

</details>

<details>
<summary><b>🎯 Matching: how it was built</b></summary>

- **Safety rules first:** the organization must be verified, accept the food category, have the right storage, be able to receive before the deadline, and have capacity. Only then does the AI rank.
- **Data:** [`ml/matching/data/synthetic_donation_matching_dataset.csv`](ml/matching/data/synthetic_donation_matching_dataset.csv), 12,424 rows (2,500 donations × 60 fictional organizations), generated by [`generate_matching_dataset.py`](ml/matching/generate_matching_dataset.py) and anchored on Kaggle rows. It is **synthetic** and deliberately messy (duplicates, mixed formats, missing values, 2% wrong labels) so the cleaning can be shown. A clean reference copy checks that the cleaning worked.
- **Model:** class-balanced Gradient Boosting, chosen on validation ROC-AUC. Test accuracy 81.1%, precision 0.733, recall 0.842, F1 0.784, ROC-AUC 0.877.
- **Ranking test:** the top pick succeeds 75.3% of the time with the AI, 75.6% with the rules, 73.2% when choosing the nearest, and 70.2% at random. Because the data is synthetic, this shows the pipeline works, not real-world results.
- **Fallback:** if the model can't be used, a transparent rule score takes over (capacity 30%, distance 30%, timing 20%, need 20%).
- **Notebook and charts:** [`ml/matching/02_matching_model.ipynb`](ml/matching/02_matching_model.ipynb) and [`ml/matching/reports/`](ml/matching/reports).

</details>

## 🔄 Data lifecycle

```mermaid
flowchart LR
  K[(Kaggle<br/>food waste)] --> CL[Clean and<br/>validate]
  SY[(Synthetic<br/>matching data)] --> CL
  APP[(App database<br/>donations)] --> CL
  CL --> NB[Notebooks<br/>train + test]
  NB --> M[Models as JSON<br/>run in the website]
  CL --> WH[(DuckDB<br/>warehouse)]
  CL --> LH[(Delta Lake<br/>bronze · silver · gold)]
  DOCS[App pages, FAQ,<br/>model results] --> KB[Knowledge base]
  KB --> VEC[(sqlite-vec + FTS5)]
  KB --> KG[(Kùzu knowledge<br/>graph)]
  VEC --> ASK[Ask FoodLoop]
  KG --> ASK
  WH --> MCP[MCP servers]
  M --> MCP
  KG --> MCP
```

All three data sources go through the **same cleaning code**, so the models, the warehouse and the lakehouse always see identical data.

<details>
<summary><b>🏛️ Data warehouse (DuckDB star schema)</b></summary>

An analytics warehouse kept separate from the app's own database:

| Table | One row is | Source |
| --- | --- | --- |
| `fact_inventory_waste` | one item on one day: bought, sold, wasted, waste level | Kaggle (8,000 rows) |
| `fact_donation_match` | one donation offered to one organization: distance, accepted, delivered | synthetic (12,272 rows after cleaning) |
| `fact_app_donation` | one donation listed in the app, with its delivery | the app's database (optional) |
| `dim_date`, `dim_food_category`, `dim_business_type`, `dim_weather`, `dim_waste_reason`, `dim_area`, `dim_organization` | shared dimensions | all sources |

- Schema with primary and foreign keys: [`ml/warehouse/schema.sql`](ml/warehouse/schema.sql). Queries: [`ml/warehouse/analytics.sql`](ml/warehouse/analytics.sql), each saved as a CSV in [`ml/warehouse/reports/`](ml/warehouse/reports).
- The app database is read from a temporary copy, so the warehouse never changes it. Every cleaning fix is counted in `reports/summary.json`.
- **Findings:** overall waste rate 4.88%. Prepared food wastes the most (7.61%). Food banks complete 69.9% of offers vs 25.1% for shelters. Pickups under 2 km succeed 42.4% of the time vs 25.0% at 10 km or more (synthetic data).

</details>

<details>
<summary><b>🏞️ Lakehouse (Delta Lake, medallion layers)</b></summary>

Built with delta-rs, so no Spark or cloud account is needed:

| Layer | Tables | What happens |
| --- | --- | --- |
| 🥉 Bronze | `food_waste_raw`, `donation_matching_raw_synthetic` | Raw CSVs kept exactly as received, plus source, time and batch ID |
| 🥈 Silver | `inventory_waste` (partitioned by year), `donation_matches_synthetic`, `app_donations` | Cleaned and typed. `app_donations` is updated with a Delta **MERGE** (upsert) |
| 🥇 Gold | `daily_waste_by_category`, `match_success_by_org_type_synthetic`, `monthly_rescue_synthetic` | Ready-to-analyse summaries |

Every run makes a new table version (time travel), rows with the wrong schema are rejected, and [`ml/lakehouse/reports/lakehouse_summary.json`](ml/lakehouse/reports/lakehouse_summary.json) lists rows, versions, partitions and history for each table.

</details>

<details>
<summary><b>💬 Ask FoodLoop (RAG, graph RAG and local models)</b></summary>

Ask FoodLoop answers questions about donations, food safety, roles, privacy and the models **only from FoodLoop's own documents**. It cites its sources and says when the documents don't cover a question.

| Technique | How | Where |
| --- | --- | --- |
| Knowledge base | 11 documents generated from the app's pages, FAQ, help guides, model results and warehouse findings | [`rag/build_knowledge.py`](rag/build_knowledge.py) → [`rag/knowledge/`](rag/knowledge) |
| Naive RAG | Heading-aware chunks (~700 characters, 1-sentence overlap), 75 in total | [`rag/ingest.py`](rag/ingest.py) |
| Contextual RAG | A local LLM writes 1–2 sentences placing each chunk in its document (Anthropic's contextual-retrieval prompt) | [`rag/ingest.py`](rag/ingest.py) |
| Vector database | **sqlite-vec** (cosine) | `data/rag.db` |
| Hybrid search | SQLite **FTS5** (BM25) + vectors, combined with Reciprocal Rank Fusion | [`rag/retrieve.py`](rag/retrieve.py), [`lib/rag/search.ts`](lib/rag/search.ts) |
| Graph RAG | **Kùzu** knowledge graph of roles, actions, statuses and rules (60 nodes, 111 relations) queried in Cypher | [`rag/build_graph.py`](rag/build_graph.py), [`rag/graph_rag.py`](rag/graph_rag.py) |
| Agent | **LangGraph:** retrieve → check the sources cover the question → answer, or search wider once, then politely refuse | [`rag/agent.py`](rag/agent.py) |
| Local models | **Qwen 2.5 1.5B, Llama 3.2 1B, DeepSeek-R1 1.5B, Mistral 7B** through Ollama, embeddings with nomic-embed-text | [`rag/eval.py`](rag/eval.py) |

**Results** ([full report](rag/reports/eval_report.md)): hybrid search finds the right source first for 94% of questions and within the top 3 for 100%. The knowledge graph answers all 9 rule questions correctly. Mistral 7B answers 100% correctly and Qwen 2.5 94%, and every model refuses 100% of out-of-scope questions.

The live website can't reach a model on your computer, so it runs the same search in TypeScript and answers by quoting the best sentences. A test checks that it returns exactly the Python results. With `OLLAMA_URL` set locally, a local model writes the answer.

**Run it with local models:**

1. Install [Ollama](https://ollama.com/download), open it once, and download the models (about 8 GB):
   ```bash
   ollama pull qwen2.5:1.5b && ollama pull llama3.2:1b && ollama pull deepseek-r1:1.5b && ollama pull mistral:7b && ollama pull nomic-embed-text
   ```
2. Build everything and evaluate:
   ```bash
   npm run py:setup     # once
   npm run rag:all      # knowledge base, contexts, embeddings, graph, then the evaluation
   ```
3. Ask from the terminal: `npm run rag:ask -- "How cold must refrigerated food be kept?" --model mistral:7b`
4. Use a local model in the website: add `OLLAMA_URL=http://localhost:11434` and `OLLAMA_MODEL=qwen2.5:1.5b` to `.env.local`, then `npm run dev`.

</details>

<details>
<summary><b>🔌 MCP servers</b></summary>

Three read-only [Model Context Protocol](https://modelcontextprotocol.io) servers in [`mcp/`](mcp) let AI assistants such as Claude Desktop use FoodLoop's models and data:

| Server | Tools |
| --- | --- |
| `foodloop-forecast-mcp` | `predict_leftover`, `predict_waste_risk`, `rank_organizations`, `get_model_metrics` |
| `foodloop-knowledge-mcp` | `ask_foodloop`, `search_knowledge`, `query_knowledge_graph` (Cypher on Kùzu) |
| `foodloop-warehouse-mcp` | `list_reports`, `get_report`, `run_readonly_query` (DuckDB, with file and network access switched off) |

`npm run test:mcp` starts all three and checks every tool against the website. Setup: [`mcp/README.md`](mcp/README.md).

</details>

<details>
<summary><b>⚙️ Workflow automation (n8n)</b></summary>

Important donation events go to a self-hosted **n8n** workflow ([`automation/n8n/`](automation/n8n)):

```
FoodLoop event → check the secret and write an alert → urgent? ─ yes → notify every admin in FoodLoop
                                                             └ no ──→ log only
```

- Events: `donation.created`, `donation.deadline_soon` (2 hours left), `donation.expired`, `collection.failed`, `donation.delivered`. They are sent only after the change is saved, and FoodLoop keeps working if n8n is down.
- Urgent events come back as notifications for every administrator and go into the audit log. Both directions use a shared secret.
- Run it: `npm run n8n` in one terminal (creates the secret, imports the workflow, starts n8n on http://localhost:5678) and `npm run dev` in another. Then go to **Admin → Platform Settings → Workflow automation → Send test event**.

</details>

## 🔒 Security and privacy

- 🔑 **Passwords** are hashed with scrypt. Changing a password signs out every other device.
- 🍪 **Sessions** live in `HttpOnly`, `SameSite` cookies that page scripts can't read, and are stored on the server.
- 🧱 **Every page and API route checks the role on the server.** Hiding a button is never the only protection.
- 🚦 **Rate limits** on sign-in, sign-up, password reset, password change and the contact form, stored in the database so they hold across servers.
- 🕵️ **No guessing accounts:** "forgot password" gives the same answer in the same time for known and unknown emails, and sign-in takes as long for a wrong email as for a wrong password.
- 📍 **Pickup addresses stay private:** until a request is accepted, others see only the area, a location rounded to about 1 km, and no contact details.
- 🛡️ **Security headers** on every page: a Content Security Policy, HSTS, no framing, no MIME sniffing, and a strict referrer policy.
- 🧾 **Audit log** of verifications, suspensions, corrections and settings changes, recording who did it and, where needed, why.
- 🗝️ **No secrets in the code:** everything comes from environment variables (see [`.env.example`](.env.example)).

## ♿ Accessible and responsive

- **Lighthouse:** 100 for accessibility and 100 for best practices on the pages tested.
- **axe:** no violations on any of the 96 page views checked (every page, for every role).
- Every page was checked at 320, 375, 768, 1024 and 1440 px wide: no sideways scrolling, and buttons and links large enough to tap.
- Visible keyboard focus, labelled forms that point out every error at once, and a show/hide button on password fields.

## 🏗️ How it fits together

```mermaid
flowchart LR
  U[👤 Browser] --> W[🖥️ Next.js website and API<br/>Vercel]
  W --> DB[(🗄️ Turso<br/>hosted SQLite)]
  W --> M[🧠 Models as JSON<br/>run in TypeScript]
  W --> E[✉️ Brevo email]
  CRON[⏰ Vercel Cron] -- nightly demo refresh --> W
  W -. events .-> N8N[⚙️ n8n<br/>optional, local]
  W -. answers .-> OL[🦙 Ollama<br/>optional, local]
```

| Layer | Technology |
| --- | --- |
| Website and API | Next.js 15 (App Router) and React 19, TypeScript, Zod validation |
| Styling | Tailwind CSS, Radix UI, Lucide icons, Recharts charts, Framer Motion |
| Database | Node's built-in SQLite locally, Turso (libSQL) live, with versioned migrations |
| Machine learning | Python, pandas, scikit-learn, XGBoost, LightGBM in Jupyter notebooks; inference in TypeScript |
| Data | DuckDB warehouse, Delta Lake lakehouse |
| Assistant | sqlite-vec, SQLite FTS5, Kùzu, LangGraph, Ollama |
| OCR | tesseract.js (WebAssembly, runs in the browser) |
| Integrations | MCP TypeScript SDK, n8n, Brevo email |
| Tests | End-to-end suites in TypeScript, acceptance tests in Python, GitHub Actions |

<details>
<summary><b>📂 Where things are</b></summary>

| Folder | What's inside |
| --- | --- |
| [`app/`](app) | Pages (`app/app/**` is the signed-in app) and the REST API (`app/api/**`) |
| [`components/`](components) | Interface pieces: landing page, dashboards, forms, charts |
| [`lib/`](lib) | Business logic: donation workflow, matching, forecasts, analytics, auth, database and migrations |
| [`lib/model/`](lib/model) | The trained models as JSON, plus the reference outputs for the parity test |
| [`ml/`](ml) | Datasets, notebooks, reports, the warehouse and the lakehouse |
| [`rag/`](rag) | The assistant's knowledge base, search, graph, agent and evaluation |
| [`mcp/`](mcp) | The three MCP servers |
| [`automation/n8n/`](automation/n8n) | The n8n workflow and its starter |
| [`scripts/`](scripts) | Database setup, parity, OCR and MCP tests |
| [`tests/`](tests) | End-to-end and acceptance tests |

</details>

## 💻 Run it locally

You only need **Node.js 22.5 or newer**. No `.env` file, database server or Python is required for the website.

```bash
git clone https://github.com/Galib-272/foodloop.git
cd foodloop
npm install
npm run dev
```

Open http://localhost:3000. On first start the app creates `data/foodsphere-v2.db` and fills it with the demo accounts and donations. The two demo donors' sales history is **real rows from the Kaggle dataset**, with dates shifted to end yesterday. Organizations, people and donations are made up. To start over, stop the server and delete the `data/` folder.

The warehouse, lakehouse, assistant evaluation and MCP servers also need **Python 3.10 or newer**: run `npm run py:setup` once.

<details>
<summary><b>🔧 Environment variables (all optional locally)</b></summary>

| Variable | Needed | Purpose |
| --- | --- | --- |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | live | The hosted database. Without them the app uses the local SQLite file |
| `APP_URL` | live | The site's address, used in password-reset links |
| `BREVO_API_KEY` | for email | Sends password-reset emails (free plan: 300 a day). Alternatives: `SMTP_USER` + `SMTP_PASS` (Gmail App Password) or `RESEND_API_KEY` |
| `CRON_SECRET` | no | Protects the nightly demo-refresh endpoint |
| `OLLAMA_URL`, `OLLAMA_MODEL` | no | Use a local model for Ask FoodLoop's answers |
| `N8N_WEBHOOK_URL`, `N8N_SHARED_SECRET` | no | Send events to n8n (`npm run n8n` sets these up) |

Without an email service the live site says password reset isn't set up, and local development prints the reset link in the terminal. The full list with explanations is in [`.env.example`](.env.example).

</details>

<details>
<summary><b>📋 All commands</b></summary>

| Task | Command |
| --- | --- |
| Develop / build / start | `npm run dev` / `npm run build` / `npm start` |
| Type check | `npm run typecheck` and `npm run typecheck:mcp` |
| End-to-end checks (app running on port 3100) | `npm run test:e2e` |
| Acceptance checks (app running on port 3100) | `python3 tests/acceptance_test.py` |
| Models: TypeScript equals scikit-learn | `npm run test:parity` |
| Assistant search: TypeScript equals Python | `npm run test:rag` |
| Photo OCR / MCP servers | `npm run test:ocr` / `npm run test:mcp` |
| Python environment (once) | `npm run py:setup` |
| Build the warehouse / lakehouse | `npm run warehouse` / `npm run lakehouse` |
| Assistant: build, evaluate, compare chunking | `npm run rag:all` / `npm run rag:eval` / `npm run rag:compare` |
| Ask the assistant from the terminal | `npm run rag:ask -- "your question"` |
| Start n8n with the workflow | `npm run n8n` |
| Start an MCP server | `npm run mcp:forecast` / `mcp:knowledge` / `mcp:warehouse` |
| Refresh the numbers on the /docs page | `npm run docs:metrics` |

Retrain the models: open the two notebooks in Jupyter and run all cells (`pip install pandas numpy scikit-learn imbalanced-learn xgboost lightgbm matplotlib seaborn nbformat nbclient`).

</details>

## ☁️ Deployment (free plans)

| Part | Service |
| --- | --- |
| 🖥️ Website and API | Vercel, redeployed on every push to `main` |
| 🗄️ Database | Turso (hosted SQLite) |
| ✉️ Email | Brevo |
| ⏰ Nightly demo refresh | Vercel Cron, 23:30 UTC |

1. **Turso:** create a database at [turso.tech](https://turso.tech), then copy its URL (`libsql://…`) and create a token.
2. **Vercel:** import the GitHub repository, add `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` and `APP_URL` under **Settings → Environment Variables** (and `BREVO_API_KEY` for email), then deploy.
3. The first build creates the tables and the demo data in Turso. Later builds keep the data and only apply new migrations.

## ✅ Quality checks

| 🧪 End-to-end | 📋 Acceptance | 🧮 Model parity | 🔎 Search parity | 📷 OCR | 🔌 MCP |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **190** | **51** | **< 0.00001** | **exact** | ✅ | ✅ |
| every role, every flow | full donation journeys | TypeScript vs scikit-learn | TypeScript vs Python | photo to form | every tool |

Every push runs [GitHub Actions](.github/workflows/ci.yml):
- **Checks:** type checks, model and search parity, OCR, the MCP servers, a production build, and the end-to-end checks against it.
- **Remote-database run:** the same checks against a real libSQL server, the way the live Turso database is used.

After each deploy, a [live smoke test](.github/workflows/live-smoke.yml) signs in as every role, opens their pages, checks the security headers and confirms the demo data is fresh. An [uptime check](.github/workflows/uptime.yml) also calls the health endpoint regularly.

Every page was also opened in a headless browser for every role at five screen sizes, with no console errors and no axe accessibility violations.

## 📝 Notes

- The matching dataset is **synthetic** and labelled as such everywhere. Its results show the method, not real-world performance.
- The map is a schematic of Dhaka areas (no external map tiles), and distances are straight-line estimates.

## 📄 License

© 2026 Syed Ahmad Galib. All rights reserved.

<div align="center">

<br />

**Forecast it. Share it. Waste less.** 🥗

</div>

# Verify JD Analysis & History

## 1. Skill extraction

- **Detected categories:** Core CS (DSA, OOP, DBMS, OS, Networks), Languages (Java, Python, JavaScript, TypeScript, C, C++, C#, Go), Web (React, Next.js, Node.js, Express, REST, GraphQL), Data (SQL, MongoDB, PostgreSQL, MySQL, Redis), Cloud/DevOps (AWS, Azure, GCP, Docker, Kubernetes, CI/CD, Linux), Testing (Selenium, Cypress, Playwright, JUnit, PyTest).
- **Behavior:** Keywords are matched case-insensitively with word boundaries. If no keyword is found, the result shows one category: **Core CS** with tag **"General fresher stack"**.

## 2. History persistence

- On **Analyze**, the app saves one entry to `localStorage` under key `placement-prep-history`.
- **History** page lists all saved entries (newest first). Clicking an entry opens **Results** with that analysis.
- After a **refresh**, the same list appears (data is in this browser only).

## 3. Steps to verify with a sample JD

1. **Run the app:** `npm run dev` and open the dashboard.

2. **Open Analyze:** Sidebar → **Analyze** (or Dashboard → "Go to Analyze").

3. **Paste a sample JD** (e.g. below), fill Company and Role, click **Analyze**.

4. **Check Results:**
   - **Key skills extracted:** Tags grouped by category (e.g. DSA, React, SQL).
   - **Round-wise checklist:** 4 rounds with 5–8 items each.
   - **7-day plan:** Day 1–7 with skill-adapted items.
   - **10 likely interview questions:** Skill-based (e.g. SQL → indexing; React → state management).
   - **Readiness score:** 35 base + up to 30 (categories) + 10 (company) + 10 (role) + 10 (JD > 800 chars), cap 100.

5. **Check History:**
   - Sidebar → **History**. You should see one entry (date, company, role, score).
   - **Refresh the page (F5).** The list should still show the same entry.
   - Click the entry. You should land on **Results** with the same analysis.

6. **Test “no skills” JD:** Paste a short paragraph with no keywords (e.g. "We are looking for a motivated team member. Send your resume."). Analyze → Results should show **"General fresher stack"** under Core CS and a lower readiness score.

---

### Sample JD (copy-paste for step 3)

```
Full Stack Developer – 1–3 years

We are a product company building cloud-native applications.

Requirements:
- Strong DSA and problem-solving (arrays, trees, graphs).
- Experience with React and Node.js; REST APIs and GraphQL.
- SQL and database design (PostgreSQL or MySQL).
- Familiarity with AWS, Docker, and CI/CD.
- Good communication and teamwork.

Nice to have: TypeScript, Kubernetes, Redis.

Apply with your resume and cover letter.
```

- **Expected:** Skills detected in Core CS (DSA), Languages (TypeScript), Web (React, Node.js, REST, GraphQL), Data (SQL, PostgreSQL, MySQL, Redis), Cloud/DevOps (AWS, Docker, CI/CD, Kubernetes). Company + role + length > 800 → readiness score should be high (e.g. 90+).

---

## 4. Interactive results & export

### 4.1 Live readiness score

- **Base score** is the computed analysis score (from JD, company, role, length).
- **Live score** = base + 2 per skill marked **"I know this"** − 2 per skill marked **"Need practice"** (default). Bounds 0–100.
- **Verify:** On Results, change a few skills to "I know this" → score increases in real time. Change back to "Need practice" → score decreases.

### 4.2 Skill toggles persist after refresh

- Each skill tag has two buttons: **Need practice** (default) and **I know this**. Selections are stored in the history entry as `skillConfidenceMap[skill] = "know" | "practice"`.
- **Verify:**
  1. On Results, mark 2–3 skills as "I know this". Note the new readiness score.
  2. Go to **History** (or refresh the page and open the same result via History).
  3. Open the same analysis again. The same skills should still show "I know this" and the readiness score should match.

### 4.3 Export tools

- **Copy 7-day plan** – copies the 7-day plan as plain text to the clipboard.
- **Copy round checklist** – copies the round-wise checklist as plain text.
- **Copy 10 questions** – copies the 10 interview questions as plain text.
- **Download as TXT** – downloads a single file with: analysis header, readiness score (current live score), key skills, round checklist, 7-day plan, and 10 questions.
- **Verify:** Click each copy button and paste in a text editor. Click "Download as TXT" and open the file; all sections should be present.

### 4.4 Action next box

- At the bottom of Results, **Action next** shows:
  - **Top 3 weak skills** (skills currently marked "Need practice").
  - Suggested next step: **"Start Day 1 plan now."**
- **Verify:** With all skills on "Need practice", the box lists up to 3 skills. Mark some as "I know this" and the weak-skills list updates (fewer or different skills).

---

## 5. Company intel & round mapping

### 5.1 Company intel renders correctly

- **When company name is provided**, Results show a **Company intel** card with:
  - **Company name** (as entered)
  - **Industry** (heuristic from JD/company: e.g. Financial Services, Healthcare, E-commerce / Retail, or default **Technology Services**)
  - **Estimated size:** Startup (&lt;200), Mid-size (200–2000), or Enterprise (2000+)
  - **Typical hiring focus:** template text by size (Enterprise: structured DSA + fundamentals; Startup: practical + stack depth)
- **Demo note:** “Demo Mode: Company intel generated heuristically.” appears under the intel card (or under round mapping if no company).
- **When company is left empty**, the Company intel card is not shown; round mapping still appears (using default “Startup”).

### 5.2 Round mapping changes with company + skills

- **Enterprise + DSA/Core CS** → e.g. Round 1: Online Test (DSA + Aptitude), Round 2: Technical (DSA + Core CS), Round 3: Tech + Projects, Round 4: HR. Each round has a short **“Why this round matters”** under it.
- **Startup + Web (React/Node)** → e.g. Round 1: Practical coding, Round 2: System discussion, Round 3: Culture fit.
- Round flow is shown as a **vertical timeline** (numbered circles + connector line).
- Intel and round mapping are **persisted** in the history entry; reopening from History shows the same intel and mapping.

### 5.3 Test scenario examples

| Scenario | Company | JD emphasis | Expected |
|----------|---------|-------------|----------|
| Enterprise + DSA | Amazon | DSA, OOP, DBMS | Company intel: Enterprise (2000+), Typical hiring = structured DSA. Round mapping: 4 rounds (Online Test → Technical → Tech+Projects → HR). |
| Enterprise + Web | Infosys | React, Node.js | Company intel: Enterprise. Round mapping: Online Assessment → Technical (Stack+Projects) → HR. |
| Startup + Web | (any unknown co) | React, Express | No company intel card (or “Unknown”). Round mapping: Practical coding → System discussion → Culture fit. |
| No company | (empty) | DSA, SQL | No company intel. Round mapping: Startup-style (e.g. Coding+Basics → Projects+Discussion → Culture fit). |
| Mid-size | (add name to MID_NAMES in code to test) | — | Size = Mid-size (200–2000); hiring focus = balance of fundamentals and practical. |

---

## 6. Data model, validation & edge cases

### 6.1 Schema consistency

- Every saved history entry uses the **standardized schema** in `src/lib/schema.ts`:
  - `id`, `createdAt`, `company` (string or ""), `role` (string or ""), `jdText`
  - `extractedSkills`: `{ coreCS, languages, web, data, cloud, testing, other }` (all string arrays)
  - `roundMapping`: `[{ roundTitle, focusAreas[], whyItMatters }]`
  - `checklist`: `[{ roundTitle, items[] }]`
  - `plan7Days`: `[{ day, focus, tasks[] }]`
  - `questions`: string[]
  - `baseScore` (set only at analyze), `skillConfidenceMap`, `finalScore`, `updatedAt`
- Legacy entries loaded from localStorage are **normalized** into this schema; invalid entries are skipped.

### 6.2 Input validation (Analyze page)

- **JD textarea** is **required** (submit disabled when empty).
- **JD &lt; 200 characters:** A calm warning is shown: *"This JD is too short to analyze deeply. Paste full JD for better output."* Analysis still runs.
- **Company** and **Role** are optional (can be empty).

### 6.3 Default when no skills detected

- If extraction finds **no** keywords, `extractedSkills.other` is set to:  
  **["Communication", "Problem solving", "Basic coding", "Projects"]**.  
  Other category arrays stay empty. Plan, checklist, and questions are still generated (generic content).

### 6.4 Score stability

- **baseScore** is computed only at analyze and never changed afterward.
- **finalScore** changes only when the user toggles skill confidence; formula: baseScore + 2×(know) − 2×(practice), clamped 0–100.
- On each toggle, **updatedAt** is set and **finalScore** + **skillConfidenceMap** are persisted to the history entry.

### 6.5 History robustness

- When loading history, each item is run through **normalizeEntry()**. If it throws (corrupted/malformed data), that entry is **skipped**.
- When one or more entries are skipped, the History page shows:  
  *"One saved entry couldn't be loaded. Create a new analysis."*

### 6.6 Verification steps for edge cases

1. **JD required:** Clear the JD field and try to submit → button stays disabled; HTML5 validation or disabled state prevents submit.
2. **JD &lt; 200 chars:** Paste fewer than 200 characters (e.g. one short line) → warning appears; click Analyze → analysis runs and results show (e.g. "Other" skills if no keywords).
3. **No skills (empty JD or no keywords):** Paste text with no skill keywords → Results show **Other**: Communication, Problem solving, Basic coding, Projects; checklist/plan/questions still present.
4. **Score stability:** Run an analysis → note base score. Toggle several skills to "I know this" → score updates. Refresh and reopen from History → same toggles and final score. Confirm in UI that only skill toggles change the score.
5. **Corrupted entry:** In DevTools → Application → Local Storage, edit `placement-prep-history` and corrupt one entry (e.g. remove `id` or break JSON) → reload History → list shows only valid entries; message *"One saved entry couldn't be loaded."* appears if any were skipped.

---

## 7. Built-in test checklist & ship lock

### 7.1 Checklist stored in localStorage and persists

- Test checklist state is stored under **`prp-test-checklist`** in localStorage.
- Each of the 10 items is a boolean; toggling a checkbox updates the stored state immediately.
- After refresh or closing the tab, reopening **/prp/07-test** shows the same checkmarks.

### 7.2 /prp/08-ship is locked until checklist complete

- **/prp/08-ship** reads `areAllTestsPassed()` on load. If fewer than 10 items are checked, the page shows **"Ship locked"** and a link to **Go to Test Checklist**.
- Only when all 10 tests are checked does **/prp/08-ship** show **"Ready to ship"** and the **Reset checklist** button.

### 7.3 Verification steps

1. **Checklist UI:** Open **/prp/07-test**. You should see "Tests Passed: 0 / 10", the warning "Fix issues before shipping.", and 10 rows with checkbox + label + "How to test" hint.
2. **Persistence:** Check 2–3 items → refresh the page → same items stay checked. Check DevTools → Application → Local Storage → key `prp-test-checklist` → value is a JSON object with keys like `jd-required`, `short-jd-warning`, etc.
3. **Ship locked:** With 0 or fewer than 10 checked, open **/prp/08-ship** → "Ship locked" and "Go to Test Checklist" are shown.
4. **Ship unlocked:** On **/prp/07-test**, check all 10 items → click "Go to Ship" → **/prp/08-ship** shows "Ready to ship" and "Reset checklist".
5. **Reset:** On **/prp/08-ship** (unlocked), click **Reset checklist** → page switches to locked state; reopening **/prp/07-test** shows all items unchecked.

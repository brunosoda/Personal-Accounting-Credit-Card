---
description: B.L.A.S.T. Website Building Framework
---

This workflow defines the systematic approach for building a website using the B.L.A.S.T. (Blueprint, Link, Architect, Stylize, Trigger) protocol.

### 🟢 Protocol 0: Initialization (Mandatory)
Before writing any code for the website:
1. Initialize Project Memory. Create or update the following files:
   - `task_plan.md`: Phases, goals, and checklists.
   - `findings.md`: Research, discoveries, and constraints.
   - `progress.md`: What was done, errors, tests, and results.
   - `gemini.md`: The Project Constitution, outlining data schemas, behavioral rules, and architectural invariants.
2. Do not proceed to actual component creation until the Blueprint phase is initially defined and the Data Schema is confirmed.

### 🏗️ Phase 1: B - Blueprint (Vision & Logic)
1. **Discovery**: Ask the user the following questions if not already clear:
   - **North Star**: What is the singular desired outcome of the website?
   - **Integrations**: Which external services (e.g., Stripe, auth, CMS) do we need? Are keys ready?
   - **Source of Truth**: Where does the primary data live?
   - **Delivery Payload**: How and where should the final result be deployed?
   - **Behavioral Rules**: How should the UI "act"? (e.g., design aesthetics like glassmorphism, dark mode, specific restrictions).
2. **Data-First**: You must define the JSON Data Schema (Input/Output shapes for APIs or state) in `gemini.md`. Front-end coding only begins once the payload shapes are confirmed.
3. **Research**: Search for any helpful resources, templates, or UI inspiration.

### ⚡ Phase 2: L - Link (Connectivity)
1. **Verification**: Set up and test all necessary API connections and `.env` credentials.
2. **Handshake**: Build minimal scripts or tests to verify that external backends, databases, or services are responding correctly. Do not build full UI logic if the link is broken.

### ⚙️ Phase 3: A - Architect (The 3-Layer Build)
1. **Layer 1: Architecture (`architecture/`)**: Define the structural technical SOPs in Markdown. Identify goals, routes, component hierarchies, and edge cases.
2. **Layer 2: Navigation**: Establish routing patterns, page structures, and decision-making logic of the website.
3. **Layer 3: Tools & Components**: Build deterministic UI components, hooks, and utility scripts. Ensure they are atomic, testable, and reusable.

### ✨ Phase 4: S - Stylize (Refinement & UI)
1. **UI/UX Implementation**: Apply the design system, utilizing global CSS and predefined tokens. Create a rich, visually excellent experience (modern fonts, smooth gradients, curated color palettes).
2. **Dynamic Elements**: Implement responsive layouts, hover effects, and subtle micro-animations for high engagement.
3. **Feedback Iteration**: Present the stylized frontend components to the user for feedback before final deployment preparation.

### 🛰️ Phase 5: T - Trigger (Deployment)
1. **Cloud Transfer**: Move finalized code from local development to the production build (e.g., generate the production bundle).
2. **Automation**: Set up deployment pipelines, host configurations, or continuous integration if applicable.
3. **Documentation**: Finalize the maintenance logs and project documentation in `gemini.md` for long-term stability.

### 🛠️ Operating Principles
- **Self-Annealing (The Repair Loop)**: Analyze errors, patch components/scripts, test fixes, and update the architecture documentation so the error never repeats.
- **Data-First Rule**: Update `progress.md` after meaningful tasks. Only update `gemini.md` when schemas or architecture rules genuinely change.

# 📈 Personal Accounting Dashboard

A premium, private-by-design financial dashboard built to extract, categorize, and visualize credit card statements from **Banco Inter** and **Mercado Pago**. Designed with a modern **Glassmorphism UI** and optimized for mobile-first data exploration.

---

## 🌟 Key Features

-   **Deterministic PDF Parsing**: Custom extraction logic to handle complex banking statements (Inter/MP) directly in the frontend.
-   **Smart Categorization**: Keyword-based classification engine to group spending (Supermarket, Transport, Subscriptions, etc.).
-   **Financial Metrics (KPIs)**:
    -   **Total Billing**: Real-time calculation of active month spending.
    -   **Installment Projection**: Visualize future financial commitments (e.g., "1/3 installments").
    -   **Daily Burn Rate**: Average daily cost of living calculation.
-   **Advanced Visualization**: Interactive charts (Recharts) for cumulative spending evolution and forecasting.
-   **Privacy-First Architecture**: No backend. All data remains local to the browser's `localStorage`.

---

## 📊 Dashboard Overview

### 1. Main Control Panel & KPIs
Understand your financial health at a glance with high-fidelity indicators and categorical breakdowns.

![Dashboard Overview](public/screenshots/dashboard_overview.png)

### 2. Spending Evolution
Track your daily habits with a smooth, cumulative area chart. Identify spending "bursts" or steady trends throughout the month.

![Spending Insights](public/screenshots/spending_insights.png)

### 3. Smart Transaction Ledger
A deeply categorized list of your transactions, complete with icons, source identification, and installment tracking.

![Transaction Ledger](public/screenshots/transaction_ledger.png)

---

## 🛠️ Technical Stack

-   **Frontend**: React.js + Vite
-   **UI/UX**: Vanilla CSS (Custom Glassmorphism Design System)
-   **Data Vis**: Recharts (Responsive charts)
-   **Utilities**: Lucide-React (Icons), PDF.js (Frontend PDF Parsing)
-   **Persistence**: Browser LocalStorage

---

## 🚀 Getting Started

### Prerequisites
-   [Node.js](https://nodejs.org/) (v18+)
-   Statement PDFs from Banco Inter or Mercado Pago.

### Installation
1.  Clone the repository:
    ```bash
    git clone https://github.com/brunosoda/Personal-Accounting-Credit-Card.git
    cd Personal-Accounting-Credit-Card
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```

### Usage
-   **Importing Data**: Click the "Import" area and select your statement PDFs.
-   **Privacy**: All processing happens on your machine. No data is sent to external servers.
-   **Demo Mode**: If no data is imported, the dashboard automatically loads a **Demo Dataset** to showcase features.

---

## 📂 Privacy Note
The repository includes a strict `.gitignore` to ensure that no personal financial data (`Faturas/`, `expenses.json`) is ever uploaded to GitHub. The code is shared for portfolio and architectural evaluation purposes.

---

Developed with ❤️ by **BrunoSoda**.

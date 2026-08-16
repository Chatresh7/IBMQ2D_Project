# Customer Support Analytics & Service Intelligence Hub

> **UG Level 3 • Data Science & Business Intelligence**  
> **Problem Statement #26 — Telecom Customer Support Service Quality Analytics**

An end-to-end customer-support analytics platform that transforms raw support-ticket data into a validated analytical dataset and an interactive web dashboard.

The project combines **data engineering in Google Colab** with a **React/Vite web application** to analyze support volume, customer satisfaction, service time, ticket types, priorities, products, channels, customer behavior, trends, and data quality.

---

## 🎯 Project Overview

The **Customer Support Analytics & Service Intelligence Hub** is designed to help stakeholders understand how customer-support operations are performing and where service-quality patterns can be observed.

### Complete Workflow

```text
Raw Customer Support Dataset
            ↓
Data Inspection & Quality Audit
            ↓
Data Cleaning & Validation
            ↓
Feature Engineering
            ↓
KPI Engineering & EDA
            ↓
Dashboard Data Modeling
            ↓
Final Quality Assurance
            ↓
Interactive React Web Dashboard
            ↓
Deployment
```

The data-engineering pipeline was developed in **Google Colab using Python, Pandas, and NumPy**, and the final dashboard was implemented as a **React + Vite client-side web application** using pre-processed CSV/JSON data.

---

## 📊 Dataset

**Dataset:** Customer Support Ticket Dataset

| Attribute | Value |
|---|---:|
| Total Tickets | 8,469 |
| Analysis Period | January 2020 – December 2021 |
| Duration | 24 months |
| Unique Customers | 8,320 |
| Closed Tickets | 2,769 |
| Open Tickets | 2,819 |
| Pending Customer Response | 2,881 |
| Average CSAT | 2.99 / 5 |
| Valid Service-Duration Records | 1,404 |

### Main Dimensions

- Ticket Status: Open, Closed, Pending Customer Response
- Priority: Low, Medium, High, Critical
- Channel: Chat, Email, Phone, Social Media
- Ticket Type: Billing Inquiry, Technical Issue, Cancellation Request, Product Inquiry, Refund Request
- Customer Gender: Male, Female, Other

---

## 🧹 Data Engineering

The data was processed through a structured 16-stage methodology in Google Colab:

1. Data Inspection
2. Data Quality Audit
3. Data Type Standardization
4. Text & Categorical Cleaning
5. Missing-Value Analysis
6. Duplicate Validation
7. Timestamp Validation
8. Invalid Timestamp Handling
9. Numeric Validation
10. Privacy Protection
11. Time Feature Engineering
12. Service Feature Engineering
13. KPI Engineering
14. Exploratory Data Analysis
15. Dashboard Data Modeling
16. Final Quality Assurance

The complete workflow is maintained in:

```text
data_engineering/
└── Customer_Support_Data_Engineering.ipynb
```

---

## 🔧 Feature Engineering

### Time Features

- Purchase Year
- Purchase Month
- Purchase Quarter
- Purchase Year-Month
- Purchase Day
- Day of Week
- Weekend Flag
- Response Time Attributes
- Resolution Time Attributes

### Service Features

- Response-to-Resolution Hours
- Service Duration Category
- First Response Availability
- Resolution Availability
- Valid Service Duration Flag

### Ticket Features

- Closed/Open/Pending Flags
- Priority Rank
- CSAT Category
- Resolution Availability

### Customer Features

- Customer Ticket Count
- Repeat Customer Flag
- Customer Group

### Text Features

- Subject Length
- Description Character Count
- Description Word Count
- Resolution Character Count
- Resolution Word Count
- Description Length Category
- Resolution Length Category

---

## 📈 Core KPIs

| KPI | Value |
|---|---:|
| Total Tickets | 8,469 |
| Closed Tickets | 2,769 |
| Open Tickets | 2,819 |
| Pending Customer Response | 2,881 |
| Resolution Rate | 32.70% |
| Average CSAT | 2.99 / 5 |
| High CSAT Rate | 39.26% |
| Average Response-to-Resolution Time | 7.58 hrs |
| Valid Service-Duration Records | 1,404 |
| Closed Ticket Duration Coverage | 50.70% |
| Unique Customers | 8,320 |
| Repeat Customers | 139 |
| Repeat Customer Rate | 1.67% |
| High/Critical Priority Tickets | 4,214 |
| Critical Priority Tickets | 2,129 |
| Invalid Timestamp Sequences | 1,365 |
| Invalid Timestamp Rate | 16.12% |

---

## 🖥️ Dashboard Modules

### 1. Overview
Executive KPI cards and high-level support analysis.

### 2. Support Performance
Comparison of Chat, Email, Phone, and Social Media using ticket volume, CSAT, service time, pending rate, resolution rate, and scorecards.

### 3. Issue Analysis
Analysis of ticket types, ticket subjects, priorities, and cross-dimensional heatmaps.

### 4. Product Analytics
Product-level ticket volume, CSAT, service time, rankings, and searchable performance table.

### 5. Trends
24-month analysis of ticket volume, average CSAT, and average service time based on purchase month.

### 6. Customer Analytics
Anonymous analysis of unique customers, single-ticket customers, repeat customers, tickets per customer, and high-contact customers.

### 7. Observed Insights
Validated business observations grouped by channel, ticket type, product, subject, time, and customer.

### 8. Ticket Explorer
Searchable, sortable, paginated ticket-level exploration.

### 9. Data Quality & Methodology
Quality indicators, limitations, methodology, and processed-data documentation.

---

## 🔍 Key Business Findings

### Support Channels

- **Chat** has the highest observed average CSAT: **3.08 / 5**.
- **Phone** has the lowest observed average CSAT: **2.95 / 5**.
- **Phone** has the fastest observed service time: **7.26 hrs**.
- **Social Media** has the slowest observed service time: **7.91 hrs**.
- **Social Media** has the highest observed pending-ticket rate: **34.89%**.

### Ticket Types

- **Billing Inquiry** has the highest observed average CSAT: **3.03 / 5**.
- **Refund Request** has the lowest observed average CSAT: **2.93 / 5**.
- **Billing Inquiry** has the fastest observed service time: **7.01 hrs**.
- **Refund Request** has the slowest observed service time: **8.12 hrs**.
- **Cancellation Request** has the highest observed pending rate: **35.22%**.

### Products

- **Canon EOS** has the highest ticket volume: **240**.
- **Google Pixel** has the highest observed product-level CSAT: **3.22 / 5**.
- **Fitbit Versa Smartwatch** has the lowest observed product-level CSAT: **2.54 / 5**.
- **Amazon Kindle** has the fastest observed product-level service time: **4.89 hrs**.
- **LG Washing Machine** has the slowest observed product-level service time: **10.23 hrs**.

### Time

- Highest observed monthly ticket volume: **May 2021 — 379 tickets**.
- Lowest observed monthly ticket volume: **June 2021 — 320 tickets**.
- Highest observed monthly CSAT: **July 2020 — 3.29 / 5**.
- Lowest observed monthly CSAT: **February 2021 — 2.68 / 5**.

### Customer Behavior

- **8,181** customers submitted exactly one ticket.
- **139** customers are repeat customers.
- Maximum observed tickets for one customer: **4**.
- Ticket-frequency vs average-CSAT correlation: approximately **-0.0097**, indicating a negligible linear relationship.

---

## ⚠️ Data Quality & Limitations

### No Agent Identifier
The dataset does not contain an agent ID or agent name. Agent-level performance is therefore not calculated.

### No Ticket-Creation Timestamp
The dataset does not contain a ticket-created timestamp. Time-series analysis is therefore based on **Date of Purchase**.

### Invalid Timestamp Sequences
There are **1,365** records where the resolution timestamp precedes the first-response timestamp. These records are retained but excluded from valid response-to-resolution calculations.

### Service-Time Coverage
There are **1,404 valid service-duration records**. Only **50.70% of closed tickets** have valid chronological response-to-resolution measurements.

### CSAT Availability
CSAT is available for closed tickets only. Missing CSAT values are not converted to zero.

### Privacy
Customer names and emails were removed from dashboard-facing data. Customer-level analysis uses anonymized customer IDs.

---

## 🔐 Privacy & Data Handling

The public/dashboard-facing dataset does **not** expose:

- Customer Name
- Customer Email

The original raw customer-support CSV should not be committed to a public GitHub repository if it contains identifying information.

---

## 🗂️ Project Structure

```text
IBMQ2D_Project/
│
├── src/
├── public/
├── telecom_support_dashboard_data/
│   ├── tickets.csv
│   ├── kpi_summary.csv
│   ├── channel_performance.csv
│   ├── ticket_type_performance.csv
│   ├── priority_performance.csv
│   ├── product_performance.csv
│   ├── subject_performance.csv
│   ├── monthly_trends.csv
│   ├── csat_analysis.csv
│   ├── service_time_analysis.csv
│   ├── ticket_type_priority.csv
│   ├── ticket_type_channel.csv
│   ├── ticket_type_channel_csat.csv
│   ├── ticket_type_channel_service.csv
│   ├── customer_summary.csv
│   ├── repeat_customer_summary.csv
│   ├── insights.csv
│   ├── data_quality.csv
│   ├── visualization_catalog.csv
│   ├── filter_summary.csv
│   ├── kpi_cards.csv
│   ├── metadata.json
│   └── README.md
│
├── data_engineering/
│   └── Customer_Support_Data_Engineering.ipynb
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── README.md
└── .gitignore
```

---

## 🛠️ Technology Stack

### Data Engineering
- Python
- Pandas
- NumPy
- Google Colab

### Web Application
- React 18
- Vite
- Recharts
- PapaParse
- Lucide React
- Vanilla CSS

### Architecture
- Client-side application
- Pre-processed CSV/JSON data
- React Context API for global state
- In-browser filtering
- Pre-aggregated analytical tables for efficient visualization

---

## 📦 Dashboard Data Model

The dashboard uses processed analytical files instead of repeatedly aggregating the raw ticket dataset in the frontend.

Key files include:

```text
tickets.csv
kpi_summary.csv
channel_performance.csv
ticket_type_performance.csv
priority_performance.csv
product_performance.csv
subject_performance.csv
monthly_trends.csv
csat_analysis.csv
service_time_analysis.csv
ticket_type_priority.csv
ticket_type_channel.csv
ticket_type_channel_csat.csv
ticket_type_channel_service.csv
customer_summary.csv
repeat_customer_summary.csv
insights.csv
data_quality.csv
metadata.json
```

---

## ✅ Validation & Quality Assurance

A final QA stage was performed after dashboard-data preparation.

The validation covered:

- Row count preservation
- Ticket ID uniqueness
- PII removal
- Required fields
- CSAT validity
- Service-time validity
- Timestamp sequence logic
- Expected missingness
- Status totals
- Channel totals
- Ticket-type totals
- Priority totals
- Product totals
- Monthly totals
- KPI consistency
- Data-type validation

**Final result: 16 / 16 checks passed.**

---

## 🚀 Running the Dashboard

From the project root:

```bash
npm install
npm run dev
```

Then open the local development URL shown by Vite in your browser.

> If the project uses different npm scripts, follow the scripts defined in `package.json`.

---

## 📓 Data Engineering Notebook

The complete Google Colab workflow is included in:

```text
data_engineering/Customer_Support_Data_Engineering.ipynb
```

The notebook documents the complete pipeline from raw data inspection through cleaning, validation, feature engineering, KPI engineering, EDA, dashboard data modeling, final QA, and export preparation.

---

## 🌐 Live Project

**Deployed Dashboard:**  
`[PASTE YOUR DEPLOYED PROJECT LINK HERE]`

---

## 📘 Google Colab Notebook

**Colab Notebook:**  
`[PASTE YOUR GOOGLE COLAB NOTEBOOK LINK HERE]`

---

## 👤 Project Information

**Project:** Customer Support Analytics & Service Intelligence Hub  
**Problem Statement:** #26  
**Level:** UG Level 3  
**Domain:** Data Science & Business Intelligence

---

## 📌 Project Outcome

The final system converts raw customer-support records into a validated and interactive analytics platform.

```text
Raw Data
   ↓
Data Engineering
   ↓
Feature Engineering
   ↓
EDA & KPI Analysis
   ↓
Dashboard Data Modeling
   ↓
Quality Assurance
   ↓
Interactive Web Dashboard
```

The project demonstrates practical skills in:

- Data Engineering
- Data Cleaning
- Feature Engineering
- Exploratory Data Analysis
- Business Intelligence
- Data Visualization
- Dashboard Design
- React Development
- Data Privacy
- Data Quality Validation
- Analytical Decision Support

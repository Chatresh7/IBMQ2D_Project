# Telecom Customer Support Service Quality Analytics Hub

## Source
Customer Support Ticket Dataset

## Data Engineering
Processed and validated in Google Colab.

## Dashboard
The dashboard is intended to be built as an interactive web application in Antigravity.

## Important limitations

1. The dataset does not contain an agent identifier.
   Therefore, agent-level performance cannot be calculated legitimately.

2. The dataset does not contain a ticket creation timestamp.
   Ticket trends should therefore be labeled as Purchase Date trends.

3. There are 1,365 invalid response/resolution timestamp sequences.
   These tickets are retained, but their service-duration values are excluded.

4. There are 1,404 valid response-to-resolution duration records.

5. Valid service-duration coverage among closed tickets is 50.70%.

6. CSAT is available only for closed tickets.

7. Customer names and email addresses are excluded from dashboard-facing data.

## Recommended dashboard filters

- Purchase Year
- Purchase Month
- Ticket Type
- Ticket Subject
- Ticket Priority
- Ticket Channel
- Product
- Ticket Status
- Customer Gender

## Main dashboard sections

1. Executive Overview
2. Support Performance
3. Issue Analysis
4. Product Analytics
5. Time Trends
6. Customer Analytics
7. Data Quality

## Main KPI cards

- Total Tickets
- Closed Tickets
- Pending Tickets
- Average CSAT
- Average Response-to-Resolution Time
- Closed Ticket Duration Coverage
# Namal-MedCare (NMC) — Interactive HTML/CSS/JS Prototype

Standalone client-side prototype built from **Namal_MedCare_SRS_V1.0.docx** and styled after the **Namal-MedCare** web/desktop interface (Namal University green & gold theme).

## How to Run
1. Extract the zip file.
2. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari). No server or installation required — all data is persisted in `localStorage`.

## Demo Credentials
| Role | Username | Password |
|------|----------|----------|
| Doctor | `dr.rabia` | `Doctor123` |
| Assistant | `assistant` | `Assist123` |
| Administrator | `admin` | `Admin123` |

## SRS Requirements Covered
- **Auth & RBAC (FR-01–FR-05, NFR-15–NFR-18):** Login screen, 5-attempt lockout, 10-minute inactivity timeout, role-based tabs.
- **Patients (FR-06–FR-13, FR-47, FR-49):** Search by name/reg. no/emp ID, blood group filter, mandatory blood group & age (0–120) validation, visit history.
- **Visits & Prescriptions (FR-14–FR-28):** Automatic chronic disease/allergy safety banner (FR-16), sensitive status restricted to Doctor (FR-17, NFR-19), multi-medicine Rx with automatic stock deduction (FR-32) and expired/low-stock warnings (FR-35).
- **Inventory (FR-29–FR-36):** Batch, expiry, min stock, Normal / Low / Near expiry / Expired badges.
- **Reports (FR-43–FR-44, FR-48, UI-05):** Sortable stock summary, visit summary, print/PDF export.
- **Sync & Admin (FR-37–FR-42, FR-45–FR-46):** Institutional sync retry, account activation/deactivation, audit log, JSON backup download.

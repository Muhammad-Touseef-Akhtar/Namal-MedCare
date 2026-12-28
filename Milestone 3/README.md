# Namal-MedCare (NMC) — Milestone 3: System Design

**Course:** CSC-225: Software Engineering\
**Institution:** Department of Computer Science, Namal University, Mianwali\
**Requirement Provider:** Dr. Rabia Zafar, Medical Officer, Namal University Mianwali\
**Submission Date:** 28 December 2026

| Sr. No. | Author Name | Roll No. | University Email |
| :--- | :--- | :--- | :--- |
| 1 | Anaya Nawal | 10 | bscs25f10@namal.edu.pk |
| 2 | Atayyib Hassan | 12 | bscs25f12@namal.edu.pk |
| 3 | Muhammad Touseef Akhtar | 40 | bscs25f40@namal.edu.pk |
| 4 | Sobia Nosheen | 55 | bscs25f55@namal.edu.pk |

## 1. System Design Report

* `Namal_MedCare_Milestone3_Design_Report_v8.docx` (and PDF)

## 2. Diagrams (`diagrams/`)

* Use Case Diagram (UC-01 to UC-10)
* DFD Level 0 (Context Diagram)
* DFD Level 1 (Processes 1.0–8.0, Stores D1–D7)
* DFD Level 2 — Process 3.0 (Visits, Follow-ups and Referrals)
* DFD Level 2 — Process 4.0 (Manage Prescriptions)
* DFD Level 2 — Process 5.0 (Medicine Inventory and Issuance)
* Sequence Diagram (Visit, Prescription, Issuance, Audit Flow)
* Activity Diagram (End-to-End Clinical and Inventory Workflow)
* UML Class Diagram
* UML Component Diagram

## 3. Paper-Based Prototype (`prototypes/paper-prototype/`)

1. User Login Interface
2. Administration Overview
3. Medical Unit Overview (Doctor View)
4. Medical Unit Overview (Assistant View)

## 4. Interactive Prototype (`prototypes/interactive-prototype/`)

* File: `Namal-MedCare-Prototype.zip` (`index.html`)
* Figma / Live Link: `[Insert Figma link]`
* Demo Accounts:
  * Doctor: `dr.rabia` / `Doctor123`
  * Assistant: `assistant` / `Assist123`
  * Admin: `admin` / `Admin123`

## 5. Meeting Minutes (`meeting-minutes/`)

### RP Meeting 01 — Paper-Based Prototype Review

* **Date:** 24 December 2026
* **Duration:** 7 minutes
* **Location:** University Dispensary, Namal University (In-person)
* **Artifact:** Four paper-based wireframe sketches (Login, Admin Overview, Doctor View, Assistant View)
* **Feedback & Actions:**
  * Approved role-based dashboard layouts separating Doctor, Assistant, and Administrator views.
  * Separate patient-level history (blood group, chronic diseases, allergies) from visit-specific entries.
  * Highlight dispensary inventory alerts prominently on the overview screen.
  * Incorporated into the interactive prototype.

### RP Meeting 02 — Interactive Prototype Review

* **Date:** 25 December 2026
* **Duration:** 12 minutes
* **Location:** Hostel Dispensary, Namal University (In-person)
* **Artifact:** Interactive prototype (`index.html`)
* **Feedback & Actions:**
  * Approved login flow, patient search/blood group filter, new visit entry, non-blocking prescription entry, FR-16 allergy/chronic-disease display, and FR-35 stock/expiry warnings.
  * Confirmed prototype uses dummy data only.
  * Institutional sync with Hostel/University systems pending IT confirmation (OI-03 to OI-06).

## References

1. Namal-MedCare (NMC) SRS, Version 1.0, CSC-225, Namal University, Mianwali, 30 November 2026.
2. CSC-225 Milestone 3 Description and Evaluation Rubric, Namal University, Mianwali, December 2026.
3. IEEE Guide to Software Requirements Specifications, ANSI/IEEE Std 830-1984.
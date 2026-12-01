# Namal-MedCare

A desktop application for managing medical records and medicine inventory at the Namal University dispensary.

Department of Computer Science, Namal University, Mianwali, Pakistan

---

## Project Summary

The Namal-MedCare (NMC) system provides a centralized digital application for managing medical records and medicine inventory at the Namal University dispensary. The system replaces the current manual record-keeping process and allows authorized medical personnel to efficiently record, update, search, and retrieve the medical histories, allergies, and blood group information of students, faculty, and staff.

Additionally, it tracks medicine inventory records, monitoring batch numbers, stock levels, and expiry dates, and flags low-stock and expired or near-expiry medicines. Stock is updated automatically whenever a medicine is issued against a patient visit.

NMC is a record-keeping and inventory-support system. It does not diagnose patients or make treatment decisions.

## Problem Statement

The medical unit currently keeps patient and stock information in paper registers and physical ledgers. Blood group, allergies, and medical history are not recorded consistently, finding a patient's earlier visits requires searching by hand, and medicine quantities and expiry dates are tracked manually. As a result, critical patient information may be unavailable in urgent cases, and medicines can run out unexpectedly or expire on the shelf.

## Key Features

- Patient profiles for students, faculty, and staff, with mandatory blood group, allergies, and medical history
- Search by name, registration number, or employee ID, and lookup by blood group
- Visit records with diagnosis, prescriptions, follow-up, and referral details
- Automatic display of chronic diseases and allergies when a patient is selected for a visit
- Medicine inventory with batch number, quantity, expiry date, and minimum stock level
- Automatic stock update on issuance, with low-stock and expiry alerts
- Login with role-based access for Doctors, Assistants, and Administrators
- Audit trail of changes to patient, visit, prescription, and inventory records
- Synchronization of approved identity data with the University Hostel and student/faculty/staff systems

## Scope

**In scope:** patient records, visits and prescriptions, medicine inventory and issuance, search and retrieval, access control, and identity synchronization with university systems.

**Out of scope:** online or remote access to records, access to records by patients themselves, and any replacement of a doctor's diagnosis or treatment decisions.

## Project Documentation

| Document | Version | Description |
|----------|---------|-------------|
| [Project Proposal (Revised)](docs/Namal-MedCare_Software_Project_Proposal_Revised_Version.docx) | 2.0 | Revised after viva feedback: changed from a web application to a desktop application, rewrote objectives and scope, added blood group and patient categories, aligned methodology, planning, and schedule with Scrum, and updated tools and references |
| [Software Requirements Specification](docs/Namal_MedCare_SRS.docx) | 1.0 | Functional and non-functional requirements, use cases, open issues, and requirement traceability, structured according to IEEE Std 830-1984 |

## Tech Stack

| Tool | Purpose |
|------|---------|
| Python | Application logic: record handling, search, stock updates, and expiry and low-stock checks |
| Tkinter | Desktop user interface |
| SQLite | Local database for patient, visit, and inventory records |
| PyInstaller | Packaging the application as an installable executable |
| Figma | Interface design and wireframing |
| draw.io | System architecture and UML diagram models |
| Git and GitHub | Version control and project monitoring boards |
| Visual Studio Code | Primary development code editor |

## Project Status

The revised project proposal and the Software Requirements Specification are complete. System design and the application prototype are the next stage. Source code and setup instructions will be added as implementation begins. Only dummy data is used in this repository.

## Contributors and Team Members

This project is developed by our team from the Department of Computer Science, Namal University, Mianwali:

- Muhammad Touseef Akhtar
- Anaya Nawal
- Sobia Nosheen
- Atayyib Hassan

**Requirement Provider:** Dr. Rabia Zafar, Medical Officer, Namal University, Mianwali

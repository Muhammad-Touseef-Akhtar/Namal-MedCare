/* Namal-MedCare (NMC) — Client-Side Data Layer (localStorage)
 * Implements SRS data structures (Section 3.6.1) with pre-seeded demo data.
 */
(function () {
  const STORAGE_KEY = "nmc_prototype_state_v1";

  function isoDaysFromNow(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function nowStamp() {
    return new Date().toISOString().replace("T", " ").slice(0, 19);
  }

  const SEED_STATE = {
    config: {
      near_expiry_days: 30,
      medicine_forms: ["Tablet", "Capsule", "Syrup", "Injection", "Ointment"],
      patient_categories: ["Student", "Faculty", "Staff"],
      referral_destinations: ["DHQ Hospital Mianwali", "PAF Hospital Mianwali", "Mayo Hospital Lahore", "District Specialist Clinic"]
    },
    users: [
      { user_id: "U-01", username: "dr.rabia", password: "Doctor123", full_name: "Dr. Rabia Zafar", role: "doctor", active: true },
      { user_id: "U-02", username: "assistant", password: "Assist123", full_name: "Muhammad Bilal", role: "assistant", active: true },
      { user_id: "U-03", username: "admin", password: "Admin123", full_name: "System Administrator", role: "admin", active: true }
    ],
    patients: [
      {
        patient_id: "P-1001",
        reg_no: "NUM-BSCS-2025-12",
        name: "Atayyib Hassan",
        age: 20,
        category: "Student",
        blood_group: "B+",
        chronic_diseases: "None",
        allergies: "Penicillin",
        hep_b: "Negative",
        hep_c: "Negative",
        hiv: "Negative"
      },
      {
        patient_id: "P-1002",
        reg_no: "NUM-BSCS-2025-02",
        name: "Adeel Ahmad Subhani",
        age: 21,
        category: "Student",
        blood_group: "O+",
        chronic_diseases: "Mild Asthma",
        allergies: "Dust, Ibuprofen",
        hep_b: "Negative",
        hep_c: "Negative",
        hiv: "Negative"
      },
      {
        patient_id: "P-1003",
        reg_no: "NUM-FAC-014",
        name: "Dr. Kamran Tariq",
        age: 42,
        category: "Faculty",
        blood_group: "A+",
        chronic_diseases: "Hypertension",
        allergies: "None",
        hep_b: "Negative",
        hep_c: "Negative",
        hiv: "Not Tested"
      },
      {
        patient_id: "P-1004",
        reg_no: "NUM-STF-088",
        name: "Ayesha Siddiqui",
        age: 31,
        category: "Staff",
        blood_group: "AB-",
        chronic_diseases: "Migraine",
        allergies: "Sulfa Drugs, Peanuts",
        hep_b: "Negative",
        hep_c: "Negative",
        hiv: "Negative"
      }
    ],
    inventory: [
      { med_id: "M-01", name: "Paracetamol 500mg", form: "Tablet", qty: 180, min_stock: 40, batch: "BT-2601", expiry: isoDaysFromNow(240) },
      { med_id: "M-02", name: "Amoxicillin 500mg", form: "Capsule", qty: 24, min_stock: 30, batch: "BT-2604", expiry: isoDaysFromNow(180) },
      { med_id: "M-03", name: "Cetirizine 10mg", form: "Tablet", qty: 65, min_stock: 20, batch: "BT-2598", expiry: isoDaysFromNow(18) },
      { med_id: "M-04", name: "Ibuprofen 400mg", form: "Tablet", qty: 12, min_stock: 25, batch: "BT-2510", expiry: isoDaysFromNow(-12) },
      { med_id: "M-05", name: "Cough Syrup (Hydryllin)", form: "Syrup", qty: 42, min_stock: 15, batch: "BT-2612", expiry: isoDaysFromNow(320) },
      { med_id: "M-06", name: "ORS Sachet", form: "Tablet", qty: 95, min_stock: 30, batch: "BT-2620", expiry: isoDaysFromNow(400) }
    ],
    visits: [
      {
        visit_id: "V-2001",
        patient_id: "P-1001",
        date: isoDaysFromNow(-10),
        complaint: "Seasonal fever and headache",
        diagnosis: "Viral Upper Respiratory Infection",
        health_status: "Stable",
        recorded_by: "dr.rabia",
        prescriptions: [
          { med_id: "M-01", med_name: "Paracetamol 500mg", qty: 6, dose: "1 tab TID", form: "Tablet" },
          { med_id: "M-03", med_name: "Cetirizine 10mg", qty: 5, dose: "1 tab OD at night", form: "Tablet" }
        ],
        follow_up_date: isoDaysFromNow(-3),
        follow_up_notes: "Review if fever persists beyond 3 days.",
        is_referral: false,
        referral_dest: "",
        referral_reason: ""
      },
      {
        visit_id: "V-2002",
        patient_id: "P-1002",
        date: isoDaysFromNow(-4),
        complaint: "Mild wheezing after sports",
        diagnosis: "Exercise-induced mild bronchospasm",
        health_status: "Monitoring",
        recorded_by: "dr.rabia",
        prescriptions: [
          { med_id: "M-05", med_name: "Cough Syrup (Hydryllin)", qty: 1, dose: "10ml BID", form: "Syrup" }
        ],
        follow_up_date: isoDaysFromNow(3),
        follow_up_notes: "Avoid dust exposure and check peak flow.",
        is_referral: true,
        referral_dest: "DHQ Hospital Mianwali",
        referral_reason: "Pulmonary specialist evaluation if symptoms recur"
      }
    ],
    sync_logs: [
      { sync_id: "S-101", source: "University System", timestamp: isoDaysFromNow(-1) + " 09:00:00", status: "Completed", records: 4, message: "Matched by reg_no/emp_id; 0 duplicates created (FR-41)." },
      { sync_id: "S-102", source: "Hostel System", timestamp: isoDaysFromNow(-1) + " 09:02:14", status: "Failed", records: 0, message: "Hostel API endpoint timed out (OI-03 pending). Retry available." }
    ],
    audit_log: [
      { timestamp: nowStamp(), user: "admin", action: "SYSTEM_INIT", record: "Seed Data", details: "Initialized Namal-MedCare prototype dataset." }
    ]
  };

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STATE));
      return JSON.parse(JSON.stringify(SEED_STATE));
    }
    try {
      return JSON.parse(raw);
    } catch {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STATE));
      return JSON.parse(JSON.stringify(SEED_STATE));
    }
  }

  function save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function addAudit(user, action, record, details) {
    const state = load();
    state.audit_log.unshift({ timestamp: nowStamp(), user, action, record, details });
    if (state.audit_log.length > 200) state.audit_log.length = 200;
    save(state);
  }

  function getStockStatus(med, nearDays = 30) {
    const today = new Date().toISOString().slice(0, 10);
    const soon = isoDaysFromNow(nearDays);
    if (med.expiry < today) return "Expired";
    if (med.expiry <= soon) return "Near expiry";
    if (med.qty <= med.min_stock) return "Low";
    return "Normal";
  }

  function reset() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STATE));
  }

  window.NMCData = { load, save, addAudit, getStockStatus, reset, isoDaysFromNow, nowStamp };
})();

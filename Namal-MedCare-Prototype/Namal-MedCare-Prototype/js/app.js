/* Namal-MedCare (NMC) — Interactive Prototype Application
 * Implements role-based screens per SRS v1.0 Table 3.2-1:
 * Home, Patients, Visits & Rx, Inventory, Reports, Sync, Admin & Audit
 */
(function () {
  const sessionRaw = localStorage.getItem("nmc_session");
  if (!sessionRaw) {
    window.location.href = "index.html";
    return;
  }
  const USER = JSON.parse(sessionRaw);
  const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  // Set topbar user info
  document.getElementById("userFullName").textContent = USER.full_name;
  document.getElementById("userRoleBadge").textContent =
    USER.role.charAt(0).toUpperCase() + USER.role.slice(1);

  document.getElementById("logoutBtn").addEventListener("click", () => {
    NMCData.addAudit(USER.username, "LOGOUT", "Auth", "User signed out");
    localStorage.removeItem("nmc_session");
    window.location.href = "index.html";
  });

  // Inactivity timeout indicator (NFR-17: 10 minutes)
  let idleTimer;
  function resetIdle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      alert("Session expired after 10 minutes of inactivity (NFR-17).");
      localStorage.removeItem("nmc_session");
      window.location.href = "index.html";
    }, 10 * 60 * 1000);
  }
  ["click", "keydown", "mousemove"].forEach((ev) => document.addEventListener(ev, resetIdle));
  resetIdle();

  // Toast helper
  function toast(msg, type = "ok") {
    const c = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast" + (type === "error" ? " toast-error" : type === "warn" ? " toast-warn" : "");
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  // Modal helper
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  function openModal(title, html) {
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.classList.remove("hidden");
  }
  function closeModal() {
    modalBackdrop.classList.add("hidden");
    modalBody.innerHTML = "";
  }
  document.getElementById("modalClose").addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => { if (e.target === modalBackdrop) closeModal(); });

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (m) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));
  }

  function statusBadge(status) {
    const cls = status.toLowerCase().replace(/\s+/g, "-");
    return `<span class="badge badge-${cls}">${esc(status)}</span>`;
  }

  // Role-based navigation tabs (FR-02, FR-03, UI-02)
  const TABS = [
    { id: "home", label: USER.role === "admin" ? "Overview" : "Home", roles: ["doctor", "assistant", "admin"] },
    { id: "patients", label: "Patients", roles: ["doctor", "assistant"] },
    { id: "visits", label: "Visits & Prescriptions", roles: ["doctor", "assistant"] },
    { id: "inventory", label: "Medicine Inventory", roles: ["doctor", "assistant"] },
    { id: "reports", label: "Reports", roles: ["doctor", "assistant"] },
    { id: "users", label: "User Accounts", roles: ["admin"] },
    { id: "sync", label: "Institutional Sync", roles: ["admin", "doctor"] },
    { id: "audit", label: "Audit Trail", roles: ["admin"] },
    { id: "backup", label: "Backup & Recovery", roles: ["admin"] },
    { id: "settings", label: "System Settings", roles: ["admin"] }
  ].filter((t) => t.roles.includes(USER.role));

  let activeTab = TABS[0].id;
  const tabBar = document.getElementById("mainTabs");
  const content = document.getElementById("tabContent");

  function renderTabs() {
    tabBar.innerHTML = TABS.map(
      (t) => `<button class="tab-btn ${t.id === activeTab ? "active" : ""}" data-tab="${t.id}" type="button">${esc(t.label)}</button>`
    ).join("");
    tabBar.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.tab;
        renderTabs();
        renderView();
      });
    });
  }

  function renderView() {
    if (activeTab === "home") {
      if (USER.role === "admin") renderAdminOverview();
      else renderHome();
    }
    else if (activeTab === "patients") renderPatients();
    else if (activeTab === "visits") renderVisits();
    else if (activeTab === "inventory") renderInventory();
    else if (activeTab === "reports") renderReports();
    else if (activeTab === "users") renderUsers();
    else if (activeTab === "sync") renderSync();
    else if (activeTab === "audit") renderAudit();
    else if (activeTab === "backup") renderBackup();
    else if (activeTab === "settings") renderSettings();
  }

  // ---------------- HOME ----------------
  function renderHome() {
    const s = NMCData.load();
    const lowCount = s.inventory.filter((m) => NMCData.getStockStatus(m, s.config.near_expiry_days) === "Low").length;
    const expCount = s.inventory.filter((m) => ["Expired", "Near expiry"].includes(NMCData.getStockStatus(m, s.config.near_expiry_days))).length;
    const failedSync = s.sync_logs.filter((l) => l.status === "Failed").length;

    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Welcome, ${esc(USER.full_name)}</h1>
          <p class="section-desc">Namal University Medical Unit · Role: <strong>${esc(USER.role.toUpperCase())}</strong></p>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Registered Patients</div><div class="kpi-value">${s.patients.length}</div></div>
        <div class="kpi-card"><div class="kpi-label">Recorded Visits</div><div class="kpi-value">${s.visits.length}</div></div>
        <div class="kpi-card ${lowCount ? "kpi-warn" : ""}"><div class="kpi-label">Low Stock Medicines</div><div class="kpi-value">${lowCount}</div></div>
        <div class="kpi-card ${expCount ? "kpi-danger" : ""}"><div class="kpi-label">Expiring / Expired</div><div class="kpi-value">${expCount}</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2 class="card-title">Quick Actions</h2>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            ${USER.role !== "admin" ? `<button class="btn btn-primary" data-go="patients">Search / Add Patient</button>` : ""}
            ${USER.role !== "admin" ? `<button class="btn btn-secondary" data-go="visits">New Patient Visit</button>` : ""}
            ${USER.role !== "admin" ? `<button class="btn btn-secondary" data-go="inventory">Check Medicine Stock</button>` : ""}
            ${USER.role !== "admin" ? `<button class="btn btn-secondary" data-go="reports">View Reports</button>` : ""}
            ${USER.role === "admin" ? `<button class="btn btn-primary" data-go="admin">Manage Accounts & Audit</button>` : ""}
            ${["admin", "doctor"].includes(USER.role) ? `<button class="btn btn-secondary" data-go="sync">Institutional Sync (${failedSync} alert)</button>` : ""}
          </div>
          <p class="text-muted mt-3" style="font-size:0.85rem;">All SRS functions are reachable within 3 clicks from this dashboard (NFR-26).</p>
        </div>

        <div class="card">
          <h2 class="card-title">Recent Activity</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Time</th><th>User</th><th>Action</th></tr></thead>
              <tbody>
                ${s.audit_log.slice(0, 5).map((a) => `<tr><td>${esc(a.timestamp.slice(11, 19))}</td><td>${esc(a.user)}</td><td>${esc(a.action)}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    content.querySelectorAll("[data-go]").forEach((b) => {
      b.addEventListener("click", () => {
        activeTab = b.dataset.go;
        renderTabs();
        renderView();
      });
    });
  }

  // ---------------- PATIENTS (FR-06 to FR-13, FR-47, FR-49) ----------------
  function renderPatients(searchQ = "", bgFilter = "") {
    const s = NMCData.load();
    const list = s.patients.filter((p) => {
      const q = searchQ.toLowerCase();
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.reg_no.toLowerCase().includes(q);
      const matchBg = !bgFilter || p.blood_group === bgFilter;
      return matchQ && matchBg;
    });

    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Patient Records</h1>
          <p class="section-desc">Search by name, registration number, or employee ID. Blood group is mandatory (FR-08).</p>
        </div>
        <button id="addPatientBtn" class="btn btn-primary">+ New Patient</button>
      </div>

      <div class="card">
        <div class="toolbar">
          <input id="patSearch" class="form-input" type="search" placeholder="Search name, reg. no, or employee ID..." value="${esc(searchQ)}" />
          <select id="patBgFilter" class="form-select">
            <option value="">All Blood Groups</option>
            ${BLOOD_GROUPS.map((bg) => `<option value="${bg}" ${bg === bgFilter ? "selected" : ""}>${bg}</option>`).join("")}
          </select>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Reg. No / Emp ID</th><th>Name</th><th>Category</th><th>Age</th><th>Blood Group</th><th>Allergies</th><th>Actions</th></tr>
            </thead>
            <tbody>
              ${list.length ? list.map((p) => `
                <tr>
                  <td><strong>${esc(p.reg_no)}</strong></td>
                  <td>${esc(p.name)}</td>
                  <td>${esc(p.category)}</td>
                  <td>${p.age}</td>
                  <td><span class="badge badge-blood">${esc(p.blood_group)}</span></td>
                  <td>${esc(p.allergies || "None")}</td>
                  <td>
                    <button class="btn btn-secondary btn-sm" data-view="${p.patient_id}">Profile</button>
                    <button class="btn btn-primary btn-sm" data-visit="${p.patient_id}">New Visit</button>
                  </td>
                </tr>`).join("") : `<tr><td colspan="7" class="text-muted">No matching patients found.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("patSearch").addEventListener("input", (e) => renderPatients(e.target.value, document.getElementById("patBgFilter").value));
    document.getElementById("patBgFilter").addEventListener("change", (e) => renderPatients(document.getElementById("patSearch").value, e.target.value));
    document.getElementById("addPatientBtn").addEventListener("click", openNewPatientModal);
    content.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => openPatientProfileModal(b.dataset.view)));
    content.querySelectorAll("[data-visit]").forEach((b) => b.addEventListener("click", () => {
      activeTab = "visits";
      renderTabs();
      renderVisits(b.dataset.visit);
    }));
  }

  function openNewPatientModal() {
    openModal("Create Patient Profile", `
      <form id="newPatForm" class="form-grid" novalidate>
        <div class="form-group">
          <label class="form-label">Full Name <span class="req-star">*</span></label>
          <input name="name" class="form-input" required />
        </div>
        <div class="form-group">
          <label class="form-label">Reg. No / Employee ID <span class="req-star">*</span></label>
          <input name="reg_no" class="form-input" placeholder="e.g. NUM-BSCS-2025-15" required />
        </div>
        <div class="form-group">
          <label class="form-label">Age (0–120) <span class="req-star">*</span></label>
          <input name="age" type="number" min="0" max="120" class="form-input" required />
        </div>
        <div class="form-group">
          <label class="form-label">Category <span class="req-star">*</span></label>
          <select name="category" class="form-select">
            <option>Student</option><option>Faculty</option><option>Staff</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Blood Group <span class="req-star">*</span></label>
          <select name="blood_group" class="form-select" required>
            <option value="">-- Select Blood Group --</option>
            ${BLOOD_GROUPS.map((bg) => `<option value="${bg}">${bg}</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Chronic / Pre-existing Diseases</label>
          <input name="chronic_diseases" class="form-input" placeholder="e.g. Asthma, None" />
        </div>
        <div class="form-group full">
          <label class="form-label">Known Allergies (Medication / Food)</label>
          <input name="allergies" class="form-input" placeholder="e.g. Penicillin, Peanuts, None" />
        </div>
        <div id="patErr" class="alert-error hidden form-group full"></div>
        <div class="form-group full" style="flex-direction:row; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('modalClose').click()">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Patient</button>
        </div>
      </form>
    `);

    document.getElementById("newPatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const err = document.getElementById("patErr");
      const name = fd.get("name").trim();
      const reg_no = fd.get("reg_no").trim();
      const age = Number(fd.get("age"));
      const blood_group = fd.get("blood_group");

      if (!name || !reg_no) {
        err.textContent = "Full Name and Registration No. / Employee ID are required.";
        err.classList.remove("hidden"); return;
      }
      if (!Number.isInteger(age) || age < 0 || age > 120) {
        err.textContent = "Invalid Age: must be a whole number from 0 to 120 (FR-49).";
        err.classList.remove("hidden"); return;
      }
      if (!BLOOD_GROUPS.includes(blood_group)) {
        err.textContent = "Blood Group is mandatory and must be a valid ABO/Rh group (FR-08, FR-49).";
        err.classList.remove("hidden"); return;
      }

      const s = NMCData.load();
      const newPat = {
        patient_id: "P-" + (1001 + s.patients.length + Math.floor(Math.random() * 90)),
        reg_no, name, age, category: fd.get("category"), blood_group,
        chronic_diseases: fd.get("chronic_diseases").trim() || "None",
        allergies: fd.get("allergies").trim() || "None",
        hep_b: "Not Tested", hep_c: "Not Tested", hiv: "Not Tested"
      };
      s.patients.unshift(newPat);
      NMCData.save(s);
      NMCData.addAudit(USER.username, "CREATE_PATIENT", newPat.reg_no, `Added ${newPat.name} (${newPat.blood_group})`);
      closeModal();
      toast("Patient profile saved.");
      renderPatients();
    });
  }

  function openPatientProfileModal(patientId) {
    const s = NMCData.load();
    const p = s.patients.find((x) => x.patient_id === patientId);
    if (!p) return;
    const visits = s.visits.filter((v) => v.patient_id === patientId);
    const isDoctor = USER.role === "doctor";
    if (isDoctor) {
      NMCData.addAudit(USER.username, "VIEW_SENSITIVE", p.reg_no, "Viewed Hepatitis B/C & HIV status (NFR-19)");
    }

    openModal(`Patient Profile — ${p.name}`, `
      <div class="alert-safety">
        <h4>Critical Clinical Summary (FR-16)</h4>
        <strong>Blood Group:</strong> ${esc(p.blood_group)} &nbsp;|&nbsp;
        <strong>Chronic Diseases:</strong> ${esc(p.chronic_diseases)} &nbsp;|&nbsp;
        <strong>Allergies:</strong> ${esc(p.allergies)}
      </div>
      <div class="form-grid mb-3">
        <div><strong>Reg. No / Emp ID:</strong> ${esc(p.reg_no)}</div>
        <div><strong>Category:</strong> ${esc(p.category)}</div>
        <div><strong>Age:</strong> ${p.age} years</div>
        <div><strong>Sensitive Status (FR-17):</strong> ${isDoctor
          ? `Hep B: ${esc(p.hep_b)} | Hep C: ${esc(p.hep_c)} | HIV: ${esc(p.hiv)}`
          : `<span class="text-muted">Restricted — Doctor access only (NFR-19)</span>`}</div>
      </div>
      <h3 class="card-title">Visit History (${visits.length})</h3>
      ${visits.length ? visits.map((v) => `
        <div class="card" style="padding:14px; margin-bottom:10px; background:#f8fbf9;">
          <div><strong>${esc(v.date)}</strong> — ${esc(v.diagnosis)} <span class="badge badge-info">${esc(v.health_status)}</span></div>
          <div class="text-muted" style="font-size:0.86rem;">Complaint: ${esc(v.complaint)}</div>
          <div style="font-size:0.86rem; margin-top:4px;"><strong>Rx:</strong> ${v.prescriptions.map((r) => `${esc(r.med_name)} ×${r.qty} (${esc(r.dose)}, ${esc(r.form)})`).join("; ") || "None"}</div>
          ${v.is_referral ? `<div style="font-size:0.84rem; color:var(--warning); margin-top:4px;"><strong>Referral:</strong> ${esc(v.referral_dest)} — ${esc(v.referral_reason)}</div>` : ""}
        </div>
      `).join("") : `<p class="text-muted">No previous visits recorded.</p>`}
    `);
  }

  // ---------------- VISITS & PRESCRIPTIONS (FR-14 to FR-28, FR-32, FR-35) ----------------
  function renderVisits(preselectPatientId = "") {
    const s = NMCData.load();
    const isDoctor = USER.role === "doctor";

    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Visits & Prescriptions</h1>
          <p class="section-desc">Selecting a patient automatically displays chronic diseases, allergies, and blood group (FR-16).</p>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Record New Visit</h2>
        <form id="visitForm" novalidate>
          <div class="form-grid mb-2">
            <div class="form-group full">
              <label class="form-label">Select Patient <span class="req-star">*</span></label>
              <select id="visitPatient" name="patient_id" class="form-select" required>
                <option value="">-- Choose a patient --</option>
                ${s.patients.map((p) => `<option value="${p.patient_id}" ${p.patient_id === preselectPatientId ? "selected" : ""}>${esc(p.name)} (${esc(p.reg_no)}) — ${esc(p.blood_group)}</option>`).join("")}
              </select>
            </div>
          </div>

          <div id="safetyBanner" class="alert-safety hidden"></div>

          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">Present Complaint <span class="req-star">*</span></label>
              <input name="complaint" class="form-input" placeholder="e.g. Fever, sore throat" required />
            </div>
            <div class="form-group">
              <label class="form-label">Diagnosis ${isDoctor ? '<span class="req-star">*</span>' : ''}</label>
              <input name="diagnosis" class="form-input" ${isDoctor ? "required" : "placeholder='Doctor entry required (OI-08)'"} />
            </div>
            <div class="form-group">
              <label class="form-label">Health Status</label>
              <select name="health_status" class="form-select">
                <option>Stable</option><option>Monitoring</option><option>Serious</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Follow-up Date</label>
              <input name="follow_up_date" type="date" class="form-input" />
            </div>
            <div class="form-group full">
              <label class="form-label">Follow-up Instructions</label>
              <input name="follow_up_notes" class="form-input" placeholder="e.g. Return after 3 days if symptoms persist" />
            </div>
            <div class="form-group">
              <label class="form-label"><input type="checkbox" id="refToggle" /> Mark as Referral Case (FR-27)</label>
            </div>
            <div class="form-group ref-field hidden">
              <label class="form-label">Referral Destination</label>
              <input name="referral_dest" class="form-input" placeholder="e.g. DHQ Hospital Mianwali" />
            </div>
            <div class="form-group ref-field hidden">
              <label class="form-label">Referral Reason</label>
              <input name="referral_reason" class="form-input" placeholder="Reason for referral" />
            </div>
          </div>

          ${isDoctor ? `
          <div class="mt-3">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <h3 class="card-title" style="margin:0;">Prescriptions (FR-20 to FR-24)</h3>
              <button type="button" id="addRxRow" class="btn btn-secondary btn-sm">+ Add Medicine</button>
            </div>
            <div id="rxContainer"></div>
            <div id="rxWarn" class="alert-warning hidden"></div>
          </div>` : `<div class="alert-warning mt-3">Prescription entry is restricted to the <strong>Doctor</strong> role (FR-20, NFR-18).</div>`}

          <div class="mt-3" style="display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-primary">Save Visit Record</button>
          </div>
        </form>
      </div>

      <div class="card">
        <h2 class="card-title">Recent Visits</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Patient</th><th>Complaint</th><th>Diagnosis</th><th>Status</th><th>Referral</th></tr></thead>
            <tbody>
              ${s.visits.map((v) => {
                const p = s.patients.find((x) => x.patient_id === v.patient_id);
                return `<tr>
                  <td>${esc(v.date)}</td>
                  <td>${esc(p ? p.name : v.patient_id)}</td>
                  <td>${esc(v.complaint)}</td>
                  <td>${esc(v.diagnosis)}</td>
                  <td><span class="badge badge-info">${esc(v.health_status)}</span></td>
                  <td>${v.is_referral ? `<span class="badge badge-low">Yes (${esc(v.referral_dest)})</span>` : "No"}</td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const patSel = document.getElementById("visitPatient");
    const banner = document.getElementById("safetyBanner");
    function updateSafetyBanner() {
      const p = s.patients.find((x) => x.patient_id === patSel.value);
      if (!p) { banner.classList.add("hidden"); return; }
      if (isDoctor) {
        NMCData.addAudit(USER.username, "VIEW_SENSITIVE", p.reg_no, "Displayed sensitive status on Visit Entry (NFR-19)");
      }
      banner.innerHTML = `
        <h4>Automatic Patient Safety Alert (FR-16)</h4>
        <strong>Blood Group:</strong> ${esc(p.blood_group)} &nbsp;|&nbsp;
        <strong>Chronic Diseases:</strong> ${esc(p.chronic_diseases)} &nbsp;|&nbsp;
        <strong>Allergies:</strong> <span style="text-decoration:underline;">${esc(p.allergies)}</span>
        ${isDoctor ? `<br/><strong>Sensitive Status (FR-17):</strong> Hep B: ${esc(p.hep_b)} · Hep C: ${esc(p.hep_c)} · HIV: ${esc(p.hiv)}` : ""}
      `;
      banner.classList.remove("hidden");
    }
    patSel.addEventListener("change", updateSafetyBanner);
    updateSafetyBanner();

    document.getElementById("refToggle").addEventListener("change", (e) => {
      document.querySelectorAll(".ref-field").forEach((el) => el.classList.toggle("hidden", !e.target.checked));
    });

    const rxContainer = document.getElementById("rxContainer");
    function appendRxRow() {
      if (!rxContainer) return;
      const row = document.createElement("div");
      row.className = "rx-row";
      row.innerHTML = `
        <div class="form-group"><label class="form-label">Medicine</label>
          <select class="form-select rx-med">
            <option value="">-- Select medicine --</option>
            ${s.inventory.map((m) => `<option value="${m.med_id}">${esc(m.name)} (Stock: ${m.qty}, ${NMCData.getStockStatus(m)})</option>`).join("")}
          </select>
        </div>
        <div class="form-group"><label class="form-label">Qty</label><input type="number" min="1" value="1" class="form-input rx-qty" /></div>
        <div class="form-group"><label class="form-label">Dose</label><input type="text" placeholder="e.g. 1 tab BID" class="form-input rx-dose" /></div>
        <div class="form-group"><label class="form-label">Form</label>
          <select class="form-select rx-form"><option>Tablet</option><option>Capsule</option><option>Syrup</option></select>
        </div>
        <button type="button" class="btn btn-secondary btn-sm rx-remove" title="Remove">&times;</button>
      `;
      row.querySelector(".rx-remove").addEventListener("click", () => row.remove());
      rxContainer.appendChild(row);
    }
    if (isDoctor) {
      appendRxRow();
      document.getElementById("addRxRow").addEventListener("click", appendRxRow);
    }

    document.getElementById("visitForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const patient_id = fd.get("patient_id");
      const complaint = fd.get("complaint").trim();
      if (!patient_id || !complaint) { toast("Please select a patient and enter a complaint.", "error"); return; }

      const st = NMCData.load();
      const prescriptions = [];
      const warnings = [];

      if (isDoctor && rxContainer) {
        rxContainer.querySelectorAll(".rx-row").forEach((r) => {
          const med_id = r.querySelector(".rx-med").value;
          const qty = Number(r.querySelector(".rx-qty").value || 0);
          const dose = r.querySelector(".rx-dose").value.trim() || "As directed";
          const form = r.querySelector(".rx-form").value;
          if (!med_id || qty <= 0) return;
          const med = st.inventory.find((m) => m.med_id === med_id);
          if (!med) return;
          const status = NMCData.getStockStatus(med, st.config.near_expiry_days);
          if (status === "Expired") warnings.push(`${med.name} is EXPIRED (FR-35 advisory warning).`);
          if (qty > med.qty) warnings.push(`Prescribed qty (${qty}) exceeds available stock (${med.qty}) for ${med.name} (FR-35 advisory warning).`);
          // Prescribing never blocks and does not deduct until issuance (OI-13, Activity/Sequence diagrams)
          prescriptions.push({ med_id, med_name: med.name, qty, dose, form, issued: false });
        });
      }

      const is_referral = document.getElementById("refToggle").checked;
      const newVisit = {
        visit_id: "V-" + (2001 + st.visits.length + Math.floor(Math.random() * 90)),
        patient_id, date: new Date().toISOString().slice(0, 10),
        complaint,
        diagnosis: fd.get("diagnosis").trim() || "Pending Doctor Review",
        health_status: fd.get("health_status"),
        recorded_by: USER.username,
        prescriptions,
        follow_up_date: fd.get("follow_up_date"),
        follow_up_notes: fd.get("follow_up_notes").trim(),
        is_referral,
        referral_dest: is_referral ? fd.get("referral_dest").trim() : "",
        referral_reason: is_referral ? fd.get("referral_reason").trim() : ""
      };
      st.visits.unshift(newVisit);
      NMCData.save(st);
      NMCData.addAudit(USER.username, "CREATE_VISIT", newVisit.visit_id, `Recorded visit for ${patient_id} (${prescriptions.length} Rx)`);

      if (warnings.length) {
        toast("Saved with warning: " + warnings.join(" "), "warn");
      } else {
        toast("Visit saved and medicine stock updated.");
      }
      renderVisits();
    });
  }

  // ---------------- INVENTORY (FR-29 to FR-36) ----------------
  function renderInventory(q = "") {
    const s = NMCData.load();
    const list = s.inventory.filter((m) => !q || m.name.toLowerCase().includes(q.toLowerCase()) || m.batch.toLowerCase().includes(q.toLowerCase()));
    const canEdit = USER.role === "assistant";

    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Medicine Inventory</h1>
          <p class="section-desc">Track stock, batch numbers, expiry dates, and automatic low-stock / 30-day expiry flags (FR-33, FR-34).</p>
        </div>
        ${canEdit ? `<button id="addMedBtn" class="btn btn-primary">+ Add Medicine</button>` : `<span class="badge badge-info">Doctor View-Only</span>`}
      </div>

      <div class="card">
        <div class="toolbar">
          <input id="medSearch" class="form-input" type="search" placeholder="Search medicine name or batch number..." value="${esc(q)}" />
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Medicine</th><th>Form</th><th>Batch</th><th>Available Qty</th><th>Min Stock</th><th>Expiry Date</th><th>Status</th></tr></thead>
            <tbody>
              ${list.map((m) => {
                const st = NMCData.getStockStatus(m, s.config.near_expiry_days);
                return `<tr>
                  <td><strong>${esc(m.name)}</strong></td>
                  <td>${esc(m.form)}</td>
                  <td>${esc(m.batch)}</td>
                  <td>${m.qty}</td>
                  <td>${m.min_stock}</td>
                  <td>${esc(m.expiry)}</td>
                  <td>${statusBadge(st)}</td>
                </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
          <div class="card">
        <h2 class="card-title">Pending Prescription Issuance (Assistant Queue — OI-13)</h2>
        <p class="text-muted" style="font-size:0.86rem; margin-top:-8px;">Stock is deducted only when an item is issued here, with FR-35 expiry/stock warnings.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Visit</th><th>Patient</th><th>Medicine</th><th>Qty</th><th>Dose</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${s.visits.flatMap((v) => {
                const p = s.patients.find((x) => x.patient_id === v.patient_id);
                return (v.prescriptions || []).map((r, idx) => ({ v, p, r, idx })).filter((x) => x.r.issued === false);
              }).map(({ v, p, r, idx }) => {
                const med = s.inventory.find((m) => m.med_id === r.med_id);
                const mStatus = med ? NMCData.getStockStatus(med, s.config.near_expiry_days) : "Not in stock";
                return `<tr>
                  <td>${esc(v.visit_id)}</td>
                  <td>${esc(p ? p.name : v.patient_id)}</td>
                  <td><strong>${esc(r.med_name)}</strong></td>
                  <td>${r.qty}</td>
                  <td>${esc(r.dose)}</td>
                  <td>${statusBadge(mStatus === "Not in stock" ? "Expired" : mStatus)}</td>
                  <td>${canEdit ? `<button class="btn btn-primary btn-sm" data-issue-visit="${v.visit_id}" data-issue-idx="${idx}">Issue</button>` : `<span class="text-muted">Assistant only</span>`}</td>
                </tr>`;
              }).join("") || `<tr><td colspan="7" class="text-muted">No pending prescriptions to issue.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("medSearch").addEventListener("input", (e) => renderInventory(e.target.value));
    content.querySelectorAll("[data-issue-visit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const st = NMCData.load();
        const v = st.visits.find((x) => x.visit_id === btn.dataset.issueVisit);
        if (!v) return;
        const r = v.prescriptions[Number(btn.dataset.issueIdx)];
        if (!r) return;
        const med = st.inventory.find((m) => m.med_id === r.med_id);
        if (!med) { toast("Medicine not found in inventory (FR-35).", "warn"); return; }
        const mStatus = NMCData.getStockStatus(med, st.config.near_expiry_days);
        if (mStatus === "Expired" && !confirm(`Warning (FR-35): ${med.name} is EXPIRED (${med.expiry}). Still proceed?`)) return;
        if (r.qty > med.qty && !confirm(`Warning (FR-35): Qty (${r.qty}) exceeds available stock (${med.qty}). Deduct remaining stock?`)) return;
        med.qty = Math.max(0, med.qty - r.qty);
        r.issued = true;
        NMCData.save(st);
        NMCData.addAudit(USER.username, "ISSUE_MEDICINE", `${v.visit_id}/${med.med_id}`, `Issued ${r.qty} × ${med.name}`);
        toast(`Issued ${r.qty} × ${med.name}. Stock updated.`);
        renderInventory(q);
      });
    });

    const addBtn = document.getElementById("addMedBtn");
    if (addBtn) addBtn.addEventListener("click", () => {
      openModal("Add Medicine Stock", `
        <form id="medForm" class="form-grid">
          <div class="form-group"><label class="form-label">Medicine Name <span class="req-star">*</span></label><input name="name" class="form-input" required /></div>
          <div class="form-group"><label class="form-label">Form</label><select name="form" class="form-select"><option>Tablet</option><option>Capsule</option><option>Syrup</option></select></div>
          <div class="form-group"><label class="form-label">Quantity <span class="req-star">*</span></label><input name="qty" type="number" min="0" class="form-input" required /></div>
          <div class="form-group"><label class="form-label">Min Stock Level <span class="req-star">*</span></label><input name="min_stock" type="number" min="0" value="20" class="form-input" required /></div>
          <div class="form-group"><label class="form-label">Batch Number <span class="req-star">*</span></label><input name="batch" class="form-input" required /></div>
          <div class="form-group"><label class="form-label">Expiry Date <span class="req-star">*</span></label><input name="expiry" type="date" class="form-input" required /></div>
          <div class="form-group full" style="flex-direction:row; justify-content:flex-end; gap:10px;">
            <button type="submit" class="btn btn-primary">Save Medicine</button>
          </div>
        </form>
      `);
      document.getElementById("medForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const st = NMCData.load();
        const med = {
          med_id: "M-" + (10 + st.inventory.length),
          name: fd.get("name").trim(), form: fd.get("form"),
          qty: Number(fd.get("qty")), min_stock: Number(fd.get("min_stock")),
          batch: fd.get("batch").trim(), expiry: fd.get("expiry")
        };
        st.inventory.push(med);
        NMCData.save(st);
        NMCData.addAudit(USER.username, "ADD_MEDICINE", med.med_id, `Added ${med.name} (${med.qty})`);
        closeModal(); toast("Medicine added to inventory."); renderInventory();
      });
    });
  }

  // ---------------- REPORTS (FR-43, FR-44, FR-48, UI-05) ----------------
  function renderReports(sortByStatus = false) {
    const s = NMCData.load();
    const order = { Expired: 0, "Near expiry": 1, Low: 2, Normal: 3 };
    let rows = s.inventory.map((m) => ({ ...m, status: NMCData.getStockStatus(m, s.config.near_expiry_days) }));
    if (sortByStatus) rows.sort((a, b) => order[a.status] - order[b.status]);

    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Reports</h1>
          <p class="section-desc">Stock summary (UI-05) and visit summary with PDF/Print export (FR-48).</p>
        </div>
        <div class="no-print" style="display:flex; gap:8px;">
          <button id="sortBtn" class="btn btn-secondary">${sortByStatus ? "Sorted by Status ✓" : "Sort by Stock Status"}</button>
          <button id="printBtn" class="btn btn-primary">Export / Print PDF</button>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Medicine Stock Summary</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Medicine</th><th>Available Qty</th><th>Min Stock</th><th>Nearest Expiry</th><th>Status</th></tr></thead>
            <tbody>
              ${rows.map((m) => `<tr><td>${esc(m.name)}</td><td>${m.qty}</td><td>${m.min_stock}</td><td>${esc(m.expiry)}</td><td>${statusBadge(m.status)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">Visit Summary (${s.visits.length} total visits)</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Visit ID</th><th>Date</th><th>Patient</th><th>Diagnosis</th><th>Referral</th></tr></thead>
            <tbody>
              ${s.visits.map((v) => {
                const p = s.patients.find((x) => x.patient_id === v.patient_id);
                return `<tr><td>${esc(v.visit_id)}</td><td>${esc(v.date)}</td><td>${esc(p ? p.name : v.patient_id)}</td><td>${esc(v.diagnosis)}</td><td>${v.is_referral ? "Yes" : "No"}</td></tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById("sortBtn").addEventListener("click", () => renderReports(!sortByStatus));
    document.getElementById("printBtn").addEventListener("click", () => window.print());
  }

  // ---------------- SYNC (FR-37 to FR-42, OP-02) ----------------
  function renderSync() {
    const s = NMCData.load();
    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Institutional Synchronization</h1>
          <p class="section-desc">Hostel System & University Student/Faculty/Staff System identity sync (FR-37 to FR-42).</p>
        </div>
        <button id="runSyncBtn" class="btn btn-primary">Retry / Run Sync Now</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Sync ID</th><th>Source System</th><th>Timestamp</th><th>Records</th><th>Status</th><th>Message</th></tr></thead>
            <tbody>
              ${s.sync_logs.map((l) => `<tr><td>${esc(l.sync_id)}</td><td><strong>${esc(l.source)}</strong></td><td>${esc(l.timestamp)}</td><td>${l.records}</td><td>${statusBadge(l.status)}</td><td>${esc(l.message)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById("runSyncBtn").addEventListener("click", () => {
      const st = NMCData.load();
      st.sync_logs.unshift({
        sync_id: "S-" + (101 + st.sync_logs.length),
        source: "Hostel & University Systems",
        timestamp: NMCData.nowStamp(),
        status: "Completed",
        records: st.patients.length,
        message: "Manual sync completed. 0 duplicates created (FR-41)."
      });
      NMCData.save(st);
      NMCData.addAudit(USER.username, "MANUAL_SYNC", "Sync", "Triggered institutional synchronization");
      toast("Institutional synchronization completed.");
      renderSync();
    });
  }

  // ---------------- ADMIN OVERVIEW (Matches Paper Design image4.jpeg) ----------------
  function renderAdminOverview() {
    const s = NMCData.load();
    const activeCount = s.users.filter((u) => u.active).length;
    const lockedCount = s.users.filter((u) => u.locked).length;
    const savedBackups = Number(localStorage.getItem("nmc_backup_count") || 0);

    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Administration Overview</h1>
          <p class="section-desc">Account security, synchronization, and data protection status</p>
        </div>
        <button id="overviewBackupBtn" class="btn btn-primary">Create Backup Now</button>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Active Accounts</div><div class="kpi-value">${activeCount} / ${s.users.length}</div></div>
        <div class="kpi-card ${lockedCount ? "kpi-danger" : ""}"><div class="kpi-label">Locked Accounts</div><div class="kpi-value">${lockedCount}</div></div>
        <div class="kpi-card"><div class="kpi-label">Audit Events</div><div class="kpi-value">${s.audit_log.length}</div></div>
        <div class="kpi-card"><div class="kpi-label">Saved Backups</div><div class="kpi-value">${savedBackups}</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h2 class="card-title">Campus / Institution Directory Information</h2>
          <p style="margin:6px 0;"><strong>Institution:</strong> Namal University, Mianwali</p>
          <p style="margin:6px 0;"><strong>Campus:</strong> 30 km Talagang Road, Mianwali 42250, Punjab</p>
          <p style="margin:6px 0;"><strong>Medical Unit:</strong> Campus Medical Inspection Room &amp; Dispensary (Dr. Rabia Zafar, Medical Officer)</p>
        </div>

        <div class="card">
          <h2 class="card-title">Recent Security &amp; System Activity</h2>
          <div class="table-wrap">
            <table>
              <thead><tr><th>USER</th><th>ACTION</th><th>DETAILS</th></tr></thead>
              <tbody>
                ${s.audit_log.slice(0, 5).map((a) => `<tr>
                  <td>${esc(a.user)}</td>
                  <td><span class="badge badge-info">${esc(a.action)}</span></td>
                  <td>${esc(a.details)}</td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById("overviewBackupBtn").addEventListener("click", () => {
      downloadBackup();
      renderAdminOverview();
    });
  }

  function downloadBackup() {
    const blob = new Blob([JSON.stringify(NMCData.load(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `namal-medcare-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    const c = Number(localStorage.getItem("nmc_backup_count") || 0) + 1;
    localStorage.setItem("nmc_backup_count", String(c));
    NMCData.addAudit(USER.username, "BACKUP_EXPORT", "Database", "Downloaded JSON backup");
    toast("Backup downloaded successfully.");
  }

  // ---------------- USER ACCOUNTS (FR-04, FR-05, NFR-16) ----------------
  function renderUsers() {
    const s = NMCData.load();
    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">User Accounts</h1>
          <p class="section-desc">Create, activate, or deactivate Doctor, Assistant, and Administrator accounts (FR-04).</p>
        </div>
        <button id="addUserBtn" class="btn btn-primary">+ Create User</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>User ID</th><th>Username</th><th>Full Name</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${s.users.map((u) => `<tr>
                <td>${esc(u.user_id)}</td><td><strong>${esc(u.username)}</strong></td><td>${esc(u.full_name)}</td>
                <td><span class="badge badge-role">${esc(u.role)}</span></td>
                <td>${statusBadge(u.active ? "Active" : "Inactive")}</td>
                <td><button class="btn btn-secondary btn-sm" data-toggle="${u.user_id}">${u.active ? "Deactivate" : "Activate"}</button></td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    content.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const st = NMCData.load();
        const u = st.users.find((x) => x.user_id === btn.dataset.toggle);
        if (!u) return;
        u.active = !u.active;
        NMCData.save(st);
        NMCData.addAudit(USER.username, "TOGGLE_USER", u.username, `Set active=${u.active}`);
        toast(`Account ${u.username} ${u.active ? "activated" : "deactivated"}.`);
        renderUsers();
      });
    });
    document.getElementById("addUserBtn").addEventListener("click", () => {
      openModal("Create User Account (FR-04)", `
        <form id="newUserForm" class="form-grid">
          <div class="form-group"><label class="form-label">Full Name <span class="req-star">*</span></label><input name="full_name" class="form-input" required /></div>
          <div class="form-group"><label class="form-label">Username <span class="req-star">*</span></label><input name="username" class="form-input" required /></div>
          <div class="form-group"><label class="form-label">Password (min 8 chars) <span class="req-star">*</span></label><input name="password" type="password" minlength="8" class="form-input" required /></div>
          <div class="form-group"><label class="form-label">Role <span class="req-star">*</span></label>
            <select name="role" class="form-select"><option value="doctor">doctor</option><option value="assistant">assistant</option><option value="admin">admin</option></select>
          </div>
          <div class="form-group full" style="flex-direction:row; justify-content:flex-end; gap:10px;">
            <button type="submit" class="btn btn-primary">Create Account</button>
          </div>
        </form>
      `);
      document.getElementById("newUserForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const st = NMCData.load();
        const uname = fd.get("username").trim();
        if (st.users.some((u) => u.username === uname)) { toast("Username already exists.", "error"); return; }
        st.users.push({
          user_id: "U-" + (101 + st.users.length),
          username: uname, password: fd.get("password"),
          full_name: fd.get("full_name").trim(), role: fd.get("role"), active: true
        });
        NMCData.save(st);
        NMCData.addAudit(USER.username, "CREATE_USER", uname, `Created ${fd.get("role")} account`);
        closeModal(); toast("User account created."); renderUsers();
      });
    });
  }

  // ---------------- AUDIT TRAIL (FR-45, NFR-21) ----------------
  function renderAudit(filter = "") {
    const s = NMCData.load();
    const q = filter.toLowerCase();
    const rows = s.audit_log.filter((a) => !q || a.user.toLowerCase().includes(q) || a.action.toLowerCase().includes(q) || a.details.toLowerCase().includes(q));
    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Audit Trail (FR-45)</h1>
          <p class="section-desc">Immutable record of logins, sensitive views (NFR-19), clinical edits, and inventory actions.</p>
        </div>
      </div>
      <div class="card">
        <div class="toolbar">
          <input id="auditFilter" class="form-input" type="search" placeholder="Filter by user, action, or details..." value="${esc(filter)}" />
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Timestamp</th><th>User</th><th>Action</th><th>Record</th><th>Details</th></tr></thead>
            <tbody>
              ${rows.slice(0, 50).map((a) => `<tr><td>${esc(a.timestamp)}</td><td>${esc(a.user)}</td><td><strong>${esc(a.action)}</strong></td><td>${esc(a.record)}</td><td>${esc(a.details)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById("auditFilter").addEventListener("input", (e) => renderAudit(e.target.value));
  }

  // ---------------- BACKUP & RECOVERY (FR-46, NFR-09, NFR-10) ----------------
  function renderBackup() {
    const count = Number(localStorage.getItem("nmc_backup_count") || 0);
    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Backup &amp; Recovery</h1>
          <p class="section-desc">Daily automated backup schedule and manual JSON export/restore (FR-46, NFR-09, NFR-10).</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button id="backupNowBtn" class="btn btn-primary">Create Backup Now</button>
          <button id="resetDemoBtn" class="btn btn-danger">Reset Demo Data</button>
        </div>
      </div>
      <div class="card">
        <p><strong>Saved Backups in This Session:</strong> ${count}</p>
        <p><strong>Retention Policy (NFR-09):</strong> 30 daily backups retained automatically.</p>
        <p><strong>Recovery Objective (NFR-10):</strong> RPO &le; 24 hours, RTO &le; 4 hours.</p>
      </div>
    `;
    document.getElementById("backupNowBtn").addEventListener("click", () => { downloadBackup(); renderBackup(); });
    document.getElementById("resetDemoBtn").addEventListener("click", () => {
      if (confirm("Reset all prototype data back to default seed values?")) {
        NMCData.reset();
        toast("Demo data reset.");
        renderBackup();
      }
    });
  }

  // ---------------- SYSTEM SETTINGS (SA-01, SA-02, FR-34) ----------------
  function renderSettings() {
    const s = NMCData.load();
    content.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">System Settings (SA-01, SA-02)</h1>
          <p class="section-desc">Configure expiry warning threshold and institutional parameters without code changes.</p>
        </div>
      </div>
      <div class="card">
        <form id="settingsForm" class="form-grid">
          <div class="form-group">
            <label class="form-label">Near-Expiry Warning Window (days — FR-34)</label>
            <input name="near_expiry_days" type="number" min="1" max="365" value="${s.config.near_expiry_days || 30}" class="form-input" />
          </div>
          <div class="form-group">
            <label class="form-label">Supported Medicine Forms (SA-01)</label>
            <input class="form-input" value="Tablet, Capsule, Syrup" readonly />
          </div>
          <div class="form-group full" style="flex-direction:row; justify-content:flex-end;">
            <button type="submit" class="btn btn-primary">Save Settings</button>
          </div>
        </form>
      </div>
    `;
    document.getElementById("settingsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const st = NMCData.load();
      st.config.near_expiry_days = Number(fd.get("near_expiry_days") || 30);
      NMCData.save(st);
      NMCData.addAudit(USER.username, "UPDATE_SETTINGS", "Config", `near_expiry_days=${st.config.near_expiry_days}`);
      toast("System settings updated.");
    });
  }

  renderTabs();
  renderView();
})();

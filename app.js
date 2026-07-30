/**
 * app.js — College Management System Application Logic
 * Single-page routing, rendering, CRUD, modals, toasts
 */

// ───────────────────────────────────────────────
// Constants & State
// ───────────────────────────────────────────────

const DEPT_COLORS = {
  "Computer Science":     "violet",
  "Electronics":          "cyan",
  "Mechanical":           "amber",
  "Civil Engineering":    "emerald",
  "Information Technology": "rose",
};

const DESIGNATION_COLORS = {
  "Professor":            "violet",
  "Associate Professor":  "cyan",
  "Assistant Professor":  "emerald",
  "Lecturer":             "amber",
};

const GRADE_COLORS = {
  "A+": "emerald", "A": "emerald",
  "B+": "cyan",    "B": "cyan",
  "C":  "amber",   "D": "amber",
  "F":  "rose",    "":  "slate",
};

const AVATAR_COLORS = [
  ["#7c3aed","#f1f5f9"], ["#06b6d4","#0a0e1a"], ["#10b981","#0a0e1a"],
  ["#f59e0b","#0a0e1a"], ["#f43f5e","#f1f5f9"], ["#8b5cf6","#f1f5f9"],
];

let _currentPage  = "dashboard";
let _confirmCallback = null;

// ───────────────────────────────────────────────
// Router
// ───────────────────────────────────────────────

function navigateTo(page) {
  _currentPage = page;

  // Update active page section
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add("active");

  // Update nav items
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  const navItem = document.getElementById(`nav-${page}`);
  if (navItem) navItem.classList.add("active");

  // Update topbar
  const pageInfo = {
    dashboard:   { title: "Dashboard",    subtitle: "Welcome back! Here's your overview.", add: false },
    students:    { title: "Students",     subtitle: "Manage all student records.",         add: true,  label: "Add Student",    icon: "🎓" },
    faculty:     { title: "Faculty",      subtitle: "Manage all faculty members.",         add: true,  label: "Add Faculty",    icon: "👨‍🏫" },
    courses:     { title: "Courses",      subtitle: "Manage course catalog.",              add: true,  label: "Add Course",     icon: "📚" },
    enrollments: { title: "Enrollments",  subtitle: "Manage student course enrollments.",  add: true,  label: "Enroll Student", icon: "📋" },
  };

  const info = pageInfo[page];
  if (info) {
    document.getElementById("topbar-title").textContent    = info.title;
    document.getElementById("topbar-subtitle").textContent = info.subtitle;
    const addBtn = document.getElementById("topbar-add-btn");
    addBtn.style.display = info.add ? "inline-flex" : "none";
    if (info.add) {
      document.getElementById("topbar-add-icon").textContent = info.icon;
      document.getElementById("topbar-add-label").textContent = info.label;
    }
  }

  // Render the current page
  renderPage(page);
  updateBadges();

  // Close sidebar on mobile
  closeSidebar();
}

function renderPage(page) {
  if (page === "dashboard")   renderDashboard();
  if (page === "students")    renderStudents();
  if (page === "faculty")     renderFaculty();
  if (page === "courses")     renderCourses();
  if (page === "enrollments") renderEnrollments();
}

// ───────────────────────────────────────────────
// Sidebar Toggle (Mobile)
// ───────────────────────────────────────────────

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
  document.getElementById("sidebarOverlay").classList.toggle("open");
}

function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("open");
}

// ───────────────────────────────────────────────
// Topbar "Add" button dispatcher
// ───────────────────────────────────────────────

function handleTopbarAdd() {
  const actions = {
    students:    () => openStudentModal(),
    faculty:     () => openFacultyModal(),
    courses:     () => openCourseModal(),
    enrollments: () => openEnrollmentModal(),
  };
  if (actions[_currentPage]) actions[_currentPage]();
}

// ───────────────────────────────────────────────
// Badge Updates
// ───────────────────────────────────────────────

function updateBadges() {
  document.getElementById("badge-students").textContent    = DB.students.getAll().length;
  document.getElementById("badge-faculty").textContent     = DB.faculty.getAll().length;
  document.getElementById("badge-courses").textContent     = DB.courses.getAll().length;
  document.getElementById("badge-enrollments").textContent = DB.enrollments.getAll().length;
}

// ───────────────────────────────────────────────
// Avatar helpers
// ───────────────────────────────────────────────

function getInitials(name) {
  return name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

function avatarStyle(id) {
  const [bg, fg] = AVATAR_COLORS[id % AVATAR_COLORS.length];
  return `background:${bg};color:${fg};`;
}

// ───────────────────────────────────────────────
// DASHBOARD
// ───────────────────────────────────────────────

function renderDashboard() {
  const stats = DB.helpers.getStats();

  // Stats cards
  document.getElementById("statsGrid").innerHTML = `
    <div class="stat-card">
      <div class="stat-icon violet">🎓</div>
      <div class="stat-value">${stats.totalStudents}</div>
      <div class="stat-label">Total Students</div>
    </div>
    <div class="stat-card cyan">
      <div class="stat-icon cyan">👨‍🏫</div>
      <div class="stat-value">${stats.totalFaculty}</div>
      <div class="stat-label">Faculty Members</div>
    </div>
    <div class="stat-card emerald">
      <div class="stat-icon emerald">📚</div>
      <div class="stat-value">${stats.totalCourses}</div>
      <div class="stat-label">Active Courses</div>
    </div>
    <div class="stat-card amber">
      <div class="stat-icon amber">📋</div>
      <div class="stat-value">${stats.totalEnrollments}</div>
      <div class="stat-label">Enrollments</div>
    </div>
    <div class="stat-card">
      <div class="stat-icon violet">⭐</div>
      <div class="stat-value">${stats.avgCgpa}</div>
      <div class="stat-label">Avg. CGPA</div>
    </div>
  `;

  // Department bar chart
  const deptChart = document.getElementById("deptChart");
  const depts = Object.entries(stats.deptDistribution);
  const maxDept = Math.max(...depts.map(d => d[1]));
  deptChart.innerHTML = depts.map(([dept, count]) => `
    <div class="bar-row">
      <span class="bar-label" title="${dept}">${dept}</span>
      <div class="bar-track">
        <div class="bar-fill" style="width:${(count / maxDept) * 100}%"></div>
      </div>
      <span class="bar-val">${count}</span>
    </div>
  `).join("");

  // Year bar chart
  const yearChart = document.getElementById("yearChart");
  const years = Object.entries(stats.yearDistribution).sort();
  const maxYear = Math.max(...years.map(y => y[1]));
  yearChart.innerHTML = years.map(([year, count]) => `
    <div class="bar-row">
      <span class="bar-label">${year}</span>
      <div class="bar-track">
        <div class="bar-fill" style="width:${(count / maxYear) * 100}%;background:linear-gradient(90deg,#06b6d4,#10b981)"></div>
      </div>
      <span class="bar-val">${count}</span>
    </div>
  `).join("");
}

// ───────────────────────────────────────────────
// STUDENTS
// ───────────────────────────────────────────────

function renderStudents() {
  const search = (document.getElementById("studentSearch")?.value || "").toLowerCase();
  const deptF  = document.getElementById("studentDeptFilter")?.value || "";
  const yearF  = document.getElementById("studentYearFilter")?.value || "";

  let students = DB.students.getAll();

  if (search) students = students.filter(s =>
    s.name.toLowerCase().includes(search) ||
    s.rollNo.toLowerCase().includes(search) ||
    s.email.toLowerCase().includes(search)
  );
  if (deptF) students = students.filter(s => s.dept === deptF);
  if (yearF) students = students.filter(s => String(s.year) === yearF);

  const tbody = document.getElementById("studentsTableBody");

  if (students.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7">
      <div class="empty-state">
        <div class="empty-icon">🎓</div>
        <p>No students found. Try a different search or add a new student.</p>
      </div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = students.map(s => {
    const cgpaClass = s.cgpa >= 8.5 ? "cgpa-high" : s.cgpa >= 7 ? "cgpa-medium" : "cgpa-low";
    const deptColor = DEPT_COLORS[s.dept] || "slate";
    return `
    <tr>
      <td>
        <div class="td-with-avatar">
          <div class="avatar" style="${avatarStyle(s.id)}">${getInitials(s.name)}</div>
          <div>
            <div class="td-name">${s.name}</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${s.phone || ""}</div>
          </div>
        </div>
      </td>
      <td><span class="badge badge-slate">${s.rollNo}</span></td>
      <td><span class="badge badge-${deptColor}">${s.dept}</span></td>
      <td>Year ${s.year}</td>
      <td><span class="${cgpaClass}">${s.cgpa}</span></td>
      <td style="font-size:12px;">${s.email}</td>
      <td>
        <div class="td-actions">
          <button class="btn btn-sm btn-secondary" onclick="openStudentModal(${s.id})" title="Edit">✏️ Edit</button>
          <button class="btn btn-sm btn-danger" onclick="confirmDelete('student', ${s.id}, '${escapeHtml(s.name)}')" title="Delete">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join("");
}

// ───────────────────────────────────────────────
// FACULTY
// ───────────────────────────────────────────────

function renderFaculty() {
  const search = (document.getElementById("facultySearch")?.value || "").toLowerCase();
  const deptF  = document.getElementById("facultyDeptFilter")?.value || "";

  let faculty = DB.faculty.getAll();

  if (search) faculty = faculty.filter(f =>
    f.name.toLowerCase().includes(search) ||
    f.empId.toLowerCase().includes(search) ||
    (f.specialization || "").toLowerCase().includes(search)
  );
  if (deptF) faculty = faculty.filter(f => f.dept === deptF);

  const tbody = document.getElementById("facultyTableBody");

  if (faculty.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7">
      <div class="empty-state">
        <div class="empty-icon">👨‍🏫</div>
        <p>No faculty found. Try a different search or add a new faculty member.</p>
      </div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = faculty.map(f => {
    const deptColor = DEPT_COLORS[f.dept] || "slate";
    const desigColor = DESIGNATION_COLORS[f.designation] || "slate";
    return `
    <tr>
      <td>
        <div class="td-with-avatar">
          <div class="avatar" style="${avatarStyle(f.id + 10)}">${getInitials(f.name)}</div>
          <div>
            <div class="td-name">${f.name}</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${f.phone || ""}</div>
          </div>
        </div>
      </td>
      <td><span class="badge badge-slate">${f.empId}</span></td>
      <td><span class="badge badge-${deptColor}">${f.dept}</span></td>
      <td><span class="badge badge-${desigColor}">${f.designation}</span></td>
      <td style="font-size:12px;">${f.specialization || "—"}</td>
      <td style="font-size:12px;">${f.email}</td>
      <td>
        <div class="td-actions">
          <button class="btn btn-sm btn-secondary" onclick="openFacultyModal(${f.id})" title="Edit">✏️ Edit</button>
          <button class="btn btn-sm btn-danger" onclick="confirmDelete('faculty', ${f.id}, '${escapeHtml(f.name)}')" title="Delete">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join("");
}

// ───────────────────────────────────────────────
// COURSES
// ───────────────────────────────────────────────

function renderCourses() {
  const search = (document.getElementById("courseSearch")?.value || "").toLowerCase();
  const deptF  = document.getElementById("courseDeptFilter")?.value || "";

  let courses = DB.courses.getAll();

  if (search) courses = courses.filter(c =>
    c.name.toLowerCase().includes(search) ||
    c.code.toLowerCase().includes(search)
  );
  if (deptF) courses = courses.filter(c => c.dept === deptF);

  const tbody = document.getElementById("coursesTableBody");

  if (courses.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8">
      <div class="empty-state">
        <div class="empty-icon">📚</div>
        <p>No courses found. Try a different search or add a new course.</p>
      </div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = courses.map(c => {
    const deptColor = DEPT_COLORS[c.dept] || "slate";
    const enrolled = DB.enrollments.getByCourse(c.id).length;
    const facultyName = DB.helpers.getFacultyName(c.facultyId);
    return `
    <tr>
      <td>
        <div>
          <div class="td-name">${c.name}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${c.description ? c.description.slice(0,48) + "…" : ""}</div>
        </div>
      </td>
      <td><span class="badge badge-slate">${c.code}</span></td>
      <td><span class="badge badge-${deptColor}">${c.dept}</span></td>
      <td><span class="badge badge-violet">${c.credits} cr</span></td>
      <td>Sem ${c.semester}</td>
      <td style="font-size:12px;">${facultyName}</td>
      <td><span class="badge badge-cyan">${enrolled} students</span></td>
      <td>
        <div class="td-actions">
          <button class="btn btn-sm btn-secondary" onclick="openCourseModal(${c.id})" title="Edit">✏️ Edit</button>
          <button class="btn btn-sm btn-danger" onclick="confirmDelete('course', ${c.id}, '${escapeHtml(c.name)}')" title="Delete">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join("");
}

// ───────────────────────────────────────────────
// ENROLLMENTS
// ───────────────────────────────────────────────

function renderEnrollments() {
  const search  = (document.getElementById("enrollmentSearch")?.value || "").toLowerCase();
  const courseF = document.getElementById("enrollmentCourseFilter")?.value || "";

  let enrollments = DB.enrollments.getAll();

  if (courseF) enrollments = enrollments.filter(e => String(e.courseId) === courseF);

  // Join with names for search
  let enriched = enrollments.map(e => ({
    ...e,
    studentName: DB.helpers.getStudentName(e.studentId),
    courseName:  DB.helpers.getCourseName(e.courseId),
    courseDept:  DB.courses.getById(e.courseId)?.dept || "—",
  }));

  if (search) enriched = enriched.filter(e =>
    e.studentName.toLowerCase().includes(search) ||
    e.courseName.toLowerCase().includes(search)
  );

  const tbody = document.getElementById("enrollmentsTableBody");

  if (enriched.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <p>No enrollments found. Try a different filter or enroll a student.</p>
      </div>
    </td></tr>`;
    return;
  }

  tbody.innerHTML = enriched.map(e => {
    const gradeColor = GRADE_COLORS[e.grade] || "slate";
    const deptColor  = DEPT_COLORS[e.courseDept] || "slate";
    const s = DB.students.getById(e.studentId);
    return `
    <tr>
      <td>
        <div class="td-with-avatar">
          ${s ? `<div class="avatar" style="${avatarStyle(s.id)}">${getInitials(s.name)}</div>` : ""}
          <div>
            <div class="td-name">${e.studentName}</div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${s?.rollNo || ""}</div>
          </div>
        </div>
      </td>
      <td class="td-name">${e.courseName}</td>
      <td><span class="badge badge-${deptColor}">${e.courseDept}</span></td>
      <td>
        <span class="badge badge-${gradeColor}">${e.grade || "Not Graded"}</span>
      </td>
      <td style="font-size:12px;">${e.enrolledOn || "—"}</td>
      <td>
        <div class="td-actions">
          <button class="btn btn-sm btn-secondary" onclick="openEnrollmentModal(${e.id})" title="Edit">✏️ Edit</button>
          <button class="btn btn-sm btn-danger" onclick="confirmDelete('enrollment', ${e.id}, '${escapeHtml(e.studentName)} → ${escapeHtml(e.courseName)}')" title="Remove">🗑️</button>
        </div>
      </td>
    </tr>`;
  }).join("");
}

// ───────────────────────────────────────────────
// MODALS — Open / Close
// ───────────────────────────────────────────────

function openModal(id) {
  document.getElementById(id).classList.add("open");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

// Close modal if clicking the overlay backdrop
document.querySelectorAll(".modal-overlay").forEach(overlay => {
  overlay.addEventListener("click", e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// ── Student Modal ──

function openStudentModal(id = null) {
  const form  = document.getElementById("studentForm");
  const title = document.getElementById("studentModalTitle");
  form.reset();
  document.getElementById("studentId").value = "";

  if (id) {
    const s = DB.students.getById(id);
    if (!s) return;
    title.textContent = "Edit Student";
    document.getElementById("studentId").value   = s.id;
    document.getElementById("studentName").value  = s.name;
    document.getElementById("studentRoll").value  = s.rollNo;
    document.getElementById("studentDept").value  = s.dept;
    document.getElementById("studentYear").value  = s.year;
    document.getElementById("studentEmail").value = s.email;
    document.getElementById("studentPhone").value = s.phone || "";
    document.getElementById("studentCgpa").value  = s.cgpa || "";
  } else {
    title.textContent = "Add Student";
  }
  openModal("studentModal");
}

function saveStudent() {
  const name  = document.getElementById("studentName").value.trim();
  const roll  = document.getElementById("studentRoll").value.trim();
  const dept  = document.getElementById("studentDept").value;
  const year  = parseInt(document.getElementById("studentYear").value);
  const email = document.getElementById("studentEmail").value.trim();
  const phone = document.getElementById("studentPhone").value.trim();
  const cgpa  = parseFloat(document.getElementById("studentCgpa").value) || 0;
  const id    = document.getElementById("studentId").value;

  if (!name || !roll || !dept || !year || !email) {
    showToast("Please fill in all required fields.", "error");
    return;
  }

  const data = { name, rollNo: roll, dept, year, email, phone, cgpa };

  if (id) {
    DB.students.update(parseInt(id), data);
    showToast(`Student "${name}" updated successfully.`, "success");
  } else {
    DB.students.insert(data);
    showToast(`Student "${name}" added successfully.`, "success");
  }

  closeModal("studentModal");
  renderStudents();
  updateBadges();
  if (_currentPage === "dashboard") renderDashboard();
}

// ── Faculty Modal ──

function openFacultyModal(id = null) {
  const form  = document.getElementById("facultyForm");
  const title = document.getElementById("facultyModalTitle");
  form.reset();
  document.getElementById("facultyId").value = "";

  if (id) {
    const f = DB.faculty.getById(id);
    if (!f) return;
    title.textContent = "Edit Faculty";
    document.getElementById("facultyId").value            = f.id;
    document.getElementById("facultyName").value           = f.name;
    document.getElementById("facultyEmpId").value          = f.empId;
    document.getElementById("facultyDept").value           = f.dept;
    document.getElementById("facultyDesignation").value    = f.designation;
    document.getElementById("facultyEmail").value          = f.email;
    document.getElementById("facultyPhone").value          = f.phone || "";
    document.getElementById("facultySpecialization").value = f.specialization || "";
  } else {
    title.textContent = "Add Faculty";
  }
  openModal("facultyModal");
}

function saveFaculty() {
  const name  = document.getElementById("facultyName").value.trim();
  const empId = document.getElementById("facultyEmpId").value.trim();
  const dept  = document.getElementById("facultyDept").value;
  const desig = document.getElementById("facultyDesignation").value;
  const email = document.getElementById("facultyEmail").value.trim();
  const phone = document.getElementById("facultyPhone").value.trim();
  const spec  = document.getElementById("facultySpecialization").value.trim();
  const id    = document.getElementById("facultyId").value;

  if (!name || !empId || !dept || !desig || !email) {
    showToast("Please fill in all required fields.", "error");
    return;
  }

  const data = { name, empId, dept, designation: desig, email, phone, specialization: spec };

  if (id) {
    DB.faculty.update(parseInt(id), data);
    showToast(`Faculty "${name}" updated successfully.`, "success");
  } else {
    DB.faculty.insert(data);
    showToast(`Faculty "${name}" added successfully.`, "success");
  }

  closeModal("facultyModal");
  renderFaculty();
  updateBadges();

  // Refresh course faculty dropdown
  populateCourseFacultySelect();
}

// ── Course Modal ──

function populateCourseFacultySelect(selectedId = null) {
  const sel = document.getElementById("courseFaculty");
  if (!sel) return;
  const facultyList = DB.faculty.getAll();
  sel.innerHTML = `<option value="">Unassigned</option>` +
    facultyList.map(f => `<option value="${f.id}" ${selectedId === f.id ? "selected" : ""}>${f.name} (${f.dept})</option>`).join("");
}

function openCourseModal(id = null) {
  const form  = document.getElementById("courseForm");
  const title = document.getElementById("courseModalTitle");
  form.reset();
  document.getElementById("courseId").value = "";
  populateCourseFacultySelect();

  if (id) {
    const c = DB.courses.getById(id);
    if (!c) return;
    title.textContent = "Edit Course";
    document.getElementById("courseId").value          = c.id;
    document.getElementById("courseName").value         = c.name;
    document.getElementById("courseCode").value         = c.code;
    document.getElementById("courseDept").value         = c.dept;
    document.getElementById("courseCredits").value      = c.credits;
    document.getElementById("courseSemester").value     = c.semester;
    document.getElementById("courseDescription").value  = c.description || "";
    populateCourseFacultySelect(c.facultyId);
  } else {
    title.textContent = "Add Course";
  }
  openModal("courseModal");
}

function saveCourse() {
  const name    = document.getElementById("courseName").value.trim();
  const code    = document.getElementById("courseCode").value.trim();
  const dept    = document.getElementById("courseDept").value;
  const credits = parseInt(document.getElementById("courseCredits").value);
  const sem     = parseInt(document.getElementById("courseSemester").value);
  const desc    = document.getElementById("courseDescription").value.trim();
  const facId   = parseInt(document.getElementById("courseFaculty").value) || null;
  const id      = document.getElementById("courseId").value;

  if (!name || !code || !dept || !credits || !sem) {
    showToast("Please fill in all required fields.", "error");
    return;
  }

  const data = { name, code, dept, credits, semester: sem, description: desc, facultyId: facId };

  if (id) {
    DB.courses.update(parseInt(id), data);
    showToast(`Course "${name}" updated successfully.`, "success");
  } else {
    DB.courses.insert(data);
    showToast(`Course "${name}" added successfully.`, "success");
  }

  closeModal("courseModal");
  renderCourses();
  updateBadges();
  populateEnrollmentFilters();
}

// ── Enrollment Modal ──

function populateEnrollmentSelects(selStudentId = null, selCourseId = null) {
  const studentSel = document.getElementById("enrollStudentSelect");
  const courseSel  = document.getElementById("enrollCourseSelect");
  studentSel.innerHTML = `<option value="">Select Student</option>` +
    DB.students.getAll().map(s => `<option value="${s.id}" ${selStudentId === s.id ? "selected" : ""}>${s.name} (${s.rollNo})</option>`).join("");
  courseSel.innerHTML = `<option value="">Select Course</option>` +
    DB.courses.getAll().map(c => `<option value="${c.id}" ${selCourseId === c.id ? "selected" : ""}>${c.name} (${c.code})</option>`).join("");
}

function openEnrollmentModal(id = null) {
  const form  = document.getElementById("enrollmentForm");
  const title = document.getElementById("enrollmentModalTitle");
  form.reset();
  document.getElementById("enrollmentId").value = "";
  populateEnrollmentSelects();

  if (id) {
    const e = DB.enrollments.getById(id);
    if (!e) return;
    title.textContent = "Edit Enrollment";
    document.getElementById("enrollmentId").value  = e.id;
    document.getElementById("enrollGrade").value    = e.grade || "";
    document.getElementById("enrollDate").value     = e.enrolledOn || "";
    populateEnrollmentSelects(e.studentId, e.courseId);
    document.getElementById("enrollStudentSelect").disabled = true;
    document.getElementById("enrollCourseSelect").disabled  = true;
  } else {
    title.textContent = "Enroll Student";
    document.getElementById("enrollStudentSelect").disabled = false;
    document.getElementById("enrollCourseSelect").disabled  = false;
    document.getElementById("enrollDate").value = new Date().toISOString().slice(0, 10);
  }
  openModal("enrollmentModal");
}

function saveEnrollment() {
  const studentId = parseInt(document.getElementById("enrollStudentSelect").value);
  const courseId  = parseInt(document.getElementById("enrollCourseSelect").value);
  const grade     = document.getElementById("enrollGrade").value;
  const date      = document.getElementById("enrollDate").value;
  const id        = document.getElementById("enrollmentId").value;

  if (!studentId || !courseId) {
    showToast("Please select both a student and a course.", "error");
    return;
  }

  if (!id && DB.enrollments.isEnrolled(studentId, courseId)) {
    showToast("This student is already enrolled in this course.", "error");
    return;
  }

  const data = { studentId, courseId, grade, enrolledOn: date };

  if (id) {
    DB.enrollments.update(parseInt(id), { grade, enrolledOn: date });
    showToast("Enrollment updated successfully.", "success");
  } else {
    DB.enrollments.insert(data);
    const sName = DB.helpers.getStudentName(studentId);
    const cName = DB.helpers.getCourseName(courseId);
    showToast(`${sName} enrolled in "${cName}".`, "success");
  }

  // Re-enable selects
  document.getElementById("enrollStudentSelect").disabled = false;
  document.getElementById("enrollCourseSelect").disabled  = false;

  closeModal("enrollmentModal");
  renderEnrollments();
  updateBadges();
  if (_currentPage === "courses") renderCourses();
  if (_currentPage === "dashboard") renderDashboard();
}

// ───────────────────────────────────────────────
// DELETE CONFIRM
// ───────────────────────────────────────────────

function confirmDelete(type, id, name) {
  const typeLabels = {
    student:    "student",
    faculty:    "faculty member",
    course:     "course",
    enrollment: "enrollment record",
  };

  document.getElementById("confirmMsg").innerHTML =
    `Are you sure you want to delete <strong>"${escapeHtml(name)}"</strong>?<br/>
     This will also remove all associated records.`;

  _confirmCallback = () => {
    let success = false;
    if (type === "student")    success = DB.students.remove(id);
    if (type === "faculty")    success = DB.faculty.remove(id);
    if (type === "course")     success = DB.courses.remove(id);
    if (type === "enrollment") success = DB.enrollments.remove(id);

    if (success) {
      showToast(`${typeLabels[type]} deleted successfully.`, "success");
      renderPage(_currentPage);
      updateBadges();
      if (_currentPage !== "dashboard") renderDashboard();
    } else {
      showToast("Delete failed. Record not found.", "error");
    }
    closeModal("confirmModal");
  };

  document.getElementById("confirmDeleteBtn").onclick = _confirmCallback;
  openModal("confirmModal");
}

// ───────────────────────────────────────────────
// TOAST
// ───────────────────────────────────────────────

function showToast(message, type = "info") {
  const icons = { success: "✅", error: "❌", info: "ℹ️" };
  const container = document.getElementById("toastContainer");

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-msg">${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("removing");
    toast.addEventListener("animationend", () => toast.remove());
  }, 3500);
}

// ───────────────────────────────────────────────
// Populate filter dropdowns
// ───────────────────────────────────────────────

function populateFilters() {
  const depts = ["Computer Science", "Electronics", "Mechanical", "Civil Engineering", "Information Technology"];

  // Student dept filter
  const sdF = document.getElementById("studentDeptFilter");
  if (sdF) {
    sdF.innerHTML = `<option value="">All Departments</option>` +
      depts.map(d => `<option value="${d}">${d}</option>`).join("");
  }

  // Faculty dept filter
  const fdF = document.getElementById("facultyDeptFilter");
  if (fdF) {
    fdF.innerHTML = `<option value="">All Departments</option>` +
      depts.map(d => `<option value="${d}">${d}</option>`).join("");
  }

  // Course dept filter
  const cdF = document.getElementById("courseDeptFilter");
  if (cdF) {
    cdF.innerHTML = `<option value="">All Departments</option>` +
      depts.map(d => `<option value="${d}">${d}</option>`).join("");
  }

  populateEnrollmentFilters();
}

function populateEnrollmentFilters() {
  const eCF = document.getElementById("enrollmentCourseFilter");
  if (eCF) {
    eCF.innerHTML = `<option value="">All Courses</option>` +
      DB.courses.getAll().map(c => `<option value="${c.id}">${c.name}</option>`).join("");
  }
}

// ───────────────────────────────────────────────
// Keyboard shortcut: Escape closes modals
// ───────────────────────────────────────────────

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal-overlay.open").forEach(m => m.classList.remove("open"));
  }
});

// ───────────────────────────────────────────────
// Nav link click handler (intercept anchor clicks)
// ───────────────────────────────────────────────

document.getElementById("sidebarNav").addEventListener("click", (e) => {
  const item = e.target.closest(".nav-item");
  if (!item) return;
  e.preventDefault();
  const page = item.dataset.page;
  if (page) navigateTo(page);
});

// ───────────────────────────────────────────────
// Utility
// ───────────────────────────────────────────────

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ───────────────────────────────────────────────
// INIT
// ───────────────────────────────────────────────

(function init() {
  populateFilters();
  updateBadges();
  navigateTo("dashboard");
})();

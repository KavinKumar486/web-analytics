/**
 * db.js — In-Memory Database for College Management System
 * Data is seeded on load and resets on page refresh (non-persistent).
 */

const DB = (() => {
  let _nextId = { students: 100, faculty: 200, courses: 300, enrollments: 400 };

  const _genId = (type) => ++_nextId[type];

  // ───────────────────────────────────────────────
  // Seed Data
  // ───────────────────────────────────────────────
  const _data = {
    students: [
      { id: 1, name: "Aarav Sharma", rollNo: "CS2101", dept: "Computer Science", year: 3, email: "aarav.sharma@college.edu", phone: "9876543210", cgpa: 8.7 },
      { id: 2, name: "Priya Nair", rollNo: "EC2102", dept: "Electronics", year: 2, email: "priya.nair@college.edu", phone: "9876543211", cgpa: 9.1 },
      { id: 3, name: "Rahul Mehta", rollNo: "ME2103", dept: "Mechanical", year: 4, email: "rahul.mehta@college.edu", phone: "9876543212", cgpa: 7.8 },
      { id: 4, name: "Sneha Patel", rollNo: "CS2104", dept: "Computer Science", year: 1, email: "sneha.patel@college.edu", phone: "9876543213", cgpa: 8.2 },
      { id: 5, name: "Kiran Rao", rollNo: "CE2105", dept: "Civil Engineering", year: 3, email: "kiran.rao@college.edu", phone: "9876543214", cgpa: 7.5 },
      { id: 6, name: "Divya Krishnan", rollNo: "IT2106", dept: "Information Technology", year: 2, email: "divya.k@college.edu", phone: "9876543215", cgpa: 8.9 },
      { id: 7, name: "Arjun Verma", rollNo: "CS2107", dept: "Computer Science", year: 4, email: "arjun.v@college.edu", phone: "9876543216", cgpa: 9.3 },
      { id: 8, name: "Meera Iyer", rollNo: "EC2108", dept: "Electronics", year: 1, email: "meera.iyer@college.edu", phone: "9876543217", cgpa: 8.0 },
    ],

    faculty: [
      { id: 1, name: "Dr. Ramesh Kumar", empId: "FAC001", dept: "Computer Science", designation: "Professor", email: "r.kumar@college.edu", phone: "9988776610", specialization: "Machine Learning" },
      { id: 2, name: "Prof. Ananya Singh", empId: "FAC002", dept: "Electronics", designation: "Associate Professor", email: "a.singh@college.edu", phone: "9988776611", specialization: "VLSI Design" },
      { id: 3, name: "Dr. Suresh Babu", empId: "FAC003", dept: "Mechanical", designation: "Professor", email: "s.babu@college.edu", phone: "9988776612", specialization: "Thermodynamics" },
      { id: 4, name: "Prof. Kavitha Reddy", empId: "FAC004", dept: "Civil Engineering", designation: "Assistant Professor", email: "k.reddy@college.edu", phone: "9988776613", specialization: "Structural Engineering" },
      { id: 5, name: "Dr. Vijay Mohan", empId: "FAC005", dept: "Information Technology", designation: "Professor", email: "v.mohan@college.edu", phone: "9988776614", specialization: "Cybersecurity" },
      { id: 6, name: "Prof. Lakshmi Devi", empId: "FAC006", dept: "Computer Science", designation: "Associate Professor", email: "l.devi@college.edu", phone: "9988776615", specialization: "Database Systems" },
    ],

    courses: [
      { id: 1, code: "CS501", name: "Machine Learning", dept: "Computer Science", credits: 4, semester: 5, facultyId: 1, description: "Fundamentals of ML algorithms and applications." },
      { id: 2, code: "EC401", name: "VLSI Design", dept: "Electronics", credits: 3, semester: 4, facultyId: 2, description: "Design of integrated circuits using CMOS technology." },
      { id: 3, code: "ME301", name: "Thermodynamics", dept: "Mechanical", credits: 4, semester: 3, facultyId: 3, description: "Laws of thermodynamics and heat transfer principles." },
      { id: 4, code: "CE401", name: "Structural Analysis", dept: "Civil Engineering", credits: 4, semester: 4, facultyId: 4, description: "Analysis of structural systems and load distribution." },
      { id: 5, code: "IT501", name: "Cybersecurity", dept: "Information Technology", credits: 3, semester: 5, facultyId: 5, description: "Network security, cryptography and ethical hacking." },
      { id: 6, code: "CS301", name: "Database Systems", dept: "Computer Science", credits: 3, semester: 3, facultyId: 6, description: "Relational databases, SQL and normalization." },
      { id: 7, code: "CS201", name: "Data Structures", dept: "Computer Science", credits: 4, semester: 2, facultyId: 1, description: "Arrays, linked lists, trees, graphs and algorithms." },
    ],

    enrollments: [
      { id: 1, studentId: 1, courseId: 1, grade: "A", enrolledOn: "2025-08-01" },
      { id: 2, studentId: 1, courseId: 6, grade: "A+", enrolledOn: "2025-08-01" },
      { id: 3, studentId: 2, courseId: 2, grade: "B+", enrolledOn: "2025-08-01" },
      { id: 4, studentId: 3, courseId: 3, grade: "A", enrolledOn: "2025-08-01" },
      { id: 5, studentId: 4, courseId: 7, grade: "B", enrolledOn: "2025-08-01" },
      { id: 6, studentId: 5, courseId: 4, grade: "A+", enrolledOn: "2025-08-01" },
      { id: 7, studentId: 6, courseId: 5, grade: "A", enrolledOn: "2025-08-01" },
      { id: 8, studentId: 7, courseId: 1, grade: "A+", enrolledOn: "2025-08-01" },
      { id: 9, studentId: 8, courseId: 2, grade: "B+", enrolledOn: "2025-08-01" },
    ],
  };

  // ───────────────────────────────────────────────
  // Generic CRUD helpers
  // ───────────────────────────────────────────────
  const getAll = (table) => [..._data[table]];

  const getById = (table, id) => _data[table].find((r) => r.id === id) || null;

  const insert = (table, record) => {
    const newRecord = { ...record, id: _genId(table) };
    _data[table].push(newRecord);
    return newRecord;
  };

  const update = (table, id, updates) => {
    const idx = _data[table].findIndex((r) => r.id === id);
    if (idx === -1) return null;
    _data[table][idx] = { ..._data[table][idx], ...updates, id };
    return _data[table][idx];
  };

  const remove = (table, id) => {
    const idx = _data[table].findIndex((r) => r.id === id);
    if (idx === -1) return false;
    _data[table].splice(idx, 1);
    return true;
  };

  // ───────────────────────────────────────────────
  // Specific helpers
  // ───────────────────────────────────────────────

  const getFacultyName = (facultyId) => {
    const f = getById("faculty", facultyId);
    return f ? f.name : "Unassigned";
  };

  const getStudentName = (studentId) => {
    const s = getById("students", studentId);
    return s ? s.name : "Unknown";
  };

  const getCourseName = (courseId) => {
    const c = getById("courses", courseId);
    return c ? c.name : "Unknown";
  };

  const getEnrollmentsByCourse = (courseId) =>
    _data.enrollments.filter((e) => e.courseId === courseId);

  const getEnrollmentsByStudent = (studentId) =>
    _data.enrollments.filter((e) => e.studentId === studentId);

  const isEnrolled = (studentId, courseId) =>
    _data.enrollments.some((e) => e.studentId === studentId && e.courseId === courseId);

  const getStats = () => ({
    totalStudents: _data.students.length,
    totalFaculty: _data.faculty.length,
    totalCourses: _data.courses.length,
    totalEnrollments: _data.enrollments.length,
    deptDistribution: _data.students.reduce((acc, s) => {
      acc[s.dept] = (acc[s.dept] || 0) + 1;
      return acc;
    }, {}),
    yearDistribution: _data.students.reduce((acc, s) => {
      acc[`Year ${s.year}`] = (acc[`Year ${s.year}`] || 0) + 1;
      return acc;
    }, {}),
    avgCgpa: (
      _data.students.reduce((sum, s) => sum + s.cgpa, 0) / _data.students.length
    ).toFixed(2),
  });

  return {
    students: {
      getAll: () => getAll("students"),
      getById: (id) => getById("students", id),
      insert: (r) => insert("students", r),
      update: (id, u) => update("students", id, u),
      remove: (id) => {
        // Also remove enrollments
        _data.enrollments = _data.enrollments.filter((e) => e.studentId !== id);
        return remove("students", id);
      },
    },
    faculty: {
      getAll: () => getAll("faculty"),
      getById: (id) => getById("faculty", id),
      insert: (r) => insert("faculty", r),
      update: (id, u) => update("faculty", id, u),
      remove: (id) => {
        // Unassign from courses
        _data.courses.forEach((c) => { if (c.facultyId === id) c.facultyId = null; });
        return remove("faculty", id);
      },
    },
    courses: {
      getAll: () => getAll("courses"),
      getById: (id) => getById("courses", id),
      insert: (r) => insert("courses", r),
      update: (id, u) => update("courses", id, u),
      remove: (id) => {
        _data.enrollments = _data.enrollments.filter((e) => e.courseId !== id);
        return remove("courses", id);
      },
    },
    enrollments: {
      getAll: () => getAll("enrollments"),
      getById: (id) => getById("enrollments", id),
      insert: (r) => insert("enrollments", r),
      update: (id, u) => update("enrollments", id, u),
      remove: (id) => remove("enrollments", id),
      getByCourse: getEnrollmentsByCourse,
      getByStudent: getEnrollmentsByStudent,
      isEnrolled,
    },
    helpers: { getFacultyName, getStudentName, getCourseName, getStats },
  };
})();

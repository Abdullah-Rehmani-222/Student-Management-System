// Selecting Elements:
const form = document.getElementById("student-form");
const tbody = document.querySelector("tbody");
const totalStudents = document.getElementById("total-students");
const studentFormSection = document.getElementById("student-form-section");
const toastNotification = document.getElementById("toast-notification");
const studentName = document.getElementById("name");
const studentID = document.getElementById("id");
const studentEmail = document.getElementById("email");
const studentProgram = document.getElementById("program");
const studentSemester = document.getElementById("semester");
const studentCourse = document.getElementById("course");
const studentAttendance = document.getElementById("attendance");
const closeButton = document.getElementById("close-btn");
const addStudentButton = document.getElementById("add-student-btn");
const cancelStudentButton = document.getElementById("cancel-btn");
const SubmitButton = document.getElementById("done-btn");

// Toast Notification Functionality:
let toastTimeout;

function showToast() {
  toastNotification.classList.add("active");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastNotification.classList.remove("active");
  }, 2000);
}

closeButton.addEventListener("click", () => {
  clearTimeout(toastTimeout);
  toastNotification.classList.remove("active");
});

// Student Dynamic Table Functionality:
// ==========================================
// 1. CONFIGURATION & DOM ELEMENTS
// ==========================================
const API_URL = "http://localhost/student-app/api/students.php"; // Replace with your partner's API URL

// ==========================================
// 2. APPLICATION STATE (SINGLE SOURCE OF TRUTH)
// ==========================================
let editingStudentId = null; // Stores full ID when editing, null when adding

// Initial mock data (used until partner's backend API is connected)
let studentsState = [
  {
    id: "FA26-BSCS-0134",
    name: "Abdullah farooq",
    email: "abdullah@example.com",
    program: "BS(Computer Science)",
    semester: 1,
    course: 5,
    attendance: 85,
  },
  {
    id: "FA26-BSCS-0140",
    name: "Saad Azam",
    email: "saad@example.com",
    program: "BS(Computer Science)",
    semester: 1,
    course: 5,
    attendance: 90,
  },
];

// ==========================================
// 3. TABLE RENDERING FUNCTIONS
// ==========================================
function addStudentRow(student) {
  const tr = document.createElement("tr");

  // Display only the last part of ID (e.g., "0134"), while keeping full ID for Edit/Delete
  const shortId = student.id.split("-").at(-1).trim();

  // ID Cell
  const tdId = document.createElement("td");
  tdId.className = "py-3 pr-4";
  tdId.textContent = shortId;

  // Name Cell
  const tdName = document.createElement("td");
  tdName.className = "py-3 pr-4 font-medium";
  tdName.textContent = student.name;

  // Program Cell
  const tdProgram = document.createElement("td");
  tdProgram.className = "py-3 pr-4";
  tdProgram.textContent = student.program;

  // Semester Cell
  const tdSemester = document.createElement("td");
  tdSemester.className = "py-3 pr-4";
  tdSemester.textContent = student.semester;

  // Actions Cell
  const tdActions = document.createElement("td");
  tdActions.className = "py-3 text-right space-x-2";

  // Edit Button
  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "edit-btn text-indigo-600 hover:cursor-pointer";
  editBtn.innerHTML = `<i class="fa-solid fa-pen-to-square"></i>`;
  editBtn.addEventListener("click", () => handleEdit(student.id));

  // Delete Button
  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn text-rose-600 hover:cursor-pointer";
  deleteBtn.innerHTML = `<i class="fa-solid fa-trash"></i>`;
  deleteBtn.addEventListener("click", () => handleDelete(student.id));

  tdActions.append(editBtn, deleteBtn);
  tr.append(tdId, tdName, tdProgram, tdSemester, tdActions);
  tbody.appendChild(tr);
}

function renderTable(data = studentsState) {
  tbody.innerHTML = "";
  data.forEach((student) => addStudentRow(student));

  if (totalStudents) {
    totalStudents.textContent = studentsState.length;
  }
}

// ==========================================
// 4. MODAL HELPERS
// ==========================================
function openModal() {
  studentFormSection.classList.remove("close");
  studentFormSection.classList.add("add");
}

function closeModal() {
  editingStudentId = null;
  studentID.disabled = false;
  form.reset();
  studentFormSection.classList.add("close");
  studentFormSection.classList.remove("add");
}

addStudentButton.addEventListener("click", openModal);
cancelStudentButton.addEventListener("click", closeModal);

// ==========================================
// 5. CRUD OPERATIONS (LOAD, ADD, EDIT, DELETE)
// ==========================================

// LOAD ALL STUDENTS (GET)
async function loadStudentsFromDB() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Failed to fetch students");
    studentsState = await res.json();
    renderTable();
  } catch (err) {
    console.warn("Backend not connected yet, showing mock data:", err.message);
    renderTable();
  }
}

// ADD OR UPDATE STUDENT (POST / PUT)
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const studentData = {
    id: studentID.value.trim(),
    name: studentName.value.trim(),
    email: studentEmail.value.trim(),
    program: studentProgram.value.trim(),
    semester: Number(studentSemester.value),
    course: Number(studentCourse.value),
    attendance: Number(studentAttendance.value),
  };

  try {
    if (editingStudentId) {
      // --- UPDATE ENTIRE EXISTING STUDENT ---
      /* Uncomment when partner's PUT API is ready:
      const res = await fetch(`${API_URL}?id=${encodeURIComponent(editingStudentId)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(studentData),
      });
      if (!res.ok) throw new Error("Failed to update student");
      */

      studentsState = studentsState.map((s) =>
        s.id === editingStudentId ? studentData : s
      );
    } else {
      // --- ADD NEW STUDENT ---
      /* Uncomment when partner's POST API is ready:
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(studentData),
      });
      if (!res.ok) throw new Error("Failed to add student");
      */

      studentsState.push(studentData);
    }

    renderTable();
    closeModal();
    showToast();
  } catch (err) {
    console.error("Save error:", err);
  }
});

// POPULATE FORM FOR EDITING
function handleEdit(fullId) {
  const student = studentsState.find((s) => s.id === fullId);
  if (!student) return;

  editingStudentId = student.id;

  // Fill all fields with the selected student's data
  studentName.value = student.name;
  studentID.value = student.id;
  studentID.disabled = true; // Lock ID so primary key stays consistent
  studentEmail.value = student.email;
  studentProgram.value = student.program;
  studentSemester.value = student.semester;
  studentCourse.value = student.course;
  studentAttendance.value = student.attendance;

  openModal();
}

// DELETE ENTIRE STUDENT (DELETE)
async function handleDelete(fullId) {
  try {
    /* Uncomment when partner's DELETE API is ready:
    const res = await fetch(`${API_URL}?id=${encodeURIComponent(fullId)}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete student");
    */

    studentsState = studentsState.filter((s) => s.id !== fullId);
    renderTable();
    showToast();
  } catch (err) {
    console.error("Delete error:", err);
  }
}

// ==========================================
// 6. INITIALIZE ON PAGE LOAD
// ==========================================
loadStudentsFromDB();

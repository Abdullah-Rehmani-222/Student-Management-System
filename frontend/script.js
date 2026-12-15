// Selecting Elements:
const form = document.getElementById("student-form");
const tbody = document.querySelector("tbody");
const totalStudents = document.getElementById("total-students");
const totalCourses = document.getElementById("total-courses");
const avgAttendance = document.getElementById("avg-attendance");
const searchInput = document.getElementById("search-input");
const studentFormSection = document.getElementById("student-form-section");
const toastNotification = document.getElementById("toast-notification");
const toastMessage = document.getElementById("message");
const toastIcon = toastNotification.querySelector("i");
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

function showToast(message = "Student added to portal!", isError = false) {
  toastMessage.textContent = message;
  toastIcon.className = isError
    ? "fa-solid fa-circle-exclamation text-rose-600 text-lg"
    : "fa-solid fa-circle-check text-indigo-600 text-lg";
  toastNotification.classList.add("active");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(
    () => {
      toastNotification.classList.remove("active");
    },
    isError ? 4000 : 2000,
  );
}

closeButton.addEventListener("click", () => {
  clearTimeout(toastTimeout);
  toastNotification.classList.remove("active");
});

// Student Dynamic Table Functionality:
// ==========================================
// 1. CONFIGURATION & DOM ELEMENTS
// ==========================================
// PHP backend (api/students.php). Relative path: frontend/ aur api/ ek hi folder me hone chahiye.
const API_URL = "../api/students.php";

// ==========================================
// 2. APPLICATION STATE (SINGLE SOURCE OF TRUTH)
// ==========================================
let editingStudentId = null; // Stores full ID when editing, null when adding
let studentsState = []; // Students database (MySQL) se aate hain

// ==========================================
// 3. API HELPER
// ==========================================
async function apiRequest(url, options = {}) {
  const res = await fetch(url, options);
  let data = null;
  try {
    data = await res.json();
  } catch (_) {
    /* response me JSON nahi */
  }
  if (!res.ok) {
    throw new Error((data && data.message) || "Something went wrong");
  }
  return data;
}

// ==========================================
// 4. TABLE RENDERING FUNCTIONS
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

// Search box ke hisaab se students filter (name ya ID)
function getFilteredStudents() {
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  if (!query) return studentsState;
  return studentsState.filter(
    (s) =>
      s.name.toLowerCase().includes(query) ||
      s.id.toLowerCase().includes(query),
  );
}

function updateStats() {
  const total = studentsState.length;
  if (totalStudents) totalStudents.textContent = total;
  if (totalCourses) {
    totalCourses.textContent = studentsState.reduce(
      (sum, s) => sum + Number(s.course),
      0,
    );
  }
  if (avgAttendance) {
    const avg = total
      ? studentsState.reduce((sum, s) => sum + Number(s.attendance), 0) / total
      : 0;
    avgAttendance.textContent = `${avg.toFixed(1)}%`;
  }
}

function renderTable(data = getFilteredStudents()) {
  tbody.innerHTML = "";
  data.forEach((student) => addStudentRow(student));
  updateStats();
}

if (searchInput) searchInput.addEventListener("input", () => renderTable());

// ==========================================
// 5. MODAL HELPERS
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
// 6. CRUD OPERATIONS (LOAD, ADD, EDIT, DELETE)
// ==========================================

// LOAD ALL STUDENTS (GET)
async function loadStudentsFromDB() {
  try {
    studentsState = await apiRequest(API_URL);
    renderTable();
  } catch (err) {
    console.error("Load error:", err);
    showToast("Backend se connect nahi ho paya: " + err.message, true);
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
    let message;
    if (editingStudentId) {
      // --- UPDATE ENTIRE EXISTING STUDENT ---
      await apiRequest(
        `${API_URL}?id=${encodeURIComponent(editingStudentId)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(studentData),
        },
      );
      message = "Student updated successfully!";
    } else {
      // --- ADD NEW STUDENT ---
      await apiRequest(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(studentData),
      });
      message = "Student added to portal!";
    }

    await loadStudentsFromDB();
    closeModal();
    showToast(message);
  } catch (err) {
    console.error("Save error:", err);
    showToast(err.message, true);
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
  if (!confirm("Kya aap is student ko delete karna chahte hain?")) return;

  try {
    await apiRequest(`${API_URL}?id=${encodeURIComponent(fullId)}`, {
      method: "DELETE",
    });
    await loadStudentsFromDB();
    showToast("Student deleted!");
  } catch (err) {
    console.error("Delete error:", err);
    showToast(err.message, true);
  }
}

// ==========================================
// 7. INITIALIZE ON PAGE LOAD
// ==========================================
loadStudentsFromDB();

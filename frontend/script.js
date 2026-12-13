// Selecting Elements:
const form = document.getElementById("student-form");
const tbody = document.querySelector("tbody");
const totalStudents = document.getElementById("total-students");
const studentFormSection = document.getElementById("student-form-section");
const toastNotification = document.getElementById("toast-notification");
const studentName = document.getElementById("name");
const studentID = document.getElementById("id");
const studentProgram = document.getElementById("program");
const studentSemester = document.getElementById("semester");
const closeButton = document.getElementById("close-btn");
const addStudentButton = document.getElementById("add-student-btn");
const cancelStudentButton = document.getElementById("cancel-btn");
const SubmitButton = document.getElementById("done-btn");
// console.log(studentName);

// Student Form open & close functionality:
addStudentButton.addEventListener("click", () => {
  studentFormSection.classList.add("add");
  studentFormSection.classList.remove("close");
});

cancelStudentButton.addEventListener("click", () => {
  studentFormSection.classList.add("close");
  studentFormSection.classList.remove("add");
});

// Toast Notification Functinality:
const formInputs = document.querySelectorAll(".input").forEach((input) => {
  if (input.value !== "") {
    SubmitButton.addEventListener("click", () => {
      toastNotification.classList.add("active");
      setTimeout(() => {
        toastNotification.classList.remove("active");
      }, 2000);
    });
  }
});

closeButton.addEventListener("click", () => {
  toastNotification.classList.remove("active");
});

// Student Dynamic Table Functionality:

function addStudentRow(student) {
  const { name, id, program, semester } = student;
  const tr = document.createElement("tr");

  // ID cell
  const tdId = document.createElement("td");
  tdId.className = "py-3 pr-4";
  tdId.textContent = student.id;

  // Name cell
  const tdName = document.createElement("td");
  tdName.className = "py-3 pr-4 font-medium";
  tdName.textContent = student.name;

  // Program cell
  const tdProgram = document.createElement("td");
  tdProgram.className = "py-3 pr-4";
  tdProgram.textContent = student.program;

  // Semester cell
  const tdSemester = document.createElement("td");
  tdSemester.className = "py-3 pr-4";
  tdSemester.textContent = student.semester;

  // Actions cell
  const tdActions = document.createElement("td");
  tdActions.className = "py-3 text-right space-x-1";

  const editBtn = document.createElement("button");
  editBtn.className = "edit-btn text-indigo-600 hover:cursor-pointer";
  editBtn.innerHTML = `<i class="fa-solid fa-pen-to-square"></i>`;
  editBtn.addEventListener("click", () => handleEdit(student.id));

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn text-rose-600 hover:cursor-pointer";
  deleteBtn.innerHTML = `<i class="fa-solid fa-trash"></i>`;
  deleteBtn.addEventListener("click", () => tr.remove());

  tdActions.append(editBtn, deleteBtn);
  tr.append(tdId, tdName, tdProgram, tdSemester, tdActions);
  tbody.appendChild(tr);
}

//  for Data comes direct from fields:
form.addEventListener("submit", (e) => {
  studentFormSection.classList.add("close");
  studentFormSection.classList.remove("add");
  e.preventDefault();
  const lastValue = studentID.value.split("-").at(-1); // "1st"
  let students = {
    id: lastValue.trim(),
    name: studentName.value,
    program: studentProgram.value.trim(),
    semester: studentSemester.value,
  };
  addStudentRow(students);
});

//  for Data comes from DataBase:
const students = [
  {
    id: "FA26-BSCS-0134",
    name: "Abdullah farooq",
    program: "BS(Computer Science)",
    semester: 1,
  },
  {
    id: "FA26-BSCS-0140",
    name: "Saad Azam",
    program: "BS(Computer Science)",
    semester: 1,
  },
];

let copiedstudents = [...students];
copiedstudents.forEach((student) => {
  let { name, id, program, semester } = student;
  let lastValue = id.split("-").at(-1); // "1st"
  id = lastValue;

  let studentObj = {
    id: id.trim(),
    name: name,
    program: program.trim(),
    semester: semester,
  };

  addStudentRow(studentObj);

});

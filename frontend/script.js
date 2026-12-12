// Selcting Elements:
let addStudentButton = document.getElementById("add-student-btn")
let closeStudentButton = document.getElementById("cancel-btn")
let studentFormSection = document.getElementById("student-form-section")
// console.log(addStudentButton);

// Student Form open & close functionality:
addStudentButton.addEventListener('click', () => {
     studentFormSection.classList.add("add")
     studentFormSection.classList.remove("close")
})

closeStudentButton.addEventListener('click', () => {
     studentFormSection.classList.add("close")
     studentFormSection.classList.remove("add")
})

// 




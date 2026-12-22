
const form = document.getElementById("student-form");

const fullName = document.getElementById("full-name");
const email = document.getElementById("email");

const nameError = document.getElementById("name-span");
const emailError = document.getElementById("email-span");

const container = document.getElementById("students-container");

const formTitle = document.getElementById("form-title");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const formMessage = document.getElementById("form-message");

const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const exportBtn = document.getElementById("export-btn");

const totalStudents = document.getElementById("total-students");
const matchingStudents = document.getElementById("matching-students");

const confirmModal = document.getElementById("confirm-modal");
const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");

const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageInfo = document.getElementById("page-info");


let editingStudentId = null;
let allStudents = [];
let studentToDelete = null;

let currentPage = 1;
const studentsPerPage = 5;

let isLoadingStudents = false;


// TOAST NOTIFICATIONS

function showToast(message, type = "success") {

    const toastContainer = document.getElementById("toast-container");

    const toast = document.createElement("div");

    toast.className = `toast ${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {

        toast.classList.add("hide");

        setTimeout(() => {
            toast.remove();
        }, 300);

    }, 3000);
}


// LOADING INDICATOR

function showLoading(message) {

    container.innerHTML = "";

    const loading = document.createElement("div");

    loading.className = "loading-state";

    const spinner = document.createElement("span");

    spinner.className = "spinner";

    const text = document.createElement("span");

    text.textContent = message;

    loading.append(spinner, text);

    container.appendChild(loading);

    container.setAttribute("aria-busy", "true");
}


function hideLoading() {

    container.setAttribute("aria-busy", "false");

}


// EMPTY STATE

function showEmptyState(icon, title, message, buttonText, buttonAction, isError = false) {

    container.innerHTML = "";

    const emptyState = document.createElement("div");

    emptyState.className = isError
        ? "empty-state error-state"
        : "empty-state";

    const iconElement = document.createElement("div");

    iconElement.className = "empty-icon";
    iconElement.textContent = icon;

    const heading = document.createElement("h3");

    heading.textContent = title;

    const description = document.createElement("p");

    description.textContent = message;

    emptyState.append(iconElement, heading, description);

    if (buttonText && buttonAction) {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = buttonText;

        button.addEventListener("click", buttonAction);

        emptyState.appendChild(button);

    }

    container.appendChild(emptyState);

}


// FORM VALIDATION

function validateForm() {

    let isValid = true;

    nameError.textContent = "";
    emailError.textContent = "";

    const nameValue = fullName.value.trim();
    const emailValue = email.value.trim();

    if (nameValue === "") {

        nameError.textContent = "Name is required";

        isValid = false;

    } else if (!/^[A-Za-z ]+$/.test(nameValue)) {

        nameError.textContent = "Name must contain only letters";

        isValid = false;

    } else if (nameValue.length < 2 || nameValue.length > 100) {

        nameError.textContent = "Name must be between 2 and 100 characters";

        isValid = false;

    }


    if (emailValue === "") {

        emailError.textContent = "Email is required";

        isValid = false;

    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {

        emailError.textContent = "Please enter a valid email";

        isValid = false;

    }

    return isValid;

}


// REGISTER AND UPDATE STUDENTS

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (submitBtn.disabled) {
        return;
    }

    formMessage.textContent = "";

    if (!validateForm()) {
        return;
    }

    const isEditing = editingStudentId !== null;

    const studentData = {
        full_name: fullName.value.trim(),
        email: email.value.trim()
    };

    const url = isEditing
        ? `/api/students/${editingStudentId}`
        : "/api/students";

    const method = isEditing ? "PUT" : "POST";

    submitBtn.disabled = true;

    submitBtn.innerHTML = `
        <span class="button-spinner"></span>
        ${isEditing ? "Updating..." : "Registering..."}
    `;

    try {

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(studentData)

        });

        const data = await response.json();

        if (!response.ok) {

            showToast(data.message || "Something went wrong", "error");

            return;

        }

        resetForm();

        currentPage = 1;

        showToast(data.message || (
            isEditing
                ? "Student updated successfully"
                : "Student registered successfully"
        ));

        await loadStudents();

    } catch (error) {

        console.error("Error:", error);

        showToast("Unable to connect to the server", "error");

    } finally {

        submitBtn.disabled = false;

        submitBtn.textContent = editingStudentId !== null
            ? "Update Student"
            : "Register";

    }

});


// LOAD STUDENTS

async function loadStudents() {

    if (isLoadingStudents) {
        return;
    }

    isLoadingStudents = true;

    showLoading("Loading student records...");

    prevBtn.disabled = true;
    nextBtn.disabled = true;

    try {

        const response = await fetch("/api/students");

        if (!response.ok) {
            throw new Error("Failed to fetch students");
        }

        allStudents = await response.json();

        totalStudents.textContent = allStudents.length;

        filterStudents();

    } catch (error) {

        console.error("Error loading students:", error);

        totalStudents.textContent = "0";
        matchingStudents.textContent = "0";

        pageInfo.textContent = "Page 0 of 0";

        prevBtn.disabled = true;
        nextBtn.disabled = true;

        showEmptyState(
            "⚠️",
            "Unable to load students",
            "Something went wrong while retrieving student records.",
            "Try Again",
            loadStudents,
            true
        );

        showToast("Unable to load student records", "error");

    } finally {

        isLoadingStudents = false;

        hideLoading();

    }

}


// DISPLAY STUDENTS

function displayStudents(students) {

    matchingStudents.textContent = students.length;

    container.innerHTML = "";

    const totalPages = Math.ceil(students.length / studentsPerPage);


    // ADJUST PAGE AFTER DELETION

    if (currentPage > totalPages && totalPages > 0) {

        currentPage = totalPages;

    }


    // EMPTY STATES

    if (students.length === 0) {

        pageInfo.textContent = "Page 0 of 0";

        prevBtn.disabled = true;
        nextBtn.disabled = true;


        if (allStudents.length === 0) {

            showEmptyState(
                "📚",
                "No Students Registered",
                "There are currently no student records. Register your first student to get started.",
                "Register First Student",
                function() {

                    fullName.focus();

                    window.scrollTo({
                        top: 0,
                        behavior: "smooth"
                    });

                }
            );

        } else {

            showEmptyState(
                "🔍",
                "No Matching Students",
                "We couldn't find any students matching your search.",
                "Clear Search",
                clearSearch
            );

        }

        return;

    }


    // PAGINATION

    const startIndex = (currentPage - 1) * studentsPerPage;

    const endIndex = startIndex + studentsPerPage;

    const paginatedStudents = students.slice(startIndex, endIndex);


    // CREATE TABLE

    const table = document.createElement("table");

    const thead = document.createElement("thead");

    thead.innerHTML = `
        <tr>
            <th>ID</th>
            <th>Full Name</th>
            <th>Email</th>
            <th>Actions</th>
        </tr>
    `;

    const tbody = document.createElement("tbody");


    // CREATE STUDENT ROWS

    paginatedStudents.forEach(student => {

        const row = document.createElement("tr");

        const idCell = document.createElement("td");

        idCell.textContent = student.student_id;


        const nameCell = document.createElement("td");

        nameCell.textContent = student.full_name;


        const emailCell = document.createElement("td");

        emailCell.textContent = student.email;


        const actionCell = document.createElement("td");


        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", () => {
            editStudent(student);
        });


        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            openDeleteModal(student.student_id);
        });


        actionCell.append(editBtn, deleteBtn);

        row.append(idCell, nameCell, emailCell, actionCell);

        tbody.appendChild(row);

    });


    table.append(thead, tbody);

    container.appendChild(table);


    // UPDATE PAGINATION

    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

    prevBtn.disabled = currentPage === 1;

    nextBtn.disabled = currentPage === totalPages;

}


// FILTER AND SORT STUDENTS

function filterStudents() {

    const searchValue = searchInput.value.toLowerCase().trim();

    let filteredStudents = allStudents.filter(student =>

        student.full_name.toLowerCase().includes(searchValue) ||

        student.email.toLowerCase().includes(searchValue)

    );


    const sortValue = sortSelect.value;

    switch (sortValue) {

        case "name-asc":

            filteredStudents.sort((a, b) =>
                a.full_name.localeCompare(b.full_name)
            );

            break;


        case "name-desc":

            filteredStudents.sort((a, b) =>
                b.full_name.localeCompare(a.full_name)
            );

            break;


        case "id-asc":

            filteredStudents.sort((a, b) =>
                Number(a.student_id) - Number(b.student_id)
            );

            break;


        case "id-desc":

            filteredStudents.sort((a, b) =>
                Number(b.student_id) - Number(a.student_id)
            );

            break;

    }


    displayStudents(filteredStudents);

}


// CLEAR SEARCH

function clearSearch() {

    searchInput.value = "";

    currentPage = 1;

    filterStudents();

    searchInput.focus();

}


// SEARCH EVENT

searchInput.addEventListener("input", function() {

    currentPage = 1;

    filterStudents();

});


// SORT EVENT

sortSelect.addEventListener("change", function() {

    currentPage = 1;

    filterStudents();

});


// PAGINATION EVENTS

prevBtn.addEventListener("click", function() {

    if (currentPage > 1) {

        currentPage--;

        filterStudents();

    }

});


nextBtn.addEventListener("click", function() {

    currentPage++;

    filterStudents();

});


// EDIT STUDENT

function editStudent(student) {

    editingStudentId = student.student_id;

    fullName.value = student.full_name;

    email.value = student.email;

    formTitle.textContent = "Update Student Details";

    submitBtn.textContent = "Update Student";

    cancelBtn.hidden = false;

    formMessage.textContent = "";

    nameError.textContent = "";

    emailError.textContent = "";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// OPEN DELETE MODAL

function openDeleteModal(id) {

    studentToDelete = id;

    confirmModal.hidden = false;

    cancelDeleteBtn.focus();

}


// CLOSE DELETE MODAL

function closeDeleteModal() {

    confirmModal.hidden = true;

    studentToDelete = null;

}


// CONFIRM DELETE

async function confirmDeleteStudent() {

    if (studentToDelete === null || confirmDeleteBtn.disabled) {
        return;
    }

    const id = studentToDelete;

    confirmDeleteBtn.disabled = true;

    cancelDeleteBtn.disabled = true;

    confirmDeleteBtn.innerHTML = `
        <span class="button-spinner"></span>
        Deleting...
    `;

    try {

        const response = await fetch(`/api/students/${id}`, {

            method: "DELETE"

        });

        const data = await response.json();

        if (!response.ok) {

            showToast(data.message || "Failed to delete student", "error");

            return;

        }

        if (editingStudentId === id) {
            resetForm();
        }

        closeDeleteModal();

        showToast(data.message || "Student deleted successfully");

        await loadStudents();

    } catch (error) {

        console.error("Error:", error);

        showToast("Unable to connect to the server", "error");

    } finally {

        confirmDeleteBtn.disabled = false;

        cancelDeleteBtn.disabled = false;

        confirmDeleteBtn.textContent = "Delete";

    }

}


// DELETE MODAL EVENTS

cancelDeleteBtn.addEventListener("click", closeDeleteModal);

confirmDeleteBtn.addEventListener("click", confirmDeleteStudent);

confirmModal.addEventListener("click", function(event) {

    if (event.target === confirmModal) {
        closeDeleteModal();
    }

});


document.addEventListener("keydown", function(event) {

    if (event.key === "Escape" && !confirmModal.hidden) {
        closeDeleteModal();
    }

});


// RESET FORM

function resetForm() {

    form.reset();

    editingStudentId = null;

    formTitle.textContent = "Register New Student";

    submitBtn.textContent = "Register";

    cancelBtn.hidden = true;

    nameError.textContent = "";

    emailError.textContent = "";

    formMessage.textContent = "";

}


// CANCEL EDIT

cancelBtn.addEventListener("click", resetForm);


// EXPORT STUDENTS TO CSV

function exportStudentsToCSV() {

    if (exportBtn.disabled) {
        return;
    }

    if (allStudents.length === 0) {

        showToast("No students available to export", "error");

        return;

    }

    exportBtn.disabled = true;

    exportBtn.innerHTML = `
        <span class="button-spinner"></span>
        Preparing CSV...
    `;

    try {

        const headers = [
            "Student ID",
            "Full Name",
            "Email"
        ];

        const rows = allStudents.map(student => [

            student.student_id,

            student.full_name,

            student.email

        ]);


        const csvContent = [

            headers,

            ...rows

        ].map(row =>

            row.map(value =>

                `"${String(value ?? "").replace(/"/g, '""')}"`

            ).join(",")

        ).join("\r\n");


        const blob = new Blob(

            ["\uFEFF" + csvContent],

            { type: "text/csv;charset=utf-8;" }

        );


        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = "student_records.csv";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        showToast("Student records exported successfully");

    } catch (error) {

        console.error("Export error:", error);

        showToast("Failed to export student records", "error");

    } finally {

        exportBtn.disabled = false;

        exportBtn.textContent = "Export CSV";

    }

}


// EXPORT BUTTON EVENT

exportBtn.addEventListener("click", exportStudentsToCSV);


// INITIAL LOAD

loadStudents();

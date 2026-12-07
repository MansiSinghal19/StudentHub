// Courses ab server (database) se aate hain
let courses = [];

const courseCount = document.querySelector(".course-count");

// Server se courses laana
async function loadCourses() {
    try {
        courses = await api.get("/api/courses");
    } catch (err) {
        alert(err.message);
        courses = [];
    }
    renderCourses();

    // Doosre scripts (attendance, notes, analytics) is signal ka intezaar kar sakte hain
    document.dispatchEvent(new CustomEvent("courses-loaded"));
}

// Courses ko screen pe dikhana
function renderCourses() {

    // course count update karna
    if (courseCount) {
        courseCount.textContent = courses.length;
    }

    const courseList = document.querySelector(".course-list");
    if (!courseList) {
        return;
    }

    courseList.innerHTML = "";

    courses.forEach(function (course) {
        const courseCard = document.createElement("div");
        courseCard.classList.add("course-card");

        const courseName = document.createElement("h3");
        courseName.textContent = course.name;

        const courseCode = document.createElement("p");
        courseCode.textContent = "Code: " + course.code;

        const instructor = document.createElement("p");
        instructor.textContent = "Instructor: " + course.instructor;

        const credits = document.createElement("p");
        credits.textContent = "Credits: " + course.credits;

        const semester = document.createElement("p");
        semester.textContent = "Semester: " + course.semester;

        courseCard.appendChild(courseName);
        courseCard.appendChild(courseCode);
        courseCard.appendChild(instructor);
        courseCard.appendChild(credits);
        courseCard.appendChild(semester);

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {

            // kaun sa course edit ho raha hai, ye yaad rakhna
            editingCourseId = course.id;

            courseModalTitle.textContent = "Edit Course";
            courseSubmitButton.textContent = "Update Course";

            // purani jaankari form mein bharna
            courseNameInput.value = course.name;
            courseCodeInput.value = course.code || "";
            courseInstructorInput.value = course.instructor || "";
            courseCreditsInput.value = course.credits;
            courseSemesterInput.value = course.semester;

            courseModal.style.display = "flex";
        });

        courseCard.appendChild(editButton);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function () {
            try {
                await api.delete("/api/courses/" + course.id);
                courses = courses.filter(function (item) {
                    return item.id !== course.id;
                });
                renderCourses();
            } catch (err) {
                alert(err.message);
            }
        });

        courseCard.appendChild(deleteButton);

        courseList.appendChild(courseCard);
    });
}

// Course modal ke elements
const addCourseButton = document.querySelector("#add-course-button");
const courseModal = document.querySelector("#course-modal");
const closeCourseModalButton = document.querySelector("#close-course-modal-button");
const cancelCourseButton = document.querySelector("#cancel-course-button");

// Course form ke elements
const courseForm = document.querySelector("#course-form");
const courseNameInput = document.querySelector("#course-name-input");
const courseCodeInput = document.querySelector("#course-code-input");
const courseInstructorInput = document.querySelector("#course-instructor-input");
const courseCreditsInput = document.querySelector("#course-credits-input");
const courseSemesterInput = document.querySelector("#course-semester-input");

// Modal ka title aur submit button
const courseModalTitle = document.querySelector("#course-modal .modal-header h2");
const courseSubmitButton = document.querySelector("#course-form button[type='submit']");

// Jo course edit ho raha hai uski id (null = naya course ban raha hai)
let editingCourseId = null;

// Add Course modal kholna
if (addCourseButton) {
    addCourseButton.addEventListener("click", function () {
        editingCourseId = null;
        courseModalTitle.textContent = "Add New Course";
        courseSubmitButton.textContent = "Add Course";
        courseForm.reset();
        courseModal.style.display = "flex";
    });
}

// Modal band karna (X aur Cancel)
if (closeCourseModalButton) {
    closeCourseModalButton.addEventListener("click", function () {
        courseModal.style.display = "none";
    });
}

if (cancelCourseButton) {
    cancelCourseButton.addEventListener("click", function () {
        courseModal.style.display = "none";
    });
}

// Course form submit: add ya update
if (courseForm) {
    courseForm.addEventListener("submit", async function (event) {

        // page refresh hone se rokna
        event.preventDefault();

        const data = {
            name: courseNameInput.value.trim(),
            code: courseCodeInput.value.trim(),
            instructor: courseInstructorInput.value.trim(),
            credits: Number(courseCreditsInput.value),
            semester: Number(courseSemesterInput.value),
        };

        try {
            if (editingCourseId !== null) {
                const updated = await api.patch("/api/courses/" + editingCourseId, data);
                const index = courses.findIndex(function (item) {
                    return item.id === editingCourseId;
                });
                if (index !== -1) {
                    courses[index] = updated;
                }
            } else {
                const created = await api.post("/api/courses", data);
                courses.push(created);
            }
        } catch (err) {
            alert(err.message);
            return;
        }

        renderCourses();
        courseForm.reset();
        courseModal.style.display = "none";
        editingCourseId = null;
        courseModalTitle.textContent = "Add New Course";
        courseSubmitButton.textContent = "Add Course";
    });
}

// Page khulte hi courses laao
loadCourses();
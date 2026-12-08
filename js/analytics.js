/* HELPERS */

// Text ko HTML mein safe tareeke se dikhane ke liye
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text === null || text === undefined ? "" : text;
    return div.innerHTML;
}

function setText(id, value) {
    document.getElementById(id).textContent = value;
}

/* TASK ANALYTICS */

function calculateTaskAnalytics(tasks) {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed === true).length;
    const pendingTasks = totalTasks - completedTasks;
    const completionPercentage = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

    setText("total-tasks", totalTasks);
    setText("completed-tasks", completedTasks);
    setText("pending-tasks", pendingTasks);
    setText("task-completion-percent", completionPercentage + "%");

    const taskDonut = document.getElementById("task-donut");
    if (taskDonut) {
        taskDonut.style.setProperty("--completed-angle", completionPercentage * 3.6 + "deg");
    }
}

/* COURSE OVERVIEW */

function calculateCourseOverview(courseList) {
    const instructors = new Set();
    let currentSemester = 0;

    courseList.forEach(course => {
        if (course.instructor) {
            instructors.add(course.instructor);
        }

        // sabse bada semester number "current semester" maana jata hai
        const semester = Number(course.semester);
        if (!isNaN(semester) && semester > currentSemester) {
            currentSemester = semester;
        }
    });

    setText("total-courses", courseList.length);
    setText("total-instructors", instructors.size);
    setText("total-semesters", currentSemester);
}

/* ATTENDANCE ANALYTICS */

// Ek course ka circle (donut) card banata hai
function buildAttendanceItem(course, present, total) {
    const item = document.createElement("div");
    item.className = "attendance-circle-item";

    // data nahi hai to 0% nahi, N/A dikhao
    const hasData = total > 0;
    const percentage = hasData ? Math.round((present / total) * 100) : 0;

    const donutClass = !hasData
        ? "no-attendance"
        : percentage >= 75 ? "attendance-good" : "attendance-low";

    const donutStyle = hasData
        ? `style="--attendance-angle: ${percentage * 3.6}deg;"`
        : "";

    const percentText = hasData ? percentage + "%" : "N/A";

    const infoText = hasData
        ? `${present} of ${total} classes present`
        : "No attendance data";

    item.innerHTML = `
        <div class="analytics-donut attendance-donut ${donutClass}" ${donutStyle}>
            <div class="donut-center">
                <span class="donut-percentage">${percentText}</span>
                <span class="donut-label">Attendance</span>
            </div>
        </div>
        <h3 class="attendance-course-name">${escapeHtml(course.name)}</h3>
        <p class="attendance-class-info">${infoText}</p>
    `;

    return item;
}

function calculateAttendanceAnalytics(courseList, attendanceRecords) {
    const container = document.getElementById("course-attendance-container");
    container.innerHTML = "";

    if (courseList.length === 0) {
        container.innerHTML = `
            <p class="analytics-empty-state">No courses available yet.</p>
        `;
        return;
    }

    courseList.forEach(course => {
        // Sirf Present aur Absent ginte hain, No Class nahi
        const records = attendanceRecords.filter(record =>
            record.course === course.name &&
            (record.status === "Present" || record.status === "Absent")
        );

        const present = records.filter(record => record.status === "Present").length;

        container.appendChild(buildAttendanceItem(course, present, records.length));
    });
}

/* NOTES ANALYTICS */

function calculateNotesAnalytics(notes) {
    const totalNotes = notes.length;
    const subjectNotes = notes.filter(note => note.type === "subject").length;
    const personalNotes = notes.filter(note => note.type === "personal").length;

    setText("total-notes", totalNotes);
    setText("notes-total-center", totalNotes);
    setText("subject-notes", subjectNotes);
    setText("personal-notes", personalNotes);

    const notesDonut = document.getElementById("notes-donut");
    if (!notesDonut) {
        return;
    }

    if (totalNotes === 0) {
        notesDonut.style.setProperty("--subject-angle", "0deg");
        notesDonut.classList.add("no-notes");
        return;
    }

    notesDonut.classList.remove("no-notes");
    notesDonut.style.setProperty("--subject-angle", (subjectNotes / totalNotes) * 360 + "deg");
}

/* LOAD ALL ANALYTICS */

async function loadAnalytics() {
    try {
        // chaaron cheezein ek saath server se laao
        const [tasks, courseList, attendanceRecords, notes] = await Promise.all([
            api.get("/api/tasks"),
            api.get("/api/courses"),
            api.get("/api/attendance"),
            api.get("/api/notes")
        ]);

        calculateTaskAnalytics(tasks);
        calculateCourseOverview(courseList);
        calculateAttendanceAnalytics(courseList, attendanceRecords);
        calculateNotesAnalytics(notes);
    } catch (err) {
        alert(err.message);
    }
}

document.addEventListener("DOMContentLoaded", loadAnalytics);
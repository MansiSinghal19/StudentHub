const addTaskButton = document.querySelector("#add-task-button");

// Tasks ab server (database) se aate hain
let tasks = [];

// Add task modal ke elements
const taskModal = document.querySelector("#task-modal");
const taskForm = document.querySelector("#task-form");
const taskNameInput = document.querySelector("#task-name-input");
const taskPriorityInput = document.querySelector("#task-priority-input");
const taskDateInput = document.querySelector("#task-date-input");
const closeModalButton = document.querySelector("#close-modal-button");
const cancelTaskButton = document.querySelector("#cancel-task-button");

// Server se tasks laana
async function loadTasks() {
    try {
        tasks = await api.get("/api/tasks");
    } catch (err) {
        alert(err.message);
        tasks = [];
    }
    renderTasks();
}

// tasks array ko screen pe dikhana
function renderTasks() {

    const taskList = document.querySelector(".task-list");
    const taskCount = document.querySelector(".task-count");

    if (taskCount) {
        taskCount.textContent = tasks.length;
    }

    if (!taskList) {
        return;
    }

    taskList.innerHTML = "";

    tasks.forEach(function (task) {

        // main task container
        const taskItem = document.createElement("div");
        taskItem.classList.add("task-item");
        taskItem.dataset.id = task.id;

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        // checkbox: complete ya pending
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", async function () {
            const newValue = checkbox.checked;
            try {
                await api.patch("/api/tasks/" + task.id, { completed: newValue });
                task.completed = newValue;
                renderTasks();
            } catch (err) {
                checkbox.checked = !newValue;
                alert(err.message);
            }
        });

        // task ki jaankari
        const taskInfo = document.createElement("div");
        taskInfo.classList.add("task-info");

        const taskTitle = document.createElement("h3");
        taskTitle.textContent = task.title;

        const taskDue = document.createElement("p");
        taskDue.textContent = "Due: " + (task.dueDate || "No due date");

        const taskPriority = document.createElement("p");
        taskPriority.textContent = "Priority: " + task.priority;

        taskInfo.appendChild(taskTitle);
        taskInfo.appendChild(taskDue);
        taskInfo.appendChild(taskPriority);

        taskItem.appendChild(checkbox);
        taskItem.appendChild(taskInfo);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function () {
            try {
                await api.delete("/api/tasks/" + task.id);
                tasks = tasks.filter(function (t) {
                    return t.id !== task.id;
                });
                renderTasks();
            } catch (err) {
                alert(err.message);
            }
        });
        taskItem.appendChild(deleteButton);

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", async function () {
            const newTaskName = prompt("Edit your task:", task.title);

            if (newTaskName === null || newTaskName.trim() === "") {
                return;
            }

            try {
                const updated = await api.patch("/api/tasks/" + task.id, { title: newTaskName.trim() });
                task.title = updated.title;
                renderTasks();
            } catch (err) {
                alert(err.message);
            }
        });
        taskItem.appendChild(editButton);

        taskList.appendChild(taskItem);
    });
}

// ADD TASK MODAL KHOLNA
if (addTaskButton) {
    addTaskButton.addEventListener("click", function () {
        taskModal.style.display = "flex";
    });
}

// MODAL BAND KARNA (X aur Cancel button)
if (closeModalButton) {
    closeModalButton.addEventListener("click", function () {
        taskModal.style.display = "none";
    });
}

if (cancelTaskButton) {
    cancelTaskButton.addEventListener("click", function () {
        taskModal.style.display = "none";
    });
}

// ADD TASK FORM
if (taskForm) {
    taskForm.addEventListener("submit", async function (event) {

        // page refresh hone se rokna
        event.preventDefault();

        const taskName = taskNameInput.value.trim();
        const priority = taskPriorityInput.value;
        const dueDate = taskDateInput.value;

        if (!taskName) {
            return;
        }

        try {
            const created = await api.post("/api/tasks", {
                title: taskName,
                priority: priority,
                dueDate: dueDate,
            });
            tasks.push(created);
            renderTasks();
            taskForm.reset();
            taskModal.style.display = "none";
        } catch (err) {
            alert(err.message);
        }
    });
}

// TASK FILTERING
const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        const selectedFilter = button.dataset.filter;
        const allTasks = document.querySelectorAll(".task-item");

        allTasks.forEach(function (task) {

            if (selectedFilter === "all") {
                task.style.display = "flex";
            } else if (selectedFilter === "completed") {
                task.style.display = task.classList.contains("completed") ? "flex" : "none";
            } else if (selectedFilter === "pending") {
                task.style.display = task.classList.contains("completed") ? "none" : "flex";
            }
        });

        filterButtons.forEach(function (filterButton) {
            filterButton.classList.remove("active");
        });

        button.classList.add("active");
    });
});

// TASK SEARCH
const searchInput = document.querySelector("#task-search-input");

if (searchInput) {
    searchInput.addEventListener("input", function () {

        const searchText = searchInput.value.toLowerCase();
        const allTasks = document.querySelectorAll(".task-item");

        allTasks.forEach(function (task) {
            const title = task.querySelector(".task-info h3").textContent.toLowerCase();
            task.style.display = title.includes(searchText) ? "flex" : "none";
        });
    });
}

// Page khulte hi tasks laao
loadTasks();
// Dashboard: poori attendance ka percent (sirf index.html pe dikhta hai)
async function loadDashboardAttendance() {
    const attendanceStat = document.querySelector("#dashboard-attendance");

    if (!attendanceStat) {
        return;
    }

    try {
        const records = await api.get("/api/attendance");

        // sirf Present aur Absent ginte hain, No Class nahi
        const counted = records.filter(function (record) {
            return record.status === "Present" || record.status === "Absent";
        });

        if (counted.length === 0) {
            attendanceStat.textContent = "N/A";
            return;
        }

        const present = counted.filter(function (record) {
            return record.status === "Present";
        }).length;

        attendanceStat.textContent = Math.round((present / counted.length) * 100) + "%";
    } catch (err) {
        attendanceStat.textContent = "--";
    }
}

loadDashboardAttendance();
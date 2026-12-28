// =========================
// FLOWLY - WEEK 3
// LOCAL STORAGE + API + SEARCH
// =========================

const STORAGE_KEY = "flowlyTasks";


// =========================
// LOAD SAVED TASKS
// =========================

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (!savedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        return Array.isArray(parsedTasks) ? parsedTasks : [];

    } catch (error) {
        console.error("Could not load tasks:", error);
        return [];
    }
}

let tasks = loadTasks();


// =========================
// SELECT ELEMENTS
// =========================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

const board = document.getElementById("board");

const searchInput = document.getElementById("searchInput");
const importBtn = document.getElementById("importBtn");
const importMessage = document.getElementById("importMessage");
const headerDate = document.getElementById("headerDate");

const columns = {
    todo: document.getElementById("todoTasks"),
    doing: document.getElementById("doingTasks"),
    done: document.getElementById("doneTasks")
};

const counts = {
    todo: document.getElementById("todoCount"),
    doing: document.getElementById("doingCount"),
    done: document.getElementById("doneCount")
};

const totalTasks = document.getElementById("totalTasks");
const progressTasks = document.getElementById("progressTasks");
const completedTasks = document.getElementById("completedTasks");

const statuses = ["todo", "doing", "done"];

let searchTerm = "";
let isImporting = false;


// =========================
// SAVE TASKS
// =========================

function saveTasks() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

        return true;

    } catch (error) {
        console.error("Could not save tasks:", error);

        showMessage(
            "Unable to save tasks. Please check your browser storage.",
            "error"
        );

        return false;
    }
}


// =========================
// HELPER FUNCTIONS
// =========================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


function formatCount(number) {
    return String(number).padStart(2, "0");
}


function formatDate(date) {
    if (!date) return "No due date";

    const dateParts = date.split("-");

    if (dateParts.length !== 3) {
        return "No due date";
    }

    return `${dateParts[1]}/${dateParts[2]}/${dateParts[0]}`;
}


function showMessage(message, type = "info") {
    if (!importMessage) return;

    importMessage.textContent = message;
    importMessage.className = `import-message import-message--${type}`;
}


function updateHeaderDate() {
    if (!headerDate) return;

    const today = new Date();

    headerDate.textContent = today.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
    }).toUpperCase();
}


// =========================
// SEARCH TASKS
// =========================

function getVisibleTasks() {
    return tasks.filter(function (task) {
        return String(task.title)
            .toLowerCase()
            .includes(searchTerm);
    });
}


// =========================
// RENDER TASKS
// =========================

function render() {

    // Clear all columns
    Object.values(columns).forEach(function (column) {
        column.innerHTML = "";
    });

    // Get tasks matching search
    const visibleTasks = getVisibleTasks();

    // Create task cards
    visibleTasks.forEach(function (task) {

        const column = columns[task.status];

        if (!column) return;

        const card = document.createElement("article");

        card.className = "task__card";

        const safeTitle = escapeHTML(task.title);
        const safeDescription = escapeHTML(task.description);
        const safeDate = escapeHTML(formatDate(task.date));

        const validPriorities = ["low", "medium", "high"];

        const priority = validPriorities.includes(task.priority)
            ? task.priority
            : "medium";

        const priorityLabel =
            priority.charAt(0).toUpperCase() + priority.slice(1);

        let moveButtons = "";

        const currentIndex = statuses.indexOf(task.status);

        if (currentIndex > 0) {

            moveButtons += `
                <button
                    type="button"
                    class="task__action-btn"
                    data-action="move"
                    data-direction="-1"
                    data-id="${escapeHTML(task.id)}"
                    aria-label="Move task left"
                    title="Move left"
                >←</button>
            `;
        }

        if (currentIndex < statuses.length - 1) {

            moveButtons += `
                <button
                    type="button"
                    class="task__action-btn"
                    data-action="move"
                    data-direction="1"
                    data-id="${escapeHTML(task.id)}"
                    aria-label="Move task right"
                    title="Move right"
                >→</button>
            `;
        }

        card.innerHTML = `
            <span class="task__card-priority task__card-priority--${priority}">
                ${priorityLabel}
            </span>

            <h3 class="task__heading">${safeTitle}</h3>

            <p class="task__details">${safeDescription}</p>

            <div class="task__card-flex">

                <span class="task__description ${
                    task.status === "done"
                        ? "task__description--completed"
                        : ""
                }">
                    ${task.status === "done" ? "✓ Completed" : safeDate}
                </span>

                <div class="task__actions">

                    ${moveButtons}

                    <button
                        type="button"
                        class="task__action-btn task__delete-btn"
                        data-action="delete"
                        data-id="${escapeHTML(task.id)}"
                        aria-label="Delete task"
                        title="Delete task"
                    >×</button>

                </div>

            </div>
        `;

        column.appendChild(card);
    });


    // Update column counts
    // Counts show all tasks, not only search results.

    statuses.forEach(function (status) {

        const amount = tasks.filter(function (task) {
            return task.status === status;
        }).length;

        counts[status].textContent = formatCount(amount);
    });


    // Update overview statistics

    totalTasks.textContent = formatCount(tasks.length);

    progressTasks.textContent = formatCount(
        tasks.filter(function (task) {
            return task.status === "doing";
        }).length
    );

    completedTasks.textContent = formatCount(
        tasks.filter(function (task) {
            return task.status === "done";
        }).length
    );
}


// =========================
// ADD NEW TASK
// =========================

taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        alert("Please enter a task title.");
        taskInput.focus();
        return;
    }

    const newTask = {
        id: `task-${Date.now()}`,
        title: title,
        description: "A new task to work on.",
        priority: taskPriority.value,
        status: "todo",
        date: taskDate.value
    };

    tasks.push(newTask);

    saveTasks();

    taskForm.reset();

    render();
});


// =========================
// BOARD EVENT DELEGATION
// =========================

board.addEventListener("click", function (event) {

    // Focus input when Add another task is clicked

    const addButton = event.target.closest("[data-focus-input]");

    if (addButton) {
        taskInput.focus();
        return;
    }


    // Find clicked action button

    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) return;

    const taskId = actionButton.dataset.id;
    const action = actionButton.dataset.action;

    const task = tasks.find(function (item) {
        return String(item.id) === taskId;
    });

    if (!task) return;


    // DELETE TASK

    if (action === "delete") {

        const confirmed = confirm(
            `Are you sure you want to delete "${task.title}"?`
        );

        if (!confirmed) return;

        tasks = tasks.filter(function (item) {
            return String(item.id) !== taskId;
        });

        saveTasks();

        render();

        return;
    }


    // MOVE TASK

    if (action === "move") {

        const currentIndex = statuses.indexOf(task.status);

        const direction = Number(actionButton.dataset.direction);

        const newIndex = currentIndex + direction;

        if (newIndex < 0 || newIndex >= statuses.length) {
            return;
        }

        task.status = statuses[newIndex];

        saveTasks();

        render();
    }

});


// =========================
// SEARCH EVENT
// =========================

searchInput.addEventListener("input", function () {

    searchTerm = searchInput.value.trim().toLowerCase();

    render();

});


// =========================
// IMPORT TASKS FROM API
// =========================

async function importTasks() {

    if (isImporting) return;

    isImporting = true;

    importBtn.disabled = true;
    importBtn.textContent = "Importing...";

    showMessage("Importing sample tasks...", "info");

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch tasks.");
        }

        const apiTasks = await response.json();

        if (!Array.isArray(apiTasks) || apiTasks.length === 0) {
            throw new Error("No tasks were received.");
        }

        const importedTasks = apiTasks.map(function (item) {

            return {
                id: `api-${item.id}-${Date.now()}-${Math.random()}`,
                title: item.title,
                description: "Imported sample task.",
                priority: "medium",
                status: item.completed ? "done" : "todo",
                date: ""
            };

        });

        tasks.push(...importedTasks);

        const saved = saveTasks();

        render();

        if (saved) {
            showMessage(
                `${importedTasks.length} sample tasks imported successfully!`,
                "success"
            );
        }

    } catch (error) {

        console.error("Import error:", error);

        showMessage(
            "Unable to import tasks. Please check your internet connection and try again.",
            "error"
        );

    } finally {

        isImporting = false;

        importBtn.disabled = false;

        importBtn.textContent = "Import Sample Tasks";
    }
}


// =========================
// IMPORT BUTTON EVENT
// =========================

importBtn.addEventListener("click", importTasks);


// =========================
// INITIAL RENDER
// =========================

updateHeaderDate();

render();
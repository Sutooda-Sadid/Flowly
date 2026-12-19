// =========================
// FLOWLY - TASK DATA
// =========================

let tasks = [
    {
        id: 1,
        title: "Learn HTML",
        description: "Practice HTML fundamentals.",
        priority: "medium",
        status: "todo",
        date: "2026-12-20"
    },
    {
        id: 2,
        title: "Go to school",
        description: "Prepare for today's classes.",
        priority: "high",
        status: "todo",
        date: "2026-12-21"
    },
    {
        id: 3,
        title: "Build Websites",
        description: "Continue working on my projects.",
        priority: "medium",
        status: "doing",
        date: "2026-12-22"
    },
    {
        id: 4,
        title: "Build Webpages",
        description: "Practice CSS and responsive design.",
        priority: "low",
        status: "doing",
        date: "2026-12-23"
    },
    {
        id: 5,
        title: "Learn English",
        description: "Practice English every day.",
        priority: "high",
        status: "done",
        date: ""
    },
    {
        id: 6,
        title: "Email the professor",
        description: "Send the required email.",
        priority: "low",
        status: "done",
        date: ""
    }
];

// =========================
// SELECT ELEMENTS
// =========================

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");
const board = document.getElementById("board");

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

// =========================
// HELPER FUNCTIONS
// =========================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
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

    if (dateParts.length !== 3) return "No due date";

    return `${dateParts[1]}/${dateParts[2]}/${dateParts[0]}`;
}

// =========================
// RENDER TASKS
// =========================

function render() {

    // Clear all columns
    Object.values(columns).forEach(function (column) {
        column.innerHTML = "";
    });

    // Create task cards
    tasks.forEach(function (task) {

        const card = document.createElement("article");
        card.className = "task__card";

        const safeTitle = escapeHTML(task.title);
        const safeDescription = escapeHTML(task.description);
        const safeDate = escapeHTML(formatDate(task.date));
        const safePriority = escapeHTML(task.priority);

        const priorityLabel =
            task.priority.charAt(0).toUpperCase() +
            task.priority.slice(1);

        let moveButtons = "";

        const currentIndex = statuses.indexOf(task.status);

        if (currentIndex > 0) {
            moveButtons += `
                <button
                    type="button"
                    class="task__action-btn"
                    data-action="move"
                    data-direction="-1"
                    data-id="${task.id}"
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
                    data-id="${task.id}"
                    aria-label="Move task right"
                    title="Move right"
                >→</button>
            `;
        }

        card.innerHTML = `
            <span class="task__card-priority task__card-priority--${safePriority}">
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
                        data-id="${task.id}"
                        aria-label="Delete task"
                        title="Delete task"
                    >×</button>
                </div>
            </div>
        `;

        columns[task.status].appendChild(card);
    });

    // Update column counts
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
        id: Date.now(),
        title: title,
        description: "A new task to work on.",
        priority: taskPriority.value,
        status: "todo",
        date: taskDate.value
    };

    tasks.push(newTask);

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

    const taskId = Number(actionButton.dataset.id);
    const action = actionButton.dataset.action;

    const task = tasks.find(function (item) {
        return item.id === taskId;
    });

    if (!task) return;

    // Delete task
    if (action === "delete") {

        const confirmed = confirm(
            `Are you sure you want to delete "${task.title}"?`
        );

        if (!confirmed) return;

        tasks = tasks.filter(function (item) {
            return item.id !== taskId;
        });

        render();
        return;
    }

    // Move task between columns
    if (action === "move") {

        const currentIndex = statuses.indexOf(task.status);
        const direction = Number(actionButton.dataset.direction);
        const newIndex = currentIndex + direction;

        if (newIndex < 0 || newIndex >= statuses.length) return;

        task.status = statuses[newIndex];

        render();
    }
});

// =========================
// INITIAL RENDER
// =========================

render();
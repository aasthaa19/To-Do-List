const addBtn = document.getElementById("addBtn");
const taskInput = document.getElementById("taskInput");
const dueInput = document.getElementById("dueInput");
const categoryInput = document.getElementById("categoryInput");
const taskList = document.getElementById("taskList");

const searchInput = document.getElementById("searchInput");
const filterCategory = document.getElementById("filterCategory");
const sortTasks = document.getElementById("sortTasks");

const themeToggle = document.getElementById("themeToggle");

// tasks array
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// save to localStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// add task
addBtn.addEventListener("click", () => {
    const text = taskInput.value.trim();
    const due = dueInput.value;
    const category = categoryInput.value;

    if (!text) return;

    const task = {
        id: Date.now(),
        text,
        due,
        category,
        completed: false
    };

    tasks.push(task);
    saveTasks();
    renderTasks();

    taskInput.value = "";
    dueInput.value = "";
});

// render tasks
function renderTasks() {
    taskList.innerHTML = "";

    let filtered = tasks.filter(task => {
        const search = searchInput.value.toLowerCase();
        return (
            task.text.toLowerCase().includes(search) &&
            (filterCategory.value === "All" || task.category === filterCategory.value)
        );
    });

    if (sortTasks.value === "Newest") {
        filtered.sort((a, b) => b.id - a.id);
    } else if (sortTasks.value === "Oldest") {
        filtered.sort((a, b) => a.id - b.id);
    } else if (sortTasks.value === "Due") {
        filtered.sort((a, b) => new Date(a.due || "2100-01-01") - new Date(b.due || "2100-01-01"));
    }

    filtered.forEach(task => {
        const li = document.createElement("li");
        li.className = `task ${task.completed ? "completed" : ""}`;

        const info = document.createElement("div");
        info.className = "info";
        info.innerHTML = `
      <span>${task.text}</span>
      <span class="meta">
        <span class="badge ${task.category.toLowerCase()}">${task.category}</span>
        ${task.due ? " | Due: " + task.due : ""}
      </span>
    `;

        const actions = document.createElement("div");
        const completeBtn = document.createElement("button");
        completeBtn.textContent = "✔️";
        completeBtn.onclick = () => {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        };

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "🗑️";
        deleteBtn.onclick = () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        };

        actions.appendChild(completeBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(info);
        li.appendChild(actions);
        taskList.appendChild(li);
    });
}

// filters
searchInput.addEventListener("input", renderTasks);
filterCategory.addEventListener("change", renderTasks);
sortTasks.addEventListener("change", renderTasks);

// theme toggle
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
    localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
});

// restore theme
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
}

// render tasks on page load
renderTasks();

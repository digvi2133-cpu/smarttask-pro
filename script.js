'use strict';

// =====================
// STATE
// =====================
let state = {
  tasks: [],
  filter: "all",
  editId: null,
  theme: "dark"
};

// =====================
// STORAGE LAYER
// =====================
const Storage = {
  get() {
    return JSON.parse(localStorage.getItem("smarttask")) || [];
  },

  set(tasks) {
    localStorage.setItem("smarttask", JSON.stringify(tasks));
  }
};

// =====================
// INIT APP
// =====================
function init() {
  state.tasks = Storage.get();

  bindEvents();
  bindLogin();
  bindTheme();
  loadTheme();

  showSection("home"); // default view
  render();
}

// =====================
// EVENT BINDING
// =====================
function bindEvents() {
  document.getElementById("addBtn")
    .addEventListener("click", addTask);

  document.getElementById("taskInput")
    .addEventListener("keypress", (e) => {
      if (e.key === "Enter") addTask();
    });

  document.querySelector(".filters")
    .addEventListener("click", handleFilter);

  document.getElementById("taskList")
    .addEventListener("click", handleTaskActions);

  // NAVIGATION (single clean system)
  document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();

      document.querySelectorAll(".nav-links a")
        .forEach(l => l.classList.remove("active"));

      link.classList.add("active");

      const target = link.getAttribute("href").replace("#", "");
      showSection(target);
    });
  });
}

// =====================
// SHOW SECTION (SPA STYLE)
// =====================
function showSection(sectionId) {
  document.querySelectorAll("main section").forEach(sec => {
    sec.style.display = "none";
  });

  const target = document.getElementById(sectionId);
  if (target) target.style.display = "block";
}

// =====================
// ADD TASK
// =====================
function addTask() {
  const input = document.getElementById("taskInput");
  const text = input.value.trim();

  if (!text) return;

  // EDIT MODE
  if (state.editId) {
    state.tasks = state.tasks.map(task =>
      task.id === state.editId
        ? { ...task, text }
        : task
    );

    state.editId = null;
  } else {
    state.tasks.push({
      id: Date.now(),
      text,
      completed: false
    });
  }

  input.value = "";
  update();
}

// =====================
// TASK ACTIONS
// =====================
function handleTaskActions(e) {
  const li = e.target.closest("li");
  if (!li) return;

  const id = Number(li.dataset.id);

  // TOGGLE COMPLETE
  if (e.target.classList.contains("toggle")) {
    state.tasks = state.tasks.map(task =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    );
  }

  // DELETE
  if (e.target.classList.contains("delete")) {
    state.tasks = state.tasks.filter(task => task.id !== id);
  }

  // EDIT
  if (e.target.classList.contains("edit")) {
    const task = state.tasks.find(t => t.id === id);
    document.getElementById("taskInput").value = task.text;
    state.editId = id;
  }

  update();
}

// =====================
// FILTER
// =====================
function handleFilter(e) {
  const filter = e.target.dataset.filter;
  if (!filter) return;

  state.filter = filter;
  render();
}

function getFilteredTasks() {
  switch (state.filter) {
    case "active":
      return state.tasks.filter(t => !t.completed);
    case "completed":
      return state.tasks.filter(t => t.completed);
    default:
      return state.tasks;
  }
}

// =====================
// RENDER UI
// =====================
function render() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  getFilteredTasks().forEach(task => {
    const li = document.createElement("li");
    li.dataset.id = task.id;

    li.innerHTML = `
      <span class="toggle ${task.completed ? "done" : ""}">
        ${task.text}
      </span>

      <button class="edit">Edit</button>
      <button class="delete">Delete</button>
    `;

    list.appendChild(li);
  });

  updateStats();
}

// =====================
// STATS
// =====================
function updateStats() {
  const total = state.tasks.length;
  const active = state.tasks.filter(t => !t.completed).length;

  const el = document.getElementById("stats");
  if (el) {
    el.textContent = `Total: ${total} | Active: ${active}`;
  }
}

// =====================
// UPDATE FLOW
// =====================
function update() {
  Storage.set(state.tasks);
  render();
}

// =====================
// LOGIN SYSTEM
// =====================
function bindLogin() {
  const btn = document.getElementById("loginBtn");
  if (!btn) return;

  btn.addEventListener("click", handleLogin);
}

function handleLogin() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const msg = document.getElementById("loginMsg");

  if (!username || !password) {
    msg.textContent = "⚠ Please fill all fields";
    return;
  }

  if (password.length < 4) {
    msg.textContent = "❌ Password too short";
    return;
  }

  localStorage.setItem("user", JSON.stringify({
    username,
    loggedIn: true
  }));

  msg.textContent = `✅ Welcome ${username}`;

  setTimeout(() => {
    showSection("tasks");
  }, 800);
}

// =====================
// THEME SYSTEM
// =====================
function bindTheme() {
  const btn = document.getElementById("themeToggle");

  if (btn) {
    btn.addEventListener("click", toggleTheme);
  }
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";

  document.body.classList.remove("dark", "light");
  document.body.classList.add(state.theme);

  localStorage.setItem("theme", state.theme);
}

function loadTheme() {
  const saved = localStorage.getItem("theme");

  if (saved) {
    state.theme = saved;
    document.body.classList.add(saved);
  }
}

// =====================
// START APP
// =====================
init();
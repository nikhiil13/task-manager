const fs = require("fs");
const readline = require("readline");

const DATA_FILE = "tasks.json";
const PRIORITY_ORDER = { low: 1, medium: 2, high: 3 };

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise(resolve => rl.question(question, answer => resolve(answer)));
}

// Load tasks
function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({}));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE));
}

// Save tasks
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Generate unique ID
function generateId(tasks) {
  return tasks.length ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
}

// Show tasks
function displayTasks(tasks) {
  if (tasks.length === 0) {
    console.log("⚠ No tasks found\n");
    return;
  }

  tasks.forEach(t => {
    console.log(`
ID: ${t.id}
Title: ${t.title}
Description: ${t.description}
Priority: ${t.priority}
Due Date: ${t.dueDate || "N/A"}
Status: ${t.completed ? "✔ Completed" : "❌ Pending"}
Created At: ${t.createdAt}
-------------------------
`);
  });
}

// Main Menu
async function menu() {
  console.log(`
1. Add Task
2. View All Tasks
3. View Completed Tasks
4. View Incomplete Tasks
5. Edit Task
6. Delete Task
7. Mark Task Completed
8. Mark Task Incomplete
9. Sort Tasks
0. Exit
`);
}

// Main Program
async function main() {
  const username = await ask("👤 Username: ");
  const data = loadData();
  data[username] = data[username] || [];

  while (true) {
    await menu();
    const choice = await ask("Choose option: ");

    if (choice === "1") {
      const title = await ask("Title: ");
      const description = await ask("Description: ");
      const priority = await ask("Priority (low/medium/high): ");
      const dueDate = await ask("Due date (YYYY-MM-DD or blank): ");

      data[username].push({
        id: generateId(data[username]),
        title,
        description,
        priority,
        dueDate: dueDate || null,
        completed: false,
        createdAt: new Date().toLocaleString()
      });

      saveData(data);
      console.log("✅ Task added\n");
    }

    else if (choice === "2") {
      displayTasks(data[username]);
    }

    else if (choice === "3") {
      displayTasks(data[username].filter(t => t.completed));
    }

    else if (choice === "4") {
      displayTasks(data[username].filter(t => !t.completed));
    }

    else if (choice === "5") {
      const id = parseInt(await ask("Task ID: "));
      const task = data[username].find(t => t.id === id);
      if (!task) return console.log("❌ Task not found");

      task.title = await ask("New title (blank skip): ") || task.title;
      task.description = await ask("New description (blank skip): ") || task.description;
      task.priority = await ask("New priority (blank skip): ") || task.priority;
      task.dueDate = await ask("New due date (blank skip): ") || task.dueDate;

      saveData(data);
      console.log("✏ Task updated\n");
    }

    else if (choice === "6") {
      const id = parseInt(await ask("Task ID: "));
      data[username] = data[username].filter(t => t.id !== id);
      saveData(data);
      console.log("🗑 Task deleted\n");
    }

    else if (choice === "7") {
      const id = parseInt(await ask("Task ID: "));
      const task = data[username].find(t => t.id === id);
      if (task) task.completed = true;
      saveData(data);
      console.log("✔ Marked completed\n");
    }

    else if (choice === "8") {
      const id = parseInt(await ask("Task ID: "));
      const task = data[username].find(t => t.id === id);
      if (task) task.completed = false;
      saveData(data);
      console.log("↩ Marked incomplete\n");
    }

    else if (choice === "9") {
      const sortBy = await ask("Sort by (priority/due/status/created): ");
      let tasks = [...data[username]];

      if (sortBy === "priority")
        tasks.sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]);
      else if (sortBy === "due")
        tasks.sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
      else if (sortBy === "status")
        tasks.sort((a, b) => a.completed - b.completed);
      else if (sortBy === "created")
        tasks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

      displayTasks(tasks);
    }

    else if (choice === "0") {
      saveData(data);
      console.log("👋 Exit");
      rl.close();
      break;
    }

    else {
      console.log("❌ Invalid option\n");
    }
  }
}

main();

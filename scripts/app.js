
// ============================================================
// SMARTTRACK - FRONTEND APPLICATION
// ============================================================

// 1. Settings and saved data
// Locally the API runs on port 5000; on GitHub Pages it points at the deployed backend.
const API_URL =
  location.hostname === "localhost" || location.hostname === "127.0.0.1"
    ? "http://127.0.0.1:5000/api"
    : "https://student-budget-tracker-api.onrender.com/api";

let transactions = [];

// The monthly budget is loaded from the server (see loadBudget).
let monthlyBudget = 0;

// Which transaction is being edited (null = none).
let editingId = null;

// Chart colours used for spending categories.
const CHART_COLORS = [
  "#2878B5",
  "#19A7A0",
  "#7356BF",
  "#E5A443",
  "#E16B75",
  "#4C91A8",
  "#8A9B45",
  "#D17A42",
  "#6375A5",
  "#9A6B91",
  "#4F9D69",
  "#8293A5",
];

// 2. Grab the page elements we need.
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const noteInput = document.getElementById("note");
const transactionForm = document.getElementById("transaction-form");
const addBtn = document.getElementById("add-btn");
const cancelBtn = document.getElementById("cancel-btn");
const categoryList = document.getElementById("category-list");
const list = document.getElementById("list");

const incomeEl = document.getElementById("income");
const expensesEl = document.getElementById("expenses");
const balanceEl = document.getElementById("balance");

const monthlyIncomeEl = document.getElementById("monthly-income");
const monthlyExpensesEl = document.getElementById("monthly-expenses");
const monthlyBalanceEl = document.getElementById("monthly-balance");
const monthLabelEl = document.getElementById("month-label");

const breakdownList = document.getElementById("breakdown-list");
const categoryChart = document.getElementById("category-chart");
const categoryTotal = document.getElementById("category-total");

const budgetInput = document.getElementById("budget-input");
const budgetBtn = document.getElementById("budget-btn");
const budgetStatus = document.getElementById("budget-status");
const budgetChart = document.getElementById("budget-chart");
const budgetPercent = document.getElementById("budget-percent");

const statusEl = document.getElementById("app-status");
const mpesaText = document.getElementById("mpesa-text");
const mpesaBtn = document.getElementById("mpesa-btn");
const accountEmailEl = document.getElementById("account-email");
const logoutBtn = document.getElementById("logout-btn");

// 3. Date and number helpers.
function getTodayISODate() {
  const now = new Date();

  return (
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(now.getDate()).padStart(2, "0")
  );
}

function getCurrentMonthKey() {
  const now = new Date();

  return (
    now.getFullYear() +
    "-" +
    String(now.getMonth() + 1).padStart(2, "0")
  );
}

function getMonthLabel(date = new Date()) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatNumber(n) {
  return Number(n || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });
}

function formatCurrency(n) {
  return `KES ${formatNumber(n)}`;
}

// 4. Talking to the server.
function showStatus(message) {
  statusEl.textContent = message;
  statusEl.style.display = message ? "block" : "none";
}

async function request(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  // Obtain a fresh CSRF token before every state-changing request.
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const csrfResponse = await fetch(API_URL + "/auth/csrf", {
      method: "GET",
      credentials: "include",
    });

    const csrfData = await csrfResponse.json().catch(() => ({}));

    if (!csrfResponse.ok || !csrfData.csrf_token) {
      throw new Error("Unable to establish a secure request. Please try again.");
    }

    headers["X-CSRF-Token"] = csrfData.csrf_token;
  }

  const response = await fetch(API_URL + path, {
    ...options,
    method,
    credentials: "include",
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    redirectToLogin();
    throw new Error("Please sign in again.");
  }

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

function redirectToLogin() {
  location.replace("login.html");
}

async function loadAccount() {
  try {
    const account = await request("/auth/me");
    accountEmailEl.textContent = account.email || "";
  } catch (err) {
    // request() already redirects on 401.
  }
}

async function logout() {
  logoutBtn.disabled = true;

  try {
    await request("/auth/logout", {
      method: "POST",
    });

    transactions = [];
    location.replace("login.html");
  } catch (err) {
    showStatus(
      "Unable to sign out securely. Please check your connection and try again."
    );
    logoutBtn.disabled = false;
  }
}

function describeError(err) {
  if (err instanceof TypeError) {
    return "Cannot reach the server. Is the backend running on port 5000?";
  }

  return err.message;
}

async function loadTransactions() {
  try {
    transactions = await request("/transactions");
    showStatus("");
  } catch (err) {
    showStatus(describeError(err));
  }

  render();
  loadAccount();
}

// Budget failures stay on the budget text so they are not wiped by
// loadTransactions() finishing after this one.
async function loadBudget() {
  try {
    const data = await request(
      "/budget?month=" + getCurrentMonthKey()
    );

    monthlyBudget = data.limit || 0;
    budgetInput.value = monthlyBudget > 0 ? monthlyBudget : "";
  } catch (err) {
    budgetStatus.textContent = describeError(err);
  }

  render();
}

// 5. Form helpers.
function clearForm() {
  amountInput.value = "";
  categoryInput.value = "";
  noteInput.value = "";
  dateInput.value = getTodayISODate();
}

function exitEditMode() {
  editingId = null;
  addBtn.textContent = "Add";
  cancelBtn.style.display = "none";
  typeInput.value = "expense";
  clearForm();
}

// 6. Add a new transaction, or save changes to one being edited.
async function addTransaction() {
  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value.trim();

  if (
    isNaN(amount) ||
    amount <= 0 ||
    category === "" ||
    dateInput.value === ""
  ) {
    alert("Please enter a valid amount, category and date.");
    return;
  }

  const payload = {
    amount: amount,
    type: typeInput.value,
    category: category,
    note: noteInput.value.trim(),
    date: dateInput.value,
  };

  addBtn.disabled = true;

  try {
    if (editingId !== null) {
      const updated = await request(
        "/transactions/" + editingId,
        {
          method: "PUT",
          body: JSON.stringify(payload),
        }
      );

      transactions = transactions.map((t) =>
        t.id === updated.id ? updated : t
      );

      exitEditMode();
    } else {
      const created = await request("/transactions", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      transactions.push(created);
      clearForm();
    }

    showStatus("");
  } catch (err) {
    showStatus(describeError(err));
  } finally {
    addBtn.disabled = false;
  }

  render();
}

// 7. Load a transaction into the form for editing.
function startEdit(id) {
  const t = transactions.find((item) => item.id === id);

  if (!t) return;

  editingId = id;
  amountInput.value = t.amount;
  typeInput.value = t.type;
  categoryInput.value = t.category;
  noteInput.value = t.note || "";
  dateInput.value = t.date;

  addBtn.textContent = "Save changes";
  cancelBtn.style.display = "block";

  render();

  amountInput.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });

  amountInput.focus();
}

// 8. Delete a transaction.
async function deleteTransaction(id) {
  try {
    await request("/transactions/" + id, {
      method: "DELETE",
    });

    if (editingId === id) {
      exitEditMode();
    }

    transactions = transactions.filter((t) => t.id !== id);
    showStatus("");
  } catch (err) {
    showStatus(describeError(err));
  }

  render();
}

// 9. Set the monthly budget limit (saved on the server).
async function setBudget() {
  const value = parseFloat(budgetInput.value);

  if (isNaN(value) || value <= 0) {
    alert("Please enter a monthly limit greater than 0.");
    return;
  }

  budgetBtn.disabled = true;

  try {
    const saved = await request("/budget", {
      method: "PUT",
      body: JSON.stringify({
        month: getCurrentMonthKey(),
        limit: value,
      }),
    });

    monthlyBudget = saved.limit;
    showStatus("");
  } catch (err) {
    showStatus(describeError(err));
  } finally {
    budgetBtn.disabled = false;
  }

  render();
}

// 9b. Read an M-Pesa message and fill the form with the result.
async function fillFromMpesa() {
  const message = mpesaText.value.trim();

  if (!message) {
    alert("Paste an M-Pesa message first.");
    return;
  }

  mpesaBtn.disabled = true;

  try {
    const draft = await request("/transactions/parse", {
      method: "POST",
      body: JSON.stringify({
        message: message,
      }),
    });

    exitEditMode();

    amountInput.value = draft.amount;
    typeInput.value = draft.type;
    categoryInput.value = draft.category;
    noteInput.value = draft.note;
    dateInput.value = draft.date;
    mpesaText.value = "";

    showStatus("");
    render();

    amountInput.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    amountInput.focus();
  } catch (err) {
    showStatus(describeError(err));
  } finally {
    mpesaBtn.disabled = false;
  }
}

// 10. This month's income, expenses and balance.
function renderMonthlySummary() {
  const monthKey = getCurrentMonthKey();

  monthLabelEl.textContent = getMonthLabel();

  let income = 0;
  let expenses = 0;

  transactions.forEach((t) => {
    if (!t.date || !t.date.startsWith(monthKey)) return;

    if (t.type === "income") {
      income += t.amount;
    } else if (t.type === "expense") {
      expenses += t.amount;
    }
  });

  const balance = income - expenses;

  monthlyIncomeEl.textContent = formatCurrency(income);
  monthlyExpensesEl.textContent = formatCurrency(expenses);
  monthlyBalanceEl.textContent = formatCurrency(balance);

  monthlyBalanceEl.parentElement.classList.toggle(
    "positive",
    balance >= 0
  );

  monthlyBalanceEl.parentElement.classList.toggle(
    "negative",
    balance < 0
  );
}

// 11. Show spending against the monthly limit using a donut chart.
function renderBudget() {
  if (monthlyBudget <= 0) {
    budgetStatus.textContent = "No limit set yet. Enter one above.";
    budgetStatus.className = "";

    budgetPercent.textContent = "0%";

    budgetChart.className = "budget-chart";
   budgetChart.style.background =
  "conic-gradient(var(--chart-track) 0% 100%)";
    budgetChart.setAttribute(
      "aria-label",
      "No monthly budget has been set"
    );

    return;
  }

  const monthKey = getCurrentMonthKey();

  let spent = 0;

  transactions.forEach((t) => {
    if (
      t.type === "expense" &&
      t.date &&
      t.date.startsWith(monthKey)
    ) {
      spent += t.amount;
    }
  });

  const ratio = spent / monthlyBudget;
  const left = monthlyBudget - spent;
  const percentage = Math.round(ratio * 100);

  const state =
    ratio > 1 ? "over" : ratio >= 0.8 ? "warn" : "ok";

  const chartPercentage = Math.min(100, Math.max(0, ratio * 100));

  const spentColor = state === "over"
    ? "#D9534F"
    : state === "warn"
      ? "#E5A443"
      : "#2878B5";

  budgetPercent.textContent = percentage + "%";

  budgetChart.className = "budget-chart " + state;

  budgetChart.style.background =
  `conic-gradient(${spentColor} 0% ${chartPercentage}%, var(--chart-track) ${chartPercentage}% 100%)`;

  budgetChart.setAttribute(
    "aria-label",
    `${percentage}% of the monthly budget used`
  );

  if (left >= 0) {
    budgetStatus.textContent =
      `Spent ${formatNumber(spent)} of ${formatNumber(monthlyBudget)} KES this month · ${formatNumber(left)} KES left (${percentage}%).`;
  } else {
    budgetStatus.textContent =
      `Over budget by ${formatNumber(-left)} KES! Spent ${formatNumber(spent)} of ${formatNumber(monthlyBudget)} KES this month.`;
  }

  budgetStatus.className = state;
}

// 12. Spending by category using a pie chart.
function renderBreakdown() {
  breakdownList.innerHTML = "";

  const totals = {};

  transactions.forEach((t) => {
    if (t.type !== "expense") return;

    const key = String(t.category || "Uncategorized")
      .trim()
      .toLowerCase();

    if (!key) return;

    totals[key] = (totals[key] || 0) + Number(t.amount || 0);
  });

  const entries = Object.entries(totals)
    .filter(([, amount]) => amount > 0)
    .sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    categoryTotal.textContent = "KES 0";

    categoryChart.style.background =
  "conic-gradient(var(--chart-track) 0% 100%)";

    categoryChart.setAttribute(
      "aria-label",
      "No expense records available"
    );

    const empty = document.createElement("li");
    empty.className = "bd-empty";
    empty.textContent = "No expenses yet.";

    breakdownList.appendChild(empty);
    return;
  }

  const totalSpent = entries.reduce(
    (sum, entry) => sum + entry[1],
    0
  );

  categoryTotal.textContent = formatCurrency(totalSpent);

  let currentPercentage = 0;

  const segments = [];

  entries.forEach(([name, amount], index) => {
    const raw = (amount / totalSpent) * 100;
    const start = currentPercentage;
    const end = currentPercentage + raw;

    const color = CHART_COLORS[index % CHART_COLORS.length];

    segments.push(
      `${color} ${start}% ${end}%`
    );

    currentPercentage = end;

    const pct = Math.round(raw);
    const pctText = raw < 1 ? "<1%" : pct + "%";

    const title =
      name.charAt(0).toUpperCase() + name.slice(1);

    const li = document.createElement("li");
    li.className = "bd-item";

    const swatch = document.createElement("span");
    swatch.className = "bd-swatch";
    swatch.style.backgroundColor = color;
    swatch.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.className = "bd-label";
    label.textContent = title;

    const amountText = document.createElement("span");
    amountText.className = "bd-amount";
    amountText.textContent = formatCurrency(amount);

    const percentageText = document.createElement("span");
    percentageText.className = "bd-percentage";
    percentageText.textContent = pctText;

    li.appendChild(swatch);
    li.appendChild(label);
    li.appendChild(amountText);
    li.appendChild(percentageText);

    breakdownList.appendChild(li);
  });

  categoryChart.style.background =
    `conic-gradient(${segments.join(", ")})`;

  categoryChart.setAttribute(
    "aria-label",
    `Expense distribution across ${entries.length} categories`
  );
}

// 13. Suggest categories you have already used, plus a few common ones.
function renderCategorySuggestions() {
  categoryList.innerHTML = "";

  const defaults = [
    "Food",
    "Transport",
    "Airtime/Data",
    "Rent/Hostel",
    "Books/Stationery",
    "Fees",
    "Entertainment",
    "Other",
  ];

  const all = [
    ...transactions.map((t) => t.category),
    ...defaults,
  ];

  const seen = new Set();

  all.forEach((value) => {
    const name = String(value || "").trim();
    const key = name.toLowerCase();

    if (name === "" || seen.has(key)) return;

    seen.add(key);

    const option = document.createElement("option");
    option.value = name;

    categoryList.appendChild(option);
  });
}

// 14. Draw the list and the totals on the page.
function render() {
  list.innerHTML = "";

  let income = 0;
  let expenses = 0;

  if (transactions.length === 0) {
    const empty = document.createElement("li");

    empty.className = "empty";
    empty.textContent =
      "No transactions yet. Add your first one above.";

    list.appendChild(empty);
  }

  const sorted = [...transactions].sort(
    (a, b) => b.date.localeCompare(a.date) || b.id - a.id
  );

  sorted.forEach((t) => {
    if (t.type === "income") {
      income += t.amount;
    } else {
      expenses += t.amount;
    }

    const li = document.createElement("li");

    li.classList.add(
      t.type === "income" ? "tx-income" : "tx-expense"
    );

    if (t.id === editingId) {
      li.classList.add("editing");
    }

    const sign = t.type === "income" ? "+" : "-";
    const noteText = t.note ? ` · ${t.note}` : "";

    const text = document.createElement("span");

    text.textContent =
      `${t.date} · ${t.category}${noteText} · ${sign}${formatNumber(t.amount)} KES`;

    const actions = document.createElement("div");
    actions.className = "actions";

    const editBtn = document.createElement("button");

    editBtn.textContent = "Edit";
    editBtn.className = "edit-btn";

    editBtn.addEventListener("click", () => {
      startEdit(t.id);
    });

    const delBtn = document.createElement("button");

    delBtn.textContent = "Delete";

    delBtn.addEventListener("click", () => {
      deleteTransaction(t.id);
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    li.appendChild(text);
    li.appendChild(actions);

    list.appendChild(li);
  });

  const balance = income - expenses;

  incomeEl.textContent = formatNumber(income);
  expensesEl.textContent = formatNumber(expenses);
  balanceEl.textContent = formatNumber(balance);

  balanceEl.classList.toggle("positive", balance >= 0);
  balanceEl.classList.toggle("negative", balance < 0);

  renderMonthlySummary();
  renderBreakdown();
  renderBudget();
  renderCategorySuggestions();
}

// 15. Connect the buttons, draw the page, then load data from the server.
transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTransaction();
});

cancelBtn.addEventListener("click", () => {
  exitEditMode();
  render();
});

budgetBtn.addEventListener("click", setBudget);
mpesaBtn.addEventListener("click", fillFromMpesa);
logoutBtn.addEventListener("click", logout);

if (!dateInput.value) {
  dateInput.value = getTodayISODate();
}

// Load the signed-in user's own transactions and budget.
loadAccount();
loadTransactions();
loadBudget();

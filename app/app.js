/* BudgetNest app state and logic.
   Loads the sample household from data.js, keeps every change in
   localStorage, and computes the month's figures from the live data —
   so an added transaction or a paid bill shows up everywhere at once. */

var STORE_KEY = "budgetnest.v1";

function deepCopy(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadState() {
  try {
    var saved = localStorage.getItem(STORE_KEY);
    if (saved) {
      var parsed = JSON.parse(saved);
      if (parsed && parsed.transactions && parsed.categories) return parsed;
    }
  } catch (e) { /* a broken store falls back to the sample data */ }
  return deepCopy(BUDGET_DATA);
}

function saveState() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked: keep going in memory */ }
}

var state = loadState();

function money(amount, decimals) {
  var n = Number(amount) || 0;
  var d = decimals === undefined ? 2 : decimals;
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}

function categoryById(id) {
  for (var i = 0; i < state.categories.length; i++) {
    if (state.categories[i].id === id) return state.categories[i];
  }
  return null;
}

function categoryName(id) {
  if (id === "income") return "Income";
  var cat = categoryById(id);
  return cat ? cat.name : id;
}

function totalIncome() {
  return state.transactions.reduce(function (s, t) { return t.type === "income" ? s + t.amount : s; }, 0);
}

function totalSpent() {
  return state.transactions.reduce(function (s, t) { return t.type === "expense" ? s + t.amount : s; }, 0);
}

function totalTransferred() {
  return state.transactions.reduce(function (s, t) { return t.type === "transfer" ? s + t.amount : s; }, 0);
}

function spentByCategory(id) {
  return state.transactions.reduce(function (s, t) {
    return t.type === "expense" && t.category === id ? s + t.amount : s;
  }, 0);
}

function plannedTotal() {
  return state.categories.reduce(function (s, c) { return s + c.planned; }, 0);
}

function upcomingBills() {
  return state.bills.filter(function (b) { return !b.paid; });
}

function unpaidBillsTotal() {
  return upcomingBills().reduce(function (s, b) { return s + b.amount; }, 0);
}

function goalsTotalSaved() {
  return state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
}

function goalsTotalTarget() {
  return state.goals.reduce(function (s, g) { return s + g.target; }, 0);
}

function nextId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
}

function addTransaction(tx) {
  tx.id = nextId("t");
  state.transactions.push(tx);
  state.transactions.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  saveState();
}

function updateTransaction(id, patch) {
  for (var i = 0; i < state.transactions.length; i++) {
    if (state.transactions[i].id === id) {
      for (var key in patch) state.transactions[i][key] = patch[key];
      saveState();
      return true;
    }
  }
  return false;
}

function deleteTransaction(id) {
  state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
  saveState();
}

function setBudget(id, planned) {
  var cat = categoryById(id);
  if (!cat) return false;
  cat.planned = Math.max(0, Number(planned) || 0);
  saveState();
  return true;
}

function markBillPaid(id, paid) {
  for (var i = 0; i < state.bills.length; i++) {
    if (state.bills[i].id === id) {
      state.bills[i].paid = paid;
      saveState();
      return true;
    }
  }
  return false;
}

function addBill(bill) {
  bill.id = nextId("b");
  bill.paid = false;
  state.bills.push(bill);
  state.bills.sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  saveState();
}

function addToGoal(id, amount) {
  for (var i = 0; i < state.goals.length; i++) {
    if (state.goals[i].id === id) {
      state.goals[i].saved = Math.min(state.goals[i].target, state.goals[i].saved + amount);
      saveState();
      return true;
    }
  }
  return false;
}

function addGoal(goal) {
  goal.id = nextId("g");
  goal.saved = Number(goal.saved) || 0;
  goal.target = Number(goal.target) || 1;
  state.goals.push(goal);
  saveState();
}

function resetToSample() {
  state = deepCopy(BUDGET_DATA);
  saveState();
}

function formatDate(iso) {
  var parts = iso.split("-");
  var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[Number(parts[1]) - 1] + " " + Number(parts[2]);
}

function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

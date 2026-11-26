/* BudgetNest router — hash routes and every view.
   Routes: #/ dashboard, #/transactions, #/budgets, #/bills,
   #/goals, #/reports. Each view is a function returning HTML;
   every button and form on it does what it says. */

var editingId = null;
var txFilter = "all";
var txSearch = "";

var ROUTES = [
  { path: "#/", label: "Dashboard" },
  { path: "#/transactions", label: "Transactions" },
  { path: "#/budgets", label: "Budgets" },
  { path: "#/bills", label: "Bills" },
  { path: "#/goals", label: "Goals" },
  { path: "#/reports", label: "Reports" }
];

function navHtml(active) {
  return ROUTES.map(function (r) {
    return '<a href="' + r.path + '" class="nav-link' + (r.path === active ? ' active' : '') + '">' + r.label + '</a>';
  }).join("");
}

function budgetBar(cat) {
  var spent = spentByCategory(cat.id);
  var pct = cat.planned > 0 ? Math.min(100, (spent / cat.planned) * 100) : 0;
  var over = spent > cat.planned;
  return '<div class="budget-row">' +
    '<div class="budget-head"><span class="budget-name"><span class="dot" style="background:' + cat.color + '"></span>' + escapeHtml(cat.name) + '</span>' +
    '<span class="budget-figures">' + money(spent) + ' of ' + money(cat.planned) + '</span></div>' +
    '<div class="bar"><div class="bar-fill' + (over ? ' over' : '') + '" style="width:' + pct.toFixed(1) + '%"></div></div>' +
    '<div class="budget-sub">' + (over ? '<span class="warn">Over by ' + money(spent - cat.planned) + '</span>' : money(cat.planned - spent) + ' left') + ' · ' + escapeHtml(cat.note) + '</div>' +
    '</div>';
}

function viewDashboard() {
  var income = totalIncome(), spent = totalSpent(), saved = totalTransferred();
  var remaining = income - spent - saved;
  var rate = income > 0 ? Math.round(((income - spent) / income) * 100) : 0;
  var segments = state.categories.filter(function (c) { return c.id !== "savings"; })
    .map(function (c) { return { label: c.name, value: spentByCategory(c.id), color: c.color }; })
    .filter(function (s) { return s.value > 0; })
    .sort(function (a, b) { return b.value - a.value; });
  var recent = state.transactions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 6);
  var bills = upcomingBills();
  var history = state.monthlyHistory.map(function (m) { return m.spending; });

  var cards = '<section class="cards">' +
    card("Income in November", money(income), "3 paydays · salaries + tutoring") +
    card("Spent so far", money(spent), "43 transactions · " + money(spent / 26, 0) + " a day on average") +
    card("Left to spend", money(remaining), "after spending and savings") +
    card("Saved this month", money(saved), rate + "% of income kept · " + money(goalsTotalSaved()) + " saved across goals") +
    '</section>';

  var donut = '<section class="panel"><h2>Where the money went</h2>' +
    '<div class="donut-stack"><div class="donut-wrap">' + donutChart(segments, 170, 28) + '</div>' +
    '<ul class="legend cols2">' + segments.map(function (s) {
      return '<li><span class="dot" style="background:' + s.color + '"></span>' + escapeHtml(s.label) +
        '<strong>' + money(s.value) + '</strong></li>';
    }).join("") + '</ul></div></section>';

  var budgets = '<section class="panel"><h2>Budgets at a glance</h2>' +
    state.categories.slice(0, 5).map(budgetBar).join("") +
    '<p class="more-link"><a href="#/budgets">See all budgets &rarr;</a></p></section>';

  var billsHtml = '<section class="panel"><h2>Bills still to pay</h2>' +
    (bills.length ? '<ul class="bill-list">' + bills.map(function (b) {
      return '<li><span>' + escapeHtml(b.name) + '</span><span>due ' + formatDate(b.due) + ' · <strong>' + money(b.amount) + '</strong></span></li>';
    }).join("") + '</ul><p class="more-link"><a href="#/bills">All bills &rarr;</a></p>' :
    '<p class="ok">Every bill this month is paid. Nice work.</p>') + '</section>';

  var goals = '<section class="panel"><h2>Savings goals</h2>' +
    state.goals.slice(0, 2).map(goalCard).join("") +
    '<p class="more-link"><a href="#/goals">All goals &rarr;</a></p></section>';

  var recentHtml = '<section class="panel wide"><h2>Recent transactions</h2>' + txTable(recent, true) +
    '<p class="more-link"><a href="#/transactions">All transactions &rarr;</a></p></section>';

  var trend = '<section class="panel"><h2>Spending trend</h2>' + sparkline(history, 260, 56) +
    '<p class="muted">Monthly spending, Jun – Nov 2026. November is on track to be the lightest month yet.</p></section>';

  return '<h1>Good evening, Hart family</h1>' +
    '<p class="lede">November 2026 · ' + escapeHtml(state.household.members) + ' · here is where the household budget stands with four days left in the month.</p>' +
    cards +
    '<div class="grid">' + donut + budgets + '</div>' +
    '<div class="grid">' + billsHtml + goals + '</div>' +
    '<div class="grid">' + trend + recentHtml + '</div>' +
    '<p class="reset-line"><button class="link-btn" data-action="reset">Reset to the sample household</button> — undoes every change you made while trying the site.</p>';
}

function card(label, value, sub) {
  return '<div class="stat-card"><div class="stat-label">' + label + '</div><div class="stat-value">' + value + '</div><div class="stat-sub">' + sub + '</div></div>';
}

function txTable(rows, compact) {
  if (!rows.length) return '<p class="muted">No transactions match.</p>';
  var html = '<table class="tx-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th>' + (compact ? '' : '<th></th>') + '</tr></thead><tbody>';
  rows.forEach(function (t) {
    var sign = t.type === "income" ? "+" : "−";
    var cls = t.type === "income" ? "in" : (t.type === "transfer" ? "tr" : "out");
    if (editingId === t.id && !compact) {
      html += '<tr class="edit-row"><td colspan="5"><form data-edit-form="' + t.id + '" class="inline-form">' +
        '<input type="date" name="date" value="' + t.date + '" required>' +
        '<input type="text" name="merchant" value="' + escapeHtml(t.merchant) + '" required>' +
        '<select name="category">' + categoryOptions(t.category) + '</select>' +
        '<select name="type"><option value="expense"' + (t.type === "expense" ? " selected" : "") + '>Expense</option>' +
        '<option value="income"' + (t.type === "income" ? " selected" : "") + '>Income</option>' +
        '<option value="transfer"' + (t.type === "transfer" ? " selected" : "") + '>Transfer</option></select>' +
        '<input type="number" name="amount" step="0.01" min="0" value="' + t.amount + '" required>' +
        '<button type="submit" class="btn small">Save</button> ' +
        '<button type="button" class="btn small ghost" data-action="cancel-edit">Cancel</button></form></td></tr>';
    } else {
      html += '<tr><td>' + formatDate(t.date) + '</td><td>' + escapeHtml(t.merchant) + '</td><td>' +
        escapeHtml(categoryName(t.category)) + '</td><td class="num ' + cls + '">' + sign + money(t.amount) + '</td>' +
        (compact ? '' : '<td class="row-actions"><button class="link-btn" data-action="edit-tx" data-id="' + t.id + '">Edit</button> ' +
        '<button class="link-btn danger" data-action="delete-tx" data-id="' + t.id + '">Delete</button></td>') + '</tr>';
    }
  });
  return html + '</tbody></table>';
}

function categoryOptions(selected) {
  var opts = state.categories.map(function (c) {
    return '<option value="' + c.id + '"' + (c.id === selected ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
  }).join("");
  if (selected === "income") opts = '<option value="income" selected>Income</option>' + opts;
  return opts;
}

function viewTransactions() {
  var rows = state.transactions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  if (txFilter !== "all") rows = rows.filter(function (t) { return t.category === txFilter; });
  if (txSearch) {
    var q = txSearch.toLowerCase();
    rows = rows.filter(function (t) { return t.merchant.toLowerCase().indexOf(q) !== -1; });
  }
  var filterOpts = '<option value="all">All categories</option>' + state.categories.map(function (c) {
    return '<option value="' + c.id + '"' + (txFilter === c.id ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
  }).join("");

  return '<h1>Transactions</h1>' +
    '<p class="lede">Every dollar in and out for November 2026 — ' + state.transactions.length + ' entries. Add one, fix one, or remove one; the dashboard, budgets and reports update at once.</p>' +
    '<section class="panel"><h2>Add a transaction</h2>' +
    '<form data-add-tx class="form-grid">' +
    '<label>Date<input type="date" name="date" value="2026-11-26" required></label>' +
    '<label>What<input type="text" name="merchant" placeholder="e.g. GreenMart supermarket" required></label>' +
    '<label>Category<select name="category">' + categoryOptions("groceries") + '</select></label>' +
    '<label>Type<select name="type"><option value="expense">Expense</option><option value="income">Income</option><option value="transfer">Transfer to savings</option></select></label>' +
    '<label>Amount ($)<input type="number" name="amount" step="0.01" min="0.01" placeholder="0.00" required></label>' +
    '<button type="submit" class="btn">Add transaction</button></form></section>' +
    '<section class="panel"><div class="filter-row">' +
    '<label>Filter <select data-tx-filter>' + filterOpts + '</select></label>' +
    '<label>Search <input type="search" data-tx-search placeholder="Search what it was…" value="' + escapeHtml(txSearch) + '"></label>' +
    '<span class="muted">' + rows.length + ' shown · spent ' + money(rows.reduce(function (s, t) { return t.type === "expense" ? s + t.amount : s; }, 0)) + '</span>' +
    '</div>' + txTable(rows, false) + '</section>';
}

function viewBudgets() {
  var planned = plannedTotal();
  var spent = totalSpent() + totalTransferred();
  return '<h1>Budgets</h1>' +
    '<p class="lede">Envelope budgets for November 2026. Planned ' + money(planned) + ' against ' + money(totalIncome()) + ' income — ' +
    money(totalIncome() - planned) + ' stays unassigned as breathing room. Change any envelope and the bars move.</p>' +
    '<section class="panel"><h2>Every envelope</h2>' +
    state.categories.map(function (cat) {
      var s = spentByCategory(cat.id);
      var pct = cat.planned > 0 ? Math.min(100, (s / cat.planned) * 100) : 0;
      var over = s > cat.planned;
      return '<div class="budget-row big"><div class="budget-head"><span class="budget-name"><span class="dot" style="background:' + cat.color + '"></span>' +
        escapeHtml(cat.name) + '</span><span class="budget-figures">' + money(s) + ' of ' + money(cat.planned) + '</span></div>' +
        '<div class="bar"><div class="bar-fill' + (over ? ' over' : '') + '" style="width:' + pct.toFixed(1) + '%"></div></div>' +
        '<div class="budget-sub">' + (over ? '<span class="warn">Over budget by ' + money(s - cat.planned) + ' — move money from another envelope or trim next week.</span>' :
        money(cat.planned - s) + ' left · ' + pct.toFixed(0) + '% used') + ' · ' + escapeHtml(cat.note) + '</div>' +
        '<form data-set-budget="' + cat.id + '" class="inline-form"><label>Monthly budget $<input type="number" name="planned" step="10" min="0" value="' + cat.planned + '"></label>' +
        '<button type="submit" class="btn small">Update budget</button></form></div>';
    }).join("") + '</section>' +
    '<section class="panel"><h2>The 50 / 30 / 20 check</h2><p>Needs (housing, groceries, utilities, transport, health) come to ' +
    money(["housing", "groceries", "utilities", "transport", "health"].reduce(function (s, id) { return s + spentByCategory(id); }, 0)) +
    ' — about ' + Math.round((["housing", "groceries", "utilities", "transport", "health"].reduce(function (s, id) { return s + spentByCategory(id); }, 0) / totalIncome()) * 100) +
    '% of income. Savings are running at ' + Math.round((totalTransferred() / totalIncome()) * 100) + '% of income, close to the 20% target. ' +
    'Groceries are the one envelope over budget this month, by ' + money(spentByCategory("groceries") - categoryById("groceries").planned) + ' — the bulk Costco shop on Nov 16 is the reason.</p></section>';
}

function viewBills() {
  var unpaid = upcomingBills();
  return '<h1>Bills</h1>' +
    '<p class="lede">Recurring household bills for November 2026. ' + state.bills.filter(function (b) { return b.paid; }).length + ' of ' + state.bills.length +
    ' paid · ' + money(unpaidBillsTotal()) + ' still to go out before the month ends.</p>' +
    '<section class="panel"><h2>November bills</h2><ul class="bill-list detailed">' +
    state.bills.map(function (b) {
      return '<li class="' + (b.paid ? 'paid' : 'due') + '"><div><strong>' + escapeHtml(b.name) + '</strong><span class="muted"> · due ' + formatDate(b.due) + ' · ' + escapeHtml(b.recurring) + '</span></div>' +
        '<div class="bill-right"><strong>' + money(b.amount) + '</strong> ' +
        (b.paid ? '<span class="tag ok">Paid</span> <button class="link-btn" data-action="unpay-bill" data-id="' + b.id + '">Undo</button>'
          : '<span class="tag due">Due</span> <button class="btn small" data-action="pay-bill" data-id="' + b.id + '">Mark paid</button>') +
        '</div></li>';
    }).join("") + '</ul></section>' +
    '<section class="panel"><h2>Add a bill</h2>' +
    '<form data-add-bill class="form-grid">' +
    '<label>Bill name<input type="text" name="name" placeholder="e.g. Car insurance" required></label>' +
    '<label>Amount ($)<input type="number" name="amount" step="0.01" min="0.01" placeholder="0.00" required></label>' +
    '<label>Due date<input type="date" name="due" value="2026-11-29" required></label>' +
    '<label>Repeats<select name="recurring"><option>Monthly</option><option>Quarterly</option><option>Yearly</option><option>One-off</option></select></label>' +
    '<button type="submit" class="btn">Add bill</button></form></section>';
}

function goalCard(g) {
  var pct = Math.min(100, (g.saved / g.target) * 100);
  return '<div class="goal-card"><div class="goal-head"><strong>' + escapeHtml(g.name) + '</strong><span>' + money(g.saved) + ' of ' + money(g.target) + '</span></div>' +
    '<div class="bar"><div class="bar-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
    '<div class="goal-sub">' + pct.toFixed(0) + '% there · ' + money(g.target - g.saved) + ' to go</div>' +
    '<p class="muted">' + escapeHtml(g.note) + '</p>' +
    '<div class="goal-actions"><button class="btn small" data-action="add-goal" data-id="' + g.id + '" data-amount="25">+ $25</button>' +
    '<button class="btn small" data-action="add-goal" data-id="' + g.id + '" data-amount="50">+ $50</button>' +
    '<button class="btn small" data-action="add-goal" data-id="' + g.id + '" data-amount="100">+ $100</button>' +
    '<form data-goal-amount="' + g.id + '" class="inline-form"><input type="number" name="amount" step="1" min="1" placeholder="Other amount" aria-label="Other amount"><button type="submit" class="btn small ghost">Add</button></form>' +
    '</div></div>';
}

function viewGoals() {
  var saved = goalsTotalSaved(), target = goalsTotalTarget();
  return '<h1>Savings goals</h1>' +
    '<p class="lede">' + money(saved) + ' saved toward ' + money(target) + ' across ' + state.goals.length +
    ' goals — ' + Math.round((saved / target) * 100) + '% of the way there. Small, regular top-ups beat big rare ones.</p>' +
    '<section class="panel goals-grid">' + state.goals.map(goalCard).join("") + '</section>' +
    '<section class="panel"><h2>Start a new goal</h2>' +
    '<form data-add-goal class="form-grid">' +
    '<label>Goal name<input type="text" name="name" placeholder="e.g. Christmas fund" required></label>' +
    '<label>Target ($)<input type="number" name="target" step="10" min="1" placeholder="1000" required></label>' +
    '<label>Already saved ($)<input type="number" name="saved" step="10" min="0" value="0"></label>' +
    '<label>Why it matters<input type="text" name="note" placeholder="e.g. Presents without the January panic"></label>' +
    '<button type="submit" class="btn">Add goal</button></form></section>';
}

function viewReports() {
  var history = state.monthlyHistory;
  var segments = state.categories.filter(function (c) { return c.id !== "savings"; })
    .map(function (c) { return { label: c.name, value: spentByCategory(c.id), color: c.color }; })
    .filter(function (s) { return s.value > 0; })
    .sort(function (a, b) { return b.value - a.value; });
  var top = segments.slice(0, 3);
  var avgSpend = history.slice(0, 5).reduce(function (s, m) { return s + m.spending; }, 0) / 5;
  var savingsRate = Math.round(((totalIncome() - totalSpent()) / totalIncome()) * 100);
  var merchants = {};
  state.transactions.forEach(function (t) {
    if (t.type !== "expense") return;
    merchants[t.merchant] = (merchants[t.merchant] || 0) + t.amount;
  });
  var topMerchants = Object.keys(merchants).map(function (k) { return { name: k, total: merchants[k] }; })
    .sort(function (a, b) { return b.total - a.total; }).slice(0, 5);

  return '<h1>Reports</h1>' +
    '<p class="lede">Six months of the Hart household in numbers — what came in, what went out, and where it went.</p>' +
    '<section class="panel wide"><h2>Income vs spending — Jun to Nov 2026</h2>' +
    groupedBarChart(history.map(function (m) { return { label: m.month, income: m.income, spending: m.spending, partial: m.partial }; }), 760, 300) +
    '<p class="legend-line"><span class="dot" style="background:#2f6f4f"></span> Income &nbsp; <span class="dot" style="background:#c07a2a"></span> Spending &nbsp; · &nbsp; * November is partial (to Nov 26)</p></section>' +
    '<div class="grid"><section class="panel"><h2>November by category</h2>' +
    '<div class="donut-stack"><div class="donut-wrap small">' + donutChart(segments, 200, 30) + '</div>' +
    '<ul class="legend cols2">' + segments.map(function (s) {
      return '<li><span class="dot" style="background:' + s.color + '"></span>' + escapeHtml(s.label) + '<strong>' + money(s.value) + '</strong></li>';
    }).join("") + '</ul></div></section>' +
    '<section class="panel"><h2>What the numbers say</h2><ul class="insights">' +
    '<li><strong>Biggest cost: ' + escapeHtml(top[0].label) + '.</strong> ' + money(top[0].value) + ' in November — ' +
    Math.round((top[0].value / totalSpent()) * 100) + '% of all spending, and it is fixed, so the lever is elsewhere.</li>' +
    '<li><strong>Groceries ran over.</strong> ' + money(spentByCategory("groceries")) + ' against a ' + money(categoryById("groceries").planned) +
    ' budget. The Nov 16 bulk shop (' + money(187.60) + ') should cut next week’s shop, so watch Dec 1–7 before raising the envelope.</li>' +
    '<li><strong>Savings rate ' + savingsRate + '%.</strong> Keeping ' + money(totalIncome() - totalSpent()) + ' of ' + money(totalIncome()) +
    ' income this month — above the 20% rule of thumb once the ' + money(totalTransferred()) + ' of transfers is counted.</li>' +
    '<li><strong>Five-month average spending is ' + money(avgSpend, 0) + '.</strong> November’s ' + money(totalSpent()) +
    ' is below it, mostly because the month is not over yet — expect another ' + money(650) + ' or so before Nov 30.</li>' +
    '<li><strong>Top place you spend: ' + escapeHtml(topMerchants[0].name) + ' (' + money(topMerchants[0].total) + ').</strong> ' +
    'One shop, visited ' + state.transactions.filter(function (t) { return t.merchant === topMerchants[0].name; }).length +
    ' times this month — a weekly list would cut the impulse trips.</li>' +
    '</ul></section></div>' +
    '<section class="panel wide"><h2>Where you spend most</h2><table class="tx-table"><thead><tr><th>Place</th><th class="num">November total</th></tr></thead><tbody>' +
    topMerchants.map(function (m) { return '<tr><td>' + escapeHtml(m.name) + '</td><td class="num">' + money(m.total) + '</td></tr>'; }).join("") +
    '</tbody></table></section>';
}

function render() {
  var hash = location.hash || "#/";
  var route = hash.split("?")[0];
  var view = document.getElementById("view");
  var nav = document.getElementById("main-nav");
  var active = ROUTES.some(function (r) { return r.path === route; }) ? route : "#/";
  nav.innerHTML = navHtml(active);
  if (route === "#/transactions") view.innerHTML = viewTransactions();
  else if (route === "#/budgets") view.innerHTML = viewBudgets();
  else if (route === "#/bills") view.innerHTML = viewBills();
  else if (route === "#/goals") view.innerHTML = viewGoals();
  else if (route === "#/reports") view.innerHTML = viewReports();
  else view.innerHTML = viewDashboard();
  window.scrollTo(0, 0);
}

function bindEvents() {
  var view = document.getElementById("view");

  view.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-action]");
    if (!btn) return;
    var action = btn.getAttribute("data-action");
    var id = btn.getAttribute("data-id");
    if (action === "pay-bill") { markBillPaid(id, true); render(); }
    else if (action === "unpay-bill") { markBillPaid(id, false); render(); }
    else if (action === "add-goal") { addToGoal(id, Number(btn.getAttribute("data-amount"))); render(); }
    else if (action === "delete-tx") {
      if (window.confirm("Delete this transaction?")) { deleteTransaction(id); render(); }
    } else if (action === "edit-tx") { editingId = id; render(); }
    else if (action === "cancel-edit") { editingId = null; render(); }
    else if (action === "reset") {
      if (window.confirm("Reset everything back to the sample Hart household?")) { resetToSample(); editingId = null; render(); }
    }
  });

  view.addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    var data = new FormData(form);
    if (form.hasAttribute("data-add-tx")) {
      addTransaction({
        date: data.get("date"), merchant: String(data.get("merchant")).trim(),
        category: data.get("category"), type: data.get("type"),
        amount: Math.round(Number(data.get("amount")) * 100) / 100
      });
      editingId = null;
      location.hash = "#/transactions";
      render();
    } else if (form.hasAttribute("data-edit-form")) {
      updateTransaction(form.getAttribute("data-edit-form"), {
        date: data.get("date"), merchant: String(data.get("merchant")).trim(),
        category: data.get("category"), type: data.get("type"),
        amount: Math.round(Number(data.get("amount")) * 100) / 100
      });
      editingId = null;
      render();
    } else if (form.hasAttribute("data-set-budget")) {
      setBudget(form.getAttribute("data-set-budget"), Number(data.get("planned")));
      render();
    } else if (form.hasAttribute("data-add-bill")) {
      addBill({
        name: String(data.get("name")).trim(), amount: Math.round(Number(data.get("amount")) * 100) / 100,
        due: data.get("due"), recurring: data.get("recurring")
      });
      render();
    } else if (form.hasAttribute("data-goal-amount")) {
      var amount = Number(data.get("amount"));
      if (amount > 0) addToGoal(form.getAttribute("data-goal-amount"), amount);
      render();
    } else if (form.hasAttribute("data-add-goal")) {
      addGoal({
        name: String(data.get("name")).trim(), target: Number(data.get("target")),
        saved: Number(data.get("saved")) || 0, note: String(data.get("note") || "").trim() || "A new goal for the household."
      });
      render();
    }
  });

  view.addEventListener("change", function (e) {
    if (e.target.hasAttribute("data-tx-filter")) { txFilter = e.target.value; render(); }
  });
  view.addEventListener("input", function (e) {
    if (e.target.hasAttribute("data-tx-search")) {
      txSearch = e.target.value;
      var rows = state.transactions.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
      if (txFilter !== "all") rows = rows.filter(function (t) { return t.category === txFilter; });
      var q = txSearch.toLowerCase();
      if (q) rows = rows.filter(function (t) { return t.merchant.toLowerCase().indexOf(q) !== -1; });
      var table = view.querySelector(".tx-table");
      var holder = view.querySelector(".panel:last-child");
      if (table) table.outerHTML = txTable(rows, false);
    }
  });

  window.addEventListener("hashchange", render);
}

document.addEventListener("DOMContentLoaded", function () {
  bindEvents();
  render();
});

/* BudgetNest sample household data.
   The Hart family — two parents, two children — November 2026.
   Everything here is editable inside the site; edits are kept in
   localStorage, so this file stays the reset-to-sample starting point. */

var BUDGET_DATA = {
  household: {
    name: "The Hart Family",
    members: "Maya & Daniel, plus Lily (9) and Tom (6)",
    month: "November 2026",
    monthShort: "Nov 2026",
    currency: "$"
  },

  incomeSources: [
    { label: "Salary — Maya (nurse)", amount: 3850 },
    { label: "Salary — Daniel (teacher)", amount: 2700 },
    { label: "Weekend tutoring", amount: 300 }
  ],

  categories: [
    { id: "housing", name: "Housing", planned: 1850, color: "#2f6f4f", note: "Rent, home insurance, small repairs" },
    { id: "groceries", name: "Groceries", planned: 720, color: "#7a9e3f", note: "Weekly shop, market, bulk buys" },
    { id: "utilities", name: "Utilities", planned: 400, color: "#3f7d8c", note: "Electric, water, internet, phones" },
    { id: "transport", name: "Transport", planned: 420, color: "#c07a2a", note: "Fuel, bus passes, parking" },
    { id: "dining", name: "Dining Out", planned: 240, color: "#b04a5a", note: "Takeaway, cafés, family meals out" },
    { id: "entertainment", name: "Entertainment", planned: 180, color: "#6b5b95", note: "Streaming, cinema, games" },
    { id: "health", name: "Health & Pharmacy", planned: 260, color: "#4a7a96", note: "Pharmacy, dentist, vitamins" },
    { id: "education", name: "Education", planned: 320, color: "#8c6d3f", note: "Tutoring, school supplies, courses" },
    { id: "clothing", name: "Clothing", planned: 150, color: "#96705a", note: "Shoes, seasonal clothes" },
    { id: "savings", name: "Savings", planned: 900, color: "#2f6f4f", note: "Automatic transfers to goals" },
    { id: "misc", name: "Miscellaneous", planned: 200, color: "#8a8a7a", note: "Gifts, hardware, odds and ends" }
  ],

  transactions: [
    { id: "t01", date: "2026-11-01", merchant: "Salary — Maya (nurse)", category: "income", amount: 3850, type: "income" },
    { id: "t02", date: "2026-11-01", merchant: "Salary — Daniel (teacher)", category: "income", amount: 2700, type: "income" },
    { id: "t03", date: "2026-11-01", merchant: "Rent — 14 Willow Lane", category: "housing", amount: 1850, type: "expense" },
    { id: "t04", date: "2026-11-01", merchant: "Bus passes (family)", category: "transport", amount: 96, type: "expense" },
    { id: "t05", date: "2026-11-01", merchant: "Savings transfer — goals", category: "savings", amount: 450, type: "transfer" },
    { id: "t06", date: "2026-11-02", merchant: "GreenMart supermarket", category: "groceries", amount: 148.20, type: "expense" },
    { id: "t07", date: "2026-11-03", merchant: "Fuel — Shell station", category: "transport", amount: 48, type: "expense" },
    { id: "t08", date: "2026-11-04", merchant: "Pharmacy — Boots", category: "health", amount: 36.80, type: "expense" },
    { id: "t09", date: "2026-11-05", merchant: "Streaming — films & TV", category: "entertainment", amount: 17.99, type: "expense" },
    { id: "t10", date: "2026-11-06", merchant: "GreenMart supermarket", category: "groceries", amount: 96.45, type: "expense" },
    { id: "t11", date: "2026-11-06", merchant: "Maths tutoring — Lily", category: "education", amount: 80, type: "expense" },
    { id: "t12", date: "2026-11-07", merchant: "Pizza night — takeaway", category: "dining", amount: 42.50, type: "expense" },
    { id: "t13", date: "2026-11-08", merchant: "Hardware store — tap washers", category: "misc", amount: 34.60, type: "expense" },
    { id: "t14", date: "2026-11-08", merchant: "Parking — city centre", category: "transport", amount: 18, type: "expense" },
    { id: "t15", date: "2026-11-09", merchant: "Farmers market", category: "groceries", amount: 54.30, type: "expense" },
    { id: "t16", date: "2026-11-09", merchant: "Kids' shoes — Lily & Tom", category: "clothing", amount: 64.99, type: "expense" },
    { id: "t17", date: "2026-11-10", merchant: "Water bill — City Water", category: "utilities", amount: 68.40, type: "expense" },
    { id: "t18", date: "2026-11-10", merchant: "Fuel — Shell station", category: "transport", amount: 52.50, type: "expense" },
    { id: "t19", date: "2026-11-11", merchant: "School supplies — stationery", category: "education", amount: 46.25, type: "expense" },
    { id: "t20", date: "2026-11-12", merchant: "Dentist — check-up (Daniel)", category: "health", amount: 120, type: "expense" },
    { id: "t21", date: "2026-11-13", merchant: "GreenMart supermarket", category: "groceries", amount: 132.80, type: "expense" },
    { id: "t22", date: "2026-11-14", merchant: "Weekend tutoring income", category: "income", amount: 300, type: "income" },
    { id: "t23", date: "2026-11-14", merchant: "Café — Saturday brunch", category: "dining", amount: 28.75, type: "expense" },
    { id: "t24", date: "2026-11-14", merchant: "Car wash", category: "transport", amount: 12, type: "expense" },
    { id: "t25", date: "2026-11-15", merchant: "Electric bill — City Power", category: "utilities", amount: 142, type: "expense" },
    { id: "t26", date: "2026-11-15", merchant: "Savings transfer — goals", category: "savings", amount: 450, type: "transfer" },
    { id: "t27", date: "2026-11-15", merchant: "Cinema — family film", category: "entertainment", amount: 38, type: "expense" },
    { id: "t28", date: "2026-11-16", merchant: "Costco — bulk groceries", category: "groceries", amount: 187.60, type: "expense" },
    { id: "t29", date: "2026-11-16", merchant: "Online course — Maya", category: "education", amount: 59, type: "expense" },
    { id: "t30", date: "2026-11-17", merchant: "Fuel — Shell station", category: "transport", amount: 46.75, type: "expense" },
    { id: "t31", date: "2026-11-17", merchant: "Winter jacket — Daniel", category: "clothing", amount: 89, type: "expense" },
    { id: "t32", date: "2026-11-18", merchant: "Board game — family night", category: "entertainment", amount: 24.99, type: "expense" },
    { id: "t33", date: "2026-11-19", merchant: "Vitamins & supplements", category: "health", amount: 28.40, type: "expense" },
    { id: "t34", date: "2026-11-19", merchant: "Birthday gift — Grandma", category: "misc", amount: 25, type: "expense" },
    { id: "t35", date: "2026-11-20", merchant: "GreenMart supermarket", category: "groceries", amount: 88.15, type: "expense" },
    { id: "t36", date: "2026-11-20", merchant: "Internet — broadband", category: "utilities", amount: 79, type: "expense" },
    { id: "t37", date: "2026-11-21", merchant: "Takeaway — Friday night", category: "dining", amount: 56.20, type: "expense" },
    { id: "t38", date: "2026-11-21", merchant: "Books — Lily reading list", category: "education", amount: 32.90, type: "expense" },
    { id: "t39", date: "2026-11-22", merchant: "Kids' movie — streaming rental", category: "entertainment", amount: 29.50, type: "expense" },
    { id: "t40", date: "2026-11-23", merchant: "Family dinner out", category: "dining", amount: 84.60, type: "expense" },
    { id: "t41", date: "2026-11-24", merchant: "GreenMart supermarket", category: "groceries", amount: 112.40, type: "expense" },
    { id: "t42", date: "2026-11-24", merchant: "Fuel — Shell station", category: "transport", amount: 49.20, type: "expense" },
    { id: "t43", date: "2026-11-25", merchant: "Mobile phones — family plan", category: "utilities", amount: 96, type: "expense" }
  ],

  bills: [
    { id: "b01", name: "Rent — 14 Willow Lane", amount: 1850, due: "2026-11-01", recurring: "Monthly", paid: true },
    { id: "b02", name: "Streaming — films & TV", amount: 17.99, due: "2026-11-05", recurring: "Monthly", paid: true },
    { id: "b03", name: "Water — City Water", amount: 68.40, due: "2026-11-10", recurring: "Monthly", paid: true },
    { id: "b04", name: "Gym — family membership", amount: 45, due: "2026-11-12", recurring: "Monthly", paid: true },
    { id: "b05", name: "Electric — City Power", amount: 142, due: "2026-11-15", recurring: "Monthly", paid: true },
    { id: "b06", name: "Internet — broadband", amount: 79, due: "2026-11-20", recurring: "Monthly", paid: true },
    { id: "b07", name: "Mobile phones — family plan", amount: 96, due: "2026-11-25", recurring: "Monthly", paid: true },
    { id: "b08", name: "Car insurance", amount: 132, due: "2026-11-28", recurring: "Monthly", paid: false },
    { id: "b09", name: "Home insurance", amount: 88, due: "2026-11-30", recurring: "Monthly", paid: false }
  ],

  goals: [
    { id: "g01", name: "Emergency fund", target: 6000, saved: 4350, note: "Three months of essentials, for the unexpected." },
    { id: "g02", name: "Family holiday — Cornwall", target: 2400, saved: 1150, note: "A week by the sea next summer." },
    { id: "g03", name: "New family car", target: 12000, saved: 3800, note: "Replace the old hatchback before it gives up." },
    { id: "g04", name: "Kids' college fund", target: 25000, saved: 9200, note: "A little every month, for Lily and Tom." }
  ],

  monthlyHistory: [
    { month: "Jun", income: 6400, spending: 5100 },
    { month: "Jul", income: 6550, spending: 4980 },
    { month: "Aug", income: 6700, spending: 5230 },
    { month: "Sep", income: 6850, spending: 4890 },
    { month: "Oct", income: 6850, spending: 5120 },
    { month: "Nov", income: 6850, spending: 4317, partial: true }
  ]
};

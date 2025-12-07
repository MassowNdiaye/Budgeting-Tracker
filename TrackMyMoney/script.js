const modal = document.getElementById("transactionModal");
const modalTitle = document.getElementById("modalTitle");
const closeBtn = document.querySelector(".close");
const form = document.getElementById("transactionForm");

let transactionType = ""; // "income" or "expense this allow me to switch between the two types of transactions"

// Open modal for income
document.getElementById("addIncomeBtn").addEventListener("click", () => {
  transactionType = "income";
  modalTitle.textContent = "Add Income";
  modal.style.display = "flex"; //this shows the modal
});

// Open modal for expense
document.getElementById("addExpenseBtn").addEventListener("click", () => {
  transactionType = "expense";
  modalTitle.textContent = "Add Expense";
  modal.style.display = "flex"; //this shows the modal
});

// Close modal
closeBtn.addEventListener("click", () => (modal.style.display = "none"));
window.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});

// Budget Classes
class Transaction {
  constructor(amount, category, description) {
    this.amount = amount;
    this.category = category;
    this.description = description;
  }
}

class Income extends Transaction {
  constructor(amount, category, description) {
    super(amount, category, description); // Take properties from Transaction
    this.type = "income";
  }
}

class Expense extends Transaction {
  constructor(amount, category, description) {
    super(amount, category, description);
    this.type = "expense";
  }
}

class Budget {
  constructor() {
    this.incomes = [];
    this.expenses = [];
  }

  // How transactions are added to the proper arrays
  add(transaction) {
    if (transaction.type === "income") {
      this.incomes.push(transaction);
    } else {
      this.expenses.push(transaction);
    }
  }

  getTotalIncome() {
    return this.incomes.reduce((total, income) => total + income.amount, 0);
  }
  // .reduce() accumulates values in an array to a single value
  getTotalExpense() {
    return this.expenses.reduce((total, expense) => total + expense.amount, 0);
  }

  getBalance() {
    return this.getTotalIncome() - this.getTotalExpense();
  }
}

const manager = new Budget();

function updateTotalsUI() {
  document.getElementById("totalIncome").textContent =
    `$` + manager.getTotalIncome();
  document.getElementById("totalExpense").textContent =
    `$` + manager.getTotalExpense();
  document.getElementById("budget").textContent = `$` + manager.getBalance();
}

form.addEventListener("submit", (e) => {
  e.preventDefault(); // prevent form to create a page reload

  const amount = parseFloat(document.getElementById("amount").value);
  const category = document.getElementById("category").value;
  const description = document.getElementById("description").value;

  let transaction;

  if (transactionType === "income") {
    transaction = new Income(amount, category, description);
  } else {
    transaction = new Expense(amount, category, description);
  }

  manager.add(transaction); // Add to budget manager

  // Update UI totals
  updateTotalsUI();
  updateTransactionLists();
  updateChart();

  // Close modal
  modal.style.display = "none";

  // Reset form
  form.reset();
});

// Function to update transaction lists in the UI
function updateTransactionLists() {
  const incomeList = document.getElementById("incomeList");
  const expenseList = document.getElementById("expenseList");

  // Empty lists
  incomeList.innerHTML = "";
  expenseList.innerHTML = "";

  manager.incomes.forEach((income) => {
    const li = document.createElement("li");
    li.textContent = `$ ${income.amount} - ${income.category} - ${income.description}`;
    incomeList.appendChild(li);
  });

  // Appending expenses to list
  manager.expenses.forEach((expense) => {
    const li = document.createElement("li");
    li.textContent = `$ ${expense.amount} - ${expense.category} - ${expense.description}`;
    expenseList.appendChild(li);
  });
}

// Optional: Chart.js integration for visualizing budget
const ctx = document.getElementById("budgetChart");

const budgetChart = new Chart(ctx, {
  type: "doughnut",
  data: {
    labels: ["Spent", "Available"],
    datasets: [
      {
        data: [200, 800], // Initial casual data
        backgroundColor: ["#6ce5e8", "#2d8bba"],
        borderWidth: 0,
      },
    ],
  },
  options: {
    responsive: true,
    plugins: {
      legend: {
        position: "bottom",
      },
    },
  },
});

function updateChart() {
  const totalIncome = manager.getTotalIncome(); // number
  const totalExpense = manager.getTotalExpense(); // number

  const available = totalIncome - totalExpense;

  budgetChart.data.datasets[0].data = [
    totalExpense,
    available < 0 ? 0 : available,
  ];

  budgetChart.update();
}

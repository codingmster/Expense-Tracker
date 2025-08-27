const transactions = JSON.parse(localStorage.getItem("transactions")) || [];

  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    signDisplay: "always",
  });

  const list = document.getElementById("transactionList");
  const form = document.getElementById("transactionForm");
  const balance = document.getElementById("balance");
  const income = document.getElementById("income");
  const expense = document.getElementById("expense");
  const dateInput = document.getElementById("date");

  // Default today's date
  dateInput.defaultValue = new Date().toISOString().split("T")[0];

  form.addEventListener("submit", addTransaction);

  function formatCurrency(value) {
    if (value === 0) {
      return formatter.format(0).replace(/^[+-]/, "");
    }
    return formatter.format(value);
  }

  function createItem({ id, name, amount, date, type }) {
    const sign = type === "income" ? 1 : -1;

    const li = document.createElement("li");

    li.innerHTML = `
      <div class="name">
        <h4>${name}</h4>
        <p>${new Date(date).toLocaleDateString()}</p>
      </div>
      <div class="amount ${type}">
        <span>${formatCurrency(amount * sign)}</span>
      </div>
    `;

    li.addEventListener("click", (e) => {
      e.stopPropagation();
      if (confirm("Delete transaction?")) {
        deleteTransaction(id);
      }
    });

    return li;
  }

  function updateTotal() {
    const incomeTotal = transactions
      .filter((trx) => trx.type === "income")
      .reduce((total, trx) => total + trx.amount, 0);

    const expenseTotal = transactions
      .filter((trx) => trx.type === "expense")
      .reduce((total, trx) => total + trx.amount, 0);

    const balanceTotal = incomeTotal - expenseTotal;

    balance.textContent = formatCurrency(balanceTotal).replace(/^\+/, "");
    income.textContent = formatCurrency(incomeTotal);
    expense.textContent = formatCurrency(expenseTotal * -1);
  }

  function renderList() {
    list.innerHTML = "";
    transactions.forEach((transaction) => {
      const li = createItem(transaction);
      list.appendChild(li);
    });
  }

  renderList();
  updateTotal();

  function deleteTransaction(id) {
    const index = transactions.findIndex((trx) => trx.id === id);
    transactions.splice(index, 1);

    saveTransactions();
    renderList();
    updateTotal();
  }

  function addTransaction(e) {
    e.preventDefault();

    const formData = new FormData(form);

    const uniqueId =
      Date.now().toString(36) + Math.random().toString(36).substring(2);

    const newTransaction = {
      id: uniqueId,
      name: formData.get("name"),
      amount: parseFloat(formData.get("amount")),
      date: formData.get("date"), // ✅ store as string
      type: formData.get("type") ? "income" : "expense", // ✅ fixed logic
    };

    if (
      !newTransaction.name ||
      isNaN(newTransaction.amount) ||
      !newTransaction.date
    ) {
      alert("Please fill in all fields correctly.");
      return;
    }

    transactions.push(newTransaction);
    saveTransactions();

    renderList();
    updateTotal();

    // ✅ Reset after storing
    form.reset();
    dateInput.defaultValue = new Date().toISOString().split("T")[0];
  }

  function saveTransactions() {
    // ✅ sort by date string (descending)
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }
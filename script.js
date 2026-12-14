const defaultTransactions = [
    { name: "Food", category: "Food", amount: 500, type: "expense" },
    { name: "Travel", category: "Travel", amount: 300, type: "expense" },
    { name: "Recharge", category: "Recharge", amount: 200, type: "expense" },
    { name: "Shopping", category: "Shopping", amount: 400, type: "expense" }
];

const defaultWalletBalance = 8450;
const API_BASE_URL = "http://127.0.0.1:5000";

let transactions = JSON.parse(localStorage.getItem("transactions")) || [...defaultTransactions];
let walletBalance = Number(localStorage.getItem("walletBalance")) || defaultWalletBalance;
let spendingChartInstance = null;

const categoryIcons = {
    Food: "🍔",
    Travel: "🚕",
    Recharge: "📱",
    Shopping: "🛍️",
    Other: "📌"
};

const walletOffers = {
    Food: [
        { badge: "FOOD WALLET PERK", title: "Up to ₹75 Cashback on Food Orders", desc: "Regular food orders pe wallet reserve se fast checkout aur cashback perks dekho." },
        { badge: "DAILY HABIT", title: "Keep Daily Meal Float Ready", desc: "Food tumhara key recurring spend hai—weekly reserve mein alag rakho." },
        { badge: "NO PIN FRICTION", title: "Smooth Small-Bill Payments", desc: "Chhote snacks aur cafe bills ke liye bank UPI ke bajay wallet use karo." }
    ],
    Travel: [
        { badge: "COMMUTE PERK", title: "Metro, Cab & Auto Wallet Ready", desc: "Roz ke commute mein wallet balance ready rakhne se payment smooth rehta hai." },
        { badge: "WEEKLY FLOAT", title: "Maintain 2-Day Travel Buffer", desc: "Travel spend ke hisaab se weekly reserve mein buffer maintain karo." },
        { badge: "CLEAN LEDGER", title: "Separate Transit From Bank Statement", desc: "Daily travel ke liye wallet balance use karke bank entries clean rakho." }
    ],
    Recharge: [
        { badge: "BILLS & RECHARGE", title: "Plan Upcoming Mobile/DTH Recharge", desc: "Recharge ko weekly reserve mein ginoge toh sudden balance drop nahi hoga." },
        { badge: "QUICK PAY", title: "One-Tap Recharge Ready", desc: "Balance pehle se wallet mein ho toh recharge ke waqt delay nahi hota." },
        { badge: "HABIT TIP", title: "Track Fixed Monthly Spends", desc: "Recharge jaise fixed expenses ka hisaab pehle se rakho." }
    ],
    Shopping: [
        { badge: "SHOPPING PERK", title: "Check Merchant Offers Before Checkout", desc: "Shopping karte waqt relevant wallet cashback aur offers check karo." },
        { badge: "BUDGET GUARD", title: "Keep Core Reserve Intact", desc: "Shopping ke baad food aur travel ke liye suggested reserve bacha ke rakho." },
        { badge: "SMART TOP-UP", title: "Top-Up After Big Spends", desc: "Badi shopping ke baad wallet reserve ko dobara target level pe le aao." }
    ],
    Other: [
        { badge: "SMART WALLET", title: "Keep a Flexible Weekly Buffer", desc: "Miscellaneous expenses ke liye thoda extra wallet balance rakho." },
        { badge: "HABIT BUILDER", title: "Build a Regular Wallet Habit", desc: "Har chhote payment ke bajay planned wallet reserve se kharch karo." },
        { badge: "DATA INSIGHT", title: "Add Transactions for Better Predictions", desc: "Jitni regular entries hongi, utna clear prediction milega." }
    ]
};

function saveData() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
    localStorage.setItem("walletBalance", walletBalance);
}

function calculateSpending() {
    return transactions
        .filter(t => t.type === "expense")
        .reduce((total, t) => total + t.amount, 0);
}

function getCategoryTotals() {
    const categories = {};
    transactions
        .filter(t => t.type === "expense")
        .forEach(t => {
            categories[t.category] = (categories[t.category] || 0) + t.amount;
        });
    return categories;
}

function predictLocalSpending() {
    const categories = getCategoryTotals();
    let predicted = 0;

    Object.entries(categories).forEach(([category, amount]) => {
        if (category === "Food" || category === "Travel") {
            predicted += amount * 1.15;
        } else if (category === "Recharge") {
            predicted += amount * 1.05;
        } else {
            predicted += amount * 0.95;
        }
    });

    return Math.round(predicted);
}

function updateBalance() {
    document.getElementById("walletBalance").textContent =
        "₹" + walletBalance.toLocaleString("en-IN");
}

function updateWeeklyTotal() {
    document.getElementById("weeklyTotal").textContent =
        "₹" + calculateSpending().toLocaleString("en-IN");
}

function updatePredictionCards(predicted, suggestion) {
    document.getElementById("predictedTotal").textContent =
        "₹" + predicted.toLocaleString("en-IN");
    document.getElementById("walletSuggestion").textContent =
        "₹" + suggestion.toLocaleString("en-IN");

    const reserveStatus = document.getElementById("reserveStatus");
    if (suggestion === 0) {
        reserveStatus.textContent = "Add expenses to get a weekly wallet reserve suggestion";
    } else if (walletBalance >= suggestion) {
        reserveStatus.textContent = `Wallet balance covers suggested ₹${suggestion.toLocaleString("en-IN")} weekly reserve`;
    } else {
        const shortfall = suggestion - walletBalance;
        reserveStatus.textContent = `Add ₹${shortfall.toLocaleString("en-IN")} to reach suggested ₹${suggestion.toLocaleString("en-IN")} reserve`;
    }
}

function renderSpendingChart() {
    const canvas = document.getElementById("spendingChart");
    if (!canvas || typeof Chart === "undefined") return;

    const expenses = getCategoryTotals();
    const labels = Object.keys(expenses);
    const values = Object.values(expenses);

    if (spendingChartInstance) {
        spendingChartInstance.destroy();
    }

    spendingChartInstance = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: ["#6258e8", "#199b68", "#ef994b", "#3b82f6", "#94a3b8"],
                borderWidth: 0
            }]
        },
        options: {
            cutout: "68%",
            plugins: {
                legend: { display: false }
            }
        }
    });
}

function displaySpending() {
    const spendingList = document.getElementById("spendingList");
    const expenses = getCategoryTotals();
    const total = calculateSpending();

    spendingList.innerHTML = "";

    Object.entries(expenses).forEach(([category, amount]) => {
        const percentage = total ? (amount / total) * 100 : 0;

        spendingList.innerHTML += `
            <div class="spending-item">
                <div class="spending-info">
                    <span>${categoryIcons[category] || "📌"} ${category}</span>
                    <span>₹${amount.toLocaleString("en-IN")}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    });

    renderSpendingChart();
}

function displayTransactions() {
    const transactionList = document.getElementById("transactionList");
    transactionList.innerHTML = "";

    transactions.forEach(t => {
        const isIncome = t.type === "income";

        transactionList.innerHTML += `
            <div class="transaction-item">
                <span>${categoryIcons[t.category] || "📌"} ${t.name} (${t.category})</span>
                <span>${isIncome ? "+" : "-"}₹${t.amount.toLocaleString("en-IN")}</span>
            </div>
        `;
    });
}

function displayOffers(forcedTopCategory = null) {
    const offersList = document.getElementById("offersList");
    const offerTag = document.getElementById("offerTag");
    const categories = getCategoryTotals();
    const topCategoryEntry = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
    const topCategory = forcedTopCategory || (topCategoryEntry ? topCategoryEntry[0] : "Other");

    offerTag.textContent = "Focus: " + topCategory;
    offersList.innerHTML = "";

    (walletOffers[topCategory] || walletOffers.Other).forEach(offer => {
        offersList.innerHTML += `
            <div class="offer-card">
                <span class="offer-badge">${offer.badge}</span>
                <h4>${offer.title}</h4>
                <p>${offer.desc}</p>
            </div>
        `;
    });
}

async function syncWithBackend(shouldUpdateInsightBox = false) {
    const localPredicted = predictLocalSpending();
    const localSuggestion = localPredicted > 0 ? localPredicted + 150 : 0;
    const statusEl = document.getElementById("backendStatus");

    try {
        const response = await fetch(`${API_BASE_URL}/api/analyze`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                transactions: transactions,
                walletBalance: walletBalance
            })
        });

        if (!response.ok) {
            throw new Error("Backend response not OK");
        }

        const data = await response.json();
        statusEl.textContent = "● Python API Live";
        updatePredictionCards(data.predicted_spending, data.suggested_wallet_reserve);
        displayOffers(data.top_category);

        if (shouldUpdateInsightBox) {
            const heading = document.querySelector(".insight-box h4");
            const text = document.querySelector(".insight-box p");
            heading.textContent = data.insight_title;
            text.textContent = data.insight_message;
        }
    } catch (error) {
        statusEl.textContent = "● Demo Mode";
        updatePredictionCards(localPredicted, localSuggestion);
        displayOffers();

        if (shouldUpdateInsightBox) {
            const total = calculateSpending();
            const categories = getCategoryTotals();
            const highest = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
            const heading = document.querySelector(".insight-box h4");
            const text = document.querySelector(".insight-box p");

            if (highest) {
                heading.textContent = `Top spend: ${highest[0]} (₹${highest[1].toLocaleString("en-IN")})`;
                text.textContent = `Current weekly spend ₹${total.toLocaleString("en-IN")} hai. Next 7 days ke liye estimated spend ₹${localPredicted.toLocaleString("en-IN")} aur suggested wallet reserve ₹${localSuggestion.toLocaleString("en-IN")} hai.`;
            } else {
                heading.textContent = "No expenses added yet";
                text.textContent = "Add some transactions to get spending insights and wallet balance suggestions.";
            }
        }
    }
}

function updateDashboard(shouldUpdateInsightBox = false) {
    updateBalance();
    updateWeeklyTotal();
    displaySpending();
    displayTransactions();
    saveData();
    syncWithBackend(shouldUpdateInsightBox);
}

// Add transaction
document.getElementById("transactionForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("transactionName").value.trim();
    const type = document.getElementById("transactionType").value;
    const category = document.getElementById("transactionCategory").value;
    const amount = Number(document.getElementById("transactionAmount").value);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    if (type === "expense" && amount > walletBalance) {
        alert("Insufficient demo wallet balance!");
        return;
    }

    if (type === "expense") {
        walletBalance -= amount;
    } else {
        walletBalance += amount;
    }

    transactions.unshift({ name, category, amount, type });

    updateDashboard(false);
    this.reset();
});

// Generate AI Insight
document.getElementById("insightButton").addEventListener("click", function() {
    syncWithBackend(true);
});

// Reset demo data
document.getElementById("resetDemoBtn").addEventListener("click", function() {
    transactions = [...defaultTransactions];
    walletBalance = defaultWalletBalance;
    updateDashboard(false);
});

// Initial dashboard load
updateDashboard(false);
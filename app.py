import os
from flask import Flask, jsonify, request
from flask_cors import CORS

try:
    from google import genai
except ImportError:
    genai = None

app = Flask(__name__)
CORS(app)

CATEGORY_WEIGHTS = {
    "Food": 1.15,
    "Travel": 1.15,
    "Recharge": 1.05,
    "Shopping": 0.95,
    "Other": 0.95,
}


def generate_ai_text(total_expense, predicted_spending, suggested_reserve, category_totals, wallet_balance):
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key or genai is None or total_expense <= 0:
        return None

    try:
        client = genai.Client(api_key=api_key)
        prompt = (
            f"You are AI Wallet Companion for Paytm Wallet users in India. "
            f"Current wallet balance: ₹{round(wallet_balance)}. "
            f"Last 7 days spending by category: {category_totals}. "
            f"Total weekly spend: ₹{round(total_expense)}. "
            f"Predicted next 7 days spend: ₹{predicted_spending}. "
            f"Suggested wallet reserve: ₹{suggested_reserve}. "
            f"Write 2 crisp, practical sentences advising how much balance to keep in Paytm Wallet and why. "
            f"No markdown bullets, no greetings."
        )
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
        )
        text = (response.text or "").strip()
        return text if text else None
    except Exception:
        return None


def analyze_transactions(transactions, wallet_balance):
    category_totals = {}
    total_expense = 0

    for item in transactions:
        if item.get("type") == "expense":
            category = item.get("category", "Other")
            amount = float(item.get("amount", 0))
            if amount > 0:
                category_totals[category] = category_totals.get(category, 0) + amount
                total_expense += amount

    predicted_spending = 0
    for category, amount in category_totals.items():
        weight = CATEGORY_WEIGHTS.get(category, 1.0)
        predicted_spending += amount * weight

    predicted_spending = round(predicted_spending)
    suggested_reserve = predicted_spending + 150 if predicted_spending > 0 else 0

    if category_totals:
        top_category, top_amount = max(category_totals.items(), key=lambda pair: pair[1])
    else:
        top_category, top_amount = "Other", 0

    core_spend = category_totals.get("Food", 0) + category_totals.get("Travel", 0)

    ai_text = generate_ai_text(
        total_expense, predicted_spending, suggested_reserve, category_totals, wallet_balance
    )

    if top_category == "Other" and total_expense == 0:
        insight_title = "Start adding expenses"
        insight_message = "Add food, travel, recharge, or shopping expenses to get a 7-day wallet reserve plan."
    elif ai_text:
        insight_title = f"AI Analysis · Top Spend: {top_category} (₹{round(top_amount):,})"
        insight_message = ai_text
    else:
        insight_title = f"Top spend: {top_category} (₹{round(top_amount):,})"
        insight_message = (
            f"Weekly expense ₹{round(total_expense):,} hai (Food + Travel: ₹{round(core_spend):,}). "
            f"Next 7 days ke liye predicted spend ₹{predicted_spending:,} aur recommended wallet balance ₹{suggested_reserve:,} hai."
        )

    return {
        "total_expense": round(total_expense),
        "predicted_spending": predicted_spending,
        "suggested_wallet_reserve": suggested_reserve,
        "top_category": top_category,
        "category_totals": category_totals,
        "wallet_balance": wallet_balance,
        "insight_title": insight_title,
        "insight_message": insight_message,
        "ai_provider_configured": bool(os.environ.get("GEMINI_API_KEY")),
    }


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "AI Wallet Companion API"})


@app.route("/api/analyze", methods=["POST"])
def analyze():
    payload = request.get_json(silent=True) or {}
    transactions = payload.get("transactions", [])
    wallet_balance = float(payload.get("walletBalance", 0))

    result = analyze_transactions(transactions, wallet_balance)
    return jsonify(result)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
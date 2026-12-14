# AI Wallet Companion

An AI-powered personal wallet assistant built for the Paytm Hackathon that analyzes spending habits, predicts upcoming 7-day expenses, and recommends how much balance to maintain in your wallet for everyday spending.

## Problem & Solution
- **Problem:** Most users pay directly through bank-linked UPI instead of maintaining a regular balance habit in their wallet.
- **Solution:** Turn the wallet into a smart everyday spending companion with predictive reserve suggestions, insights, and category-matched offers.

## Core Features
1. **AI Expense Predictor:** Estimates upcoming 7-day spending from category expense patterns.
2. **Smart Wallet Balance:** Suggests a weekly wallet reserve and shows whether current balance covers it.
3. **Smart Spending Insights:** Highlights top spending categories and generates personalized spending summaries.
4. **Personalized Wallet Offers:** Shows relevant wallet perks and habit tips based on the user's highest-spending category.

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python, Flask, Flask-CORS

## How to Run Locally
1. Install dependencies and start the backend:
   ```bash
   python -m pip install flask flask-cors
   python app.py

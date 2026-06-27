// Find all tab buttons on the page
const tabs = document.querySelectorAll(".tab");
// Update the labels immediately when currency is changed
document.getElementById("currency").addEventListener("change", function () {
  
  // Get the newly selected currency symbol
  const currency = this.value;

  // Update both labels right away without needing to click the button
  document.getElementById("currencyLabel1").textContent = `Annual Income (${currency})`;
  document.getElementById("currencyLabel2").textContent = `Loan Amount (${currency})`;

});
// Keep track of which loan type is currently selected, personal is default
let selectedLoanType = "personal";

// Loop through each tab and add a click listener
tabs.forEach(function (tab) {

  tab.addEventListener("click", function () {

    // Remove the active class from all tabs first
    tabs.forEach(function (t) {
      t.classList.remove("active");
      // This unselects all tabs
    });

    // Add the active class to the tab that was just clicked
    tab.classList.add("active");

    // Update the selected loan type using the data-type attribute we set in HTML
    selectedLoanType = tab.getAttribute("data-type");
    // Will be "personal", "car", or "mortgage"

  });

});
// Wait for the entire HTML page to load before running any JavaScript
document.addEventListener("DOMContentLoaded", function () {

  // Find the button in the HTML using its id "checkBtn"
  const button = document.getElementById("checkBtn");

  // Listen for a click on the button, then run the function below
  button.addEventListener("click", function () {

    // Find each input and get what the user typed
    // Number() converts the text into a number so we can do math
    const income = Number(document.getElementById("income").value);
    const creditScore = Number(document.getElementById("creditScore").value);
    const loanAmount = Number(document.getElementById("loanAmount").value);
    const loanTerm = Number(document.getElementById("loanTerm").value);

    // Get the selected currency symbol from the dropdown
    const currency = document.getElementById("currency").value;
    // Update the labels to show the selected currency symbol
    // Update the full label text with the selected currency symbol
    document.getElementById("currencyLabel1").textContent = `Annual Income (${currency})`;
    document.getElementById("currencyLabel2").textContent = `Loan Amount (${currency})`;
    // Will be "$", "KSh", "£", "€" etc depending on what user picked
    // loanTerm will be 12, 24, or 36 months

    // Find the result box where we will show the decision
    const resultBox = document.getElementById("result");

    // INPUT VALIDATION — check if any field is empty
    if (!income || !creditScore || !loanAmount) {
      resultBox.textContent = "Please fill in all fields.";
      resultBox.className = "result denied";
      return;
      // Stop the function here if anything is missing
    }

    // INPUT VALIDATION — credit score must be between 300 and 850
    if (creditScore < 300 || creditScore > 850) {
      resultBox.textContent = "Please enter a valid credit score between 300 and 850.";
      // Prevents weird numbers like 5000 or 10
      resultBox.className = "result denied";
      return;
    }

    // INPUT VALIDATION — income and loan amount must be positive numbers
    if (income <= 0 || loanAmount <= 0) {
      resultBox.textContent = "Income and loan amount must be greater than zero.";
      resultBox.className = "result denied";
      return;
    }

    // Calculate the debt-to-income ratio
    // Compares how big the loan is relative to the person's income
    const dti = loanAmount / income;

    // Set different approval rules depending on the loan type
    let minCreditScore = 0;
    let maxDti = 0;
    // These will change based on which tab is selected

    if (selectedLoanType === "personal") {
      minCreditScore = 600;
      maxDti = 3;
      // Personal loans are the most flexible
    } else if (selectedLoanType === "car") {
      minCreditScore = 550;
      maxDti = 4;
      // Car loans are a bit easier since the car is collateral
    } else if (selectedLoanType === "mortgage") {
      minCreditScore = 650;
      maxDti = 2;
      // Mortgages are the strictest since the amount is usually very large
    }
    // Determine the interest rate based on credit score
    let interestRate = 0;
    // Start with 0 and assign based on credit score tier

    if (creditScore >= 750) {
      interestRate = 5;
      // Excellent credit gets the lowest rate
    } else if (creditScore >= 700) {
      interestRate = 8;
      // Good credit gets a decent rate
    } else if (creditScore >= 650) {
      interestRate = 12;
      // Fair credit gets a higher rate
    } else if (creditScore >= 600) {
      interestRate = 18;
      // Poor credit gets a much higher rate
    } else {
      interestRate = 25;
      // Very poor credit gets the highest rate
    }

    // Calculate the monthly payment using the standard loan formula
    // Formula: M = P * (r(1+r)^n) / ((1+r)^n - 1)
    // P = loan amount, r = monthly interest rate, n = number of months
    const monthlyRate = interestRate / 100 / 12;
    // Convert annual rate to monthly rate

    const monthly = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanTerm)) /
                    (Math.pow(1 + monthlyRate, loanTerm) - 1);
    // This is the standard amortization formula

    // Round the monthly payment to 2 decimal places
    const monthlyPayment = monthly.toFixed(2);

    // Decide if the loan is approved or denied
    let message = "";
    let resultClass = "";

    // Use the loan type rules to decide approval
    if (creditScore >= minCreditScore && dti < maxDti) {
      // Meets the minimum credit score and debt ratio for this loan type
      message = `✅ Approved for a ${selectedLoanType} loan! Your estimated rate is ${interestRate}% and your monthly payment is ${currency}${monthlyPayment} for ${loanTerm} months.`;
      resultClass = "result approved";
    } else {
      // Does not meet the requirements for this loan type
      message = `❌ Denied for a ${selectedLoanType} loan. Try a lower loan amount or improve your credit score.`;
      resultClass = "result denied";
    }

    // Show the message in the result box
    resultBox.textContent = message;

    // Apply the correct styling class
    resultBox.className = resultClass;

    // Get the history section and list from the HTML
    const historySection = document.getElementById("history");
    const historyList = document.getElementById("historyList");

    // Show the history section by removing the hidden class
    historySection.classList.remove("hidden");

    // Create a new list item for this check
    const listItem = document.createElement("li");
    // Creates a new <li> element in memory

    // Decide the text and style based on approved or denied
    if (resultClass === "result approved") {
      listItem.className = "approved";
      // Green styling for approved items

listItem.textContent = `✅ ${selectedLoanType.toUpperCase()} — ${currency}${loanAmount} for ${loanTerm} months at ${interestRate}% — ${currency}${monthlyPayment}/month`;      // Shows a summary of the approved loan

    } else {
      listItem.className = "denied";
      // Red styling for denied items

      listItem.textContent = `❌ ${selectedLoanType.toUpperCase()} — ${currency}${loanAmount} — Denied (Score: ${creditScore})`;
      // Shows a summary of the denied loan
    }

    // Add the new item to the TOP of the history list
    historyList.insertBefore(listItem, historyList.firstChild);
    // insertBefore puts it above all existing items so newest is always on top

    // Only show the chart if the loan was approved
    if (resultClass === "result approved") {

      // Calculate total amount paid over the full loan term
      const totalPaid = (monthlyPayment * loanTerm).toFixed(2);
      // Multiply monthly payment by number of months

      // Calculate total interest paid
      const totalInterest = (totalPaid - loanAmount).toFixed(2);
      // Total paid minus the original loan amount = interest paid

      // Show the chart container by removing the hidden class
      const chartContainer = document.getElementById("chartContainer");
      chartContainer.classList.remove("hidden");
      // Makes the chart visible

      // Check if a chart already exists and destroy it before making a new one
      // This prevents charts from stacking on top of each other
      if (window.myChart instanceof Chart) {
        window.myChart.destroy();
      }

      // Get the canvas element where the chart will be drawn
      const ctx = document.getElementById("myChart").getContext("2d");

      // Create a doughnut chart using Chart.js
      window.myChart = new Chart(ctx, {
        type: "doughnut",
        // Doughnut shape looks clean for this kind of breakdown

        data: {
          labels: ["Principal", "Total Interest"],
          // Labels for each slice of the chart

          datasets: [{
            data: [loanAmount, totalInterest],
            // The actual numbers for each slice

            backgroundColor: ["#4f6ef7", "#e8ecff"],
            // Blue for principal, light blue for interest

            borderWidth: 0
            // No border between slices
          }]
        },

        options: {
          responsive: true,
          // Chart resizes with the screen

          plugins: {
            legend: {
              position: "bottom"
              // Labels shown below the chart
            }
          }
        }
      });

    } else {
      // If denied, hide the chart
      const chartContainer = document.getElementById("chartContainer");
      chartContainer.classList.add("hidden");
      // Hides the chart container
    }
  });

});
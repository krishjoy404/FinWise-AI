document.getElementById('loanForm').addEventListener('submit', async function(e) {
    e.preventDefault(); // Prevents the HTML form from refreshing the page

    try {
        // 1. Safely extract values from input fields, defaulting to 0 if empty
        const income = parseFloat(document.getElementById('income').value) || 0;
        const creditScore = parseInt(document.getElementById('creditScore').value) || 0;
        const existingEMI = parseFloat(document.getElementById('existingEMI').value) || 0;
        const loanAmount = parseFloat(document.getElementById('loanAmount').value) || 0;

        // 2. Perform local EMI calculation (Fixed at 10.5% interest rate over 60 months)
        const annualInterestRate = 10.5;
        const loanTenureMonths = 60;
        
        let monthlyRate = annualInterestRate / 12 / 100;
        let emiCalc = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, loanTenureMonths)) / (Math.pow(1 + monthlyRate, loanTenureMonths) - 1);
        const monthlyEMI = emiCalc.toFixed(2);
        
        // Print the calculated math result instantly to the UI screen
        document.getElementById('emiResult').innerText = `₹${monthlyEMI} / month (For 60 Months @ 10.5%)`;

        // Package up the values into a clean object data payload
        const clientData = {
            income: income,
            creditScore: creditScore,
            existingEMI: existingEMI,
            requestedLoan: loanAmount,
            calculatedEMI: monthlyEMI
        };

        // 3. Send the packaged data to our local simulator engine inside ai.js
        const aiResponse = await fetchAIFinancialInsights(clientData);
        
        // 4. CRAZY UPGRADE: Dynamic UI Border Feedback Colors
        const statusBlock = document.getElementById('eligibilityResult').parentElement;
        
        // Clear out any old status styles first so they don't overlap
        statusBlock.classList.remove('status-approved', 'status-rejected');

        // Check if the engine response includes the word "Approved"
        if (aiResponse.eligibilityAnalysis.includes("Approved")) {
            statusBlock.classList.add('status-approved'); // Turns the border Emerald Green
        } else {
            statusBlock.classList.add('status-rejected'); // Turns the border Crimson Red
        }

        // 5. Render the final text descriptions onto the dashboard cards
        document.getElementById('eligibilityResult').innerText = aiResponse.eligibilityAnalysis;
        document.getElementById('aiTips').innerText = aiResponse.financialTips;

    } catch (error) {
        console.error("Dashboard Core Execution Failure:", error);
        document.getElementById('eligibilityResult').innerText = "An error occurred during verification processing.";
        document.getElementById('aiTips').innerText = "Please open the browser developer console to investigate.";
    }
});
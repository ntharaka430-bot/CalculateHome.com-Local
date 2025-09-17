/**
 * CalculateHome.com - Investment Calculator JavaScript
 * Professional real estate investment calculations with validation
 */

// Utility Functions
const Utils = {
    // Format number as currency
    formatCurrency: function(amount, decimals = 0) {
        if (isNaN(amount) || amount === null || amount === undefined) return '$0';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(amount);
    },

    // Format number as percentage
    formatPercentage: function(decimal, decimals = 2) {
        if (isNaN(decimal) || decimal === null || decimal === undefined) return '0.00%';
        return (decimal * 100).toFixed(decimals) + '%';
    },

    // Parse input value to number
    parseNumber: function(value) {
        if (typeof value === 'string') {
            // Remove currency symbols and commas
            value = value.replace(/[$,]/g, '');
        }
        const num = parseFloat(value);
        return isNaN(num) ? 0 : num;
    },

    // Debounce function for input handling
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Validate number range
    validateRange: function(value, min, max, fieldName) {
        const num = this.parseNumber(value);
        
        if (isNaN(num)) {
            return { valid: false, message: `${fieldName} must be a valid number` };
        }
        
        if (num < min || num > max) {
            return { 
                valid: false, 
                message: `${fieldName} must be between ${this.formatCurrency(min)} and ${this.formatCurrency(max)}` 
            };
        }
        
        return { valid: true };
    }
};

// Validation System
const Validator = {
    // Property value validation
    validatePropertyValue: function(value) {
        return Utils.validateRange(value, 10000, 10000000, 'Property Value');
    },

    // Annual income validation
    validateAnnualIncome: function(value) {
        return Utils.validateRange(value, 0, 1000000, 'Annual Income');
    },

    // Annual expenses validation
    validateAnnualExpenses: function(value) {
        return Utils.validateRange(value, 0, 500000, 'Annual Expenses');
    },

    // Cash flow validation
    validateCashFlow: function(value) {
        return Utils.validateRange(value, -50000, 200000, 'Cash Flow');
    },

    // Investment amount validation
    validateInvestment: function(value) {
        return Utils.validateRange(value, 1000, 2000000, 'Total Investment');
    },

    // Show field error
    showFieldError: function(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorDiv = document.getElementById(fieldId + 'Error');
        
        if (field) {
            field.classList.add('error');
        }
        
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.classList.add('show');
        }
    },

    // Clear field error
    clearFieldError: function(fieldId) {
        const field = document.getElementById(fieldId);
        const errorDiv = document.getElementById(fieldId + 'Error');
        
        if (field) {
            field.classList.remove('error');
        }
        
        if (errorDiv) {
            errorDiv.classList.remove('show');
        }
    }
};

// Investment Analysis System
const InvestmentAnalysis = {
    // Get cap rate investment grade
    getCapRateGrade: function(capRate) {
        if (capRate >= 8) return { grade: 'excellent', text: 'Excellent', color: 'var(--success-green)' };
        if (capRate >= 6) return { grade: 'good', text: 'Good', color: 'var(--accent-blue)' };
        if (capRate >= 4) return { grade: 'fair', text: 'Fair', color: 'var(--warning-yellow)' };
        return { grade: 'poor', text: 'Poor', color: 'var(--error-red)' };
    },

    // Get cash flow analysis
    getCashFlowAnalysis: function(cashFlow) {
        if (cashFlow > 500) {
            return {
                status: 'excellent',
                message: 'Excellent cash flow! This property generates strong monthly income.',
                color: 'var(--success-green)'
            };
        } else if (cashFlow > 100) {
            return {
                status: 'good',
                message: 'Good cash flow. This property should provide steady monthly income.',
                color: 'var(--accent-blue)'
            };
        } else if (cashFlow > 0) {
            return {
                status: 'fair',
                message: 'Fair cash flow. Property breaks even with minimal monthly profit.',
                color: 'var(--warning-yellow)'
            };
        } else {
            return {
                status: 'poor',
                message: 'Negative cash flow. You will need to pay monthly to own this property.',
                color: 'var(--error-red)'
            };
        }
    },

    // Get cash-on-cash return analysis
    getCoCReturnAnalysis: function(cocReturn) {
        if (cocReturn >= 12) {
            return {
                status: 'excellent',
                message: 'Excellent return on investment! Well above market averages.',
                color: 'var(--success-green)'
            };
        } else if (cocReturn >= 8) {
            return {
                status: 'good',
                message: 'Good return on investment. Competitive with market averages.',
                color: 'var(--accent-blue)'
            };
        } else if (cocReturn >= 4) {
            return {
                status: 'fair',
                message: 'Fair return. Consider if this meets your investment goals.',
                color: 'var(--warning-yellow)'
            };
        } else {
            return {
                status: 'poor',
                message: 'Low return on investment. May not justify the risk.',
                color: 'var(--error-red)'
            };
        }
    }
};

// Cap Rate Calculator
const CapRateCalculator = {
    inputs: {
        propertyValue: 0,
        annualIncome: 0,
        annualExpenses: 0
    },

    results: {
        noi: 0,
        capRate: 0,
        monthlyNoi: 0,
        expenseRatio: 0
    },

    // Initialize calculator
    init: function() {
        this.bindEvents();
        this.calculate();
    },

    // Bind input events
    bindEvents: function() {
        const debouncedCalculate = Utils.debounce(() => this.calculate(), 300);
        
        ['propertyValue', 'annualIncome', 'annualExpenses'].forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('input', debouncedCalculate);
                field.addEventListener('blur', () => this.validateField(fieldId));
            }
        });

        // Expense breakdown calculator
        ['propertyTaxes', 'insurance', 'maintenance', 'management', 'otherExpenses'].forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('input', Utils.debounce(() => this.updateExpenseBreakdown(), 300));
            }
        });
    },

    // Validate individual field
    validateField: function(fieldId) {
        const field = document.getElementById(fieldId);
        if (!field) return true;

        const value = field.value;
        let validation;

        switch (fieldId) {
            case 'propertyValue':
                validation = Validator.validatePropertyValue(value);
                break;
            case 'annualIncome':
                validation = Validator.validateAnnualIncome(value);
                break;
            case 'annualExpenses':
                validation = Validator.validateAnnualExpenses(value);
                break;
            default:
                return true;
        }

        if (validation.valid) {
            Validator.clearFieldError(fieldId);
            return true;
        } else {
            Validator.showFieldError(fieldId, validation.message);
            return false;
        }
    },

    // Update expense breakdown
    updateExpenseBreakdown: function() {
        const propertyTaxes = Utils.parseNumber(document.getElementById('propertyTaxes')?.value || 0);
        const insurance = Utils.parseNumber(document.getElementById('insurance')?.value || 0);
        const maintenance = Utils.parseNumber(document.getElementById('maintenance')?.value || 0);
        const management = Utils.parseNumber(document.getElementById('management')?.value || 0);
        const otherExpenses = Utils.parseNumber(document.getElementById('otherExpenses')?.value || 0);

        const totalExpenses = propertyTaxes + insurance + maintenance + management + otherExpenses;
        
        // Don't automatically update the main field, let user decide
        // But we could show the calculated total somewhere
    },

    // Main calculation function
    calculate: function() {
        // Get input values
        this.inputs.propertyValue = Utils.parseNumber(document.getElementById('propertyValue')?.value || 0);
        this.inputs.annualIncome = Utils.parseNumber(document.getElementById('annualIncome')?.value || 0);
        this.inputs.annualExpenses = Utils.parseNumber(document.getElementById('annualExpenses')?.value || 0);

        // Calculate NOI
        this.results.noi = this.inputs.annualIncome - this.inputs.annualExpenses;
        this.results.monthlyNoi = this.results.noi / 12;

        // Calculate cap rate
        if (this.inputs.propertyValue > 0) {
            this.results.capRate = (this.results.noi / this.inputs.propertyValue) * 100;
        } else {
            this.results.capRate = 0;
        }

        // Calculate expense ratio
        if (this.inputs.annualIncome > 0) {
            this.results.expenseRatio = (this.inputs.annualExpenses / this.inputs.annualIncome) * 100;
        } else {
            this.results.expenseRatio = 0;
        }

        // Update display
        this.updateDisplay();
    },

    // Update results display
    updateDisplay: function() {
        // Update NOI
        const noiElement = document.getElementById('noiResult');
        if (noiElement) {
            noiElement.textContent = Utils.formatCurrency(this.results.noi);
            noiElement.className = 'result-value ' + (this.results.noi > 0 ? 'positive' : 'negative');
        }

        // Update cap rate
        const capRateElement = document.getElementById('capRateResult');
        if (capRateElement) {
            capRateElement.textContent = this.results.capRate.toFixed(2) + '%';
        }

        // Update cap rate grade
        const gradeElement = document.getElementById('capRateGrade');
        if (gradeElement && this.results.capRate > 0) {
            const grade = InvestmentAnalysis.getCapRateGrade(this.results.capRate);
            gradeElement.textContent = grade.text;
            gradeElement.className = `investment-grade ${grade.grade}`;
        }

        // Update monthly NOI
        const monthlyNoiElement = document.getElementById('monthlyNoiResult');
        if (monthlyNoiElement) {
            monthlyNoiElement.textContent = Utils.formatCurrency(this.results.monthlyNoi);
            monthlyNoiElement.className = 'result-value ' + (this.results.monthlyNoi > 0 ? 'positive' : 'negative');
        }

        // Update expense ratio
        const expenseRatioElement = document.getElementById('expenseRatioResult');
        if (expenseRatioElement) {
            expenseRatioElement.textContent = this.results.expenseRatio.toFixed(2) + '%';
        }

        // Update investment analysis
        this.updateInvestmentAnalysis();
    },

    // Update investment analysis text
    updateInvestmentAnalysis: function() {
        const analysisElement = document.getElementById('investmentAnalysis');
        if (!analysisElement) return;

        if (this.inputs.propertyValue === 0 || this.inputs.annualIncome === 0) {
            analysisElement.innerHTML = 'Enter property details to see investment analysis and recommendations.';
            return;
        }

        const grade = InvestmentAnalysis.getCapRateGrade(this.results.capRate);
        let analysis = `<strong>Investment Grade: ${grade.text}</strong><br><br>`;

        if (this.results.capRate >= 8) {
            analysis += 'This property shows excellent investment potential with a high cap rate. ';
            analysis += 'High cap rates typically indicate either strong income potential or opportunities in emerging markets. ';
            analysis += 'Consider the local market conditions and property condition carefully.';
        } else if (this.results.capRate >= 6) {
            analysis += 'This property shows good investment potential with a solid cap rate. ';
            analysis += 'This is within the range many investors target for rental properties. ';
            analysis += 'Review cash flow projections and local market trends for additional validation.';
        } else if (this.results.capRate >= 4) {
            analysis += 'This property shows fair investment potential. The cap rate is moderate, ';
            analysis += 'which may indicate a stable market or potential for appreciation. ';
            analysis += 'Consider your investment strategy and whether cash flow or appreciation is your primary goal.';
        } else if (this.results.capRate > 0) {
            analysis += 'This property shows limited investment potential based on cap rate alone. ';
            analysis += 'Low cap rates may indicate stable, appreciating markets but limited cash flow. ';
            analysis += 'Evaluate if this aligns with your investment objectives.';
        } else {
            analysis += 'The current inputs show negative or zero returns. ';
            analysis += 'Review your income and expense projections to ensure accuracy.';
        }

        if (this.results.expenseRatio > 60) {
            analysis += '<br><br><strong>⚠️ High Expense Ratio:</strong> Your operating expenses are quite high relative to income. Consider reviewing expense projections for accuracy.';
        } else if (this.results.expenseRatio < 30) {
            analysis += '<br><br><strong>✅ Efficient Operations:</strong> Your expense ratio suggests efficient property operations.';
        }

        analysisElement.innerHTML = analysis;
    }
};

// Cash Flow Calculator
const CashFlowCalculator = {
    inputs: {
        monthlyRent: 0,
        vacancyRate: 0,
        propertyTaxes: 0,
        insurance: 0,
        maintenance: 0,
        propertyManagement: 0,
        otherExpenses: 0,
        mortgagePayment: 0
    },

    results: {
        effectiveMonthlyIncome: 0,
        totalMonthlyExpenses: 0,
        monthlyCashFlow: 0,
        annualCashFlow: 0
    },

    // Initialize calculator
    init: function() {
        this.bindEvents();
        this.calculate();
    },

    // Bind input events
    bindEvents: function() {
        const debouncedCalculate = Utils.debounce(() => this.calculate(), 300);
        
        Object.keys(this.inputs).forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('input', debouncedCalculate);
            }
        });
    },

    // Main calculation function
    calculate: function() {
        // Get input values
        Object.keys(this.inputs).forEach(key => {
            const field = document.getElementById(key);
            this.inputs[key] = Utils.parseNumber(field?.value || 0);
        });

        // Calculate effective monthly income (accounting for vacancy)
        const vacancyDecimal = this.inputs.vacancyRate / 100;
        this.results.effectiveMonthlyIncome = this.inputs.monthlyRent * (1 - vacancyDecimal);

        // Calculate total monthly expenses
        this.results.totalMonthlyExpenses = 
            (this.inputs.propertyTaxes / 12) +
            (this.inputs.insurance / 12) +
            (this.inputs.maintenance / 12) +
            this.inputs.propertyManagement +
            this.inputs.otherExpenses +
            this.inputs.mortgagePayment;

        // Calculate cash flow
        this.results.monthlyCashFlow = this.results.effectiveMonthlyIncome - this.results.totalMonthlyExpenses;
        this.results.annualCashFlow = this.results.monthlyCashFlow * 12;

        // Update display
        this.updateDisplay();
    },

    // Update results display
    updateDisplay: function() {
        // Update effective income
        const effectiveIncomeElement = document.getElementById('effectiveIncomeResult');
        if (effectiveIncomeElement) {
            effectiveIncomeElement.textContent = Utils.formatCurrency(this.results.effectiveMonthlyIncome);
        }

        // Update monthly expenses
        const monthlyExpensesElement = document.getElementById('monthlyExpensesResult');
        if (monthlyExpensesElement) {
            monthlyExpensesElement.textContent = Utils.formatCurrency(this.results.totalMonthlyExpenses);
        }

        // Update monthly cash flow
        const monthlyCashFlowElement = document.getElementById('monthlyCashFlowResult');
        if (monthlyCashFlowElement) {
            monthlyCashFlowElement.textContent = Utils.formatCurrency(this.results.monthlyCashFlow);
            monthlyCashFlowElement.className = 'result-value ' + (this.results.monthlyCashFlow > 0 ? 'positive' : 'negative');
        }

        // Update annual cash flow
        const annualCashFlowElement = document.getElementById('annualCashFlowResult');
        if (annualCashFlowElement) {
            annualCashFlowElement.textContent = Utils.formatCurrency(this.results.annualCashFlow);
            annualCashFlowElement.className = 'result-value ' + (this.results.annualCashFlow > 0 ? 'positive' : 'negative');
        }

        // Update expense breakdown
        this.updateExpenseBreakdown();

        // Update annual projections
        this.updateAnnualProjections();

        // Update cash flow analysis
        this.updateCashFlowAnalysis();
    },

    // Update expense breakdown table
    updateExpenseBreakdown: function() {
        const monthlyTaxes = document.getElementById('monthlyTaxes');
        const monthlyInsurance = document.getElementById('monthlyInsurance');
        const monthlyMaintenance = document.getElementById('monthlyMaintenance');
        const monthlyManagement = document.getElementById('monthlyManagement');
        const monthlyOther = document.getElementById('monthlyOther');
        const monthlyMortgage = document.getElementById('monthlyMortgage');
        const totalMonthlyExpenses = document.getElementById('totalMonthlyExpenses');

        if (monthlyTaxes) monthlyTaxes.textContent = Utils.formatCurrency(this.inputs.propertyTaxes / 12);
        if (monthlyInsurance) monthlyInsurance.textContent = Utils.formatCurrency(this.inputs.insurance / 12);
        if (monthlyMaintenance) monthlyMaintenance.textContent = Utils.formatCurrency(this.inputs.maintenance / 12);
        if (monthlyManagement) monthlyManagement.textContent = Utils.formatCurrency(this.inputs.propertyManagement);
        if (monthlyOther) monthlyOther.textContent = Utils.formatCurrency(this.inputs.otherExpenses);
        if (monthlyMortgage) monthlyMortgage.textContent = Utils.formatCurrency(this.inputs.mortgagePayment);
        if (totalMonthlyExpenses) totalMonthlyExpenses.textContent = Utils.formatCurrency(this.results.totalMonthlyExpenses);
    },

    // Update annual projections
    updateAnnualProjections: function() {
        const annualGrossIncome = document.getElementById('annualGrossIncome');
        const annualEffectiveIncome = document.getElementById('annualEffectiveIncome');
        const annualTotalExpenses = document.getElementById('annualTotalExpenses');
        const annualNetCashFlow = document.getElementById('annualNetCashFlow');

        if (annualGrossIncome) annualGrossIncome.textContent = Utils.formatCurrency(this.inputs.monthlyRent * 12);
        if (annualEffectiveIncome) annualEffectiveIncome.textContent = Utils.formatCurrency(this.results.effectiveMonthlyIncome * 12);
        if (annualTotalExpenses) annualTotalExpenses.textContent = Utils.formatCurrency(this.results.totalMonthlyExpenses * 12);
        if (annualNetCashFlow) {
            annualNetCashFlow.textContent = Utils.formatCurrency(this.results.annualCashFlow);
            annualNetCashFlow.style.color = this.results.annualCashFlow > 0 ? 'var(--success-green)' : 'var(--error-red)';
        }
    },

    // Update cash flow analysis
    updateCashFlowAnalysis: function() {
        const analysisElement = document.getElementById('cashFlowAnalysis');
        if (!analysisElement) return;

        if (this.inputs.monthlyRent === 0) {
            analysisElement.innerHTML = 'Enter property details to see cash flow analysis and recommendations.';
            return;
        }

        const analysis = InvestmentAnalysis.getCashFlowAnalysis(this.results.monthlyCashFlow);
        let analysisText = `<strong style="color: ${analysis.color}">${analysis.message}</strong><br><br>`;

        // Add additional insights
        const vacancyDecimal = this.inputs.vacancyRate / 100;
        if (vacancyDecimal > 0.15) {
            analysisText += '<strong>⚠️ High Vacancy Rate:</strong> Your vacancy rate is quite high. Consider market research to validate this assumption.<br><br>';
        }

        const expenseRatio = this.results.totalMonthlyExpenses / this.results.effectiveMonthlyIncome;
        if (expenseRatio > 0.8) {
            analysisText += '<strong>⚠️ High Expense Ratio:</strong> Your expenses are very high relative to income. Review expense projections for accuracy.<br><br>';
        }

        if (this.results.monthlyCashFlow > 0) {
            const annualReturn = this.results.annualCashFlow;
            analysisText += `<strong>Annual Cash Return:</strong> This property would generate ${Utils.formatCurrency(annualReturn)} annually in positive cash flow.`;
        }

        analysisElement.innerHTML = analysisText;
    }
};

// Cash-on-Cash Return Calculator
const CoCReturnCalculator = {
    inputs: {
        annualCashFlow: 0,
        totalCashInvested: 0
    },

    results: {
        cocReturn: 0
    },

    // Initialize calculator
    init: function() {
        this.bindEvents();
        this.calculate();
    },

    // Bind input events
    bindEvents: function() {
        const debouncedCalculate = Utils.debounce(() => this.calculate(), 300);
        
        ['annualCashFlow', 'totalCashInvested'].forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('input', debouncedCalculate);
                field.addEventListener('blur', () => this.validateField(fieldId));
            }
        });
    },

    // Validate individual field
    validateField: function(fieldId) {
        const field = document.getElementById(fieldId);
        if (!field) return true;

        const value = field.value;
        let validation;

        switch (fieldId) {
            case 'annualCashFlow':
                validation = Validator.validateCashFlow(value);
                break;
            case 'totalCashInvested':
                validation = Validator.validateInvestment(value);
                break;
            default:
                return true;
        }

        if (validation.valid) {
            Validator.clearFieldError(fieldId);
            return true;
        } else {
            Validator.showFieldError(fieldId, validation.message);
            return false;
        }
    },

    // Main calculation function
    calculate: function() {
        // Get input values
        this.inputs.annualCashFlow = Utils.parseNumber(document.getElementById('annualCashFlow')?.value || 0);
        this.inputs.totalCashInvested = Utils.parseNumber(document.getElementById('totalCashInvested')?.value || 0);

        // Calculate cash-on-cash return
        if (this.inputs.totalCashInvested > 0) {
            this.results.cocReturn = (this.inputs.annualCashFlow / this.inputs.totalCashInvested) * 100;
        } else {
            this.results.cocReturn = 0;
        }

        // Update display
        this.updateDisplay();
    },

    // Update results display
    updateDisplay: function() {
        const cocReturnElement = document.getElementById('cocReturnResult');
        if (cocReturnElement) {
            cocReturnElement.textContent = this.results.cocReturn.toFixed(2) + '%';
            cocReturnElement.className = 'result-value ' + (this.results.cocReturn > 0 ? 'positive' : 'negative');
        }

        // Update monthly cash return
        const monthlyCashReturnElement = document.getElementById('monthlyCashReturnResult');
        if (monthlyCashReturnElement) {
            const monthlyCashReturn = this.inputs.annualCashFlow / 12;
            monthlyCashReturnElement.textContent = Utils.formatCurrency(monthlyCashReturn);
            monthlyCashReturnElement.className = 'result-value ' + (monthlyCashReturn > 0 ? 'positive' : 'negative');
        }

        // Update annual cash return (same as input, but formatted)
        const annualCashReturnElement = document.getElementById('annualCashReturnResult');
        if (annualCashReturnElement) {
            annualCashReturnElement.textContent = Utils.formatCurrency(this.inputs.annualCashFlow);
            annualCashReturnElement.className = 'result-value ' + (this.inputs.annualCashFlow > 0 ? 'positive' : 'negative');
        }

        // Update investment efficiency (return per $1000 invested)
        const investmentEfficiencyElement = document.getElementById('investmentEfficiencyResult');
        if (investmentEfficiencyElement && this.inputs.totalCashInvested > 0) {
            const efficiencyPerThousand = (this.inputs.annualCashFlow / this.inputs.totalCashInvested) * 1000;
            investmentEfficiencyElement.textContent = Utils.formatCurrency(efficiencyPerThousand);
            investmentEfficiencyElement.className = 'result-value ' + (efficiencyPerThousand > 0 ? 'positive' : 'negative');
        }

        // Update CoC return grade
        const gradeElement = document.getElementById('cocReturnGrade');
        if (gradeElement && this.results.cocReturn !== 0) {
            const analysis = InvestmentAnalysis.getCoCReturnAnalysis(this.results.cocReturn);
            gradeElement.textContent = analysis.status.charAt(0).toUpperCase() + analysis.status.slice(1);
            gradeElement.className = `investment-grade ${analysis.status}`;
        }

        // Update return projections
        this.updateReturnProjections();

        // Update analysis
        this.updateCoCAnalysis();
    },

    // Update return projections
    updateReturnProjections: function() {
        const oneYearElement = document.getElementById('oneYearReturn');
        const fiveYearElement = document.getElementById('fiveYearReturn');
        const tenYearElement = document.getElementById('tenYearReturn');
        const totalReturnElement = document.getElementById('totalProjectedReturn');

        if (this.inputs.annualCashFlow > 0) {
            if (oneYearElement) oneYearElement.textContent = Utils.formatCurrency(this.inputs.annualCashFlow);
            if (fiveYearElement) fiveYearElement.textContent = Utils.formatCurrency(this.inputs.annualCashFlow * 5);
            if (tenYearElement) tenYearElement.textContent = Utils.formatCurrency(this.inputs.annualCashFlow * 10);
            
            if (totalReturnElement && this.inputs.totalCashInvested > 0) {
                const tenYearTotalReturn = ((this.inputs.annualCashFlow * 10) / this.inputs.totalCashInvested) * 100;
                totalReturnElement.textContent = tenYearTotalReturn.toFixed(1) + '%';
                totalReturnElement.style.color = tenYearTotalReturn > 0 ? 'var(--success-green)' : 'var(--error-red)';
            }
        } else {
            if (oneYearElement) oneYearElement.textContent = '$0';
            if (fiveYearElement) fiveYearElement.textContent = '$0';
            if (tenYearElement) tenYearElement.textContent = '$0';
            if (totalReturnElement) totalReturnElement.textContent = '0.0%';
        }
    },

    // Update CoC analysis
    updateCoCAnalysis: function() {
        const analysisElement = document.getElementById('cocAnalysis');
        if (!analysisElement) return;

        if (this.inputs.totalCashInvested === 0) {
            analysisElement.innerHTML = 'Enter your cash investment to see return analysis.';
            return;
        }

        const analysis = InvestmentAnalysis.getCoCReturnAnalysis(this.results.cocReturn);
        analysisElement.innerHTML = `<strong style="color: ${analysis.color}">${analysis.message}</strong>`;
    }
};

// Global calculator functions
function calculateTotalExpenses() {
    const propertyTaxes = Utils.parseNumber(document.getElementById('propertyTaxes')?.value || 0);
    const insurance = Utils.parseNumber(document.getElementById('insurance')?.value || 0);
    const maintenance = Utils.parseNumber(document.getElementById('maintenance')?.value || 0);
    const management = Utils.parseNumber(document.getElementById('management')?.value || 0);
    const otherExpenses = Utils.parseNumber(document.getElementById('otherExpenses')?.value || 0);

    const totalExpenses = propertyTaxes + insurance + maintenance + management + otherExpenses;
    
    const annualExpensesField = document.getElementById('annualExpenses');
    if (annualExpensesField) {
        annualExpensesField.value = totalExpenses;
        // Trigger change event to update calculations
        annualExpensesField.dispatchEvent(new Event('input'));
    }
}

function resetCalculator() {
    // Reset all input fields
    const inputs = document.querySelectorAll('input[type="number"]');
    inputs.forEach(input => {
        input.value = '';
        input.classList.remove('error');
    });

    // Clear all error messages
    const errors = document.querySelectorAll('.field-error');
    errors.forEach(error => {
        error.classList.remove('show');
    });

    // Trigger calculation update
    setTimeout(() => {
        if (typeof CapRateCalculator !== 'undefined' && CapRateCalculator.calculate) {
            CapRateCalculator.calculate();
        }
        if (typeof CashFlowCalculator !== 'undefined' && CashFlowCalculator.calculate) {
            CashFlowCalculator.calculate();
        }
        if (typeof CoCReturnCalculator !== 'undefined' && CoCReturnCalculator.calculate) {
            CoCReturnCalculator.calculate();
        }
    }, 100);
}

function printResults() {
    window.print();
}

function saveCalculation() {
    const calculatorData = {
        timestamp: new Date().toISOString(),
        url: window.location.href,
        inputs: {},
        results: {}
    };

    // Collect input values
    const inputs = document.querySelectorAll('input[type="number"]');
    inputs.forEach(input => {
        if (input.value) {
            calculatorData.inputs[input.id] = input.value;
        }
    });

    // Save to localStorage
    const savedCalculations = JSON.parse(localStorage.getItem('savedCalculations') || '[]');
    savedCalculations.push(calculatorData);
    
    // Keep only last 10 calculations
    if (savedCalculations.length > 10) {
        savedCalculations.splice(0, savedCalculations.length - 10);
    }
    
    localStorage.setItem('savedCalculations', JSON.stringify(savedCalculations));
    
    // Show success message
    alert('Calculation saved! You can access your saved calculations in your browser\'s local storage.');
}

// Initialize calculator based on page
function initializeCapRateCalculator() {
    if (typeof CapRateCalculator !== 'undefined') {
        CapRateCalculator.init();
    }
}

function initializeCashFlowCalculator() {
    if (typeof CashFlowCalculator !== 'undefined') {
        CashFlowCalculator.init();
    }
}

// Enhanced cash flow calculator initialization
function setupCashFlowCalculator() {
    // Bind events for real-time calculation
    const inputFields = [
        'monthlyRent', 'vacancyRate', 'propertyTaxes', 'insurance', 
        'maintenance', 'propertyManagement', 'otherExpenses', 'mortgagePayment'
    ];
    
    inputFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('input', Utils.debounce(() => {
                if (typeof CashFlowCalculator !== 'undefined') {
                    CashFlowCalculator.calculate();
                }
            }, 300));
        }
    });
    
    // Initialize with default calculation
    if (typeof CashFlowCalculator !== 'undefined') {
        CashFlowCalculator.calculate();
    }
}

function initializeCoCReturnCalculator() {
    if (typeof CoCReturnCalculator !== 'undefined') {
        CoCReturnCalculator.init();
    }
}

// Mobile menu toggle
document.addEventListener('DOMContentLoaded', function() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const navbar = document.querySelector('.navbar-nav');
    
    if (mobileToggle && navbar) {
        mobileToggle.addEventListener('click', function() {
            navbar.classList.toggle('active');
        });
    }
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        Utils,
        Validator,
        InvestmentAnalysis,
        CapRateCalculator,
        CashFlowCalculator,
        CoCReturnCalculator
    };
}
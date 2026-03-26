/**
 * Calculates a risk score based on the findings from the scanner.
 * Critical = 5 (Immediate danger: Passwords, AWS Keys)
 * High = 3 (API Keys, Tokens)
 * Medium = 2 (Stack traces)
 * Low = 1 (Emails, Phone numbers)
 */

function calculateRisk(findings) {
    if (!findings || findings.length === 0) {
        return { risk_score: 0, risk_level: "None" };
    }

    let maxPoints = 0;
    findings.forEach(f => {
        if (f.points > maxPoints) {
            maxPoints = f.points;
        }
    });

    let risk_level = "None";
    if (maxPoints >= 5) {
        risk_level = "Critical";
    } else if (maxPoints >= 3) {
        risk_level = "High";
    } else if (maxPoints >= 2) {
        risk_level = "Medium";
    } else if (maxPoints === 1) {
        risk_level = "Low";
    }

    return {
        risk_score: maxPoints,
        risk_level: risk_level
    };
}

module.exports = { calculateRisk };

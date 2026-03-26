const { scanText } = require('../services/scanner');
const { calculateRisk } = require('../services/riskEngine');
const { generateInsights } = require('../services/aiGateway');

async function analyzeContent(content, inputType, options) {
    try {
        const shouldMask = options.mask !== false;

        // 1. Scan for findings (Streaming arrays logic)
        const { findings, processedText, chunkCount } = scanText(content, shouldMask);

    // 2. Calculate Risk
    const { risk_score, risk_level } = calculateRisk(findings);

    // 3. Optional: Block high risk strings if flag is true
    let finalContent = processedText;
    if (options.block_high_risk && risk_score >= 3) {
        finalContent = "CONTENT_BLOCKED: High/Critical security risks identified.";
    }

    // 4. Generate AI Insights
    let summary = "AI Analysis disabled.";
    let insights = [];
    if (options.log_analysis !== false) {
        const aiResult = await generateInsights(content, findings);
        summary = aiResult.summary;
        insights = aiResult.insights;
    }

    return {
        summary: summary || "Analysis completed",
        content_type: inputType === "file" ? "document" : (inputType === "log" ? "logs" : inputType),
        findings: (findings || []).map(f => ({
            type: f.type,
            line_number: f.line_number,
            line: f.line_number, // EXACT SPEC REQUIREMENT
            severity: f.severity,
            risk: f.severity.toLowerCase(), // EXACT SPEC REQUIREMENT (low/medium/high)
            value: shouldMask && f.value ? f.value.replace(/./g, '*') : f.value
        })),
        risk_score: risk_score || 0,
        risk_level: risk_level || "low",
        action: shouldMask ? "masked" : (options.block_high_risk && risk_score >= 3 ? "blocked" : "flagged"),
        insights: insights || ["No analysis available"],
        processed_content: finalContent || "",
        total_lines: chunkCount || 0
    };
    } catch (e) {
        console.error("Error in analyzer:", e);
        return {
            summary: "Error in analysis",
            findings: [],
            risk_score: 0,
            risk_level: "low",
            insights: ["Analysis failed due to internal error."],
            processed_content: "",
            total_lines: 0
        };
    }
}

module.exports = { analyzeContent };

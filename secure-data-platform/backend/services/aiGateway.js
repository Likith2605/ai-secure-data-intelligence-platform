const { OpenAI } = require('openai');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "mock-key",
});

async function generateInsights(text, findings) {
    try {
        if (!process.env.OPENAI_API_KEY) {
            console.warn("No OPENAI_API_KEY provided. Using mock insights.");
            return {
                summary: "Mock AI Summary: The provided data contains potential security risks based on regex definitions.",
                insights: [
                    "Ensure active monitoring for unauthorized access.",
                    "Key rotations are advised if tokens were exposed.",
                    "Review storage protocols for raw credential storage."
                ]
            };
        }

        const prompt = `
        Analyze the following summary of intercepted data.
        Findings detected: ${JSON.stringify(findings.map(f => f.type))}
        
        Provide:
        1. A brief 2-sentence summary of the security context.
        2. A list of 2-3 key security insights and anomaly detections.
        
        Output accurately format as JSON: { "summary": "...", "insights": ["...", "..."] }
        `;

        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "system", content: prompt }],
            response_format: { type: "json_object" }
        });

        const result = JSON.parse(response.choices[0].message.content);
        return {
            summary: result.summary || "Summary generation failed.",
            insights: result.insights || []
        };
    } catch (error) {
        console.error("OpenAI Error:", error.message);
        return {
            summary: "Error generating AI summary.",
            insights: []
        };
    }
}

module.exports = { generateInsights };

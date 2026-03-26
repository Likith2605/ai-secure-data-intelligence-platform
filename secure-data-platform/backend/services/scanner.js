/**
 * Scanner utility using Regex to find sensitive data and assign base risk levels.
 */

const REGEX_RULES = [
    {
        name: "API Key",
        pattern: /(?:api[_-]?key|token)(?:[\s=:"]+)([a-zA-Z0-9_\-]{20,})/gi,
        severity: "High",
        points: 3
    },
    {
        name: "AWS Access Key",
        pattern: /AKIA[0-9A-Z]{16}/g,
        severity: "Critical",
        points: 5
    },
    {
        name: "Password",
        pattern: /(?:password|passwd|pwd)(?:[\s=:"]+)([^&\s"']+)/gi,
        severity: "Critical",
        points: 5
    },
    {
        name: "Email",
        pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
        severity: "Low",
        points: 1
    },
    {
        name: "Phone Number",
        pattern: /(?:\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}(?!\d)/g,
        severity: "Low",
        points: 1
    },
    {
        name: "Stack Trace / Error",
        pattern: /Exception(?:\s+in\s+thread\s+".*?")?.*?|(?:at\s+[\w\$./<>]+\s*\(.*?\))|error:/gi,
        severity: "Medium",
        points: 2
    },
    {
        name: "Failed Login Attempt",
        pattern: /failed\s+password|failed\s+login|authentication\s+failure/gi,
        severity: "Medium",  // Individually it is medium, high en masse
        points: 2
    },
    {
        name: "SQL Injection / Pattern",
        pattern: /\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|TRUNCATE)\b/gi,
        severity: "High",
        points: 3
    },
    {
        name: "High Entropy Token",
        pattern: /[a-zA-Z0-9+/]{40,}/g, // Generic long base64-like strings
        severity: "Medium",
        points: 2
    }
];

// Extractor specifically for IPs on the same line to build heuristics
const IP_REGEX = /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/g;

function scanTextStream(content, mask = false) {
    // We simulate a fast streaming read by processing lines sequentially without blowing up heap.
    let findings = [];
    let lines = content.split('\n');
    let maskedText = new Array(lines.length);

    // Trackers for Suspicious Behaviors / Brute Force
    let ipActionTracker = {}; 

    for (let index = 0; index < lines.length; index++) {
        let line = lines[index];
        let originalLine = line;
        
        let foundIPsMatch = [...originalLine.matchAll(IP_REGEX)];
        let foundIPs = foundIPsMatch.map(m => m[0]);
        let lineHasFailedLogin = false;
        let lineHasError = false;

        REGEX_RULES.forEach(rule => {
            let matches = [...originalLine.matchAll(rule.pattern)];
            if (matches.length > 0) {
                matches.forEach(match => {
                    let value = match[1] || match[0];

                    if (rule.name === "Failed Login Attempt") lineHasFailedLogin = true;
                    if (rule.name === "Stack Trace / Error") lineHasError = true;

                    findings.push({
                        type: rule.name,
                        value: value,
                        line_number: index + 1,
                        severity: rule.severity,
                        points: rule.points
                    });

                    if (mask) {
                        let maskedValue = value.length > 4 
                            ? value.slice(0, 2) + '*'.repeat(value.length - 4) + value.slice(-2)
                            : '*'.repeat(value.length);
                        
                        line = line.replace(value, maskedValue);
                    }
                });
            }
        });

        // Heuristic profiling per IP directly from lines context
        if (foundIPs.length > 0) {
            foundIPs.forEach(ip => {
                if (!ipActionTracker[ip]) ipActionTracker[ip] = { failures: 0, errors: 0, totalRequests: 0 };
                ipActionTracker[ip].totalRequests++;
                if (lineHasFailedLogin) ipActionTracker[ip].failures++;
                if (lineHasError) ipActionTracker[ip].errors++;
            });
        }

        maskedText[index] = line;
    }

    // Process Heuristic Anomalies (Brute Force, Log Spam) at aggregate level
    for (const [ip, stats] of Object.entries(ipActionTracker)) {
        if (stats.failures >= 5) {
            findings.push({
                type: "Brute Force Attack Detected",
                value: `IP: ${ip} (${stats.failures} failed logins)`,
                line_number: "Multiple",
                severity: "Critical",
                points: 5
            });
        }
        if (stats.errors >= 10) {
            findings.push({
                type: "Suspicious API Activity (Spam)",
                value: `IP: ${ip} (${stats.errors} recurring errors)`,
                line_number: "Multiple",
                severity: "High",
                points: 3
            });
        }
    }

    return {
        findings,
        processedText: maskedText.join('\n'),
        chunkCount: lines.length
    };
}

module.exports = {
  scanText: scanTextStream
};

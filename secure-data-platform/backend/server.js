const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { analyzeContent } = require('./controllers/analyzeController');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// Global process guards to prevent crashes
process.on('uncaughtException', (err) => {
    console.error('CRITICAL: Uncaught Exception:', err);
});
process.on('unhandledRejection', (reason, p) => {
    console.error('CRITICAL: Unhandled Rejection at:', p, 'reason:', reason);
});

// 1. Backend Status Check Route
app.get('/', (req, res) => {
    res.json({ message: "AI Secure Data Intelligence Platform API" });
});

// Configure Rate Limiting in memory (or disk if large)
const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Rate Limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per IP
    message: { error: "Too many requests from this IP. Please try again later." }
});

// Basic health check
app.get('/', (req, res) => {
    res.json({ message: "AI Secure Data Intelligence Platform API" });
});

// Main Analysis Endpoint (Protected by Rate Limiter)
app.post('/analyze', limiter, (req, res, next) => {
    upload.single('file')(req, res, (err) => {
        if (err) {
            console.error("Multer/Upload Error:", err);
            return res.status(400).json({
                summary: "Upload failed: " + err.message,
                findings: [],
                risk_score: 0,
                risk_level: "low",
                insights: []
            });
        }
        next();
    });
}, async (req, res) => {
    try {
        console.log("Analyze Request Started...");
        console.log("- File:", req.file ? req.file.originalname : "None");
        if (req.file) console.log("- Size:", req.file.size, "bytes");
        
        let content = req.body.content || "";
        const inputType = req.body.input_type || "text";
        
        let options = { mask: true };
        try {
            if (req.body.options) {
                options = JSON.parse(req.body.options);
            }
        } catch (e) {
            console.log("Invalid options JSON in request body");
        }
        
        // If file is uploaded, extract text based on extension
        if (req.file) {
            const ext = req.file.originalname.split('.').pop().toLowerCase();
            if (ext === 'txt' || ext === 'log' || ext === 'csv') {
                content = req.file.buffer.toString('utf-8');
            } else if (ext === 'pdf') {
                try {
                    console.log("Parsing PDF...");
                    const pdfData = await pdfParse(req.file.buffer);
                    
                    if (!pdfData.text || pdfData.text.trim() === "") {
                        throw new Error("Empty PDF content");
                    }

                    content = pdfData.text;
                    console.log("PDF parsed successfully. Length:", content.length);
                } catch (pdfErr) {
                    console.error("PDF Parsing Library Error:", pdfErr);
                    return res.status(400).json({
                        summary: "Failed to extract text from PDF. Try a simpler PDF or use text input.",
                        findings: [],
                        risk_score: 0,
                        risk_level: "low",
                        insights: []
                    });
                }
            } else if (ext === 'docx') {
                try {
                    const docData = await mammoth.extractRawText({ buffer: req.file.buffer });
                    content = docData.value;
                } catch (docErr) {
                    console.error("DOCX Parsing Error:", docErr);
                    content = "";
                }
            }
        }
        
        if (!content || !content.trim()) {
            return res.json({
                summary: "No readable content found in the provided input.",
                findings: [],
                risk_score: 0,
                risk_level: "low",
                insights: []
            });
        }

        const result = await analyzeContent(content, inputType, options);
        res.json(result);

    } catch (error) {
        console.error("Analysis Processing Error:", error);
        res.status(500).json({
            summary: "Backend processing failure: " + error.message,
            findings: [],
            risk_score: 0,
            risk_level: "low",
            insights: []
        });
    }
});

// Global Error Handler for unhandled exceptions
app.use((err, req, res, next) => {
    console.error("Unhandled System Error:", err);
    res.status(500).json({
        summary: "Internal Server Error",
        findings: [],
        risk_score: 0,
        risk_level: "low",
        insights: ["Please check server logs."]
    });
});

const server = app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

// Extend timeout for large file processing
server.setTimeout(300000); // 5 minutes

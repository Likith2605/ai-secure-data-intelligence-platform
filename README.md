# AI Secure Data Intelligence Platform

A full-stack, AI-powered security platform designed for hackathons. This platform provides real-time data scanning, log analysis, and risk assessment using a multi-layered intelligence engine.

## 🚀 Key Features

- **Multi-Format Data Ingestion**: Supports `.txt`, `.log`, `.csv`, `.pdf`, and `.docx` file uploads.
- **Real-Time Intelligence Scanner**: High-speed regex-based scanning for PII (emails, phone numbers), API keys, passwords, AWS credentials, and more.
- **AI-Powered Insights**: Integrates with OpenAI (GPT-3.5-Turbo) to provide context-aware security summaries and anomaly detection.
- **Heuristic Risk Engine**: Advanced profiling for suspicious behaviors like brute-force attacks and log spamming.
- **Premium Cyber Dashboard**: A high-visibility UI featuring:
  - **Risk Density Map**: Visual heatmaps of threat offsets.
  - **Attack Sequence Timeline**: Chronological view of detected events.
  - **Live Buffer Stream**: Inspect processed content with real-time highlighting of risky segments.
- **Security Hardened**: Features Glassmorphism UI, rate limiting, and robust error guards to prevent crashes during large file processing.

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS 4, Lucide React, Axios.
- **Backend**: Node.js, Express, Multer, PDF-Parse, Mammoth, OpenAI SDK.
- **Aesthetics**: Glassmorphism, Dynamic Cyber Backgrounds, Framer Motion (conceptually integrated through animations).

## 📦 Installation & Setup

### 1. Clone the repository
```bash
git clone <repository-url>
cd ai-secure-data-intelligence-platform
```

### 2. Backend Setup
```bash
cd secure-data-platform/backend
npm install
```
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
OPENAI_API_KEY=your_key_here
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

## 🚦 Execution

### Start the Backend
```bash
cd secure-data-platform/backend
npm start
```

### Start the Frontend
```bash
cd secure-data-platform/frontend
npm run dev
```
Navigate to `http://localhost:5173/` to access the platform.

## 🛡️ Security Policy
This platform is intended for development and security research purposes. Always ensure you have permission before scanning sensitive data.

## 📄 License
ISC License
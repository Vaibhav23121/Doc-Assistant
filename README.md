# Doc-Assistance — AI-Powered Document Insight Assistant

Upload a PDF or TXT document and ask questions about its content using AI.
Built with **Node.js + Express + MongoDB + EJS + OpenAI API**.

---

## 📁 Project Structure

```
doc-assistant/
├── backend/
│   ├── server.js                         ← entry point
│   ├── .env                              ← config (API key, MongoDB URI)
│   ├── models/
│   │   └── Document.js                   ← Mongoose schema
│   ├── services/
│   │   ├── extractionService.js          ← extracts text from PDF/TXT
│   │   ├── retrieval/
│   │   │   └── retrievalService.js       ← chunks text + finds relevant chunks
│   │   └── llm/
│   │       └── llmService.js             ← calls OpenAI API
│   ├── routes/
│   │   └── documentRoutes.js             ← all UI + API routes
│   └── middleware/
│       └── uploadMiddleware.js           ← multer file upload config
└── frontend/
    ├── views/
    │   ├── layouts/main.ejs              ← shared layout
    │   ├── home.ejs                      ← upload + document list
    │   ├── chat.ejs                      ← Q&A chat interface
    │   └── error.ejs
    └── public/
        ├── css/style.css
        └── js/main.js                    ← upload, chat, delete logic
```

---

## ⚙️ Setup Instructions

### 1. Prerequisites
- Node.js v18+
- MongoDB running locally

### 2. Install dependencies
```bash
cd backend
npm install
```

### 3. Configure .env
```
PORT=3000
MONGO_URI=mongodb://localhost:27017/docassistant
OPENAI_API_KEY=your_openai_key_here
UPLOAD_DIR=uploads
```

### 4. Run
```bash
npm run dev
```

Open **http://localhost:3000**

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/documents` | List all documents |
| POST   | `/api/documents/upload` | Upload a PDF or TXT file |
| POST   | `/api/documents/:id/ask` | Ask a question about a document |
| DELETE | `/api/documents/:id` | Delete a document |

### Upload Request
```
POST /api/documents/upload
Content-Type: multipart/form-data
Body: document = <file>
```

### Ask Question Request
```
POST /api/documents/:id/ask
Content-Type: application/json
Body: { "question": "What are the key risks?" }
```

### Ask Question Response
```json
{
  "success": true,
  "data": {
    "question": "What are the key risks?",
    "answer": "According to the document...",
    "context_used": ["chunk 1 text...", "chunk 2 text..."]
  }
}
```

---

## 🧠 How It Works (RAG Pipeline)

```
User uploads document
        ↓
Extract text (pdf-parse / fs.readFileSync)
        ↓
Split into chunks of ~500 characters
        ↓
Store chunks in MongoDB
        ↓
User asks a question
        ↓
Score each chunk by keyword overlap with question
        ↓
Take top 3 most relevant chunks
        ↓
Send question + chunks to OpenAI as context
        ↓
Return AI answer + context_used for explainability
```

---

## 📚 Libraries Used

| Library | Purpose |
|---------|---------|
| express | Web server + routing |
| mongoose | MongoDB ODM |
| multer | File upload handling |
| pdf-parse | Extract text from PDF |
| axios | HTTP calls to OpenAI API |
| ejs | Server-side HTML templates |
| dotenv | Environment variables |

---

## 💡 Assumptions
- Documents are stored on the server filesystem
- Chunks are stored in MongoDB for fast retrieval
- Retrieval uses keyword overlap (no vector embeddings)
- OpenAI gpt-3.5-turbo is used for answers
- Max file size is 10MB

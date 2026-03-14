const express = require('express');
const router = express.Router();
const path = require('path');

const Document = require('../models/Document');
const upload = require('../middleware/uploadMiddleware');
const { extractText } = require('../services/extractionService');
const { splitIntoChunks, findRelevantChunks } = require('../services/retrieval/retrievalService');
const { askLLM } = require('../services/llm/llmService');



// Home page
router.get('/', async (req, res, next) => {
  try {
    const documents = await Document.find().sort({ createdAt: -1 });
    res.render('home', { title: 'Document Assistant', documents });
  } catch (err) {
    next(err);
  }
});

//Chat page
router.get('/documents/:id', async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) return res.status(404).render('error', { title: 'Not Found', message: 'Document not found' });
    res.render('chat', { title: document.originalName, document });
  } catch (err) {
    next(err);
  }
});


// API ROUTES

//list all documents
router.get('/api/documents', async (req, res, next) => {
  try {
   const documents = await Document.find()
      .select('-chunks -extractedText')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: documents.length, data: documents });
  } catch (err) {
    next(err);
  }
});


// upload a document
router.post('/api/documents/upload', upload.single('document'), async (req, res, next) => {
  try {
  
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const originalName = req.file.originalname;

    const ext = path.extname(originalName).toLowerCase().replace('.', '');
    if (!['pdf', 'txt'].includes(ext)) {
      return res.status(400).json({ success: false, error: 'Only PDF and TXT files are supported' });
    }
    

    // Step 1: Extract raw text from the file
    const extractedText = await extractText(filePath, ext);

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'Could not extract text from document' });
    }

    // Step 2: Split text into chunks for retrieval
    const chunks = splitIntoChunks(extractedText, 500);

    // Step 3: Save document info + chunks to MongoDB
    const document = new Document({
      filename: req.file.filename,
      originalName,
      fileType: ext,
      extractedText,
      chunks,
      fileSize: req.file.size,
    });

    await document.save();

    res.status(201).json({
      success: true,
      data: {
        document_id: document._id,
        originalName: document.originalName,
        fileType: document.fileType,
        totalChunks: chunks.length,
        status: 'ready',
      },
    });

  } catch (err) {
    next(err);
  }
});


// ask a question about a document
router.post('/api/documents/:id/ask', async (req, res, next) => {
  try {
    const { question } = req.body;

    // Validate question
    if (!question || question.trim() === '') {
      return res.status(400).json({ success: false, error: 'Question is required' });
    }

    // Step 1: Find the document in MongoDB
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

    // Step 2: Find the most relevant chunks for this question
    const relevantChunks = findRelevantChunks(document.chunks, question, 3);

    // Step 3: Send question + context to OpenAI
    const answer = await askLLM(question, relevantChunks);

    res.json({
      success: true,
      data: {
        question,
        answer,
        context_used: relevantChunks, 
      },
    });

  } catch (err) {
    next(err);
  }
});


// delete a document
router.delete('/api/documents/:id', async (req, res, next) => {
  try {
    const document = await Document.findByIdAndDelete(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }
    res.json({ success: true, message: 'Document deleted' });
  } catch (err) {
    next(err);
  }
});


module.exports = router;

const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    filename: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      enum: ['pdf', 'txt'],
      required: true,
    },
    
    extractedText: {
      type: String,
      required: true,
    },
    
    chunks: {
      type: [String],
      default: [],
    },
    fileSize: {
      type: Number, 
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Document', documentSchema);

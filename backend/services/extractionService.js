const fs = require('fs');
const pdfParse = require('pdf-parse');


//Extracts text from a file based on its type.
async function extractText(filePath, fileType) {
  if (fileType === 'txt') {
    
    return fs.readFileSync(filePath, 'utf-8');
  }

  if (fileType === 'pdf') {
    // use pdf-parse library
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;  // pdf-parse returns extracted text
  }

  throw new Error('Unsupported file type. Only PDF and TXT are allowed.');
}

module.exports = { extractText };

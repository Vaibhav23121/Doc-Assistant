function splitIntoChunks(text, chunkSize = 500) {
  
  const cleaned = text.replace(/\s+/g, ' ').trim();

  const chunks = [];
  let start = 0;

  while (start < cleaned.length) {
    let end = start + chunkSize;

    // If we're not at the end, try to break at a sentence boundary
    if (end < cleaned.length) {
      const breakPoint = cleaned.lastIndexOf('.', end);
      if (breakPoint > start + 100) {  
        end = breakPoint + 1;
      }
    }

    const chunk = cleaned.slice(start, end).trim();
    if (chunk.length > 0) chunks.push(chunk);
    start = end;
  }

  return chunks;
}

//to find word in chumcks
function scoreChunk(chunk, question) {
  // Remove common stop words that add no meaning
  const stopWords = new Set([
    'the','a','an','is','are','was','were','in','on','at','to','for',
    'of','and','or','but','it','this','that','with','what','how','why',
    'when','where','who','which','do','does','did','have','has','had',
    'be','been','being','i','you','we','they','he','she','can','will',
    'would','could','should','may','might','about','from','by','as'
  ]);

  // Get meaningful words from the question
  const questionWords = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')  // remove punctuation
    .split(' ')
    .filter(w => w.length > 2 && !stopWords.has(w));

  const chunkLower = chunk.toLowerCase();

  // Count how many question words appear in this chunk
  let score = 0;
  for (const word of questionWords) {
    if (chunkLower.includes(word)) score++;
  }

  return score;
}
function findRelevantChunks(chunks, question, topN = 3) {
  // Score every chunk
  const scored = chunks.map((chunk, index) => ({
    chunk,
    index,
    score: scoreChunk(chunk, question),
  }));

  // Sort by score descending, take top N
  const topChunks = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, topN)
    .filter(item => item.score > 0);  // only include chunks with at least 1 match

  // If no matches found, return first 3 chunks as fallback
  if (topChunks.length === 0) {
    return chunks.slice(0, topN);
  }

  // Return in original document order (for better context flow)
  return topChunks
    .sort((a, b) => a.index - b.index)
    .map(item => item.chunk);
}

module.exports = { splitIntoChunks, findRelevantChunks, scoreChunk };

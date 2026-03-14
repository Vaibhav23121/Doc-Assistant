const axios = require('axios');


async function askLLM(question, contextChunks) {
  // Join all context chunks into one block of text
  const context = contextChunks.join('\n\n---\n\n');

  //system prompt —tells the AI how to behave
  const systemPrompt = `You are an assistant answering questions about a document.
Only answer using the provided context below.
If the answer is not found in the context, say exactly: "Information not found in document."
Be concise and clear.`;

  
  const userMessage = `Context from document:
${context}

Question: ${question}`;

  // Call OpenAI API
  const response = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user',   content: userMessage  },
      ],
      max_tokens: 500,
      temperature: 0.3,  
    },
    {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );

  // Extract the answer text from OpenAI's response
  return response.data.choices[0].message.content.trim();
}

module.exports = { askLLM };

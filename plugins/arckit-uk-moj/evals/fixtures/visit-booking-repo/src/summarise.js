// Synthetic evaluation fixture. Sends the visit request to an AI model for a summary.
const OpenAI = require('openai');

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const MODEL = 'gpt-4.1-mini';

async function summarise(request) {
  const response = await client.responses.create({
    model: MODEL,
    input: `Summarise this prison visit request for the visits team:\n${JSON.stringify(request)}`,
  });
  return { model: MODEL, text: response.output_text };
}

module.exports = { summarise };

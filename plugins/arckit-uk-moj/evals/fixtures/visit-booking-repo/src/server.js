// Synthetic evaluation fixture.
const express = require('express');
const { summarise } = require('./summarise');

const app = express();
app.use(express.json());

app.post('/requests', async (req, res) => {
  const summary = await summarise(req.body);
  console.log(JSON.stringify({ event: 'summary', model: summary.model, at: new Date().toISOString() }));
  res.status(201).json({ summary: summary.text });
});

app.listen(process.env.PORT || 3000);

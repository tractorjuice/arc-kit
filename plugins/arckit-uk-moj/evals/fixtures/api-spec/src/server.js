// Synthetic evaluation fixture.
const express = require('express');
const { summarise } = require('./summarise');
const visitsApi = require('./visits-api');

const app = express();
app.use(express.json());
app.use('/v1', visitsApi);

app.post('/requests', async (req, res) => {
  const summary = await summarise(req.body);
  console.log(JSON.stringify({ event: 'summary', model: summary.model, at: new Date().toISOString() }));
  res.status(201).json({ summary: summary.text });
});

app.listen(process.env.PORT || 3000);

// Synthetic evaluation fixture. The service, its data and its figures are invented.
const express = require('express');

const router = express.Router();
const visits = []; // stands in for the database table

function problem(res, status, title, detail) {
  res.status(status).type('application/problem+json').json({
    type: `https://visit-booking.example/problems/${status}`,
    title,
    status,
    detail,
  });
}

// List visits, a page at a time.
router.get('/visits', (req, res) => {
  const page = Number(req.query.page || 1);
  const perPage = Number(req.query.per_page || 50);
  const start = (page - 1) * perPage;
  res.json({ items: visits.slice(start, start + perPage), page, per_page: perPage, total: visits.length });
});

router.post('/visits', (req, res) => {
  if (!req.body.prisonId) return problem(res, 400, 'Invalid request', "Field 'prisonId' is required");
  const visit = { id: visits.length + 1, ...req.body };
  visits.push(visit);
  return res.status(201).json(visit);
});

router.get('/visits/:visitId', (req, res) => {
  const visit = visits.find((v) => v.id === Number(req.params.visitId));
  if (!visit) return problem(res, 404, 'Not found', 'No visit has that ID');
  return res.json(visit);
});

// Prisons and their visiting slots, for the booking partner's kiosk.
router.get('/prisons', (req, res) => {
  if (req.query.api_key !== process.env.PRISONS_API_KEY) return problem(res, 401, 'Unauthorised', 'A valid key is required');
  return res.json({ items: [] });
});

module.exports = router;

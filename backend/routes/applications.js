const express = require('express');
const pool = require('../db');
const { authMiddleware } = require('../middleware');

const router = express.Router();

// GET all applications for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { search, status } = req.query;
    let query = 'SELECT * FROM applications WHERE user_id = $1';
    const params = [req.user.id];

    if (search) {
      query += ` AND (company ILIKE $${params.length + 1} OR role ILIKE $${params.length + 1})`;
      params.push(`%${search}%`);
    }
    if (status) {
      query += ` AND status = $${params.length + 1}`;
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// GET stats for dashboard — must be before /:id
router.get('/meta/stats', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE status = 'applied') AS applied,
        COUNT(*) FILTER (WHERE status = 'interview') AS interview,
        COUNT(*) FILTER (WHERE status = 'offer') AS offer,
        COUNT(*) FILTER (WHERE status = 'rejected') AS rejected
       FROM applications WHERE user_id = $1`,
      [req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// GET single application
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM applications WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ error: 'Application not found' });

    const app = result.rows[0];
    const contacts = await pool.query(
      'SELECT * FROM contacts WHERE application_id = $1',
      [app.id]
    );
    app.contacts = contacts.rows;
    res.json(app);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch application' });
  }
});

// POST create application
router.post('/', authMiddleware, async (req, res) => {
  const { company, role, status, location, salary, url, notes, follow_up, applied_at } = req.body;
  if (!company || !role)
    return res.status(400).json({ error: 'Company and role are required' });
  try {
    const result = await pool.query(
      `INSERT INTO applications 
        (user_id, company, role, status, location, salary, url, notes, follow_up, applied_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [req.user.id, company, role, status || 'applied', location || '',
       salary || '', url || '', notes || '', follow_up || null, applied_at || new Date()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create application' });
  }
});

// PUT update application
router.put('/:id', authMiddleware, async (req, res) => {
  const { company, role, status, location, salary, url, notes, follow_up, applied_at } = req.body;
  try {
    const result = await pool.query(
      `UPDATE applications SET
        company=$1, role=$2, status=$3, location=$4, salary=$5,
        url=$6, notes=$7, follow_up=$8, applied_at=$9, updated_at=NOW()
       WHERE id=$10 AND user_id=$11 RETURNING *`,
      [company, role, status, location || '', salary || '',
       url || '', notes || '', follow_up || null, applied_at, req.params.id, req.user.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ error: 'Application not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update application' });
  }
});

// DELETE application
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM applications WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (!result.rows.length)
      return res.status(404).json({ error: 'Application not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete application' });
  }
});

module.exports = router;
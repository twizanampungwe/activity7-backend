require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

// ====== EDIT THESE TWO LINES TO MATCH YOUR SUPABASE TABLE ======
const TABLE = 'records';
const FIELDS = ['title', 'category', 'description', 'status',];
// ================================================================

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// Guide page
app.get('/', (req, res) => {
  res.send(`
    <h1>Activity 7 Backend API</h1>
    <p>Student event proposal system</p>
    <ul>
      <li>GET /health</li>
      <li>GET /api/records</li>
      <li>GET /api/records/:id</li>
      <li>POST /api/records</li>
      <li>PUT /api/records/:id</li>
      <li>DELETE /api/records/:id</li>
    </ul>
    <p>Fields: ${FIELDS.join(', ')}</p>
  `);
});

// Health check
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    console.error('Health check failed:', err);
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

// GET all
app.get('/api/records', async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM ${TABLE} ORDER BY id`);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch records' });
  }
});

// GET one
app.get('/api/records/:id', async (req, res) => {
  try {
    const result = await pool.query(`SELECT * FROM ${TABLE} WHERE id = $1`, [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Record not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch record' });
  }
});

// POST create
app.post('/api/records', async (req, res) => {
  try {
    const cols = FIELDS.filter((f) => req.body[f] !== undefined);
    if (cols.length === 0) return res.status(400).json({ error: 'No valid fields provided' });
    const values = cols.map((f) => req.body[f]);
    const placeholders = cols.map((_, i) => `$${i + 1}`).join(', ');
    const result = await pool.query(
      `INSERT INTO ${TABLE} (${cols.join(', ')}) VALUES (${placeholders}) RETURNING *`,
      values
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create record' });
  }
});

// PUT update
app.put('/api/records/:id', async (req, res) => {
  try {
    const cols = FIELDS.filter((f) => req.body[f] !== undefined);
    if (cols.length === 0) return res.status(400).json({ error: 'No valid fields provided' });
    const values = cols.map((f) => req.body[f]);
    const setClause = cols.map((f, i) => `${f} = $${i + 1}`).join(', ');
    values.push(req.params.id);
    const result = await pool.query(
      `UPDATE ${TABLE} SET ${setClause} WHERE id = $${values.length} RETURNING *`,
      values
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Record not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update record' });
  }
});

// DELETE
app.delete('/api/records/:id', async (req, res) => {
  try {
    const result = await pool.query(`DELETE FROM ${TABLE} WHERE id = $1 RETURNING *`, [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Record not found' });
    res.json({ message: 'Record deleted', record: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete record' });
  }
});

// Route not found (keep this LAST)
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

import pool from '../config/db.js';

// 1. Create a transaction -> POST /transactions
export const createTransaction = async (req, res) => {
  try {
    const { type, category, amount, description, transaction_date } = req.body;
    const userId = req.userId;

    // Validate required fields
    if (!type || !category || !amount) {
      return res.status(400).json({
        status: 'error',
        message: 'Type, category, and amount are required',
      });
    }

    if (!['income', 'expense'].includes(type.toLowerCase())) {
      return res.status(400).json({
        status: 'error',
        message: 'Type must be either "income" or "expense"',
      });
    }

    if (Number(amount) <= 0 || isNaN(Number(amount))) {
      return res.status(400).json({
        status: 'error',
        message: 'Amount must be a positive number',
      });
    }

    const query = `
      INSERT INTO transactions (user_id, type, category, amount, description, transaction_date)
      VALUES ($1, $2, $3, $4, $5, COALESCE($6, CURRENT_DATE))
      RETURNING *
    `;

    const values = [
      userId,
      type.toLowerCase().trim(),
      category.toLowerCase().trim(),
      amount,
      description ? description.trim() : null,
      transaction_date || null,
    ];

    const result = await pool.query(query, values);

    res.status(201).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Create transaction error:', error.message);
    res.status(500).json({ status: 'error', message: 'Server error creating transaction' });
  }
};

// 2. Get user transactions (with optional category & date filtering) -> GET /transactions
export const getTransactions = async (req, res) => {
  try {
    const userId = req.userId;
    const { category, date, startDate, endDate } = req.query;

    let query = 'SELECT * FROM transactions WHERE user_id = $1';
    const values = [userId];
    let paramIndex = 2;

    if (category) {
      query += ` AND LOWER(category) = LOWER($${paramIndex})`;
      values.push(category.trim());
      paramIndex++;
    }

    if (date) {
      query += ` AND transaction_date = $${paramIndex}`;
      values.push(date);
      paramIndex++;
    }

    if (startDate) {
      query += ` AND transaction_date >= $${paramIndex}`;
      values.push(startDate);
      paramIndex++;
    }

    if (endDate) {
      query += ` AND transaction_date <= $${paramIndex}`;
      values.push(endDate);
      paramIndex++;
    }

    query += ' ORDER BY transaction_date DESC, created_at DESC';

    const result = await pool.query(query, values);

    res.status(200).json({
      status: 'success',
      count: result.rows.length,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get transactions error:', error.message);
    res.status(500).json({ status: 'error', message: 'Server error retrieving transactions' });
  }
};

// 3. Monthly summary -> GET /transactions/summary?month=2026-12
export const getMonthlySummary = async (req, res) => {
  try {
    const userId = req.userId;
    const { month } = req.query; // Expected format: YYYY-MM

    if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid month query parameter in YYYY-MM format (e.g. ?month=2026-12)',
      });
    }

    const startDate = `${month}-01`;

    const query = `
      SELECT
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses
      FROM transactions
      WHERE user_id = $1
        AND transaction_date >= $2::date
        AND transaction_date < ($2::date + INTERVAL '1 month')
    `;

    const result = await pool.query(query, [userId, startDate]);

    const totalIncome = parseFloat(result.rows[0].total_income);
    const totalExpenses = parseFloat(result.rows[0].total_expenses);
    const balance = totalIncome - totalExpenses;

    res.status(200).json({
      status: 'success',
      data: {
        month,
        total_income: totalIncome,
        total_expenses: totalExpenses,
        balance,
      },
    });
  } catch (error) {
    console.error('Monthly summary error:', error.message);
    res.status(500).json({
      status: 'error',
      message: 'Server error generating monthly summary',
    });
  }
};

// 4. Update a transaction -> PUT /transactions/:id
export const updateTransaction = async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;
    const { type, category, amount, description, transaction_date } = req.body;

    // Check if transaction exists and belongs to the user
    const existing = await pool.query(
      'SELECT * FROM transactions WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Transaction not found',
      });
    }

    if (type && !['income', 'expense'].includes(type.toLowerCase())) {
      return res.status(400).json({
        status: 'error',
        message: 'Type must be either "income" or "expense"',
      });
    }

    if (amount !== undefined && (Number(amount) <= 0 || isNaN(Number(amount)))) {
      return res.status(400).json({
        status: 'error',
        message: 'Amount must be a positive number',
      });
    }

    const current = existing.rows[0];

    const updatedQuery = `
      UPDATE transactions
      SET type = $1,
          category = $2,
          amount = $3,
          description = $4,
          transaction_date = $5
      WHERE id = $6 AND user_id = $7
      RETURNING *
    `;

    const values = [
      type ? type.toLowerCase().trim() : current.type,
      category ? category.toLowerCase().trim() : current.category,
      amount !== undefined ? amount : current.amount,
      description !== undefined ? description.trim() : current.description,
      transaction_date || current.transaction_date,
      id,
      userId,
    ];

    const result = await pool.query(updatedQuery, values);

    res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Update transaction error:', error.message);
    res.status(500).json({ status: 'error', message: 'Server error updating transaction' });
  }
};

// 5. Delete a transaction -> DELETE /transactions/:id
export const deleteTransaction = async (req, res) => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Transaction not found',
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Transaction deleted successfully',
    });
  } catch (error) {
    console.error('Delete transaction error:', error.message);
    res.status(500).json({ status: 'error', message: 'Server error deleting transaction' });
  }
};

import express from 'express';
import protect from '../middleware/authMiddleware.js';
import {
  createTransaction,
  getTransactions,
  getMonthlySummary,
  updateTransaction,
  deleteTransaction,
} from '../controllers/transactionController.js';
import {
  validateCreateTransaction,
  validateUpdateTransaction,
  validateTransactionId,
  validateMonthlySummary,
} from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * /transactions:
 *   post:
 *     summary: Create a new income or expense transaction
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [type, category, amount]
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [income, expense]
 *                 example: expense
 *               category:
 *                 type: string
 *                 example: data
 *               amount:
 *                 type: number
 *                 example: 5000
 *               description:
 *                 type: string
 *                 example: Monthly data subscription
 *               transaction_date:
 *                 type: string
 *                 format: date
 *                 example: 2026-12-11
 *     responses:
 *       201:
 *         description: Transaction created successfully
 *       401:
 *         description: Unauthorized
 */
router.post('/', validateCreateTransaction, createTransaction);

/**
 * @swagger
 * /transactions:
 *   get:
 *     summary: Retrieve user transactions (with optional category & date filters)
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category (e.g., food, data, allowance)
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by exact date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: List of transactions
 */
router.get('/', getTransactions);

/**
 * @swagger
 * /transactions/summary:
 *   get:
 *     summary: Generate monthly financial summary (income, expenses, and balance)
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: month
 *         required: true
 *         schema:
 *           type: string
 *           example: 2026-12
 *         description: Month in YYYY-MM format
 *     responses:
 *       200:
 *         description: Monthly summary generated
 */
router.get('/summary', validateMonthlySummary, getMonthlySummary);

/**
 * @swagger
 * /transactions/{id}:
 *   put:
 *     summary: Update an existing transaction
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Transaction UUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [income, expense]
 *               category:
 *                 type: string
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *               transaction_date:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Transaction updated successfully
 *       404:
 *         description: Transaction not found
 */
router.put('/:id', validateUpdateTransaction, updateTransaction);

/**
 * @swagger
 * /transactions/{id}:
 *   delete:
 *     summary: Delete a transaction
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Transaction UUID
 *     responses:
 *       200:
 *         description: Transaction deleted successfully
 *       404:
 *         description: Transaction not found
 */
router.delete('/:id', validateTransactionId, deleteTransaction);

export default router;

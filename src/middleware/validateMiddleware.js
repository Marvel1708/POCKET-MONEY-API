import { body, param, query, validationResult } from 'express-validator';

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

export const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  handleValidationErrors,
];

export const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

export const validateCreateTransaction = [
  body('type')
    .trim()
    .notEmpty().withMessage('Type is required')
    .isIn(['income', 'expense']).withMessage('Type must be either "income" or "expense"'),
  body('category')
    .trim()
    .notEmpty().withMessage('Category is required')
    .isLength({ max: 50 }).withMessage('Category cannot exceed 50 characters'),
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
  body('description')
    .optional()
    .trim()
    .isString().withMessage('Description must be text'),
  body('transaction_date')
    .optional()
    .isISO8601().withMessage('Transaction date must be a valid date (YYYY-MM-DD)'),
  handleValidationErrors,
];

export const validateUpdateTransaction = [
  param('id')
    .isUUID().withMessage('Transaction ID must be a valid UUID'),
  body('type')
    .optional()
    .trim()
    .isIn(['income', 'expense']).withMessage('Type must be either "income" or "expense"'),
  body('category')
    .optional()
    .trim()
    .notEmpty().withMessage('Category cannot be empty')
    .isLength({ max: 50 }).withMessage('Category cannot exceed 50 characters'),
  body('amount')
    .optional()
    .isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
  body('description')
    .optional()
    .trim(),
  body('transaction_date')
    .optional()
    .isISO8601().withMessage('Transaction date must be a valid date (YYYY-MM-DD)'),
  handleValidationErrors,
];

export const validateTransactionId = [
  param('id')
    .isUUID().withMessage('Transaction ID must be a valid UUID'),
  handleValidationErrors,
];

export const validateMonthlySummary = [
  query('month')
    .notEmpty().withMessage('Month query parameter is required')
    .matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage('Month must be in YYYY-MM format (e.g. 2026-12)'),
  handleValidationErrors,
];

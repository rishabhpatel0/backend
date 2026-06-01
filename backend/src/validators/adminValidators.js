import { body, param } from 'express-validator';

export const updateRoleValidator = [
  param('id').isMongoId().withMessage('Invalid user ID'),
  body('role').isIn(['user', 'admin']).withMessage('Role must be user or admin'),
];

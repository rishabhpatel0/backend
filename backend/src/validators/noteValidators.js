import { body, param } from 'express-validator';

export const createNoteValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('content').trim().notEmpty().withMessage('Content is required').isLength({ max: 5000 }),
];

export const updateNoteValidator = [
  param('id').isMongoId().withMessage('Invalid note ID'),
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty').isLength({ max: 200 }),
  body('content').optional().trim().notEmpty().withMessage('Content cannot be empty').isLength({ max: 5000 }),
  body().custom((_, { req }) => {
    if (req.body.title === undefined && req.body.content === undefined) {
      throw new Error('At least one of title or content is required');
    }
    return true;
  }),
];

export const noteIdValidator = [
  param('id').isMongoId().withMessage('Invalid note ID'),
];

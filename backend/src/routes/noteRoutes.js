import { Router } from 'express';
import {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
} from '../controllers/noteController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createNoteValidator,
  updateNoteValidator,
  noteIdValidator,
} from '../validators/noteValidators.js';

const router = Router();

router.use(protect);

router.route('/').get(getNotes).post(createNoteValidator, validate, createNote);
router
  .route('/:id')
  .get(noteIdValidator, validate, getNote)
  .put(updateNoteValidator, validate, updateNote)
  .delete(noteIdValidator, validate, deleteNote);

export default router;

import { Note } from '../models/Note.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * @swagger
 * /api/v1/notes:
 *   get:
 *     summary: Get all notes (own notes for users, all for admin)
 *     tags: [Notes]
 *     responses:
 *       200:
 *         description: List of notes
 */
export const getNotes = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
  const notes = await Note.find(filter).sort({ updatedAt: -1 }).populate('user', 'name email');

  res.json({ success: true, count: notes.length, data: notes });
});

/**
 * @swagger
 * /api/v1/notes/{id}:
 *   get:
 *     summary: Get a single note
 *     tags: [Notes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Note details
 */
export const getNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id).populate('user', 'name email');
  if (!note) {
    throw new AppError('Note not found', 404);
  }

  if (req.user.role !== 'admin' && note.user._id.toString() !== req.user._id.toString()) {
    throw new AppError('You do not have permission to access this note', 403);
  }

  res.json({ success: true, data: note });
});

/**
 * @swagger
 * /api/v1/notes:
 *   post:
 *     summary: Create a note
 *     tags: [Notes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, content]
 *             properties:
 *               title: { type: string }
 *               content: { type: string }
 *     responses:
 *       201:
 *         description: Note created
 */
export const createNote = asyncHandler(async (req, res) => {
  const note = await Note.create({
    title: req.body.title,
    content: req.body.content,
    user: req.user._id,
  });

  res.status(201).json({ success: true, data: note });
});

/**
 * @swagger
 * /api/v1/notes/{id}:
 *   put:
 *     summary: Update a note
 *     tags: [Notes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Note updated
 */
export const updateNote = asyncHandler(async (req, res) => {
  let note = await Note.findById(req.params.id);
  if (!note) {
    throw new AppError('Note not found', 404);
  }

  if (req.user.role !== 'admin' && note.user.toString() !== req.user._id.toString()) {
    throw new AppError('You do not have permission to update this note', 403);
  }

  const updates = {};
  if (req.body.title !== undefined) updates.title = req.body.title;
  if (req.body.content !== undefined) updates.content = req.body.content;

  note = await Note.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, data: note });
});

/**
 * @swagger
 * /api/v1/notes/{id}:
 *   delete:
 *     summary: Delete a note
 *     tags: [Notes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Note deleted
 */
export const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findById(req.params.id);
  if (!note) {
    throw new AppError('Note not found', 404);
  }

  if (req.user.role !== 'admin' && note.user.toString() !== req.user._id.toString()) {
    throw new AppError('You do not have permission to delete this note', 403);
  }

  await note.deleteOne();
  res.json({ success: true, message: 'Note deleted successfully' });
});

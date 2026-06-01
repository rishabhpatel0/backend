import { Router } from 'express';
import { listUsers, updateUserRole } from '../controllers/adminController.js';
import { protect, restrictTo } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateRoleValidator } from '../validators/adminValidators.js';

const router = Router();

router.use(protect, restrictTo('admin'));

router.get('/users', listUsers);
router.patch('/users/:id/role', updateRoleValidator, validate, updateUserRole);

export default router;

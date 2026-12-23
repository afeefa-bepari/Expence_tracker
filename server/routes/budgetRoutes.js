import { Router } from 'express';
import {
  deleteBudget,
  getBudgets,
  upsertBudget,
} from '../controllers/budgetController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import {
  budgetQuerySchema,
  upsertBudgetSchema,
} from '../validators/budgetValidators.js';

const router = Router();

router.use(requireAuth);

router.get('/', validate(budgetQuerySchema, 'query'), getBudgets);
router.post('/', validate(upsertBudgetSchema), upsertBudget);
router.delete('/:id', deleteBudget);

export default router;

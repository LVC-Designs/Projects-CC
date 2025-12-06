import { Router } from 'express';
import {
  generateThread,
  getThreads,
  getThread,
  updateThread,
  deleteThread,
  previewThread,
} from '../controllers/threadController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/generate', authenticateToken, generateThread);

router.get('/', authenticateToken, getThreads);

router.get('/:id', authenticateToken, getThread);

router.get('/:id/preview', authenticateToken, previewThread);

router.put('/:id', authenticateToken, updateThread);

router.delete('/:id', authenticateToken, deleteThread);

export default router;
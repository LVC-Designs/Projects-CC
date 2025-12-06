import { Router } from 'express';
import {
  publishThread,
  getTwitterAuthUrl,
  handleTwitterCallback,
  getLinkedInAuthUrl,
  handleLinkedInCallback,
  getThreadAnalytics,
} from '../controllers/socialController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/threads/:id/publish', authenticateToken, publishThread);

router.get('/twitter/auth', authenticateToken, getTwitterAuthUrl);

router.post('/twitter/callback', authenticateToken, handleTwitterCallback);

router.get('/linkedin/auth', authenticateToken, getLinkedInAuthUrl);

router.post('/linkedin/callback', authenticateToken, handleLinkedInCallback);

router.get('/threads/:id/analytics', authenticateToken, getThreadAnalytics);

export default router;
import { Router } from 'express';
import {
  uploadPDF,
  createPaper,
  fetchArxivPaper,
  fetchDOIPaper,
  getUserPapers,
  getPaper,
} from '../controllers/paperController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.post('/upload', authenticateToken, uploadPDF, createPaper);

router.post('/fetch-arxiv', authenticateToken, fetchArxivPaper);

router.post('/fetch-doi', authenticateToken, fetchDOIPaper);

router.get('/', authenticateToken, getUserPapers);

router.get('/:id', authenticateToken, getPaper);

export default router;
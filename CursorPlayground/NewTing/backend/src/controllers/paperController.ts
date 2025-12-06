import { Request, Response, RequestHandler } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import pool from '../models';
import { PDFService } from '../services/pdfService';
import { ArxivService } from '../services/arxivService';
import { DOIService } from '../services/doiService';
import { Paper } from '../types';

const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

export const uploadPDF: RequestHandler = upload.single('pdf');

export const createPaper = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    const paperId = uuidv4();
    const filePath = req.file.path;

    try {
      const { text, sections, figures, metadata } = await PDFService.processPDF(filePath);

      const title = PDFService.extractTitle(text);
      const authors = PDFService.extractAuthors(text);

      const result = await pool.query(
        `INSERT INTO papers
        (id, user_id, title, authors, content_text, sections, figures, pdf_path, processing_status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [
          paperId,
          userId,
          title,
          authors,
          text,
          JSON.stringify(sections),
          JSON.stringify(figures),
          filePath,
          'completed'
        ]
      );

      const paper = result.rows[0];

      res.status(201).json({
        message: 'Paper uploaded and processed successfully',
        paper: {
          id: paper.id,
          title: paper.title,
          authors: paper.authors,
          processing_status: paper.processing_status,
          created_at: paper.created_at,
        },
      });
    } catch (processingError) {
      await pool.query(
        `INSERT INTO papers
        (id, user_id, title, pdf_path, processing_status, error_message)
        VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          paperId,
          userId,
          'Processing Failed',
          filePath,
          'failed',
          processingError.message
        ]
      );

      res.status(500).json({
        error: 'Failed to process PDF',
        details: processingError.message,
      });
    }
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const fetchArxivPaper = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { arxiv_id } = req.body;

    if (!arxiv_id) {
      return res.status(400).json({ error: 'ArXiv ID is required' });
    }

    if (!ArxivService.isValidArxivId(arxiv_id)) {
      return res.status(400).json({ error: 'Invalid ArXiv ID format' });
    }

    try {
      const arxivPaper = await ArxivService.fetchPaper(arxiv_id);
      const pdfBuffer = await ArxivService.fetchPDF(arxiv_id);

      const paperId = uuidv4();
      const fileName = `arxiv_${arxiv_id.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      const filePath = path.join('uploads', fileName);

      fs.writeFileSync(filePath, pdfBuffer);

      const { text, sections, figures } = await PDFService.processPDF(filePath);

      const result = await pool.query(
        `INSERT INTO papers
        (id, user_id, title, authors, arxiv_id, abstract, content_text, sections, figures, pdf_path, pdf_url, processing_status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *`,
        [
          paperId,
          userId,
          arxivPaper.title,
          arxivPaper.authors,
          arxiv_id,
          arxivPaper.abstract,
          text,
          JSON.stringify(sections),
          JSON.stringify(figures),
          filePath,
          arxivPaper.pdfUrl,
          'completed'
        ]
      );

      const paper = result.rows[0];

      res.status(201).json({
        message: 'ArXiv paper fetched and processed successfully',
        paper: {
          id: paper.id,
          title: paper.title,
          authors: paper.authors,
          arxiv_id: paper.arxiv_id,
          abstract: paper.abstract,
          processing_status: paper.processing_status,
          created_at: paper.created_at,
        },
      });
    } catch (fetchError) {
      res.status(400).json({
        error: 'Failed to fetch ArXiv paper',
        details: fetchError.message,
      });
    }
  } catch (error) {
    console.error('ArXiv fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const fetchDOIPaper = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { doi } = req.body;

    if (!doi) {
      return res.status(400).json({ error: 'DOI is required' });
    }

    if (!DOIService.isValidDOI(doi)) {
      return res.status(400).json({ error: 'Invalid DOI format' });
    }

    try {
      const doiPaper = await DOIService.fetchPaper(doi);
      const paperId = uuidv4();

      let pdfPath = null;
      let contentText = null;
      let sections = null;
      let figures = null;

      const pdfBuffer = await DOIService.fetchFullTextPDF(doi);
      if (pdfBuffer) {
        const fileName = `doi_${doi.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
        pdfPath = path.join('uploads', fileName);
        fs.writeFileSync(pdfPath, pdfBuffer);

        try {
          const pdfData = await PDFService.processPDF(pdfPath);
          contentText = pdfData.text;
          sections = pdfData.sections;
          figures = pdfData.figures;
        } catch (pdfError) {
          console.warn('Could not process PDF for DOI paper:', pdfError.message);
        }
      }

      const result = await pool.query(
        `INSERT INTO papers
        (id, user_id, title, authors, doi, abstract, content_text, sections, figures, pdf_path, processing_status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *`,
        [
          paperId,
          userId,
          doiPaper.title,
          doiPaper.authors,
          doi,
          doiPaper.abstract,
          contentText,
          sections ? JSON.stringify(sections) : null,
          figures ? JSON.stringify(figures) : null,
          pdfPath,
          'completed'
        ]
      );

      const paper = result.rows[0];

      res.status(201).json({
        message: 'DOI paper fetched successfully',
        paper: {
          id: paper.id,
          title: paper.title,
          authors: paper.authors,
          doi: paper.doi,
          abstract: paper.abstract,
          processing_status: paper.processing_status,
          created_at: paper.created_at,
        },
      });
    } catch (fetchError) {
      res.status(400).json({
        error: 'Failed to fetch DOI paper',
        details: fetchError.message,
      });
    }
  } catch (error) {
    console.error('DOI fetch error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getUserPapers = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const result = await pool.query(
      `SELECT id, title, authors, doi, arxiv_id, abstract, processing_status, upload_date, created_at
       FROM papers
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM papers WHERE user_id = $1',
      [userId]
    );

    const totalCount = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalCount / Number(limit));

    res.json({
      papers: result.rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: totalCount,
        totalPages,
      },
    });
  } catch (error) {
    console.error('Get papers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPaper = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await pool.query(
      'SELECT * FROM papers WHERE id = $1 AND user_id = $2',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Paper not found' });
    }

    const paper = result.rows[0];

    res.json({ paper });
  } catch (error) {
    console.error('Get paper error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
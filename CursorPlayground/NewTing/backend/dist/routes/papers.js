"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const paperController_1 = require("../controllers/paperController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/upload', auth_1.authenticateToken, paperController_1.uploadPDF, paperController_1.createPaper);
router.post('/fetch-arxiv', auth_1.authenticateToken, paperController_1.fetchArxivPaper);
router.post('/fetch-doi', auth_1.authenticateToken, paperController_1.fetchDOIPaper);
router.get('/', auth_1.authenticateToken, paperController_1.getUserPapers);
router.get('/:id', auth_1.authenticateToken, paperController_1.getPaper);
exports.default = router;
//# sourceMappingURL=papers.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const threadController_1 = require("../controllers/threadController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/generate', auth_1.authenticateToken, threadController_1.generateThread);
router.get('/', auth_1.authenticateToken, threadController_1.getThreads);
router.get('/:id', auth_1.authenticateToken, threadController_1.getThread);
router.get('/:id/preview', auth_1.authenticateToken, threadController_1.previewThread);
router.put('/:id', auth_1.authenticateToken, threadController_1.updateThread);
router.delete('/:id', auth_1.authenticateToken, threadController_1.deleteThread);
exports.default = router;
//# sourceMappingURL=threads.js.map
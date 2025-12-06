"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const socialController_1 = require("../controllers/socialController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/threads/:id/publish', auth_1.authenticateToken, socialController_1.publishThread);
router.get('/twitter/auth', auth_1.authenticateToken, socialController_1.getTwitterAuthUrl);
router.post('/twitter/callback', auth_1.authenticateToken, socialController_1.handleTwitterCallback);
router.get('/linkedin/auth', auth_1.authenticateToken, socialController_1.getLinkedInAuthUrl);
router.post('/linkedin/callback', auth_1.authenticateToken, socialController_1.handleLinkedInCallback);
router.get('/threads/:id/analytics', auth_1.authenticateToken, socialController_1.getThreadAnalytics);
exports.default = router;
//# sourceMappingURL=social.js.map
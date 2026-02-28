import express from 'express';
import { loginFunc, resetPassword, sendResetLink, sendVerificationLink, signupFunc, verifyLink } from '../controllers/auth.controller.js';
import { verifyToken } from '../middleware/verifyToken.middleware.js';
import dbMiddleware from '../middleware/checkDbConnection.js';

const router = express.Router();

router.post("/login",dbMiddleware , loginFunc)
router.post("/signup", dbMiddleware ,signupFunc)
router.post("/send-reset-link", sendResetLink)
// Protected Routes OR Endpoints
router.post("/reset-password", resetPassword);
router.post("/verify-link", verifyToken(process.env.EMAIL_VERIFY_SECRET), verifyLink);
router.post("/send-verification-link", verifyToken(process.env.AUTH_JWT_SECRET), sendVerificationLink)

export default router;
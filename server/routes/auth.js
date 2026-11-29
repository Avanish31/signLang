import express from 'express';
import bcrypt from 'bcryptjs';
import { connectDB } from '../db.js';
import { User } from '../models/User.js';
import {
  SESSION_COOKIE_NAME,
  clearSessionCookie,
  setSessionCookie,
  verifySessionToken,
} from '../utils/session.js';

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

router.post('/signup', async (req, res) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    await connectDB();

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash });

    setSessionCookie(res, user._id);
    return res.status(201).json({ user: serializeUser(user) });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    console.error('Signup error:', err);
    return res.status(500).json({ error: 'Unable to create account. Please try again.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    await connectDB();

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    setSessionCookie(res, user._id);
    return res.json({ user: serializeUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to log in. Please try again.' });
  }
});

router.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  return res.json({ ok: true });
});

router.get('/me', async (req, res) => {
  try {
    const token = req.cookies?.[SESSION_COOKIE_NAME];
    const payload = verifySessionToken(token);
    if (!payload) {
      return res.json({ user: null });
    }

    await connectDB();

    const user = await User.findById(payload.sub).select('-passwordHash').lean();
    if (!user) {
      clearSessionCookie(res);
      return res.json({ user: null });
    }

    return res.json({ user: serializeUser(user) });
  } catch (err) {
    console.error('Auth me error:', err);
    return res.json({ user: null });
  }
});

export default router;

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/user');
const University = require('../models/university');
const auth = require('../middleware/auth');
const { sendPasswordResetEmail, sendVerificationEmail } = require('../utils/email');

const router = express.Router();
const googleClient = process.env.GOOGLE_CLIENT_ID
  ? new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
  : null;

function signAuthToken(user) {
  return jwt.sign(
    { sub: user._id, role: user.role },
    process.env.JWT_SECRET || 'replace_this_with_a_strong_secret',
    { expiresIn: '8h' }
  );
}

function hashResetToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

const ETHIOPIAN_PHONE_REGEX = /^(\+251|0)[79]\d{8}$/;
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

// Simple in-memory per-IP rate limiter for auth endpoints (no external deps)
const authBuckets = new Map();
function createRateLimiter(maxRequests, windowMs) {
  return (req, res, next) => {
    const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const entry = authBuckets.get(key);

    if (!entry || now > entry.resetAt) {
      authBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (entry.count >= maxRequests) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: `Too many requests. Please wait ${retryAfter} seconds and try again.`,
      });
    }

    entry.count += 1;
    return next();
  };
}

const loginLimiter = createRateLimiter(12, 15 * 60 * 1000);
const registerLimiter = createRateLimiter(8, 15 * 60 * 1000);
const forgotLimiter = createRateLimiter(5, 15 * 60 * 1000);

function normalizePhone(raw) {
  if (typeof raw !== 'string') return '';
  // Strip spaces, dashes, parentheses so formatted inputs like "0912 345 678" work cleanly
  return raw.replace(/[\s\-()]/g, '').trim();
}

function sanitizeLog(val) {
  return String(val || '').replace(/[\r\n]/g, ' ').slice(0, 120);
}

async function resolveUniversity(universityName) {
  const trimmed = typeof universityName === 'string' ? universityName.trim() : '';
  if (!trimmed) {
    return { universityId: null, universityCode: null, universityName: '' };
  }

  let university = await University.findOne({ name: trimmed });
  if (!university) {
    const baseCode =
      trimmed
        .split(/\s+/)
        .map((word) => word.charAt(0).toUpperCase())
        .join('')
        .substring(0, 6) || 'UNI';

    let code = baseCode;
    let counter = 1;
    while (await University.findOne({ code })) {
      code = `${baseCode}${counter}`;
      counter++;
    }

    university = new University({
      name: trimmed,
      code,
      verified: false
    });
    await university.save();
  }

  return {
    universityId: university._id,
    universityCode: university.code,
    universityName: university.name
  };
}

async function buildUserPayload(user, resolvedUniversityName) {
  let universityName = typeof resolvedUniversityName === 'string' ? resolvedUniversityName : '';
  if (resolvedUniversityName === undefined && user.universityId) {
    const uni = await University.findById(user.universityId).select('name');
    universityName = uni ? uni.name : '';
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    department: user.department || '',
    universityId: user.universityId || null,
    universityCode: user.universityCode || null,
    universityName: universityName || '',
    studentId: user.studentId || '',
    emailVerified: Boolean(user.emailVerified),
    authProvider: user.authProvider || 'local',
    hasPassword: Boolean(user.passwordHash)
  };
}

router.post('/register', registerLimiter, async (req, res) => {
  try {
    // Explicit allow-list only — prevents mass assignment (never trust req.body.role or _id)
    const rawName = req.body?.name;
    const rawEmail = req.body?.email;
    const rawPassword = req.body?.password;
    const rawUniversityName = req.body?.universityName;
    const rawPhone = req.body?.phone;
    const rawDepartment = req.body?.department;

    if (typeof rawName !== 'string' || typeof rawEmail !== 'string' || typeof rawPassword !== 'string') {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const name = rawName.trim().slice(0, 120);
    const normalizedEmail = rawEmail.trim().toLowerCase();
    const phone = normalizePhone(rawPhone);
    const department = typeof rawDepartment === 'string' ? rawDepartment.trim().slice(0, 120) : '';
    const universityName = typeof rawUniversityName === 'string' ? rawUniversityName.trim().slice(0, 160) : '';

    if (name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (rawPassword.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }
    if (!/[A-Z]/.test(rawPassword) || !/[a-z]/.test(rawPassword) || !/\d/.test(rawPassword)) {
      return res.status(400).json({ error: 'Password must include uppercase, lowercase, and a number.' });
    }
    if (phone && !ETHIOPIAN_PHONE_REGEX.test(phone)) {
      return res.status(400).json({ error: 'Enter a valid Ethiopian mobile number (e.g. 0912 345 678).' });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const { universityId, universityCode, universityName: resolvedUniName } = await resolveUniversity(universityName);

    const passwordHash = await bcrypt.hash(rawPassword, 12);
    const verifyToken = crypto.randomBytes(32).toString('hex');
    const user = new User({
      name,
      email: normalizedEmail,
      passwordHash,
      role: 'student', // Always enforce lowest-privilege role on public signup
      universityId,
      universityCode,
      phone,
      department,
      emailVerified: false,
      emailVerificationToken: hashResetToken(verifyToken),
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    await user.save();

    const frontendBase = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');
    const verifyUrl = `${frontendBase}/verify-email?token=${verifyToken}`;
    let verificationEmailSent = false;
    try {
      const mailResult = await sendVerificationEmail(user, verifyUrl);
      verificationEmailSent = Boolean(mailResult?.sent);
    } catch (mailErr) {
      console.error('Failed to send verification email:', sanitizeLog(mailErr?.message));
    }

    const token = signAuthToken(user);
    return res.status(201).json({
      ok: true,
      user: await buildUserPayload(user, resolvedUniName),
      token,
      verificationEmailSent,
    });
  } catch (err) {
    console.error('Register error:', sanitizeLog(err?.message));
    return res.status(500).json({ error: 'Unable to create account right now. Please try again.' });
  }
});

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const rawEmail = req.body?.email;
    const rawPassword = req.body?.password;

    if (typeof rawEmail !== 'string' || typeof rawPassword !== 'string' || !rawEmail.trim() || !rawPassword) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const normalizedEmail = rawEmail.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });
    if (!user.passwordHash) {
      return res.status(401).json({ error: 'This account uses Google Sign-In. Continue with Google or reset your password.' });
    }
    const valid = await bcrypt.compare(rawPassword, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = signAuthToken(user);
    return res.json({ ok: true, user: await buildUserPayload(user), token });
  } catch (err) {
    console.error('Login error:', sanitizeLog(err?.message));
    return res.status(500).json({ error: 'Unable to sign in right now. Please try again.' });
  }
});

router.post('/google', async (req, res) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId || !googleClient) {
      return res.status(503).json({ error: 'Google OAuth is not configured on the server' });
    }

    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ error: 'Google credential is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId
    });
    const payload = ticket.getPayload();

    if (!payload || !payload.email || !payload.email_verified) {
      return res.status(401).json({ error: 'Google account email is not verified' });
    }

    const email = payload.email.trim().toLowerCase();
    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] });

    if (!user) {
      user = new User({
        name: payload.name || email.split('@')[0],
        email,
        role: 'student',
        authProvider: 'google',
        googleId: payload.sub
      });
      await user.save();
    } else if (!user.googleId) {
      user.googleId = payload.sub;
      await user.save();
    }

    const token = signAuthToken(user);
    res.json({
      ok: true,
      user: await buildUserPayload(user),
      token
    });
  } catch (e) {
    console.error('Google OAuth error:', e);
    res.status(401).json({ error: 'Invalid or expired Google sign-in token' });
  }
});

// Get current user profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ ok: true, user: await buildUserPayload(user) });
  } catch (e) {
    console.error('Get current user error:', e);
    res.status(500).json({ error: 'Failed to load user profile' });
  }
});

// Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, email, phone, department, universityName, studentId } = req.body;
    const trimmedName = typeof name === 'string' ? name.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!trimmedName || !normalizedEmail) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    if (phone !== undefined) {
      const normalizedPhone = normalizePhone(phone);
      if (normalizedPhone && !ETHIOPIAN_PHONE_REGEX.test(normalizedPhone)) {
        return res.status(400).json({ error: 'Invalid Ethiopian phone number format (+251 9XX XXX XXX or 09XX XXX XXX)' });
      }
    }

    // Check if email is already taken by another user
    const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: req.user._id } });
    if (existing) return res.status(400).json({ error: 'Email already in use' });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.name = trimmedName;
    user.email = normalizedEmail;
    if (phone !== undefined) {
      user.phone = typeof phone === 'string' ? phone.trim() : '';
    }
    if (department !== undefined) {
      user.department = typeof department === 'string' ? department.trim() : '';
    }
    if (studentId !== undefined) {
      user.studentId = typeof studentId === 'string' ? studentId.trim() : '';
    }

    let resolvedUniName;
    if (universityName !== undefined) {
      const trimmedUni = typeof universityName === 'string' ? universityName.trim() : '';
      if (trimmedUni) {
        const resolved = await resolveUniversity(trimmedUni);
        user.universityId = resolved.universityId;
        user.universityCode = resolved.universityCode;
        resolvedUniName = resolved.universityName;
      } else {
        user.universityId = undefined;
        user.universityCode = undefined;
        resolvedUniName = '';
      }
    }

    await user.save();

    res.json({ ok: true, user: await buildUserPayload(user, resolvedUniName) });
  } catch (e) {
    console.error('Profile update error:', e);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change or set password
router.put('/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword) {
      return res.status(400).json({ error: 'New password is required' });
    }
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const hadPassword = Boolean(user.passwordHash);
    if (hadPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password is required' });
      }
      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) return res.status(401).json({ error: 'Current password is incorrect' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({
      ok: true,
      message: hadPassword ? 'Password changed successfully' : 'Password set successfully',
      hasPassword: true
    });
  } catch (e) {
    console.error('Password change error:', e);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Forgot password - generate reset token and email reset link
router.post('/forgot-password', forgotLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }) || await User.findOne({ email });
    if (!user) {
      // Don't reveal if email exists or not for security
      return res.json({ ok: true, message: 'If an account with that email exists, a password reset link has been sent.' });
    }

    // Generate reset token (store SHA-256 hash, email raw token)
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

    user.resetPasswordToken = hashResetToken(resetToken);
    user.resetPasswordExpires = resetTokenExpiry;
    await user.save();

    const frontendBase = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');
    const resetUrl = `${frontendBase}/reset-password?token=${resetToken}`;

    try {
      await sendPasswordResetEmail(user, resetUrl);
    } catch (mailError) {
      console.error('Failed to send reset email:', mailError);
    }
    
    res.json({ 
      ok: true, 
      message: 'If an account with that email exists, a password reset link has been sent.',
      // Only expose in development when testing without SMTP
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
    });
  } catch (e) {
    console.error('Forgot password error:', e);
    res.status(500).json({ error: 'Failed to process password reset request' });
  }
});

// Reset password with token
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ error: 'Token and new password are required' });

    if (newPassword.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters' });

    const hashed = hashResetToken(token);
    const user = await User.findOne({
      resetPasswordToken: { $in: [hashed, token] },
      resetPasswordExpires: { $gt: new Date() }
    });

    if (!user) return res.status(400).json({ error: 'Invalid or expired reset token' });

    // Update password and clear reset token
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ ok: true, message: 'Password has been reset successfully' });
  } catch (e) {
    console.error('Reset password error:', e);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

// Verify email with token
router.post('/verify-email', forgotLimiter, async (req, res) => {
  try {
    const rawToken = req.body?.token;
    if (typeof rawToken !== 'string' || !rawToken.trim()) {
      return res.status(400).json({ error: 'Verification token is required.' });
    }

    const hashed = hashResetToken(rawToken.trim());
    const user = await User.findOne({
      emailVerificationToken: hashed,
      emailVerificationExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ error: 'This verification link is invalid or has expired.' });
    }

    user.emailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return res.json({ ok: true, message: 'Email verified successfully.', user: await buildUserPayload(user) });
  } catch (e) {
    console.error('Verify email error:', sanitizeLog(e?.message));
    return res.status(500).json({ error: 'Unable to verify email right now.' });
  }
});

// Resend verification email
router.post('/resend-verification', forgotLimiter, async (req, res) => {
  try {
    const rawEmail = req.body?.email;
    if (typeof rawEmail !== 'string' || !rawEmail.trim()) {
      return res.status(400).json({ error: 'Email is required.' });
    }

    const normalizedEmail = rawEmail.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || user.emailVerified) {
      return res.json({ ok: true, message: 'If an unverified account exists for that email, a new verification link has been sent.' });
    }

    const verifyToken = crypto.randomBytes(32).toString('hex');
    user.emailVerificationToken = hashResetToken(verifyToken);
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    const frontendBase = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');
    const verifyUrl = `${frontendBase}/verify-email?token=${verifyToken}`;

    try {
      await sendVerificationEmail(user, verifyUrl);
    } catch (mailErr) {
      console.error('Failed to resend verification email:', sanitizeLog(mailErr?.message));
    }

    return res.json({ ok: true, message: 'If an unverified account exists for that email, a new verification link has been sent.' });
  } catch (e) {
    console.error('Resend verification error:', sanitizeLog(e?.message));
    return res.status(500).json({ error: 'Unable to send verification email right now.' });
  }
});

module.exports = router;

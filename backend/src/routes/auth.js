const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/user');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { name, email, password, role, universityName, phone } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ error: 'Email already in use' });
  
  let universityId = null;
  let universityCode = null;
  
  // If university name is provided, try to find or create university
  if (universityName && universityName.trim()) {
    const University = require('../models/university');
    
    // Generate a simple code from university name
    const generateCode = (name) => {
      return name
        .split(' ')
        .map(word => word.charAt(0).toUpperCase())
        .join('')
        .substring(0, 6); // Max 6 characters
    };
    
    let university = await University.findOne({ name: universityName.trim() });
    
    if (!university) {
      // Create new university with generated code
      const baseCode = generateCode(universityName.trim());
      let code = baseCode;
      let counter = 1;
      
      // Ensure unique code
      while (await University.findOne({ code })) {
        code = `${baseCode}${counter}`;
        counter++;
      }
      
      university = new University({
        name: universityName.trim(),
        code: code,
        verified: false
      });
      await university.save();
    }
    
    universityId = university._id;
    universityCode = university.code;
  }
  
  const passwordHash = await bcrypt.hash(password, 12);
  const user = new User({ 
    name, 
    email, 
    passwordHash, 
    role: role || 'student', 
    universityId, 
    universityCode,
    phone 
  });
  await user.save();
  
  const token = jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET || 'replace_this_with_a_strong_secret', { expiresIn: '8h' });
  res.json({ ok: true, user: { id: user._id, name: user.name, email: user.email, role: user.role, universityCode }, token });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET || 'replace_this_with_a_strong_secret', { expiresIn: '8h' });
  res.json({ ok: true, user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
});

// Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });
    
    // Check if email is already taken by another user
    const existing = await User.findOne({ email, _id: { $ne: req.user._id } });
    if (existing) return res.status(400).json({ error: 'Email already in use' });
    
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    user.name = name;
    user.email = email;
    if (phone !== undefined) user.phone = phone;
    await user.save();
    
    res.json({ ok: true, user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone } });
  } catch (e) {
    console.error('Profile update error:', e);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change password
router.put('/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Current and new passwords are required' });
    
    if (newPassword.length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters' });
    
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Current password is incorrect' });
    
    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();
    
    res.json({ ok: true, message: 'Password changed successfully' });
  } catch (e) {
    console.error('Password change error:', e);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Forgot password - generate reset token
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if email exists or not for security
      return res.json({ ok: true, message: 'If an account with that email exists, a password reset link has been sent.' });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = resetTokenExpiry;
    await user.save();

    // In a real application, you would send an email here
    // For now, we'll just return the token (remove this in production)
    console.log(`Password reset token for ${email}: ${resetToken}`);
    
    res.json({ 
      ok: true, 
      message: 'If an account with that email exists, a password reset link has been sent.',
      // Remove this in production - only for development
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

    const user = await User.findOne({
      resetPasswordToken: token,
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

module.exports = router;

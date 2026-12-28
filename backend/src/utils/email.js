const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

// Email configuration - use environment variables in production
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const sendViaBrevoApi = async ({ from, to, subject, text, html }) => {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return null;

  const fetchFn = global.fetch || require('node-fetch');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetchFn('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: { email: from, name: 'OSTA Internship Portal' },
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Brevo API error (${res.status}): ${body}`);
    }
    return { sent: true, provider: 'brevo_api' };
  } finally {
    clearTimeout(timeout);
  }
};

const sendApprovalTemplateEmail = async (application, admin, comment) => {
  console.log('=== Starting Email Sending Process ===');
  console.log('Recipient Email:', admin.email);
  console.log('SMTP Configuration:', {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    user: process.env.SMTP_USER,
    from: process.env.SMTP_FROM || 'noreply@osta.gov.et',
    secure: process.env.SMTP_SECURE || false
  });
  
  try {
    // Populate student and university data
    await application.populate('studentId universityId');
    
    const student = application.studentId;
    const university = application.universityId;
    
    // Create email template with student information
    const emailTemplate = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Application Approved - Student Information</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; }
        .info-section { background: #f8f9fa; padding: 15px; margin: 10px 0; border-radius: 5px; }
        .info-row { margin: 8px 0; }
        .label { font-weight: bold; color: #374151; }
        .value { color: #1f2937; }
        .footer { background: #f3f4f6; padding: 15px; text-align: center; font-size: 12px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🎉 Application Approved</h1>
        <p>Student Information & Approval Letter Details</p>
    </div>
    
    <div class="content">
        <h2>Student Information</h2>
        <div class="info-section">
            <div class="info-row">
                <span class="label">Full Name:</span> 
                <span class="value">${student.firstName} ${student.lastName}</span>
            </div>
            <div class="info-row">
                <span class="label">Email:</span> 
                <span class="value">${student.email}</span>
            </div>
            <div class="info-row">
                <span class="label">Phone:</span> 
                <span class="value">${student.phone || 'Not provided'}</span>
            </div>
            <div class="info-row">
                <span class="label">Student ID:</span> 
                <span class="value">${student.studentId || 'Not provided'}</span>
            </div>
        </div>

        <h2>University Information</h2>
        <div class="info-section">
            <div class="info-row">
                <span class="label">University:</span> 
                <span class="value">${university.name}</span>
            </div>
            <div class="info-row">
                <span class="label">Department:</span> 
                <span class="value">${application.department || 'Not specified'}</span>
            </div>
        </div>

        <h2>Application Details</h2>
        <div class="info-section">
            <div class="info-row">
                <span class="label">Application ID:</span> 
                <span class="value">${application._id}</span>
            </div>
            <div class="info-row">
                <span class="label">Title:</span> 
                <span class="value">${application.title || 'Not specified'}</span>
            </div>
            <div class="info-row">
                <span class="label">Start Date:</span> 
                <span class="value">${application.startDateRequested ? new Date(application.startDateRequested).toLocaleDateString() : 'Not specified'}</span>
            </div>
            <div class="info-row">
                <span class="label">End Date:</span> 
                <span class="value">${application.endDateRequested ? new Date(application.endDateRequested).toLocaleDateString() : 'Not specified'}</span>
            </div>
            <div class="info-row">
                <span class="label">Approved By:</span> 
                <span class="value">${admin.firstName} ${admin.lastName} (${admin.email})</span>
            </div>
            <div class="info-row">
                <span class="label">Approved At:</span> 
                <span class="value">${new Date().toLocaleString()}</span>
            </div>
        </div>

        ${comment ? `
        <h2>Admin Comment</h2>
        <div class="info-section">
            <p style="font-style: italic;">"${comment}"</p>
        </div>
        ` : ''}

        <div style="margin-top: 30px; padding: 20px; background: #ecfdf5; border-left: 4px solid #10b981; border-radius: 5px;">
            <h3 style="color: #065f46; margin-top: 0;">📋 Copy-Paste Ready Information</h3>
            <p><strong>Student:</strong> ${student.firstName} ${student.lastName}</p>
            <p><strong>Email:</strong> ${student.email}</p>
            <p><strong>University:</strong> ${university.name}</p>
            <p><strong>Department:</strong> ${application.department || 'Not specified'}</p>
            <p><strong>Application ID:</strong> ${application._id}</p>
            <p><strong>Period:</strong> ${application.startDateRequested ? new Date(application.startDateRequested).toLocaleDateString() : 'TBD'} - ${application.endDateRequested ? new Date(application.endDateRequested).toLocaleDateString() : 'TBD'}</p>
        </div>

        <div style="margin-top: 20px; padding: 20px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 5px;">
            <h3 style="color: #92400e; margin-top: 0;">⚠️ Next Step Required</h3>
            <p>Please create and upload the approval letter using the student information above.</p>
            <p>After uploading, the student will automatically receive a download notification.</p>
        </div>
    </div>

    <div class="footer">
        <p>OSTA Internship Portal - Automated Email</p>
        <p>This email contains student information for the approved internship application.</p>
    </div>
</body>
</html>
    `;

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@osta.gov.et',
      to: admin.email,
      subject: `📋 Student Info Template - ${student.firstName} ${student.lastName} (${university.name})`,
      html: emailTemplate
    };

    console.log('Sending email with options:', {
      from: mailOptions.from,
      to: mailOptions.to,
      subject: mailOptions.subject
    });
    
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully!', {
      messageId: info.messageId,
      response: info.response,
      envelope: info.envelope
    });
    
  } catch (error) {
    console.error('❌ Failed to send approval email:', {
      error: error.message,
      stack: error.stack,
      response: error.response
    });
    
    // Log SMTP configuration (without password)
    console.log('SMTP Config (password hidden):', {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      user: process.env.SMTP_USER,
      secure: process.env.SMTP_SECURE
    });
    
    // Don't throw error to prevent breaking the approval process
  }
};

const sendPasswordResetEmail = async (user, resetUrl) => {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@osta.gov.et';
  const recipientName = user.name || 'Student';
  const subject = 'OSTA Internship Portal — Reset Your Password';
  const text = `Hello ${recipientName},\n\nReset your OSTA Internship Portal password using this link (expires in 1 hour):\n${resetUrl}\n\nIf you did not request this, ignore this email.`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Reset Your OSTA Password</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #1B1D20; background: #f5f5f4; padding: 24px;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 10px; padding: 28px; border: 1px solid #e5e5e5;">
    <h2 style="margin: 0 0 12px; color: #1B1D20;">Password Reset Request</h2>
    <p>Hello ${recipientName},</p>
    <p>We received a request to reset the password for your OSTA Internship Portal account. Click the button below to choose a new password. This link expires in <strong>1 hour</strong>.</p>
    <p style="margin: 24px 0;">
      <a href="${resetUrl}" style="display: inline-block; background: #FD7B41; color: #18191B; text-decoration: none; font-weight: 600; padding: 12px 22px; border-radius: 9999px;">
        Reset Password
      </a>
    </p>
    <p style="font-size: 13px; color: #525252;">If the button does not work, copy and paste this URL into your browser:</p>
    <p style="font-size: 12px; word-break: break-all; color: #525252;">${resetUrl}</p>
    <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 20px 0;" />
    <p style="font-size: 12px; color: #737373;">If you did not request a password reset, you can safely ignore this email.</p>
  </div>
</body>
</html>
  `;

  // Prefer Brevo HTTPS API (port 443) when configured — never blocked on Render free tier
  if (process.env.BREVO_API_KEY) {
    return await sendViaBrevoApi({ from, to: user.email, subject, text, html });
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('Neither BREVO_API_KEY nor SMTP_USER/SMTP_PASS configured; skipping password reset email send.');
    return { sent: false, reason: 'smtp_unconfigured' };
  }

  await transporter.sendMail({
    from,
    to: user.email,
    subject,
    text,
    html
  });

  return { sent: true, provider: 'smtp' };
};

const sendVerificationEmail = async (user, verifyUrl) => {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@osta.gov.et';
  const recipientName = user.name || 'Student';
  const subject = 'OSTA Internship Portal — Verify Your Email';
  const text = `Hello ${recipientName},\n\nWelcome to the OSTA Internship Portal. Verify your email address using this link (expires in 24 hours):\n${verifyUrl}\n\nIf you did not create this account, ignore this email.`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Verify Your OSTA Email</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #1B1D20; background: #f5f5f4; padding: 24px;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 10px; padding: 28px; border: 1px solid #e5e5e5;">
    <h2 style="margin: 0 0 12px; color: #1B1D20;">Verify your email address</h2>
    <p>Hello ${recipientName},</p>
    <p>Thanks for registering on the OSTA Internship Portal. Click the button below to confirm your email address. This link expires in <strong>24 hours</strong>.</p>
    <p style="margin: 24px 0;">
      <a href="${verifyUrl}" style="display: inline-block; background: #FD7B41; color: #18191B; text-decoration: none; font-weight: 600; padding: 12px 22px; border-radius: 8px;">
        Verify Email
      </a>
    </p>
    <p style="font-size: 13px; color: #525252;">If the button does not work, copy and paste this URL into your browser:</p>
    <p style="font-size: 12px; word-break: break-all; color: #525252;">${verifyUrl}</p>
    <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 20px 0;" />
    <p style="font-size: 12px; color: #737373;">If you did not create this account, you can safely ignore this email.</p>
  </div>
</body>
</html>
  `;

  if (process.env.BREVO_API_KEY) {
    return await sendViaBrevoApi({ from, to: user.email, subject, text, html });
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('Neither BREVO_API_KEY nor SMTP_USER/SMTP_PASS configured; skipping verification email send.');
    return { sent: false, reason: 'smtp_unconfigured' };
  }

  await transporter.sendMail({ from, to: user.email, subject, text, html });
  return { sent: true, provider: 'smtp' };
};

module.exports = {
  sendApprovalTemplateEmail,
  sendPasswordResetEmail,
  sendVerificationEmail
};

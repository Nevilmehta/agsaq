import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { summarizePDF } from './services/ailogics/pdf-summarization';
import { getAIChatResponse } from './services/ailogics/chatbot-integration';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8080',
  credentials: true
}));
app.use(express.json());

// Database connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'agsaq_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Email transporter configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Create uploads directory if it doesn't exist
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760') // 10MB default
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
    }
  }
});

// Test database connection
pool.getConnection()
  .then(connection => {
    console.log('✅ Database connected successfully');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
    console.error('Please check your MySQL credentials in .env file');
  });

// Test email configuration
if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
  transporter.verify((error, success) => {
    if (error) {
      console.error('❌ Email configuration failed:', error.message);
    } else {
      console.log('✅ Email server is ready');
    }
  });
} else {
  console.warn('⚠️  Email credentials not configured. Forgot password feature will not work.');
}

// Middleware to authenticate JWT token
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      success: false,
      message: 'Access token required' 
    });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ 
        success: false,
        message: 'Invalid or expired token' 
      });
    }
    req.user = user;
    next();
  });
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// ============ AUTH ENDPOINTS ============

// Signup endpoint with Welcome Email
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Email and password are required' 
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false,
        message: 'Please enter a valid email address' 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        success: false,
        message: 'Password must be at least 6 characters' 
      });
    }

    const [existingUsers] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ 
        success: false,
        message: 'User already exists with this email' 
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO users (email, password, name, created_at, is_active) VALUES (?, ?, ?, NOW(), TRUE)',
      [email, hashedPassword, name || null]
    );

    const userId = result.insertId;

    const token = jwt.sign(
      { userId, email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Send Welcome Email
    try {
      const displayName = name || email.split('@')[0];
      
      const mailOptions = {
        from: `"AGSAQ Team" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: '🎉 Welcome to AGSAQ - Your AI Sales Automation Journey Starts Now!',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333;
                margin: 0;
                padding: 0;
                background-color: #f4f4f4;
              }
              .container {
                max-width: 600px;
                margin: 20px auto;
                background: white;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
              }
              .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 40px 30px;
                text-align: center;
              }
              .header h1 {
                margin: 0;
                font-size: 28px;
                font-weight: 600;
              }
              .header p {
                margin: 10px 0 0 0;
                font-size: 16px;
                opacity: 0.9;
              }
              .content {
                padding: 40px 30px;
                background: white;
              }
              .welcome-message {
                font-size: 18px;
                color: #333;
                margin-bottom: 20px;
              }
              .features {
                background: #f8f9fa;
                border-radius: 8px;
                padding: 25px;
                margin: 25px 0;
              }
              .feature-item {
                display: flex;
                align-items: start;
                margin-bottom: 15px;
              }
              .feature-item:last-child {
                margin-bottom: 0;
              }
              .feature-icon {
                font-size: 24px;
                margin-right: 12px;
                min-width: 30px;
              }
              .feature-text {
                flex: 1;
              }
              .feature-text strong {
                display: block;
                color: #667eea;
                margin-bottom: 3px;
              }
              .button {
                display: inline-block;
                padding: 14px 32px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                text-decoration: none;
                border-radius: 6px;
                margin: 20px 0;
                font-weight: 600;
                text-align: center;
              }
              .button:hover {
                opacity: 0.9;
              }
              .next-steps {
                background: #fff3cd;
                border-left: 4px solid #ffc107;
                padding: 15px 20px;
                margin: 25px 0;
                border-radius: 4px;
              }
              .next-steps h3 {
                margin: 0 0 10px 0;
                color: #856404;
                font-size: 16px;
              }
              .next-steps ol {
                margin: 0;
                padding-left: 20px;
                color: #856404;
              }
              .next-steps li {
                margin: 8px 0;
              }
              .footer {
                text-align: center;
                padding: 30px;
                background: #f8f9fa;
                color: #666;
                font-size: 13px;
                border-top: 1px solid #dee2e6;
              }
              .footer a {
                color: #667eea;
                text-decoration: none;
              }
              .social-links {
                margin: 15px 0;
              }
              .social-links a {
                display: inline-block;
                margin: 0 8px;
                color: #667eea;
                text-decoration: none;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🎉 Welcome to AGSAQ!</h1>
                <p>Your AI-Powered Sales Automation Platform</p>
              </div>
              
              <div class="content">
                <p class="welcome-message">
                  <strong>Hi ${displayName},</strong>
                </p>
                
                <p>
                  We're thrilled to have you on board! 🚀 You've just taken the first step towards 
                  revolutionizing your sales process with AI-powered automation.
                </p>
                
                <p>
                  AGSAQ combines the power of WhatsApp messaging and AI voice agents to help you 
                  connect with leads, qualify prospects, and close deals faster than ever before.
                </p>
                
                <div class="features">
                  <h3 style="margin-top: 0; color: #333;">What You Can Do with AGSAQ:</h3>
                  
                  <div class="feature-item">
                    <div class="feature-icon">💬</div>
                    <div class="feature-text">
                      <strong>WhatsApp Automation</strong>
                      Send personalized messages at scale with smart follow-ups
                    </div>
                  </div>
                  
                  <div class="feature-item">
                    <div class="feature-icon">🤖</div>
                    <div class="feature-text">
                      <strong>AI Voice Agents</strong>
                      Natural-sounding voice calls that qualify leads automatically
                    </div>
                  </div>
                  
                  <div class="feature-item">
                    <div class="feature-icon">📊</div>
                    <div class="feature-text">
                      <strong>Smart Analytics</strong>
                      Track performance and conversion metrics in real-time
                    </div>
                  </div>
                  
                  <div class="feature-item">
                    <div class="feature-icon">📁</div>
                    <div class="feature-text">
                      <strong>Document Intelligence</strong>
                      Upload your product docs and let AI learn your business
                    </div>
                  </div>
                  
                  <div class="feature-item">
                    <div class="feature-icon">🎯</div>
                    <div class="feature-text">
                      <strong>Lead Management</strong>
                      Import leads via CSV and auto-dedupe for clean data
                    </div>
                  </div>
                </div>
                
                <div class="next-steps">
                  <h3>🚀 Quick Start Guide:</h3>
                  <ol>
                    <li><strong>Complete Your Profile</strong> - Add your business details</li>
                    <li><strong>Upload Documents</strong> - Share product brochures for AI training</li>
                    <li><strong>Try the Demo</strong> - Experience WhatsApp & Voice AI in action</li>
                    <li><strong>Import Leads</strong> - Upload your CSV and start campaigns</li>
                  </ol>
                </div>
                
                <center>
                  <a href="${process.env.FRONTEND_URL || 'http://localhost:8080'}/trial" class="button">
                    Get Started Now →
                  </a>
                </center>
                
                <p style="margin-top: 30px; color: #666;">
                  Need help getting started? Our support team is here for you! 
                  Reply to this email or check out our documentation.
                </p>
                
                <p style="color: #666;">
                  <strong>Pro tip:</strong> The more product information you upload, the smarter 
                  your AI assistant becomes! 🧠
                </p>
              </div>
              
              <div class="footer">
                <p style="margin: 0 0 10px 0;">
                  <strong>AGSAQ - AI Sales Automation Platform</strong>
                </p>
                
                <div class="social-links">
                  <a href="#">LinkedIn</a> • 
                  <a href="#">Twitter</a> • 
                  <a href="#">Website</a>
                </div>
                
                <p style="margin: 15px 0 5px 0;">
                  Have questions? <a href="mailto:${process.env.EMAIL_USER}">Contact Support</a>
                </p>
                
                <p style="margin: 5px 0;">
                  © ${new Date().getFullYear()} AGSAQ. All rights reserved.
                </p>
                
                <p style="margin: 10px 0 0 0; font-size: 11px; color: #999;">
                  You're receiving this email because you signed up for AGSAQ.<br>
                  If you didn't create this account, please ignore this email.
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
      };

      await transporter.sendMail(mailOptions);
      console.log('📧 Welcome email sent to:', email);
    } catch (emailError) {
      // Don't fail signup if email fails
      console.error('⚠️ Failed to send welcome email:', emailError);
    }

    console.log('✅ New user created:', email);

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      token,
      user: {
        id: userId,
        email,
        name: name || null
      }
    });
  } catch (error: any) {
    console.error('❌ Signup error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error during signup',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Login endpoint
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Email and password are required' 
      });
    }

    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    const user = users[0];

    if (!user.is_active) {
      return res.status(403).json({ 
        success: false,
        message: 'Account has been deactivated' 
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password as string);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    await pool.query(
      'UPDATE users SET last_login = NOW() WHERE id = ?',
      [user.id]
    );

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('✅ User logged in:', email);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    });
  } catch (error: any) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get user profile (protected route)
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;

    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT id, email, name, created_at, last_login, is_active FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    res.json({ 
      success: true,
      user: users[0] 
    });
  } catch (error: any) {
    console.error('❌ Profile error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update user profile (protected route)
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { name } = req.body;

    await pool.query(
      'UPDATE users SET name = ?, updated_at = NOW() WHERE id = ?',
      [name, userId]
    );

    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT id, email, name, created_at, last_login FROM users WHERE id = ?',
      [userId]
    );

    console.log('✅ Profile updated for user ID:', userId);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: users[0]
    });
  } catch (error: any) {
    console.error('❌ Update profile error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Change password (protected route)
app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        success: false,
        message: 'Current password and new password are required' 
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false,
        message: 'New password must be at least 6 characters' 
      });
    }

    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    const user = users[0];

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password as string);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false,
        message: 'Current password is incorrect' 
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await pool.query(
      'UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?',
      [hashedPassword, userId]
    );

    console.log('✅ Password changed for user ID:', userId);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error: any) {
    console.error('❌ Change password error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Forgot Password - Send reset email
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.json({
        success: true,
        message: 'If an account exists with this email, you will receive a password reset link.',
      });
    }

    const user = users[0];

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');
    const expiresAt = new Date(Date.now() + 3600000);

    await pool.query(
      'INSERT INTO password_resets (user_id, token, expires_at, used) VALUES (?, ?, ?, FALSE)',
      [user.id, resetTokenHash, expiresAt]
    );

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}&email=${email}`;

    const mailOptions = {
      from: `"AGSAQ Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Reset Request - AGSAQ',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .content {
              background: #f9f9f9;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .button {
              display: inline-block;
              padding: 12px 30px;
              background: #667eea;
              color: white;
              text-decoration: none;
              border-radius: 5px;
              margin: 20px 0;
            }
            .footer {
              text-align: center;
              margin-top: 20px;
              font-size: 12px;
              color: #666;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Reset Request</h1>
            </div>
            <div class="content">
              <p>Hello,</p>
              <p>We received a request to reset your password for your AGSAQ account.</p>
              <p>Click the button below to reset your password:</p>
              <center>
                <a href="${resetUrl}" class="button">Reset Password</a>
              </center>
              <p><strong>This link will expire in 1 hour.</strong></p>
              <p>If you didn't request this, please ignore this email. Your password will remain unchanged.</p>
              <p>For security reasons, never share this link with anyone.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} AGSAQ. All rights reserved.</p>
              <p>If the button doesn't work, copy and paste this link into your browser:</p>
              <p style="word-break: break-all;">${resetUrl}</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);

    console.log('✅ Password reset email sent to:', email);

    res.json({
      success: true,
      message: 'If an account exists with this email, you will receive a password reset link.',
    });
  } catch (error: any) {
    console.error('❌ Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process request. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// Verify Reset Token
app.post('/api/auth/verify-reset-token', async (req, res) => {
  try {
    const { token, email } = req.body;

    if (!token || !email) {
      return res.status(400).json({
        success: false,
        message: 'Token and email are required',
      });
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reset link',
      });
    }

    const user = users[0];

    const [tokens] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM password_resets WHERE user_id = ? AND token = ? AND used = FALSE AND expires_at > NOW()',
      [user.id, tokenHash]
    );

    if (tokens.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset link',
      });
    }

    res.json({
      success: true,
      message: 'Token is valid',
    });
  } catch (error: any) {
    console.error('❌ Verify token error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify token',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// Reset Password
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, email, newPassword } = req.body;

    if (!token || !email || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Token, email, and new password are required',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reset link',
      });
    }

    const user = users[0];

    const [tokens] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM password_resets WHERE user_id = ? AND token = ? AND used = FALSE AND expires_at > NOW()',
      [user.id, tokenHash]
    );

    if (tokens.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset link',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await pool.query(
      'UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?',
      [hashedPassword, user.id]
    );

    await pool.query(
      'UPDATE password_resets SET used = TRUE, used_at = NOW() WHERE id = ?',
      [tokens[0].id]
    );

    const mailOptions = {
      from: `"AGSAQ Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Changed Successfully - AGSAQ',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ Password Changed Successfully</h1>
            </div>
            <div class="content">
              <p>Hello,</p>
              <p>Your password has been changed successfully.</p>
              <p>If you didn't make this change, please contact our support team immediately.</p>
              <p>You can now log in with your new password.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);

    console.log('✅ Password reset successful for:', email);

    res.json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (error: any) {
    console.error('❌ Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

// Logout endpoint
app.post('/api/auth/logout', authenticateToken, async (req, res) => {
  console.log('✅ User logged out');
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// ============ TRIAL ENDPOINTS ============

// Upload file temporarily (immediate upload with AI button)
app.post('/api/trial/upload-temp', 
  authenticateToken,
  upload.single('file'),
  async (req, res) => {
    try {
      const userId = (req as any).user.userId;
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded'
        });
      }

      // Get or create a submission for this user
      let [submissions] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM trial_submissions WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
        [userId]
      );

      let submissionId;
      
      if (submissions.length === 0) {
        // Create temporary submission
        const [result] = await pool.query<ResultSetHeader>(
          `INSERT INTO trial_submissions (user_id, name, email, phone, location) 
           VALUES (?, 'Pending', 'pending@temp.com', '0000000000', 'Pending')`,
          [userId]
        );
        submissionId = result.insertId;
      } else {
        submissionId = submissions[0].id;
      }

      // Store file in database
      const [insertResult] = await pool.query<ResultSetHeader>(
        `INSERT INTO uploaded_files 
        (trial_submission_id, file_type, original_filename, stored_filename, file_path, file_size, mime_type) 
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          submissionId,
          'optional_document',
          file.originalname,
          file.filename,
          file.path,
          file.size,
          file.mimetype
        ]
      );

      // Get the newly inserted file
      const [newFile] = await pool.query<RowDataPacket[]>(
        'SELECT * FROM uploaded_files WHERE id = ?',
        [insertResult.insertId]
      );

      console.log('✅ File uploaded immediately:', file.originalname);

      res.json({
        success: true,
        message: 'File uploaded successfully',
        file: newFile[0]
      });
    } catch (error: any) {
      console.error('❌ Upload temp file error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload file',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// Submit Trial Form with File Uploads (CREATE NEW)
app.post('/api/trial/submit', 
  authenticateToken,
  upload.fields([
    { name: 'companyProfile', maxCount: 1 },
    { name: 'serviceDetails', maxCount: 1 },
    { name: 'optionalDocuments', maxCount: 10 }
  ]),
  async (req, res) => {
    try {
      const userId = (req as any).user.userId;
      const { name, email, phone, company, location, customerProfile, servicePriority } = req.body;
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      // Validation - only required fields
      if (!name || !email || !phone || !location) {
        return res.status(400).json({
          success: false,
          message: 'Name, email, phone, and location are required'
        });
      }

      // Insert trial submission
      const [submissionResult] = await pool.query<ResultSetHeader>(
        `INSERT INTO trial_submissions 
        (user_id, name, email, phone, company, location, customer_profile, service_priority) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, name, email, phone, company || null, location, customerProfile || '', servicePriority || '']
      );

      const trialSubmissionId = submissionResult.insertId;

      // Store company profile file if provided
      if (files.companyProfile && files.companyProfile[0]) {
        const file = files.companyProfile[0];
        await pool.query(
          `INSERT INTO uploaded_files 
          (trial_submission_id, file_type, original_filename, stored_filename, file_path, file_size, mime_type) 
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            trialSubmissionId,
            'company_profile',
            file.originalname,
            file.filename,
            file.path,
            file.size,
            file.mimetype
          ]
        );
      }

      // Store service details file if provided
      if (files.serviceDetails && files.serviceDetails[0]) {
        const file = files.serviceDetails[0];
        await pool.query(
          `INSERT INTO uploaded_files 
          (trial_submission_id, file_type, original_filename, stored_filename, file_path, file_size, mime_type) 
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            trialSubmissionId,
            'service_details',
            file.originalname,
            file.filename,
            file.path,
            file.size,
            file.mimetype
          ]
        );
      }

      // Store optional documents
      if (files.optionalDocuments) {
        for (const file of files.optionalDocuments) {
          await pool.query(
            `INSERT INTO uploaded_files 
            (trial_submission_id, file_type, original_filename, stored_filename, file_path, file_size, mime_type) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              trialSubmissionId,
              'optional_document',
              file.originalname,
              file.filename,
              file.path,
              file.size,
              file.mimetype
            ]
          );
        }
      }

      console.log('✅ Trial submission created:', trialSubmissionId);

      res.status(201).json({
        success: true,
        message: 'Trial submission successful',
        submissionId: trialSubmissionId
      });
    } catch (error: any) {
      console.error('❌ Trial submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit trial form',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// Update trial submission WITH file uploads
app.put('/api/trial/update', 
  authenticateToken,
  upload.fields([
    { name: 'companyProfile', maxCount: 1 },
    { name: 'serviceDetails', maxCount: 1 },
    { name: 'optionalDocuments', maxCount: 10 }
  ]),
  async (req, res) => {
    try {
      const userId = (req as any).user.userId;
      const { name, email, phone, company, location, customerProfile, servicePriority } = req.body;
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      // Get latest submission
      const [submissions] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM trial_submissions WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
        [userId]
      );

      if (submissions.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'No submission found to update'
        });
      }

      const submissionId = submissions[0].id;

      // Update basic info
      await pool.query(
        `UPDATE trial_submissions 
         SET name = ?, email = ?, phone = ?, company = ?, location = ?, 
             customer_profile = ?, service_priority = ?, updated_at = NOW() 
         WHERE id = ?`,
        [name, email, phone, company || null, location, customerProfile || '', servicePriority || '', submissionId]
      );

      // Add new company profile file if uploaded
      if (files.companyProfile && files.companyProfile[0]) {
        const file = files.companyProfile[0];
        await pool.query(
          `INSERT INTO uploaded_files 
          (trial_submission_id, file_type, original_filename, stored_filename, file_path, file_size, mime_type) 
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            submissionId,
            'company_profile',
            file.originalname,
            file.filename,
            file.path,
            file.size,
            file.mimetype
          ]
        );
      }

      // Add new service details file if uploaded
      if (files.serviceDetails && files.serviceDetails[0]) {
        const file = files.serviceDetails[0];
        await pool.query(
          `INSERT INTO uploaded_files 
          (trial_submission_id, file_type, original_filename, stored_filename, file_path, file_size, mime_type) 
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            submissionId,
            'service_details',
            file.originalname,
            file.filename,
            file.path,
            file.size,
            file.mimetype
          ]
        );
      }

      // Add new optional documents
      if (files.optionalDocuments) {
        for (const file of files.optionalDocuments) {
          await pool.query(
            `INSERT INTO uploaded_files 
            (trial_submission_id, file_type, original_filename, stored_filename, file_path, file_size, mime_type) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              submissionId,
              'optional_document',
              file.originalname,
              file.filename,
              file.path,
              file.size,
              file.mimetype
            ]
          );
        }
      }

      console.log('✅ Trial submission updated:', submissionId);

      res.json({
        success: true,
        message: 'Submission updated successfully'
      });
    } catch (error: any) {
      console.error('❌ Update submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update submission',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
);

// Get user's trial submissions
app.get('/api/trial/submissions', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;

    const [submissions] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM trial_submissions WHERE user_id = ? ORDER BY created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      submissions
    });
  } catch (error: any) {
    console.error('❌ Get submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submissions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get user's latest trial submission with files
app.get('/api/trial/latest', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;

    // Get latest submission
    const [submissions] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM trial_submissions WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
      [userId]
    );

    if (submissions.length === 0) {
      return res.json({
        success: true,
        submission: null,
        files: []
      });
    }

    const submission = submissions[0];

    // Get files for this submission
    const [files] = await pool.query<RowDataPacket[]>(
      `SELECT id, file_type, original_filename, file_size, mime_type, uploaded_at 
       FROM uploaded_files WHERE trial_submission_id = ? ORDER BY uploaded_at DESC`,
      [submission.id]
    );

    console.log('✅ Latest submission loaded for user:', userId, 'Files:', files.length);

    res.json({
      success: true,
      submission,
      files
    });
  } catch (error: any) {
    console.error('❌ Get latest submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submission',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Delete uploaded file
app.delete('/api/trial/files/:fileId', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const fileId = req.params.fileId;

    // Get file info and verify ownership
    const [files] = await pool.query<RowDataPacket[]>(
      `SELECT f.*, t.user_id 
       FROM uploaded_files f 
       JOIN trial_submissions t ON f.trial_submission_id = t.id 
       WHERE f.id = ? AND t.user_id = ?`,
      [fileId, userId]
    );

    if (files.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'File not found or unauthorized'
      });
    }

    const file = files[0];
    const filePath = file.file_path;

    // Delete from database
    await pool.query('DELETE FROM uploaded_files WHERE id = ?', [fileId]);

    // Delete physical file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log('✅ Physical file deleted:', filePath);
    }

    console.log('✅ File deleted from database:', file.original_filename);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error: any) {
    console.error('❌ Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Download/View file
app.get('/api/trial/files/:fileId/view', async (req, res) => {
  try {
    const fileId = req.params.fileId;
    const token = req.query.token as string;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Verify token
    let userId: number;
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      userId = decoded.userId;
    } catch (err) {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    // Get file info and verify ownership
    const [files] = await pool.query<RowDataPacket[]>(
      `SELECT f.*, t.user_id 
       FROM uploaded_files f 
       JOIN trial_submissions t ON f.trial_submission_id = t.id 
       WHERE f.id = ? AND t.user_id = ?`,
      [fileId, userId]
    );

    if (files.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'File not found or unauthorized'
      });
    }

    const file = files[0];
    const filePath = file.file_path;

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }

    console.log('✅ File download:', file.original_filename);
    res.download(filePath, file.original_filename);
  } catch (error: any) {
    console.error('❌ View file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download file',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Add this file ai endpoint
app.post('/api/trial/files/:fileId/summarize', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const fileId = req.params.fileId;

    // Verify file ownership
    const [files] = await pool.query<RowDataPacket[]>(
      `SELECT f.*, t.user_id 
       FROM uploaded_files f 
       JOIN trial_submissions t ON f.trial_submission_id = t.id 
       WHERE f.id = ? AND t.user_id = ?`,
      [fileId, userId]
    );

    if (files.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'File not found or unauthorized'
      });
    }

    const file = files[0];
    const filePath = file.file_path;

    // Verify file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }

    // Only allow PDF files
    if (file.mime_type !== 'application/pdf') {
      return res.status(400).json({
        success: false,
        message: 'Only PDF files can be summarized'
      });
    }

    // Check if Gemini API key is configured
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'AI service not configured. Please contact administrator.'
      });
    }

    console.log('🤖 Starting PDF summarization:', file.original_filename);

    // Call Python script (no API key needed - it reads from env)
    const result = await summarizePDF(filePath);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.error || 'Failed to summarize PDF'
      });
    }

    // Optionally save summary to database
    await pool.query(
      'UPDATE uploaded_files SET summary = ?, summarized_at = NOW() WHERE id = ?',
      [JSON.stringify(result.summary), fileId]
    );

    console.log('✅ PDF summarized successfully');

    res.json({
      success: true,
      summary: result.summary
    });
  } catch (error: any) {
    console.error('❌ Summarize PDF error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to summarize PDF',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============ WHATSAPP CHAT ENDPOINTS ============

// ✅ UPDATED: Create or get existing chat for user - NO INITIAL MESSAGE
app.post('/api/whatsapp/chat/init', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { chatName } = req.body;

    // Check if user already has an active chat
    const [existingChats] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM whatsapp_chats WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      [userId]
    );

    if (existingChats.length > 0) {
      // Return existing chat
      const chatId = existingChats[0].id;
      
      // Get messages for this chat
      const [messages] = await pool.query<RowDataPacket[]>(
        'SELECT * FROM whatsapp_messages WHERE chat_id = ? ORDER BY sent_at ASC',
        [chatId]
      );

      return res.json({
        success: true,
        chat: existingChats[0],
        messages: messages
      });
    }

    // Get user's latest trial submission
    const [submissions] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM trial_submissions WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      [userId]
    );

    const trialSubmissionId = submissions.length > 0 ? submissions[0].id : null;

    // ✅ CHANGED: Create new chat WITHOUT initial bot message
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO whatsapp_chats (user_id, trial_submission_id, chat_name) VALUES (?, ?, ?)',
      [userId, trialSubmissionId, chatName || 'Trial Demo Chat']
    );

    const chatId = result.insertId;

    // Fetch the chat (no initial messages)
    const [newChat] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM whatsapp_chats WHERE id = ?',
      [chatId]
    );

    console.log('✅ WhatsApp chat initialized for user:', userId, '(No initial message)');

    // ✅ CHANGED: Return empty messages array - user will send "Hello" first
    res.json({
      success: true,
      chat: newChat[0],
      messages: []
    });
  } catch (error: any) {
    console.error('❌ Init chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initialize chat',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ✅ UPDATED: Send a message - Now passes chat history to AI
// ✅ UPDATED: Send a message - Fixed TypeScript typing for chat history
app.post('/api/whatsapp/message/send', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const { chatId, messageText, senderType, senderName } = req.body;

    console.log('📨 Received message request:', { chatId, messageText, senderType, senderName });

    if (!chatId || !messageText || !senderType) {
      return res.status(400).json({
        success: false,
        message: 'Chat ID, message text, and sender type are required'
      });
    }

    // Verify chat belongs to user
    const [chats] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM whatsapp_chats WHERE id = ? AND user_id = ?',
      [chatId, userId]
    );

    if (chats.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to this chat'
      });
    }

    // Insert user message
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO whatsapp_messages (chat_id, message_text, sender_type, sender_name) VALUES (?, ?, ?, ?)',
      [chatId, messageText, senderType, senderName || null]
    );

    const messageId = result.insertId;

    // Get the inserted message
    const [messages] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM whatsapp_messages WHERE id = ?',
      [messageId]
    );

    // Update chat's updated_at timestamp
    await pool.query(
      'UPDATE whatsapp_chats SET updated_at = NOW() WHERE id = ?',
      [chatId]
    );

    const savedMessage = messages[0];
    console.log('✅ Message saved:', senderType, '-', messageText.substring(0, 50));

    // If this is a user message, generate AI bot response
    if (senderType === 'user') {
      // ✅ FIXED: Get recent chat history with proper typing
      const [chatHistoryRaw] = await pool.query<RowDataPacket[]>(
        'SELECT message_text, sender_type, sender_name FROM whatsapp_messages WHERE chat_id = ? ORDER BY sent_at DESC LIMIT 10',
        [chatId]
      );
      
      // ✅ FIXED: Map to proper format and reverse for chronological order
      const chatHistory = chatHistoryRaw.reverse().map(msg => ({
        message_text: msg.message_text as string,
        sender_type: msg.sender_type as 'user' | 'bot',
        sender_name: msg.sender_name as string | undefined
      }));
      
      console.log('📜 Fetched chat history:', chatHistory.length, 'messages');

      // Get product info from uploaded PDFs (optional)
      let productInfo = null;
      
      try {
        const [submissionData] = await pool.query<RowDataPacket[]>(
          `SELECT ts.*, uf.summary as product_summary
           FROM whatsapp_chats wc
           JOIN trial_submissions ts ON wc.trial_submission_id = ts.id
           LEFT JOIN uploaded_files uf ON uf.trial_submission_id = ts.id AND uf.summary IS NOT NULL
           WHERE wc.id = ?
           LIMIT 1`,
          [chatId]
        );

        if (submissionData.length > 0 && submissionData[0].product_summary) {
          const summary = submissionData[0].product_summary;
          
          if (typeof summary === 'string') {
            productInfo = JSON.parse(summary);
          } else if (typeof summary === 'object') {
            productInfo = summary;
          }
          
          console.log('📦 Product info loaded for AI context');
        }
      } catch (error) {
        console.log('⚠️ Could not load product info:', error);
      }

      // ✅ Call Flask Chatbot API with conversation history (now properly typed)
      const aiResponse = await getAIChatResponse(
        senderName || 'Customer', 
        messageText, 
        productInfo,
        chatHistory  // ✅ Now properly typed as ChatMessage[]
      );

      if (aiResponse.reply) {
        // Save AI bot response to database with "Sam AI" as sender
        const [botResult] = await pool.query<ResultSetHeader>(
          'INSERT INTO whatsapp_messages (chat_id, message_text, sender_type, sender_name) VALUES (?, ?, ?, ?)',
          [chatId, aiResponse.reply, 'bot', 'Sam AI']
        );

        const [botMessages] = await pool.query<RowDataPacket[]>(
          'SELECT * FROM whatsapp_messages WHERE id = ?',
          [botResult.insertId]
        );

        console.log('🤖 AI bot response saved:', aiResponse.reply.substring(0, 50));

        // Return both user message and bot response
        return res.json({
          success: true,
          chatMessage: savedMessage,
          botResponse: botMessages[0]
        });
      } else {
        // If AI fails, use fallback response with "Sam AI"
        const fallbackResponse = "Thanks for your message! I'll help you with that right away.";
        
        const [botResult] = await pool.query<ResultSetHeader>(
          'INSERT INTO whatsapp_messages (chat_id, message_text, sender_type, sender_name) VALUES (?, ?, ?, ?)',
          [chatId, fallbackResponse, 'bot', 'Sam AI']
        );

        const [botMessages] = await pool.query<RowDataPacket[]>(
          'SELECT * FROM whatsapp_messages WHERE id = ?',
          [botResult.insertId]
        );

        return res.json({
          success: true,
          chatMessage: savedMessage,
          botResponse: botMessages[0]
        });
      }
    }

    // If it's a bot message (shouldn't happen from frontend, but handle it)
    res.json({
      success: true,
      chatMessage: savedMessage
    });
  } catch (error: any) {
    console.error('❌ Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============ WHATSAPP CHAT ENDPOINTS ============

// ... existing endpoints ...

// ✅ ADD THIS NEW ENDPOINT HERE (around line 1350)
app.delete('/api/whatsapp/chat/:chatId/clear', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const chatId = req.params.chatId;

    // Verify chat belongs to user
    const [chats] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM whatsapp_chats WHERE id = ? AND user_id = ?',
      [chatId, userId]
    );

    if (chats.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to this chat'
      });
    }

    // Delete all messages from database
    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM whatsapp_messages WHERE chat_id = ?',
      [chatId]
    );

    console.log(`✅ Deleted ${result.affectedRows} messages from chat ${chatId}`);

    res.json({
      success: true,
      message: 'Chat cleared successfully',
      deletedCount: result.affectedRows
    });
  } catch (error: any) {
    console.error('❌ Clear chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear chat',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get chat history
app.get('/api/whatsapp/chat/:chatId/messages', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;
    const chatId = req.params.chatId;

    // Verify chat belongs to user
    const [chats] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM whatsapp_chats WHERE id = ? AND user_id = ?',
      [chatId, userId]
    );

    if (chats.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized access to this chat'
      });
    }

    // Get all messages
    const [messages] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM whatsapp_messages WHERE chat_id = ? ORDER BY sent_at ASC',
      [chatId]
    );

    res.json({
      success: true,
      messages: messages
    });
  } catch (error: any) {
    console.error('❌ Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch messages',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get all chats for user
app.get('/api/whatsapp/chats', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.userId;

    const [chats] = await pool.query<RowDataPacket[]>(
      `SELECT c.*, 
        (SELECT COUNT(*) FROM whatsapp_messages WHERE chat_id = c.id) as message_count,
        (SELECT message_text FROM whatsapp_messages WHERE chat_id = c.id ORDER BY sent_at DESC LIMIT 1) as last_message
       FROM whatsapp_chats c 
       WHERE c.user_id = ? 
       ORDER BY c.updated_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      chats: chats
    });
  } catch (error: any) {
    console.error('❌ Get chats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch chats',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============ ERROR HANDLERS ============

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🚀 Server is running');
  console.log(`📍 Port: ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🗄️  Database: ${process.env.DB_NAME || 'agsaq_db'}`);
  console.log(`📁 Upload directory: ${uploadDir}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
});
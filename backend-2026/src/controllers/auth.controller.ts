import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, JWT_SECRET } from '../middleware/auth.middleware';
import { User } from '../models/User';

export const authController = {
  // Register new user
  register: async (req: Request, res: Response) => {
    try {
      const { username, email, password, confirmPassword } = req.body;

      // Validation
      if (!username || !email || !password || !confirmPassword) {
        return res.status(400).json({ error: 'Please fill in all fields' });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({ error: 'Passwords do not match' });
      }

      // Check if user already exists
      const existingUser = await User.findOne({
        $or: [{ email }, { username }],
      });

      if (existingUser) {
        return res
          .status(400)
          .json({ error: 'User already exists with that email or username' });
      }

      // Create new user
      const user = new User({
        username,
        email,
        password,
      });

      await user.save();

      // Generate token
      const token = jwt.sign(
        { id: user._id, username: user.username, email: user.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(201).json({
        message: 'User registered successfully',
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
        },
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  },

  // Login user
  login: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      console.log('POST /api/auth/login - body:', { email: email ?? null });

      // Validation
      if (!email || !password) {
        console.log('Login validation failed - missing email or password');
        return res.status(400).json({ error: 'Please provide email and password' });
      }

      // Find user and select password field
      const user = await User.findOne({ email }).select('+password');

      console.log('Login attempt - user found:', !!user, 'email:', email);

      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Debug: show stored hash preview and incoming password info
      console.log('Stored password hash (preview):', user.password ? user.password.slice(0, 20) + '...' : null, 'len:', user.password ? user.password.length : 0);
      console.log('Incoming password length:', password ? password.length : 0, 'trimEqual:', password === (password || '').trim());

      // Compare passwords
      const isPasswordMatch = await user.comparePassword(password);

      console.log('Password comparison result for', email, ':', isPasswordMatch);

      if (!isPasswordMatch) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Generate token
      const token = jwt.sign(
        { id: user._id, username: user.username, email: user.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(200).json({
        message: 'Logged in successfully',
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
        },
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  },

  // Logout user (client-side token removal)
  logout: async (req: AuthRequest, res: Response) => {
    try {
      return res.status(200).json({ message: 'Logged out successfully' });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  },

  // Get current user
  getProfile: async (req: AuthRequest, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.status(200).json({
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          createdAt: user.createdAt,
        },
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  },
};

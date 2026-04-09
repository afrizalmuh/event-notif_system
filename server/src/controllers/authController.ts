import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { User } from '../models/User';
import { ActivityLog } from '../models/ActivityLog';
import { config } from '../config';
import { AuthRequest } from '../middleware/auth';

export const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMap: Record<string, string[]> = {};
      errors.array().forEach((err) => {
        const field = 'path' in err ? (err.path as string) : 'unknown';
        if (!errorMap[field]) errorMap[field] = [];
        errorMap[field].push(err.msg);
      });
      res.status(400).json({ message: 'Validation failed', errors: errorMap });
      return;
    }

    const { email, password } = req.body as { email: string; password: string };

    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const token = jwt.sign(
      { id: user._id.toString(), email: user.email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn } as jwt.SignOptions
    );

    // Record activity log
    await ActivityLog.create({
      userId: user._id,
      action: 'LOGIN',
      timestamp: new Date(),
    });

    res.status(200).json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (req.user) {
      await ActivityLog.create({
        userId: req.user.id,
        action: 'LOGOUT',
        timestamp: new Date(),
      });
    }

    res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

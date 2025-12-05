import { Request, Response, NextFunction } from 'express';

export const validateRegistration = async (req: Request, res: Response, next: NextFunction) => {
  const { email, username, password } = req.body;

  // Check required fields
  if (!email || !username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email, username, and password are required'
    });
  }

  // Simple email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid email format'
    });
  }

  // Username validation (3-20 chars, alphanumeric + underscore)
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  if (!usernameRegex.test(username)) {
    return res.status(400).json({
      success: false,
      message: 'Username must be 3-20 characters and can only contain letters, numbers, and underscores'
    });
  }

  // Password validation (min 6 chars)
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long'
    });
  }

  next();
};

export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({
      success: false,
      message: 'Identifier (email/username) and password are required'
    });
  }

  next();
};
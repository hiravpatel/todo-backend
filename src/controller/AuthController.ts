import { Request, Response } from 'express';
import { AuthService } from '../service/AuthService';
import { TokenUtil } from '../utils/token';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  register = async (req: Request, res: Response) => {
    try {
      const { email, username, password } = req.body;
      
      const result = await this.authService.register({ email, username, password });
      
      if (!result.success) {
        return res.status(400).json(result);
      }

      res.status(201).json({
        success: true,
        message: result.message,
        data: {
          user: result.user,
          token: result.token
        }
      });
    } catch (error) {
      console.error('Controller register error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  };

  login = async (req: Request, res: Response) => {
    try {
      const { identifier, password } = req.body;
      
      const result = await this.authService.login(identifier, password);
      
      if (!result.success) {
        return res.status(401).json(result);
      }

      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          user: result.user,
          token: result.token
        }
      });
    } catch (error) {
      console.error('Controller login error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  };

  profile = async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      const token = TokenUtil.extractTokenFromHeader(authHeader);
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'No token provided'
        });
      }

      const payload = TokenUtil.verifyToken(token);
      
      if (!payload) {
        return res.status(401).json({
          success: false,
          message: 'Invalid or expired token'
        });
      }

      const result = await this.authService.getProfile(payload.userId);
      
      if (!result.success) {
        return res.status(404).json(result);
      }

      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          user: result.user
        }
      });
    } catch (error) {
      console.error('Controller profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  };
}
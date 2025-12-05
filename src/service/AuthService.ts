import { UserRepository } from '../repository/UserRepository';
import { PasswordUtil } from '../utils/password';
import { TokenUtil, TokenPayload } from '../utils/token';
import { User } from '../entities/User';

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register(userData: { email: string; username: string; password: string }): Promise<{
    success: boolean;
    message: string;
    user?: User;
    token?: string;
  }> {
    try {
      const existingEmail = await this.userRepository.findByEmail(userData.email);
      if (existingEmail) {
        return {
          success: false,
          message: 'Email already registered'
        };
      }

      const existingUsername = await this.userRepository.findByUsername(userData.username);
      if (existingUsername) {
        return {
          success: false,
          message: 'Username already taken'
        };
      }

      const hashedPassword = await PasswordUtil.hashPassword(userData.password);

      const user = await this.userRepository.create({
        ...userData,
        password: hashedPassword
      });

      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        username: user.username
      };

      const token = TokenUtil.generateToken(tokenPayload);

      return {
        success: true,
        message: 'Registration successful',
        user,
        token
      };

    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: 'Registration failed. Please try again.'
      };
    }
  }

  async login(identifier: string, password: string): Promise<{
    success: boolean;
    message: string;
    user?: User;
    token?: string;
  }> {
    try {
      const user = await this.userRepository.findByEmailOrUsername(identifier);
      
      if (!user) {
        return {
          success: false,
          message: 'Invalid credentials'
        };
      }

      const isPasswordValid = await PasswordUtil.comparePassword(password, user.password);
      
      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Invalid credentials'
        };
      }

      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        username: user.username
      };

      const token = TokenUtil.generateToken(tokenPayload);

      return {
        success: true,
        message: 'Login successful',
        user,
        token
      };

    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: 'Login failed. Please try again.'
      };
    }
  }

  async getProfile(userId: string): Promise<{
    success: boolean;
    message: string;
    user?: User;
  }> {
    try {
      const user = await this.userRepository.findById(userId);
      
      if (!user) {
        return {
          success: false,
          message: 'User not found'
        };
      }

      return {
        success: true,
        message: 'Profile retrieved successfully',
        user
      };

    } catch (error) {
      console.error('Get profile error:', error);
      return {
        success: false,
        message: 'Failed to retrieve profile'
      };
    }
  }
}
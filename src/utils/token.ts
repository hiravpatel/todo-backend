import jwt, { SignOptions } from 'jsonwebtoken';
import type ms from "ms";   
import * as dotenv from 'dotenv';

dotenv.config();

export interface TokenPayload {
  userId: string;
  email: string;
  username: string;
}

const JWT_SECRET = process.env.JWT_SECRET as string;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

export class TokenUtil {
  static generateToken(payload: TokenPayload): string {
    const options: SignOptions = {
      expiresIn: JWT_EXPIRES_IN as ms.StringValue, // ⭐ FIX HERE
    };

    return jwt.sign(payload, JWT_SECRET, options);
  }

  static verifyToken(token: string): TokenPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as TokenPayload;
    } catch (error) {
      return null;
    }
  }

  static extractTokenFromHeader(authHeader: string | undefined): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  }
}

// src/service/CloudinaryService.ts
import { v2 as cloudinary, UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';
import * as streamifier from 'streamifier';

export class CloudinaryService {
  private folder: string;

  constructor() {
    this.folder = process.env.CLOUDINARY_FOLDER || 'todo_app_attachments';
  }

  async uploadFile(file: Express.Multer.File): Promise<{
    success: boolean;
    message: string;
    data?: UploadApiResponse;
    error?: UploadApiErrorResponse;
  }> {
    return new Promise((resolve) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: this.folder,
          resource_type: 'auto', // Automatically detect file type
          public_id: this.generatePublicId(file.originalname),
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            resolve({
              success: false,
              message: 'Failed to upload to Cloudinary',
              error,
            });
          } else if (result) {
            resolve({
              success: true,
              message: 'File uploaded to Cloudinary successfully',
              data: result,
            });
          }
        }
      );

      streamifier.createReadStream(file.buffer).pipe(uploadStream);
    });
  }

  async deleteFile(publicId: string): Promise<{
    success: boolean;
    message: string;
    data?: any;
    error?: any;
  }> {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      return {
        success: true,
        message: 'File deleted from Cloudinary successfully',
        data: result,
      };
    } catch (error) {
      console.error('Cloudinary delete error:', error);
      return {
        success: false,
        message: 'Failed to delete from Cloudinary',
        error,
      };
    }
  }

  async getFileUrl(publicId: string, options?: any): Promise<string> {
    return cloudinary.url(publicId, {
      secure: true,
      ...options,
    });
  }

  async generateThumbnailUrl(publicId: string): Promise<string> {
    return cloudinary.url(publicId, {
      secure: true,
      width: 300,
      height: 200,
      crop: 'fill',
      quality: 'auto',
    });
  }

  private generatePublicId(filename: string): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
    return `${nameWithoutExt}_${timestamp}_${random}`;
  }

  extractPublicIdFromUrl(url: string): string | null {
    // Extract public_id from Cloudinary URL
    const matches = url.match(/upload\/(?:v\d+\/)?(.+?)(?:\.[^/.]+)?$/);
    return matches ? matches[1] : null;
  }
}
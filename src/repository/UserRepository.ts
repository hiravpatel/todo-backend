// src/repository/UserRepository.ts
import { connectMongoDB, getCollection } from '../config/mongodb';
import { User } from '../entities/User';
import { ObjectId } from 'mongodb';

export class UserRepository {
  private collectionName = 'users';

  constructor() {
    connectMongoDB();
  }

  private async getCollection() {
    return getCollection(this.collectionName);
  }

  async create(userData: Partial<User>): Promise<User> {
    const collection = await this.getCollection();
    const result = await collection.insertOne(userData);
    
    return {
      ...userData,
      _id: result.insertedId,
      id: result.insertedId.toString(),
    } as User;
  }

  async findByEmail(email: string): Promise<User | null> {
    const collection = await this.getCollection();
    const user = await collection.findOne({ email });
    return user ? this.mapUser(user) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const collection = await this.getCollection();
    const user = await collection.findOne({ username });
    return user ? this.mapUser(user) : null;
  }

  async findByEmailOrUsername(identifier: string): Promise<User | null> {
    const collection = await this.getCollection();
    const user = await collection.findOne({
      $or: [
        { email: identifier },
        { username: identifier }
      ]
    });
    return user ? this.mapUser(user) : null;
  }

  async findById(id: string): Promise<User | null> {
    const collection = await this.getCollection();
    
    try {
      const user = await collection.findOne({ 
        _id: new ObjectId(id) 
      });
      return user ? this.mapUser(user) : null;
    } catch (error) {
      console.error('Error finding user by ID:', error);
      return null;
    }
  }

  async update(id: string, userData: Partial<User>): Promise<User | null> {
    const collection = await this.getCollection();
    
    try {
      const result = await collection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: userData },
        { returnDocument: 'after' }
      );
      
      return result ? this.mapUser(result) : null;
    } catch (error) {
      console.error('Error updating user:', error);
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    const collection = await this.getCollection();
    
    try {
      const result = await collection.deleteOne({ 
        _id: new ObjectId(id) 
      });
      return result.deletedCount > 0;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  }

  private mapUser(mongoUser: any): User {
    return {
      ...mongoUser,
      id: mongoUser._id.toString(),
      _id: mongoUser._id,
    } as User;
  }
}
// src/config/mongodb.ts
import { MongoClient } from 'mongodb';
import * as dotenv from 'dotenv';

dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/todo_app';
const client = new MongoClient(mongoUri);

let db: any = null;

export async function connectMongoDB() {
  if (!db) {
    await client.connect();
    db = client.db();
    console.log('✅ MongoDB connected successfully (native driver)');
  }
  return db;
}

export function getCollection(collectionName: string) {
  if (!db) {
    throw new Error('Database not connected. Call connectMongoDB() first.');
  }
  return db.collection(collectionName);
}

export { client };
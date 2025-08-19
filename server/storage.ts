import { 
  users, categories, subjects, chapters, videos, uploadedFiles,
  type User, type InsertUser,
  type Category, type InsertCategory,
  type Subject, type InsertSubject,
  type Chapter, type InsertChapter,
  type Video, type InsertVideo,
  type UploadedFile, type InsertUploadedFile
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryByName(name: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Subjects
  getSubjectsByCategory(categoryId: string): Promise<Subject[]>;
  getSubject(id: string): Promise<Subject | undefined>;
  createSubject(subject: InsertSubject): Promise<Subject>;

  // Chapters
  getChaptersBySubject(subjectId: string): Promise<Chapter[]>;
  getChapter(id: string): Promise<Chapter | undefined>;
  createChapter(chapter: InsertChapter): Promise<Chapter>;

  // Videos
  getVideosByChapter(chapterId: string): Promise<Video[]>;
  getVideo(id: string): Promise<Video | undefined>;
  createVideo(video: InsertVideo): Promise<Video>;

  // Uploaded Files
  getUploadedFilesByCategory(categoryId: string): Promise<UploadedFile[]>;
  createUploadedFile(file: InsertUploadedFile): Promise<UploadedFile>;

  // Bulk operations
  bulkCreateSubjects(subjects: InsertSubject[]): Promise<Subject[]>;
  bulkCreateChapters(chapters: InsertChapter[]): Promise<Chapter[]>;
  bulkCreateVideos(videos: InsertVideo[]): Promise<Video[]>;
  
  // Clear data for re-upload
  deleteSubjectsByCategory(categoryId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async getCategoryByName(name: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.name, name));
    return category || undefined;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async getSubjectsByCategory(categoryId: string): Promise<Subject[]> {
    return await db.select().from(subjects).where(eq(subjects.categoryId, categoryId));
  }

  async getSubject(id: string): Promise<Subject | undefined> {
    const [subject] = await db.select().from(subjects).where(eq(subjects.id, id));
    return subject || undefined;
  }

  async createSubject(subject: InsertSubject): Promise<Subject> {
    const [newSubject] = await db.insert(subjects).values(subject).returning();
    return newSubject;
  }

  async getChaptersBySubject(subjectId: string): Promise<Chapter[]> {
    return await db.select().from(chapters).where(eq(chapters.subjectId, subjectId));
  }

  async getChapter(id: string): Promise<Chapter | undefined> {
    const [chapter] = await db.select().from(chapters).where(eq(chapters.id, id));
    return chapter || undefined;
  }

  async createChapter(chapter: InsertChapter): Promise<Chapter> {
    const [newChapter] = await db.insert(chapters).values(chapter).returning();
    return newChapter;
  }

  async getVideosByChapter(chapterId: string): Promise<Video[]> {
    return await db.select().from(videos).where(eq(videos.chapterId, chapterId));
  }

  async getVideo(id: string): Promise<Video | undefined> {
    const [video] = await db.select().from(videos).where(eq(videos.id, id));
    return video || undefined;
  }

  async createVideo(video: InsertVideo): Promise<Video> {
    const [newVideo] = await db.insert(videos).values(video).returning();
    return newVideo;
  }

  async getUploadedFilesByCategory(categoryId: string): Promise<UploadedFile[]> {
    return await db.select().from(uploadedFiles).where(eq(uploadedFiles.categoryId, categoryId)).orderBy(desc(uploadedFiles.uploadedAt));
  }

  async createUploadedFile(file: InsertUploadedFile): Promise<UploadedFile> {
    const [newFile] = await db.insert(uploadedFiles).values(file).returning();
    return newFile;
  }

  async bulkCreateSubjects(subjectsList: InsertSubject[]): Promise<Subject[]> {
    return await db.insert(subjects).values(subjectsList).returning();
  }

  async bulkCreateChapters(chaptersList: InsertChapter[]): Promise<Chapter[]> {
    return await db.insert(chapters).values(chaptersList).returning();
  }

  async bulkCreateVideos(videosList: InsertVideo[]): Promise<Video[]> {
    return await db.insert(videos).values(videosList).returning();
  }

  async deleteSubjectsByCategory(categoryId: string): Promise<void> {
    // Delete videos first (due to foreign key constraints)
    const subjectsInCategory = await db.select().from(subjects).where(eq(subjects.categoryId, categoryId));
    
    for (const subject of subjectsInCategory) {
      const chaptersInSubject = await db.select().from(chapters).where(eq(chapters.subjectId, subject.id));
      
      for (const chapter of chaptersInSubject) {
        await db.delete(videos).where(eq(videos.chapterId, chapter.id));
      }
      
      await db.delete(chapters).where(eq(chapters.subjectId, subject.id));
    }
    
    await db.delete(subjects).where(eq(subjects.categoryId, categoryId));
  }
}

export const storage = new DatabaseStorage();

import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUploadedFileSchema, insertCategorySchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";

// Configure multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/plain') {
      cb(null, true);
    } else {
      cb(new Error('Only .txt files are allowed'));
    }
  }
});

// YouTube ID extraction utility
function extractYouTubeId(url: string): string | null {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

// File content parser
function parseFileContent(content: string) {
  const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  const result: any = {};
  
  let currentSubject = '';
  let currentChapter = '';
  
  for (const line of lines) {
    if (line.includes('Paper:') || line.includes('English:')) {
      currentSubject = line.replace(':', '').trim();
      result[currentSubject] = {};
    } else if (line.includes('Chapter') && line.includes(':')) {
      currentChapter = line.replace(/Chapter \d+: /, '').replace(':', '').trim();
      if (currentSubject && currentChapter) {
        result[currentSubject][currentChapter] = [];
      }
    } else if (line.includes('youtube.com') || line.includes('youtu.be')) {
      if (currentSubject && currentChapter) {
        const youtubeId = extractYouTubeId(line);
        if (youtubeId) {
          result[currentSubject][currentChapter].push({
            url: line,
            youtubeId: youtubeId
          });
        }
      }
    }
  }
  
  return result;
}

// YouTube Data API for title extraction
async function getYouTubeVideoTitle(videoId: string): Promise<string> {
  const apiKey = process.env.YOUTUBE_API_KEY || process.env.VITE_YOUTUBE_API_KEY;
  
  if (!apiKey) {
    return `Video ${videoId}`;
  }
  
  try {
    const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?id=${videoId}&key=${apiKey}&part=snippet`);
    const data = await response.json();
    
    if (data.items && data.items.length > 0) {
      return data.items[0].snippet.title;
    }
  } catch (error) {
    console.error('Error fetching YouTube title:', error);
  }
  
  return `Video ${videoId}`;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize default categories
  app.post("/api/init", async (req, res) => {
    try {
      const masterCategory = await storage.getCategoryByName('master');
      const marathonCategory = await storage.getCategoryByName('marathon');
      
      if (!masterCategory) {
        await storage.createCategory({
          name: 'master',
          displayName: 'Master Classes'
        });
      }
      
      if (!marathonCategory) {
        await storage.createCategory({
          name: 'marathon',
          displayName: 'Marathon Classes'
        });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to initialize categories' });
    }
  });

  // Get categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  });

  // Get subjects by category
  app.get("/api/categories/:categoryId/subjects", async (req, res) => {
    try {
      const { categoryId } = req.params;
      const subjects = await storage.getSubjectsByCategory(categoryId);
      res.json(subjects);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch subjects' });
    }
  });

  // Get chapters by subject
  app.get("/api/subjects/:subjectId/chapters", async (req, res) => {
    try {
      const { subjectId } = req.params;
      const chapters = await storage.getChaptersBySubject(subjectId);
      res.json(chapters);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch chapters' });
    }
  });

  // Get videos by chapter
  app.get("/api/chapters/:chapterId/videos", async (req, res) => {
    try {
      const { chapterId } = req.params;
      const videos = await storage.getVideosByChapter(chapterId);
      res.json(videos);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch videos' });
    }
  });

  // Upload file
  app.post("/api/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const { categoryName } = req.body;
      if (!categoryName) {
        return res.status(400).json({ error: 'Category name is required' });
      }

      const category = await storage.getCategoryByName(categoryName);
      if (!category) {
        return res.status(404).json({ error: 'Category not found' });
      }

      const content = req.file.buffer.toString('utf-8');
      const parsedData = parseFileContent(content);

      // Save uploaded file
      const uploadedFile = await storage.createUploadedFile({
        categoryId: category.id,
        filename: req.file.originalname,
        content: content,
        processedData: parsedData
      });

      // Clear existing data for this category before processing new upload
      await storage.deleteSubjectsByCategory(category.id);
      
      // Process the data and create subjects, chapters, and videos
      await processUploadedData(parsedData, category.id);

      res.json({ 
        success: true, 
        fileId: uploadedFile.id,
        message: 'File uploaded and processed successfully'
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: 'Failed to process uploaded file' });
    }
  });

  async function processUploadedData(data: any, categoryId: string) {
    const subjectMappings: { [key: string]: { name: string, icon: string, description: string } } = {
      'Physics 1st Paper': { name: 'physics-1st', icon: 'fa-atom', description: 'Mechanics, Waves, and Thermodynamics' },
      'Physics 2nd Paper': { name: 'physics-2nd', icon: 'fa-bolt', description: 'Electricity, Magnetism, and Modern Physics' },
      'Chemistry 1st Paper': { name: 'chemistry-1st', icon: 'fa-flask', description: 'General Chemistry and Chemical Bonding' },
      'Chemistry 2nd Paper': { name: 'chemistry-2nd', icon: 'fa-vial', description: 'Organic and Analytical Chemistry' },
      'Higher Mathematics 1st Paper': { name: 'math-1st', icon: 'fa-calculator', description: 'Algebra, Geometry, and Calculus' },
      'Higher Mathematics 2nd Paper': { name: 'math-2nd', icon: 'fa-square-root-alt', description: 'Advanced Mathematics and Statistics' },
      'English': { name: 'english', icon: 'fa-book', description: 'Grammar, Literature, and Writing' }
    };

    for (const [subjectTitle, chapters] of Object.entries(data)) {
      const subjectMapping = subjectMappings[subjectTitle];
      if (!subjectMapping) continue;

      // Create or get subject
      let subject = await storage.getSubjectsByCategory(categoryId);
      let existingSubject = subject.find(s => s.name === subjectMapping.name);
      
      if (!existingSubject) {
        existingSubject = await storage.createSubject({
          categoryId,
          name: subjectMapping.name,
          displayName: subjectTitle,
          description: subjectMapping.description,
          icon: subjectMapping.icon,
          chapterCount: Object.keys(chapters as any).length
        });
      }

      // Create chapters and videos
      let chapterNumber = 1;
      for (const [chapterTitle, videosList] of Object.entries(chapters as any)) {
        const chapter = await storage.createChapter({
          subjectId: existingSubject.id,
          chapterNumber,
          title: chapterTitle,
          description: `Chapter ${chapterNumber}: ${chapterTitle}`,
          videoCount: (videosList as any[]).length
        });

        // Create videos with sequential lecture numbering
        const videos = [];
        let lectureNumber = 1;
        for (const videoData of videosList as any[]) {
          const originalTitle = await getYouTubeVideoTitle(videoData.youtubeId);
          const lectureTitle = `Lecture ${lectureNumber}: ${originalTitle}`;
          videos.push({
            chapterId: chapter.id,
            youtubeId: videoData.youtubeId,
            title: lectureTitle,
            url: videoData.url,
            thumbnail: `https://img.youtube.com/vi/${videoData.youtubeId}/hqdefault.jpg`
          });
          lectureNumber++;
        }

        if (videos.length > 0) {
          await storage.bulkCreateVideos(videos);
        }

        chapterNumber++;
      }
    }
  }

  const httpServer = createServer(app);
  return httpServer;
}

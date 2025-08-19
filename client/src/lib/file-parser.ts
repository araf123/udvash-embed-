import { extractYouTubeId } from './youtube';

export interface ParsedVideo {
  url: string;
  youtubeId: string;
}

export interface ParsedChapter {
  title: string;
  videos: ParsedVideo[];
}

export interface ParsedSubject {
  title: string;
  chapters: { [key: string]: ParsedVideo[] };
}

export interface ParsedData {
  [subject: string]: ParsedSubject;
}

export function parseFileContent(content: string): ParsedData {
  const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  const result: ParsedData = {};
  
  let currentSubject = '';
  let currentChapter = '';
  
  for (const line of lines) {
    // Detect subject lines (e.g., "Physics 1st Paper:", "English:")
    if (line.includes('Paper:') || line.includes('English:')) {
      currentSubject = line.replace(':', '').trim();
      result[currentSubject] = {
        title: currentSubject,
        chapters: {}
      };
    } 
    // Detect chapter lines (e.g., "Chapter 1 - অধ্যায়-১ : ভৌত জগৎ ও পরিমাপ:")
    else if (line.includes('Chapter') && line.includes(':')) {
      // Extract English chapter name
      const chapterMatch = line.match(/Chapter \d+[^:]*:\s*(.+?)(?:\s*-\s*অধ্যায়|$)/);
      if (chapterMatch) {
        currentChapter = chapterMatch[1].trim();
      } else {
        // Fallback: remove "Chapter X:" prefix
        currentChapter = line.replace(/Chapter \d+[^:]*:\s*/, '').replace(':', '').trim();
      }
      
      if (currentSubject && currentChapter) {
        result[currentSubject].chapters[currentChapter] = [];
      }
    } 
    // Detect YouTube URLs
    else if (line.includes('youtube.com') || line.includes('youtu.be')) {
      if (currentSubject && currentChapter) {
        const youtubeId = extractYouTubeId(line);
        if (youtubeId) {
          result[currentSubject].chapters[currentChapter].push({
            url: line,
            youtubeId: youtubeId
          });
        }
      }
    }
  }
  
  return result;
}

export function getSubjectMapping(): { [key: string]: { name: string, icon: string, description: string } } {
  return {
    'Physics 1st Paper': { 
      name: 'physics-1st', 
      icon: 'fa-atom', 
      description: 'Mechanics, Waves, and Thermodynamics' 
    },
    'Physics 2nd Paper': { 
      name: 'physics-2nd', 
      icon: 'fa-bolt', 
      description: 'Electricity, Magnetism, and Modern Physics' 
    },
    'Chemistry 1st Paper': { 
      name: 'chemistry-1st', 
      icon: 'fa-flask', 
      description: 'General Chemistry and Chemical Bonding' 
    },
    'Chemistry 2nd Paper': { 
      name: 'chemistry-2nd', 
      icon: 'fa-vial', 
      description: 'Organic and Analytical Chemistry' 
    },
    'Higher Mathematics 1st Paper': { 
      name: 'math-1st', 
      icon: 'fa-calculator', 
      description: 'Algebra, Geometry, and Calculus' 
    },
    'Higher Mathematics 2nd Paper': { 
      name: 'math-2nd', 
      icon: 'fa-square-root-alt', 
      description: 'Advanced Mathematics and Statistics' 
    },
    'English': { 
      name: 'english', 
      icon: 'fa-book', 
      description: 'Grammar, Literature, and Writing' 
    }
  };
}

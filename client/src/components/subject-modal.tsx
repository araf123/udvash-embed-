import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import type { Subject, Chapter, Video } from "@shared/schema";

interface SubjectModalProps {
  subject: Subject;
  category: string;
  onClose: () => void;
}

export default function SubjectModal({ subject, category, onClose }: SubjectModalProps) {
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());

  const { data: chapters, isLoading } = useQuery<Chapter[]>({
    queryKey: ['/api/subjects', subject.id, 'chapters'],
  });

  const toggleChapter = (chapterId: string) => {
    const newExpanded = new Set(expandedChapters);
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId);
    } else {
      newExpanded.add(chapterId);
    }
    setExpandedChapters(newExpanded);
  };

  const getSubjectIcon = (iconName: string) => {
    const iconMap: { [key: string]: JSX.Element } = {
      'fa-atom': <span>⚛️</span>,
      'fa-bolt': <span>⚡</span>,
      'fa-flask': <span>🧪</span>,
      'fa-vial': <span>🔬</span>,
      'fa-calculator': <span>🔢</span>,
      'fa-square-root-alt': <span>√</span>,
      'fa-book': <span>📖</span>,
    };
    return iconMap[iconName] || <span>📚</span>;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <Card className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-blue-500 to-violet-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center text-2xl">
                {getSubjectIcon(subject.icon)}
              </div>
              <div>
                <h3 className="text-2xl font-bold">{subject.displayName}</h3>
                <p className="opacity-90">{category === 'master' ? 'Master Classes' : 'Marathon Classes'}</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={onClose}
              className="w-10 h-10 bg-white bg-opacity-20 rounded-xl hover:bg-opacity-30 transition-colors duration-200"
            >
              <X className="text-xl" />
            </Button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {isLoading ? (
            <div className="space-y-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-slate-100 rounded-xl p-4 mb-4">
                    <div className="h-6 bg-slate-200 rounded w-1/3 mb-2"></div>
                    <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : chapters && chapters.length > 0 ? (
            <div className="space-y-6">
              {chapters.map((chapter) => (
                <ChapterSection 
                  key={chapter.id}
                  chapter={chapter}
                  expanded={expandedChapters.has(chapter.id)}
                  onToggle={() => toggleChapter(chapter.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <h4 className="text-xl font-bold text-slate-800 mb-2">No chapters found</h4>
              <p className="text-slate-600">This subject doesn't have any chapters yet.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

interface ChapterSectionProps {
  chapter: Chapter;
  expanded: boolean;
  onToggle: () => void;
}

function ChapterSection({ chapter, expanded, onToggle }: ChapterSectionProps) {
  const { data: videos, isLoading: videosLoading } = useQuery<Video[]>({
    queryKey: ['/api/chapters', chapter.id, 'videos'],
    enabled: expanded,
  });

  return (
    <div className="chapter-section">
      <div 
        className="bg-slate-100 rounded-xl p-4 mb-4 cursor-pointer hover:bg-slate-200 transition-colors duration-200"
        onClick={onToggle}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">{chapter.chapterNumber}</span>
            </div>
            <div>
              <h4 className="font-semibold text-slate-800">{chapter.title}</h4>
              <p className="text-sm text-slate-600">{chapter.description}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-slate-500 bg-white px-3 py-1 rounded-full">
              {chapter.videoCount} videos
            </span>
            {expanded ? (
              <ChevronUp className="text-slate-400 w-5 h-5 transition-transform duration-200" />
            ) : (
              <ChevronDown className="text-slate-400 w-5 h-5 transition-transform duration-200" />
            )}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="chapter-videos grid md:grid-cols-2 gap-4 mb-4">
          {videosLoading ? (
            [...Array(2)].map((_, i) => (
              <Card key={i} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm animate-pulse">
                <div className="aspect-video bg-slate-200"></div>
                <CardContent className="p-4">
                  <div className="h-5 bg-slate-200 rounded mb-2"></div>
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                </CardContent>
              </Card>
            ))
          ) : videos && videos.length > 0 ? (
            videos.map((video) => (
              <Card key={video.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
                <div className="aspect-video bg-slate-100 relative">
                  <iframe 
                    src={`https://www.youtube.com/embed/${video.youtubeId}`}
                    className="w-full h-full" 
                    frameBorder="0" 
                    allow="autoplay; encrypted-media" 
                    allowFullScreen
                    title={video.title}
                  />
                </div>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-slate-800 mb-2 line-clamp-2">{video.title}</h5>
                  <p className="text-sm text-slate-600 line-clamp-1">{chapter.title}</p>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-2 text-center py-8">
              <p className="text-slate-600">No videos found for this chapter.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

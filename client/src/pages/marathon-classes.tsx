import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { GraduationCap, Star, Clock, Home, ArrowRight } from "lucide-react";
import { useState } from "react";
import SubjectModal from "@/components/subject-modal";
import type { Category, Subject } from "@shared/schema";

export default function MarathonClassesPage() {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['/api/categories'],
  });

  const marathonCategory = categories?.find(c => c.name === 'marathon');

  const { data: subjects, isLoading } = useQuery<Subject[]>({
    queryKey: ['/api/categories', marathonCategory?.id, 'subjects'],
    enabled: !!marathonCategory?.id,
  });

  const getSubjectIcon = (iconName: string) => {
    const iconMap: { [key: string]: JSX.Element } = {
      'fa-atom': <span className="text-red-600">⚛️</span>,
      'fa-bolt': <span className="text-red-600">⚡</span>,
      'fa-flask': <span className="text-green-600">🧪</span>,
      'fa-vial': <span className="text-green-600">🔬</span>,
      'fa-calculator': <span className="text-blue-600">🔢</span>,
      'fa-square-root-alt': <span className="text-blue-600">√</span>,
      'fa-book': <span className="text-purple-600">📖</span>,
    };
    return iconMap[iconName] || <span>📚</span>;
  };

  const getSubjectColor = (name: string) => {
    if (name.includes('physics')) return 'red';
    if (name.includes('chemistry')) return 'green';
    if (name.includes('math')) return 'blue';
    return 'purple';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-violet-500 rounded-xl flex items-center justify-center">
                <GraduationCap className="text-white text-lg" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">StudyHub</h1>
                <p className="text-xs text-muted-foreground">Master Your Classes</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <nav className="hidden md:flex space-x-8">
                <Link href="/" className="text-muted-foreground hover:text-primary font-medium transition-colors duration-200 flex items-center">
                  <Home className="w-4 h-4 mr-2" />
                  Home
                </Link>
                <Link href="/master-classes" className="text-muted-foreground hover:text-primary font-medium transition-colors duration-200 flex items-center">
                  <Star className="w-4 h-4 mr-2" />
                  Master Classes
                </Link>
                <Link href="/marathon-classes" className="text-primary hover:text-primary/80 font-medium transition-colors duration-200 flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Marathon Classes
                </Link>
              </nav>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <div className="w-12 h-12 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center">
              <Clock className="text-violet-600 dark:text-violet-400 text-xl" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-foreground">Marathon Classes</h2>
              <p className="text-muted-foreground">Intensive study sessions for rapid learning</p>
            </div>
          </div>
        </div>

        {/* Subject Cards */}
        {isLoading ? (
          <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
            {[...Array(7)].map((_, i) => (
              <Card key={i} className="bg-card rounded-2xl shadow-lg border border-border p-6 animate-pulse">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-muted rounded-xl"></div>
                  <div>
                    <div className="h-6 bg-muted rounded w-32 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-20"></div>
                  </div>
                </div>
                <div className="h-4 bg-muted rounded w-full mb-4"></div>
                <div className="flex items-center justify-between">
                  <div className="h-6 bg-muted rounded w-20"></div>
                  <div className="h-4 w-4 bg-muted rounded"></div>
                </div>
              </Card>
            ))}
          </div>
        ) : subjects && subjects.length > 0 ? (
          <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
            {subjects.map((subject) => {
              const color = getSubjectColor(subject.name);
              return (
                <Card 
                  key={subject.id}
                  className="bg-card rounded-2xl shadow-lg border border-border p-6 hover:shadow-xl transition-all duration-300 cursor-pointer"
                  onClick={() => setSelectedSubject(subject)}
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className={`w-12 h-12 bg-${color}-100 dark:bg-${color}-900/30 rounded-xl flex items-center justify-center`}>
                      {getSubjectIcon(subject.icon)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-foreground">{subject.displayName}</h3>
                      <p className="text-muted-foreground">Marathon</p>
                    </div>
                  </div>
                  <p className="text-muted-foreground mb-4">Intensive {subject.displayName.split(' ')[0]} Sessions</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-violet-600 dark:text-violet-400 bg-violet-100 dark:bg-violet-900/30 px-3 py-1 rounded-full font-medium">
                      Marathon Mode
                    </span>
                    <ArrowRight className="text-muted-foreground w-4 h-4" />
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-muted rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Clock className="text-muted-foreground text-3xl" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-4">No Marathon Classes Yet</h3>
            <p className="text-muted-foreground mb-6">Upload your first Marathon Classes file to get started.</p>
            <Link href="/">
              <Button className="bg-gradient-to-r from-violet-500 to-violet-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-violet-600 hover:to-violet-700 transition-all duration-200">
                Upload Files
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Subject Modal */}
      {selectedSubject && (
        <SubjectModal 
          subject={selectedSubject}
          category="marathon"
          onClose={() => setSelectedSubject(null)}
        />
      )}
    </div>
  );
}

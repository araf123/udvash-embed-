import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import FileUpload from "@/components/file-upload";
import { ThemeToggle } from "@/components/theme-toggle";
import { GraduationCap, Star, Clock, Upload, Home, BookOpen } from "lucide-react";

export default function HomePage() {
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
                <Link href="/" className="text-primary hover:text-primary/80 font-medium transition-colors duration-200 flex items-center">
                  <Home className="w-4 h-4 mr-2" />
                  Home
                </Link>
                <Link href="/master-classes" className="text-muted-foreground hover:text-primary font-medium transition-colors duration-200 flex items-center">
                  <Star className="w-4 h-4 mr-2" />
                  Master Classes
                </Link>
                <Link href="/marathon-classes" className="text-muted-foreground hover:text-primary font-medium transition-colors duration-200 flex items-center">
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-violet-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Upload className="text-white text-3xl" />
          </div>
          <h2 className="text-4xl font-bold text-foreground mb-4">Welcome to StudyHub</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Upload your class video collections and organize them into Master Classes and Marathon Classes for efficient learning.
          </p>
        </div>

        {/* Upload Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Master Classes Upload */}
          <Card className="bg-card rounded-2xl shadow-lg border border-border p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Star className="text-blue-600 dark:text-blue-400 text-2xl" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">Master Classes</h3>
              <p className="text-muted-foreground">Upload your comprehensive course videos</p>
            </div>
            
            <FileUpload category="master" />
          </Card>

          {/* Marathon Classes Upload */}
          <Card className="bg-card rounded-2xl shadow-lg border border-border p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-violet-100 dark:bg-violet-900/30 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Clock className="text-violet-600 dark:text-violet-400 text-2xl" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">Marathon Classes</h3>
              <p className="text-muted-foreground">Upload your intensive study sessions</p>
            </div>
            
            <FileUpload category="marathon" />
          </Card>
        </div>

        {/* Quick Access Buttons */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-foreground mb-6">Quick Access</h3>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/master-classes">
              <Button className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl">
                <Star className="w-5 h-5 mr-3" />
                Access Master Classes
              </Button>
            </Link>
            <Link href="/marathon-classes">
              <Button className="bg-gradient-to-r from-violet-500 to-violet-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-violet-600 hover:to-violet-700 transition-all duration-200 shadow-lg hover:shadow-xl">
                <Clock className="w-5 h-5 mr-3" />
                Access Marathon Classes
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

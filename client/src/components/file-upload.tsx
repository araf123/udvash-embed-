import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Upload, AlertCircle, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface FileUploadProps {
  category: 'master' | 'marathon';
}

export default function FileUpload({ category }: FileUploadProps) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('categoryName', category);
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Upload failed');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setUploadedFile(data.filename || 'File uploaded successfully');
      toast({
        title: "Success!",
        description: `${category === 'master' ? 'Master' : 'Marathon'} classes file uploaded and processed successfully.`,
      });
      // Invalidate categories and subjects queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.type !== 'text/plain') {
        toast({
          title: "Invalid File Type",
          description: "Please upload a .txt file containing YouTube links.",
          variant: "destructive",
        });
        return;
      }
      
      setUploadProgress(0);
      setUploadedFile(null);
      uploadMutation.mutate(file);
    }
  }, [uploadMutation, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/plain': ['.txt']
    },
    maxFiles: 1,
    disabled: uploadMutation.isPending
  });

  const handleFileSelect = () => {
    document.getElementById(`file-input-${category}`)?.click();
  };

  return (
    <div className="space-y-4">
      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors duration-200 cursor-pointer ${
          isDragActive 
            ? category === 'master' 
              ? 'border-blue-400 bg-blue-50' 
              : 'border-violet-400 bg-violet-50'
            : 'border-slate-300 hover:border-slate-400'
        } ${uploadMutation.isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} id={`file-input-${category}`} />
        
        {uploadMutation.isPending ? (
          <div className="space-y-4">
            <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mx-auto animate-pulse">
              <Upload className="text-slate-400 w-6 h-6" />
            </div>
            <p className="text-slate-600 font-medium">Processing file...</p>
            <div className="max-w-xs mx-auto">
              <Progress value={uploadProgress} className="w-full" />
            </div>
          </div>
        ) : uploadedFile ? (
          <div className="space-y-4">
            <CheckCircle className={`w-12 h-12 mx-auto ${category === 'master' ? 'text-blue-600' : 'text-violet-600'}`} />
            <div>
              <p className={`font-medium ${category === 'master' ? 'text-blue-700' : 'text-violet-700'}`}>
                File uploaded successfully!
              </p>
              <p className="text-sm text-slate-500 mt-1">{uploadedFile}</p>
            </div>
            <Button 
              variant="outline" 
              onClick={handleFileSelect}
              className="mt-4"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload New File
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Upload className="text-slate-400 w-12 h-12 mx-auto" />
            <div>
              <p className="text-slate-600 font-medium mb-2">
                {isDragActive 
                  ? `Drop your ${category} classes file here` 
                  : `Click to upload ${category} classes file`
                }
              </p>
              <p className="text-sm text-slate-400">TXT file containing YouTube links</p>
            </div>
          </div>
        )}
      </div>

      {uploadMutation.isError && (
        <div className="flex items-center space-x-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="text-red-600 w-5 h-5" />
          <span className="text-red-700 font-medium">Upload failed. Please try again.</span>
        </div>
      )}
    </div>
  );
}

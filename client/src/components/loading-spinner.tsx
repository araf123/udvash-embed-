import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  message?: string;
  className?: string;
}

export default function LoadingSpinner({ 
  message = "Loading...", 
  className = "" 
}: LoadingSpinnerProps) {
  return (
    <div className={`fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center ${className}`}>
      <Card className="bg-white rounded-2xl shadow-2xl">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Loader2 className="text-white w-8 h-8 animate-spin" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Processing Files</h3>
          <p className="text-slate-600">{message}</p>
        </CardContent>
      </Card>
    </div>
  );
}

import React from 'react';
import { Search, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function SearchPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 text-center p-6">
      <div className="w-24 h-24 mb-6 bg-white/80 rounded-full flex items-center justify-center shadow-lg backdrop-blur-xl">
        <Search className="w-12 h-12 text-green-500" />
      </div>
      <h1 className="text-3xl font-bold gradient-text mb-4">חיפוש מתקדם</h1>
      <p className="text-gray-600 mb-2">כאן תוכל לסנן דירות ושותפים לפי מגוון רחב של קריטריונים.</p>
      <div className="flex items-center gap-2 text-sm text-yellow-600 bg-yellow-50 p-3 rounded-lg mt-4">
        <Wrench className="w-4 h-4" />
        <span>פיצ'ר זה נמצא כעת בפיתוח וישוחרר בקרוב!</span>
      </div>
       <Link to={createPageUrl("Home")} className="mt-8">
        <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
          חזרה למסך הראשי
        </Button>
      </Link>
    </div>
  );
}
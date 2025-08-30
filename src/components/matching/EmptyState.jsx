import React from "react";
import { Button } from "@/components/ui/button";
import { Heart, RefreshCw, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function EmptyState({ onReload }) {
  return (
    <div className="h-full flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center p-8"
      >
        <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
          <Heart className="w-12 h-12 text-gray-400" />
        </div>
        
        <h2 className="text-2xl font-bold text-gray-700 mb-4">
          אין עוד תוכן זמין
        </h2>
        
        <p className="text-gray-500 mb-6 max-w-sm">
          אין כרגע דירות או משתמשים זמינים במערכת. נסה שוב מאוחר יותר או עדכן את הפרופיל שלך.
        </p>
        
        <div className="space-y-4">
          <Button
            onClick={onReload}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 px-6"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            רענן דף
          </Button>
          
          <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
            <Sparkles className="w-4 h-4" />
            <span>תוכן חדש יתווסף בקרוב</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
import React from "react";
import { MessageCircle, Heart, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function EmptyChats() {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center h-full">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <MessageCircle className="w-10 h-10 text-gray-400" />
      </div>
      
      <h3 className="text-xl font-semibold text-gray-700 mb-4">אין לך שיחות עדיין</h3>
      <p className="text-gray-500 mb-6 max-w-sm">
        כשתקבל התאמות הדדיות עם שותפים או דירות, השיחות יופיעו כאן
      </p>
      
      <div className="space-y-3 w-full max-w-xs">
        <Link to={createPageUrl("Home")} className="block">
          <Button className="w-full bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600">
            <Heart className="w-4 h-4 mr-2" />
            התחל לעשות התאמות
          </Button>
        </Link>
        
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Users className="w-4 h-4" />
          <span>כבר יש לך התאמות? הן יופיעו כאן אוטומטית</span>
        </div>
      </div>
    </div>
  );
}
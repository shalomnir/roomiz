import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { User } from 'lucide-react';

export default function UserCard({ user, onClick, isTopCard }) {
  return (
    <div 
      className={`h-full w-full rounded-3xl overflow-hidden shadow-2xl bg-white ${isTopCard ? 'cursor-pointer' : ''}`}
      onClick={isTopCard ? onClick : undefined}
      dir="rtl"
    >
      <Card className="h-full glass-card border-0 shadow-2xl overflow-hidden">
        <CardContent className="p-0 h-full flex flex-col relative">
          <div className="relative h-3/5 bg-gradient-to-br from-blue-400 to-purple-600">
            {user.picture_url ? (
              <img
                src={user.picture_url}
                alt={user.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="w-20 h-20 text-white/80" />
              </div>
            )}
          </div>

          <div className="flex-1 p-4 bg-white text-right flex flex-col justify-start">
            <h3 className="text-xl font-bold text-gray-900 mb-2 text-right">{user.full_name}, {user.age}</h3>
            
            {user.bio && (
              <p className="text-sm text-gray-700 line-clamp-5 text-right">{user.bio}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
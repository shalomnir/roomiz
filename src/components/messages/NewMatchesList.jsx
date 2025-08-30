import React from 'react';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';

export default function NewMatchesList({ matches, onSelectChat }) {
  if (!matches || matches.length === 0) {
    return null;
  }

  return (
    <div className="mb-6 w-full max-w-full overflow-x-hidden">
      <h2 className="text-lg font-bold text-gray-800 mb-3 px-4">התאמות חדשות</h2>
      <div className="flex overflow-x-auto space-x-4 space-x-reverse pb-4 px-4 max-w-full">
        {matches.map((match, index) => (
          <motion.div
            key={match.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onSelectChat(match)}
            className="flex flex-col items-center cursor-pointer flex-shrink-0"
            style={{ minWidth: '80px', maxWidth: '80px' }}
          >
            <div className="relative w-16 h-16 rounded-full border-2 border-pink-500 p-0.5">
              {match.otherUser.picture_url ? (
                <img
                  src={match.otherUser.picture_url}
                  alt={match.otherUser.full_name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-gray-200 flex items-center justify-center">
                  <User className="w-8 h-8 text-gray-400" />
                </div>
              )}
            </div>
            <p className="mt-2 text-xs font-semibold text-gray-700 truncate w-full text-center max-w-[80px]">
              {match.otherUser.full_name}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
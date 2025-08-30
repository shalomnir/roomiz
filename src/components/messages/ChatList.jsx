import React from "react";
import { formatRelative } from "date-fns";
import { he } from "date-fns/locale";
import { User } from "lucide-react";
import { motion } from "framer-motion";

// Helper function to format timestamp
const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    try {
        const date = new Date(timestamp);
        // show relative time for today, otherwise show date
        if (new Date().toDateString() === date.toDateString()) {
            return formatRelative(date, new Date(), { locale: he }).split(' ב-')[0];
        }
        return date.toLocaleDateString('he-IL', { day: '2-digit', month: '2-digit'});
    } catch(e) {
        return '';
    }
};

export default function ChatList({ conversations, onSelectChat }) {
  return (
    <div className="divide-y divide-gray-100 w-full max-w-full overflow-x-hidden">
      {conversations.map((conversation, index) => (
        <motion.div
          key={conversation.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          onClick={() => onSelectChat(conversation)}
          className="p-4 cursor-pointer transition-all duration-200 hover:bg-gray-50 text-right w-full max-w-full"
        >
          <div className="flex items-center flex-row-reverse gap-4 w-full max-w-full overflow-hidden">
            <div className="relative flex-shrink-0">
              {conversation.otherUser.picture_url ? (
                <img
                  src={conversation.otherUser.picture_url}
                  alt={conversation.otherUser.full_name}
                  className="w-14 h-14 rounded-full object-cover"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center">
                  <User className="w-7 h-7 text-white" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 max-w-full overflow-hidden">
              <div className="flex justify-between items-center w-full">
                <h3 className="font-bold text-gray-900 truncate flex-1 min-w-0">
                  {conversation.otherUser.full_name}
                </h3>
                <span className="text-xs text-gray-500 shrink-0 ml-2">
                  {formatTimestamp(conversation.timestamp)}
                </span>
              </div>
              <p className="text-sm text-gray-600 truncate mt-1 w-full">
                 {conversation.lastMessage}
              </p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
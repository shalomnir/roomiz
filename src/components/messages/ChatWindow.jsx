import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Send, Paperclip, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GroupMessage } from '@/api/entities';

export default function ChatWindow({ match, currentUser, onBack, isGroupChat }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);
  const [isSending, setIsSending] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = useCallback(async () => {
    if (match?.id) {
      const fetchedMessages = await GroupMessage.filter({ match_id: match.id }, 'created_date');
      setMessages(fetchedMessages);
    }
  }, [match?.id]);

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 5000); // Poll for new messages every 5 seconds
    return () => clearInterval(interval);
  }, [loadMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  useEffect(() => {
    // Add class to body when chat is open, remove on close
    document.body.classList.add('chat-open');
    return () => {
      document.body.classList.remove('chat-open');
    };
  }, []);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser || isSending) return;

    setIsSending(true);
    const tempMessageId = Date.now().toString();
    const senderDetails = {
      full_name: currentUser.display_name || currentUser.full_name,
      picture_url: currentUser.picture_url,
      user_type: currentUser.user_type
    };

    const tempMessage = {
      id: tempMessageId,
      sender_id: currentUser.id,
      content: newMessage,
      created_date: new Date().toISOString(),
      sender_details: senderDetails,
      isTemporary: true,
    };
    
    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');
    
    try {
      await GroupMessage.create({
        match_id: match.id,
        sender_id: currentUser.id,
        content: newMessage,
        sender_details: senderDetails,
      });
      // Once sent, refresh messages from server to get the real message
      await loadMessages();
    } catch (error) {
      console.error('Failed to send message:', error);
      // Remove the temporary message on failure
      setMessages(prev => prev.filter(m => m.id !== tempMessageId));
    } finally {
      setIsSending(false);
    }
  };

  const getChatTitle = () => {
    if (!match) return "טוען...";
    if (isGroupChat) {
      return match.apartment_details?.title || "צ'אט קבוצתי";
    }
    // For 1-on-1 chats (or if group chat details are missing)
    if (currentUser.id === match.seeker_id) {
      return match.apartment_details?.title || "שיחה";
    }
    return match.seeker_details?.full_name || "שיחה";
  };
  
  const getParticipantName = (message) => {
      if (!isGroupChat || message.sender_id === currentUser.id) {
          return null;
      }
      return message.sender_details?.full_name?.split(' ')[0] || null;
  }

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="absolute inset-0 bg-white flex flex-col h-full z-20"
      dir="rtl"
    >
      <header className="mobile-header flex items-center p-3 border-b shadow-sm sticky top-0 bg-white">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1 text-center">
          <h2 className="font-bold text-lg">{getChatTitle()}</h2>
        </div>
        <div className="w-10"></div> {/* Spacer */}
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => {
          const isSender = message.sender_id === currentUser.id;
          const participantName = getParticipantName(message);
          return (
            <div key={message.id} className={`flex flex-col ${isSender ? 'items-end' : 'items-start'}`}>
               {participantName && (
                <span className="text-xs text-gray-500 mb-1 mr-2">{participantName}</span>
              )}
              <div
                className={`max-w-xs md:max-w-md p-3 rounded-2xl ${
                  isSender
                    ? 'bg-blue-500 text-white rounded-br-lg'
                    : 'bg-gray-100 text-gray-800 rounded-bl-lg'
                } ${message.isTemporary ? 'opacity-60' : ''}`}
              >
                <p className="break-words">{message.content}</p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <footer className="p-3 border-t bg-white sticky bottom-0">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Input
            type="text"
            placeholder="כתוב הודעה..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={isSending}>
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </footer>
    </motion.div>
  );
}
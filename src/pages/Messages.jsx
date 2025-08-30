
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { User, Match, Apartment, ApartmentMember, PublicProfile, GroupMessage } from '@/api/entities';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { AnimatePresence } from 'framer-motion';
import ChatList from '../components/messages/ChatList';
import ChatWindow from '../components/messages/ChatWindow';
import EmptyChats from '../components/messages/EmptyChats';
import NewMatchesList from '../components/messages/NewMatchesList';
import { Loader2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

async function fetchUserMatches(user) {
  const seekerMatches = await Match.filter({ seeker_id: user.id, is_mutual: true });
  const userMemberships = await ApartmentMember.filter({ user_id: user.id, left_at: null });
  const memberApartmentIds = userMemberships.map(m => m.apartment_id);
  
  let apartmentMatches = [];
  if (memberApartmentIds.length > 0) {
    const matchesPromises = memberApartmentIds.map(id => Match.filter({ apartment_id: id, is_mutual: true }));
    apartmentMatches = (await Promise.all(matchesPromises)).flat();
  }
  
  return Array.from(new Map([...seekerMatches, ...apartmentMatches].map(m => [m.id, m])).values());
}

async function enrichMatchesWithDetails(matches, user) {
    if (matches.length === 0) return [];
    
    const allUserIdsInvolved = new Set();
    matches.forEach(match => allUserIdsInvolved.add(match.seeker_id));

    const profiles = allUserIdsInvolved.size > 0 
      ? await PublicProfile.filter({ user_id: { $in: Array.from(allUserIdsInvolved) } })
      : [];
    const profileMap = new Map(profiles.map(p => [p.user_id, p]));

    return matches.map(match => {
        let otherUser;
        if (match.seeker_id === user.id) {
          otherUser = { type: 'apartment', id: match.apartment_id, full_name: match.apartment_details?.title || "דירה", picture_url: match.apartment_details?.images?.[0] };
        } else {
          const profile = profileMap.get(match.seeker_id);
          otherUser = { type: 'user', id: match.seeker_id, full_name: profile?.full_name || match.seeker_details?.full_name || "מחפש דירה", picture_url: profile?.picture_url || match.seeker_details?.picture_url };
        }
        return { ...match, otherUser };
    });
}

async function fetchLastMessagesForConversations(matchesWithDetails) {
    if (matchesWithDetails.length === 0) return [];
    
    const matchIds = matchesWithDetails.map(m => m.id);
    let allMessages = [];
    if (matchIds.length > 0) {
        const messagePromises = matchIds.map(id => GroupMessage.filter({ match_id: id }, '-created_date', 1));
        allMessages = (await Promise.all(messagePromises)).flat();
    }
    
    const lastMessageMap = new Map(allMessages.map(msg => [msg.match_id, msg]));

    return matchesWithDetails.map(match => ({
        ...match,
        lastMessage: lastMessageMap.get(match.id)?.content || "התחילו שיחה...",
        timestamp: lastMessageMap.get(match.id)?.created_date || match.updated_date || match.created_date,
    })).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export default function MessagesPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const messageContainerRef = useRef(null);

  const loadData = useCallback(async (user) => {
    if (!user) return;
    setIsLoading(true);
    try {
      const uniqueMatches = await fetchUserMatches(user);
      const detailedMatches = await enrichMatchesWithDetails(uniqueMatches, user);
      const convs = await fetchLastMessagesForConversations(detailedMatches);
      setConversations(convs);
    } catch (error) {
      console.error("Error loading messages data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const initUser = async () => {
      try {
        const user = await User.me();
        setCurrentUser(user);
        await loadData(user);
      } catch (error) {
        console.error("User not authenticated", error);
        navigate(createPageUrl("Main"));
      }
    };
    initUser();
  }, [navigate, loadData]);

  useEffect(() => {
    if (messageContainerRef.current) {
      messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (activeChat) {
      document.body.classList.add('chat-open');
    } else {
      document.body.classList.remove('chat-open');
    }
    return () => {
      document.body.classList.remove('chat-open');
    };
  }, [activeChat]);

  const selectChat = async (chat) => {
    setActiveChat(chat);
    setIsMessagesLoading(true);
    try {
        const msgs = await GroupMessage.filter({ match_id: chat.id }, 'created_date');
        setMessages(msgs);
    } catch (e) {
        console.error("Failed to load messages", e);
    }
    setIsMessagesLoading(false);
  };
  
  const sendMessage = async () => {
    if (!newMessage.trim() || !activeChat || isSending) return;
    setIsSending(true);
    const messageContent = newMessage.trim();
    setNewMessage("");
    try {
      const sentMessage = await GroupMessage.create({
        match_id: activeChat.id,
        sender_id: currentUser.id,
        content: messageContent,
        sender_details: {
          full_name: currentUser.display_name || currentUser.full_name,
          picture_url: currentUser.picture_url,
          user_type: currentUser.user_type
        }
      });
      setMessages(prev => [...prev, sentMessage]);
      if (!activeChat.chat_started) {
        await Match.update(activeChat.id, { chat_started: true });
      }
      await loadData(currentUser); // Refresh conversation list
      setActiveChat(prev => ({...prev, chat_started: true}));
    } catch (error) {
      console.error("Error sending message:", error);
      if (error.message?.includes('401')) {
        navigate(createPageUrl("Main"), { replace: true });
      }
    }
    setIsSending(false);
  };

  const newMatches = conversations.filter(c => !c.chat_started);
  const activeConversations = conversations
    .filter(c => c.chat_started)
    .filter(c => c.otherUser.full_name.toLowerCase().includes(searchTerm.toLowerCase()));
  
  return (
    <div className="h-full w-full flex flex-col bg-white text-right relative" dir="rtl">
        <AnimatePresence>
            {activeChat && (
                <ChatWindow 
                    chat={activeChat}
                    messages={messages}
                    newMessage={newMessage}
                    onNewMessageChange={setNewMessage}
                    onSendMessage={sendMessage}
                    currentUser={currentUser}
                    isLoading={isMessagesLoading}
                    isSending={isSending}
                    messageContainerRef={messageContainerRef}
                    onBack={() => setActiveChat(null)}
                />
            )}
        </AnimatePresence>

        <div className={`flex flex-col h-full ${activeChat ? 'hidden' : 'flex'} max-w-full overflow-x-hidden`}>
            <div className="flex-1 overflow-y-auto overflow-x-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                    </div>
                ) : conversations.length === 0 ? (
                    <EmptyChats />
                ) : (
                    <div className="w-full max-w-full overflow-x-hidden">
                        <NewMatchesList
                            matches={newMatches}
                            onSelectChat={selectChat}
                        />
                        
                        <div className="px-4 w-full max-w-full">
                            <h2 className="text-lg font-bold text-gray-800 mb-2">שיחות</h2>
                            <div className="relative mb-2 w-full">
                                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                <Input
                                    placeholder="חיפוש שיחות..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pr-10 w-full"
                                />
                            </div>

                            <div className="w-full max-w-full overflow-x-hidden">
                                <ChatList 
                                    conversations={activeConversations}
                                    onSelectChat={selectChat}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
}

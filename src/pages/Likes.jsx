
import React, { useState, useEffect, useCallback } from 'react';
import { User, Match, Apartment, ApartmentMember, PublicProfile } from '@/api/entities';
import { Heart, X, Users, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ApartmentDetailModal from '../components/matching/ApartmentDetailModal';
import UserDetailModal from '../components/matching/UserDetailModal';

export default function LikesPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [likedYou, setLikedYou] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const navigate = useNavigate();

  const loadLikesForSeeker = useCallback(async (userId) => {
    const approvedMatches = await Match.filter({ 
      seeker_id: userId, 
      apartment_approved: true,
      seeker_liked: false
    });

    if (approvedMatches.length === 0) return [];

    return (await Promise.all(approvedMatches.map(async (match) => {
        try {
            const aptResult = await Apartment.filter({ id: match.apartment_id });
            if (aptResult?.length > 0) {
                return { type: 'apartment', data: aptResult[0], match, id: match.id };
            }
        } catch (e) { console.error(`Failed to fetch apartment ${match.apartment_id}`, e); }
        return null;
    }))).filter(Boolean);
  }, []);

  const loadLikesForOwner = useCallback(async (memberships) => {
    const apartmentIds = memberships.map(m => m.apartment_id);
    if (apartmentIds.length === 0) return [];

    const allPendingMatches = (await Promise.all(
        apartmentIds.map(id => Match.filter({ apartment_id: id, seeker_liked: true, apartment_approved: false }))
    )).flat();

    if (allPendingMatches.length === 0) return [];

    const seekerIds = [...new Set(allPendingMatches.map(m => m.seeker_id))];
    const profiles = await PublicProfile.filter({ user_id: { $in: seekerIds } });
    const profileMap = new Map(profiles.map(p => [p.user_id, p]));

    return allPendingMatches.map(match => {
        const profile = profileMap.get(match.seeker_id);
        if (!profile) return null;
        return { type: 'user', data: { ...profile, user_id: profile.user_id }, match, id: match.id };
    }).filter(Boolean);
  }, []);

  const loadLikes = useCallback(async (user) => {
    setIsLoading(true);
    try {
        const allUserMemberships = await ApartmentMember.filter({ user_id: user.id });
        const activeMemberships = allUserMemberships.filter(m => !m.left_at);
        const hasApartment = activeMemberships.length > 0;

        let finalLikes = [];
        if (!hasApartment) {
            // User is a seeker - show apartments that approved them but they haven't liked back
            finalLikes = await loadLikesForSeeker(user.id);
        } else {
            // User is a current apartment member - show seekers who liked their apartment(s)
            finalLikes = await loadLikesForOwner(activeMemberships);
        }
        
        setLikedYou(finalLikes);
    } catch (error) {
        console.error("Error loading likes data:", error);
    }
    setIsLoading(false);
  }, [loadLikesForSeeker, loadLikesForOwner]);

  useEffect(() => {
    const init = async () => {
        try {
            const user = await User.me();
            setCurrentUser(user);
            await loadLikes(user);
        } catch (error) {
            console.error("Authentication error in Likes:", error);
            // If authentication fails (e.g., 401), redirect to the main page (login/onboarding)
            navigate(createPageUrl("Main"), { replace: true });
        }
    };
    init();
  }, [navigate, loadLikes]);

  const handleLikeBack = async (matchData) => {
    try {
      // Check if current user is a seeker or an active apartment member
      const allUserMemberships = await ApartmentMember.filter({ user_id: currentUser.id });
      const activeMemberships = allUserMemberships.filter(m => !m.left_at);
      const hasApartment = activeMemberships.length > 0;

      if (!hasApartment) {
        // Seeker likes back the apartment that approved them
        await Match.update(matchData.id, { 
          seeker_liked: true,
          is_mutual: true
        });
      } else {
        // Apartment member approves the seeker
        const approvedByUsers = matchData.approved_by_users || [];
        const updatedApprovedUsers = [...approvedByUsers, currentUser.id];
        
        await Match.update(matchData.id, { 
          approved_by_users: updatedApprovedUsers,
          apartment_approved: true,
          is_mutual: matchData.seeker_liked
        });
      }
      
      setLikedYou(prev => prev.filter(like => like.id !== matchData.id));
    } catch (error) {
      console.error("Error approving match:", error);
      if (error.message?.includes('401')) {
        navigate(createPageUrl("Main"), { replace: true });
      }
    }
  };

  const handlePass = async (matchData) => {
    try {
      // Check if current user is an active apartment member
      const allUserMemberships = await ApartmentMember.filter({ user_id: currentUser.id });
      const activeMemberships = allUserMemberships.filter(m => !m.left_at);
      const hasApartment = activeMemberships.length > 0;

      if (hasApartment) {
        // Add current user to rejected list
        const rejectedByUsers = matchData.rejected_by_users || [];
        const updatedRejectedUsers = [...rejectedByUsers, currentUser.id];
        
        await Match.update(matchData.id, { 
          rejected_by_users: updatedRejectedUsers
        });
      }
      
      setLikedYou(prev => prev.filter(like => like.id !== matchData.id));
    } catch (error) {
      console.error("Error rejecting match:", error);
      if (error.message?.includes('401')) {
        navigate(createPageUrl("Main"), { replace: true });
      }
    }
  };

  const handleCardClick = (item) => {
    setSelectedItem(item);
  };

  const handleCloseModal = () => {
    setSelectedItem(null);
  };

  const handleModalLike = () => {
    if (selectedItem) {
      handleLikeBack(selectedItem.match);
    }
    setSelectedItem(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  const getTitle = () => {
    return 'מי עשה לך לייק';
  };

  const getSubtitle = () => {
    if (likedYou.length === 0) return "אין לייקים חדשים";
    return likedYou.length > 0 ? `${likedYou.length} לייקים חדשים` : "אין לייקים חדשים";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 p-4">
      <div className="max-w-6xl mx-auto py-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">{getTitle()}</h1>
          <p className="text-gray-600">{getSubtitle()}</p>
        </div>

        {likedYou.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {likedYou.map((like, index) => {
              const { type, data, match } = like;
              return (
              <motion.div
                key={like.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative group aspect-[3/4] rounded-2xl overflow-hidden shadow-lg bg-gray-200 cursor-pointer"
                onClick={() => handleCardClick(like)}
                dir="rtl"
              >
                { type === 'apartment' ? (
                  <>
                    <img 
                        src={data.images && data.images.length > 0 ? data.images[0] : `https://placehold.co/400x600/e2e8f0/a0aec0/svg?text=Roomiz`}
                        alt={data.title} 
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                        <p className="font-bold text-xl truncate text-right">{data.title}</p>
                        <div className="flex items-center justify-end text-sm mt-1 space-x-2 space-x-reverse opacity-80">
                            <span>{data.address}</span>
                            <MapPin className="w-4 h-4" />
                        </div>
                        <div className="flex items-center justify-between mt-2">
                            <div className="text-xl font-bold text-green-400">₪{data.monthly_rent}</div>
                            {data.total_rooms && (
                                <div className="flex items-center gap-1 text-xs bg-black/30 rounded px-2 py-1">
                                    <Users className="w-3 h-3" />
                                    <span>{data.total_rooms} שותפים</span>
                                </div>
                            )}
                        </div>
                    </div>
                  </>
                ) : (
                  <>
                    <img 
                        src={data.picture_url || `https://i.pravatar.cc/400?u=${data.user_id}`} 
                        alt={data.full_name} 
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                        <p className="font-bold text-xl truncate text-right">{data.full_name}, {data.age}</p>
                        {data.bio && (
                            <p className="text-sm mt-1 opacity-80 line-clamp-2 text-right">{data.bio}</p>
                        )}
                    </div>
                  </>
                )}
              </motion.div>
            )})}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 bg-white/50 rounded-2xl shadow-sm">
            <Users className="w-16 h-16 text-gray-400 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700">
              אין לייקים חדשים
            </h2>
            <p className="text-gray-500 mt-2 max-w-sm">
              ברגע שמישהו יעשה לך לייק, הוא יופיע כאן
            </p>
            <Link to={createPageUrl("Home")}>
              <Button className="mt-6 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                חזור לדף הגילוי
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Modal for detailed view */}
      <AnimatePresence>
        {selectedItem && (
          selectedItem.type === 'apartment'
            ? <ApartmentDetailModal 
                apartment={selectedItem.data} 
                onClose={handleCloseModal}
                onLike={handleModalLike}
              />
            : <UserDetailModal
                user={selectedItem.data}
                onClose={handleCloseModal}
                onLike={handleModalLike}
              />
        )}
      </AnimatePresence>
    </div>
  );
}

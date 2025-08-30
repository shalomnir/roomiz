
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Heart, X, Sparkles, Building2, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { User, Apartment, ApartmentMember, Match, PublicProfile } from '@/api/entities';
import ApartmentCard from '../components/matching/ApartmentCard';
import UserCard from '../components/matching/UserCard';
import ApartmentDetailModal from '../components/matching/ApartmentDetailModal';
import UserDetailModal from '../components/matching/UserDetailModal';
import EmptyState from '../components/matching/EmptyState';
import FilterPanel from '../components/matching/FilterPanel';
import MatchAnimation from '../components/matching/MatchAnimation';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0); // This will effectively remain 0 after the changes
  const [selectedItem, setSelectedItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({});
  const [swipeReaction, setSwipeReaction] = useState(null); // null, 'like', or 'dislike'
  const [mutualMatchInfo, setMutualMatchInfo] = useState(null);
  const navigate = useNavigate();

  const controls = useAnimation();
  const cardRef = useRef(null);

  const ensurePublicProfile = useCallback(async (user) => {
    try {
      const existingProfiles = await PublicProfile.filter({ user_id: user.id });
      
      const profileData = {
        user_id: user.id,
        full_name: user.display_name || user.full_name,
        age: user.age,
        picture_url: user.picture_url,
        bio: user.bio,
        institution: user.institution,
        current_location: user.current_location,
        budget_min: user.budget_min,
        budget_max: user.budget_max,
        move_in_date: user.move_in_date,
        lifestyle: user.lifestyle,
        cleanliness: user.cleanliness,
        sleep_schedule: user.sleep_schedule,
        smoking: user.smoking,
        pets: user.pets,
        dietary: user.dietary,
        tags: user.tags,
        is_active_seeker: user.user_type === 'מחפש דירה'
      };

      if (existingProfiles.length === 0) {
        await PublicProfile.create(profileData);
      } else {
        const profile = existingProfiles[0];
        await PublicProfile.update(profile.id, profileData);
      }
    } catch (error) {
      console.error("Error managing public profile:", error);
    }
  }, []);

  const syncPublicProfiles = async () => {
    try {
      await PublicProfile.list().catch(() => []);
    } catch (error) {
      console.error("Error syncing public profiles:", error);
    }
  };
  
  const initializeUserAndContent = useCallback(async (user) => {
    let currentUser = user;
    setCurrentUser(currentUser);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 200));

      const allApartments = await Apartment.list().catch(() => []);
      const apartmentStatusMap = new Map(allApartments.map(apt => [apt.id, apt.status]));
      const userMemberships = await ApartmentMember.filter({ user_id: currentUser.id }).catch(() => []);
      
      const hasActiveApartment = userMemberships.some(
        member => apartmentStatusMap.get(member.apartment_id) === 'פעילה'
      );
      
      if (hasActiveApartment) {
        setUserType('apartment_owner');
        if (currentUser.user_type !== 'מציע חדר') {
            await User.updateMyUserData({ user_type: 'מציע חדר' });
            currentUser = await User.me();
            setCurrentUser(currentUser);
        }
      } else {
        setUserType('apartment_seeker');
        if (currentUser.user_type !== 'מחפש דירה') {
            await User.updateMyUserData({ user_type: 'מחפש דירה' });
            currentUser = await User.me();
            setCurrentUser(currentUser);
        }
      }

      await ensurePublicProfile(currentUser);
      await syncPublicProfiles();

      if (hasActiveApartment) {
        try {
          const currentUserApartmentIds = userMemberships
            .filter(member => apartmentStatusMap.get(member.apartment_id) === 'פעילה')
            .map(m => m.apartment_id);
          
          let candidateSeekerIds = new Set();
          let swipedSeekerIds = new Set(); // This will track ALL swiped users (approved OR rejected) by ANY roommate
          
          if(currentUserApartmentIds.length > 0) {
              const apartmentId = currentUserApartmentIds[0]; // Assuming user belongs to one active apartment
              const apartmentMembers = await ApartmentMember.filter({ apartment_id: apartmentId, left_at: null });
              const memberUserIds = apartmentMembers.map(m => m.user_id);

              // Fetch all matches related to this apartment
              const allMatchesForApartment = await Match.filter({ apartment_id: apartmentId }).catch(() => []);
              
              allMatchesForApartment.forEach(match => {
                  // A seeker is a candidate if they liked this apartment
                  if (match.seeker_liked) {
                      candidateSeekerIds.add(match.seeker_id);
                  }

                  // A seeker is considered 'swiped' if ANY member of this apartment (memberUserIds)
                  // has either approved or rejected this seeker.
                  const approved = match.approved_by_users || [];
                  const rejected = match.rejected_by_users || [];
                  
                  const isSwipedByAnyRoommate = memberUserIds.some(memberId =>
                      approved.includes(memberId) || rejected.includes(memberId)
                  );

                  if (isSwipedByAnyRoommate) {
                      swipedSeekerIds.add(match.seeker_id);
                  }
              });
          }

          let allProfiles = await PublicProfile.filter({ is_active_seeker: true }).catch(() => []);
          allProfiles = allProfiles.filter(profile => !profile.user_id.startsWith('demo_'));
          
          const allMembers = await ApartmentMember.list().catch(() => []);
          const activeApartmentUserIds = new Set();
          for (const member of allMembers) {
            if (apartmentStatusMap.get(member.apartment_id) === 'פעילה') {
              activeApartmentUserIds.add(member.user_id);
            }
          }

          const seekersWhoLikedUs = allProfiles.filter(profile => 
            candidateSeekerIds.has(profile.user_id) && 
            !swipedSeekerIds.has(profile.user_id) &&
            profile.user_id !== currentUser.id &&
            !activeApartmentUserIds.has(profile.user_id)
          );

          const otherSeekers = allProfiles.filter(profile => 
            !candidateSeekerIds.has(profile.user_id) &&
            !swipedSeekerIds.has(profile.user_id) &&
            profile.user_id !== currentUser.id &&
            !activeApartmentUserIds.has(profile.user_id)
          );

          const seekerUsers = [...seekersWhoLikedUs, ...otherSeekers];
          
          setItems(seekerUsers);
          setFilteredItems(seekerUsers);
        } catch (error) {
          console.error("Error loading users for apartment owner:", error);
          setItems([]);
          setFilteredItems([]);
        }

      } else {
        try {
          // Get all existing matches for this seeker to filter out already swiped apartments
          const existingMatches = await Match.filter({ seeker_id: currentUser.id }).catch(() => []);
          const swipedApartmentIds = new Set(existingMatches.map(match => match.apartment_id));
          
          const activeApartments = allApartments.filter(apt => 
            apt.status === 'פעילה' && 
            !swipedApartmentIds.has(apt.id) // Exclude apartments that were already swiped
          );
          
          // Removed the automatic budget pre-filtering. User can filter by budget in the filter panel.
          setItems(activeApartments);
          setFilteredItems(activeApartments);
        } catch (error) {
          console.error("Error loading apartments for seeker:", error);
          setItems([]);
          setFilteredItems([]);
        }
      }
    } catch (error) {
      console.error("Error initializing content:", error);
      setUserType('apartment_seeker');
      setItems([]);
      setFilteredItems([]);
    }
    setIsLoading(false);
  }, [ensurePublicProfile, setCurrentUser, setFilteredItems, setItems, setUserType, setIsLoading]);

  useEffect(() => {
    const checkAndInitialize = async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user.onboarding_completed !== true || !user.age || !user.phone) {
                navigate(createPageUrl("Main"), { replace: true });
                return;
            }
            await initializeUserAndContent(user);
        } catch (error) {
            console.error("Error fetching user or not logged in:", error);
            navigate(createPageUrl("Main"), { replace: true });
        }
    };
    checkAndInitialize();
  }, [navigate, initializeUserAndContent]);

  const applyFilters = useCallback((newFilters) => {
    let filtered = [...items];
    
    if (newFilters && Object.keys(newFilters).length === 0) {
      setFilteredItems(items);
      setCurrentIndex(0); // Ensure currentIndex is reset for new filtered set
      return;
    }

    if (userType === 'apartment_seeker') {
      if (newFilters.maxPrice) {
        filtered = filtered.filter(apt => apt.monthly_rent <= newFilters.maxPrice);
      }
      if (newFilters.minPrice) {
        filtered = filtered.filter(apt => apt.monthly_rent >= newFilters.minPrice);
      }
      if (newFilters.city) {
        filtered = filtered.filter(apt => apt.city && apt.city.toLowerCase().includes(newFilters.city.toLowerCase()));
      }
      if (newFilters.neighborhood) {
        filtered = filtered.filter(apt => apt.neighborhood && apt.neighborhood.toLowerCase().includes(newFilters.neighborhood.toLowerCase()));
      }
      if (newFilters.minRooms) {
        filtered = filtered.filter(apt => apt.total_rooms >= newFilters.minRooms);
      }
      if (newFilters.amenities && newFilters.amenities.length > 0) {
        filtered = filtered.filter(apt => 
          newFilters.amenities.some(amenity => apt.amenities?.includes(amenity))
        );
      }
      if (newFilters.atmosphere) {
        filtered = filtered.filter(apt => apt.atmosphere === newFilters.atmosphere);
      }
    } else {
      if (newFilters.minAge) {
        filtered = filtered.filter(user => user.age >= newFilters.minAge);
      }
      if (newFilters.maxAge) {
        filtered = filtered.filter(user => user.age <= newFilters.maxAge);
      }
      if (newFilters.lifestyle) {
        filtered = filtered.filter(user => user.lifestyle === newFilters.lifestyle);
      }
      if (newFilters.cleanliness) {
        filtered = filtered.filter(user => user.cleanliness === newFilters.cleanliness);
      }
      if (newFilters.tags && newFilters.tags.length > 0) {
        filtered = filtered.filter(user => 
          user.tags && newFilters.tags.some(tag => user.tags?.includes(tag))
        );
      }
      if (newFilters.institution) {
        filtered = filtered.filter(user => 
          user.institution && user.institution.toLowerCase().includes(newFilters.institution.toLowerCase())
        );
      }
    }
    
    setFilteredItems(filtered);
    setCurrentIndex(0); // Ensure currentIndex is reset for new filtered set
  }, [items, userType]);

  useEffect(() => {
    if (items.length > 0 || !isLoading) {
      applyFilters(filters);
    }
  }, [filters, items, applyFilters, isLoading]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const clearFilters = () => {
    setFilters({});
  };
  
  const processSwipeAction = useCallback(async (direction, swipedItem) => {
    if (direction !== 'like') return null;

    try {
        let matchResult;
        if (userType === 'apartment_owner') {
            const seekerId = swipedItem.user_id;
            const currentUserMemberships = await ApartmentMember.filter({ user_id: currentUser.id });
            const activeMembership = currentUserMemberships.find(m => !m.left_at);
            if (!activeMembership) {
                console.error("No active apartment memberships found for user to process match");
                return null;
            }

            const apartmentId = activeMembership.apartment_id;
            
            let apartmentDetailsForMatch = {};
            try {
                const apartmentResults = await Apartment.filter({ id: apartmentId });
                if (apartmentResults && apartmentResults.length > 0) {
                    const apt = apartmentResults[0];
                    apartmentDetailsForMatch = { 
                        title: apt.title, 
                        city: apt.city, 
                        neighborhood: apt.neighborhood, 
                        images: apt.images || [] 
                    };
                }
            } catch (aptError) { 
                console.error("Could not fetch apartment details for match:", aptError); 
            }

            const existingMatch = await Match.filter({ seeker_id: seekerId, apartment_id: apartmentId }).catch(() => []);

            if (existingMatch.length > 0) {
                const match = existingMatch[0];
                const approvedBy = [...(match.approved_by_users || []), currentUser.id];
                matchResult = await Match.update(match.id, { 
                    approved_by_users: approvedBy, 
                    apartment_approved: true, 
                    is_mutual: match.seeker_liked 
                });
            } else {
                 matchResult = await Match.create({ 
                    seeker_id: seekerId, 
                    apartment_id: apartmentId, 
                    seeker_liked: false, 
                    apartment_approved: true, 
                    is_mutual: false, 
                    approved_by_users: [currentUser.id],
                    rejected_by_users: [],
                    seeker_details: { 
                        full_name: swipedItem.full_name,
                        age: swipedItem.age, 
                        picture_url: swipedItem.picture_url 
                    },
                    apartment_details: apartmentDetailsForMatch
                });
            }
            
            if (matchResult.is_mutual) {
                return {
                    party1: { name: currentUser.display_name || currentUser.full_name, picture_url: currentUser.picture_url || '/placeholder-user.png' },
                    party2: { name: swipedItem.full_name, picture_url: swipedItem.picture_url || '/placeholder-user.png' }
                };
            }

        } else { // Seeker
            const apartmentId = swipedItem.id;
            const existingMatch = await Match.filter({ seeker_id: currentUser.id, apartment_id: apartmentId }).catch(() => []);

            if (existingMatch.length > 0) {
                matchResult = await Match.update(existingMatch[0].id, { seeker_liked: true, is_mutual: existingMatch[0].apartment_approved });
            } else {
                matchResult = await Match.create({ 
                    seeker_id: currentUser.id, 
                    apartment_id: apartmentId, 
                    seeker_liked: true, 
                    apartment_approved: false, 
                    is_mutual: false,
                    approved_by_users: [], 
                    rejected_by_users: [],
                    seeker_details: { 
                        full_name: currentUser.display_name || currentUser.full_name, 
                        age: currentUser.age, 
                        picture_url: currentUser.picture_url 
                    },
                    apartment_details: { 
                        title: swipedItem.title, 
                        city: swipedItem.city, 
                        neighborhood: swipedItem.neighborhood, 
                        images: swipedItem.images || [] 
                    }
                });
            }
            
            if (matchResult.is_mutual) {
                 return {
                    party1: { name: currentUser.display_name || currentUser.full_name, picture_url: currentUser.picture_url || '/placeholder-user.png' },
                    party2: { name: swipedItem.title, picture_url: swipedItem.images?.[0] || '/placeholder-apartment.png' }
                };
            }
        }
    } catch (error) {
        console.error("Error processing match:", error);
    }
    return null;
  }, [currentUser, userType]);

  const handleSwipe = useCallback(async (direction) => {
    // CurrentIndex is effectively 0 after the logic change, so it's `filteredItems[0]`
    if (filteredItems.length === 0 || !currentUser) return;
    
    const itemToSwipe = filteredItems[0]; // Always swipe the first item as it's removed from array
    
    // Set state to show emoji, which will trigger its animation
    setSwipeReaction(direction);
    
    // Animate card exit
    const exitX = direction === 'like' ? 400 : -400;
    const rotate = direction === 'like' ? 30 : -30;
    
    await controls.start({
        x: exitX,
        opacity: 0,
        rotate: rotate,
        transition: { duration: 0.4, ease: "easeOut" },
    });
    
    // Hide emoji and remove the item from the list
    setSwipeReaction(null);
    
    // Determine the ID to filter by based on userType (PublicProfile uses user_id, Apartment uses id)
    const idToExclude = userType === 'apartment_owner' ? itemToSwipe.user_id : itemToSwipe.id;

    // Remove the swiped item from both items and filteredItems arrays
    // This ensures it's permanently removed and the view updates immediately
    const newItems = items.filter(item => {
        const currentItemIdentifier = userType === 'apartment_owner' ? item.user_id : item.id;
        return currentItemIdentifier !== idToExclude;
    });
    
    const newFilteredItems = filteredItems.slice(1);
    
    setItems(newItems);
    setFilteredItems(newFilteredItems);
    
    // currentIndex remains 0 as the item is removed and the next one shifts to the first position.
    // No need to increment currentIndex.

    // Reset card position for next item
    controls.start({
        x: 0,
        opacity: 1,
        scale: 1,
        rotate: 0,
        transition: { duration: 0 }
    });

    if (!itemToSwipe) return;

    try {
        if (direction === 'like') {
            const mutualMatch = await processSwipeAction(direction, itemToSwipe);
            if (mutualMatch) {
              setMutualMatchInfo(mutualMatch);
            }
        } else if (direction === 'dislike') {
            if (userType === 'apartment_owner') {
                const seekerId = itemToSwipe.user_id;
                
                const currentUserMemberships = await ApartmentMember.filter({ user_id: currentUser.id });
                const activeMemberships = currentUserMemberships.filter(m => !m.left_at);
                
                if (activeMemberships.length === 0) {
                    console.error("No active apartment memberships found for user");
                    return;
                }
                
                const apartmentId = activeMemberships[0].apartment_id;

                let apartmentDetailsForMatch = {};
                try {
                    const apartmentResults = await Apartment.filter({ id: apartmentId });
                    if (apartmentResults && apartmentResults.length > 0) {
                        const apt = apartmentResults[0];
                        apartmentDetailsForMatch = { 
                            title: apt.title, 
                            city: apt.city, 
                            neighborhood: apt.neighborhood, 
                            images: apt.images || [] 
                        };
                    }
                } catch (aptError) { 
                    console.error("Could not fetch apartment details for match:", aptError); 
                }

                const existingMatches = await Match.filter({ seeker_id: seekerId, apartment_id: apartmentId }).catch(() => []);
                if (existingMatches.length > 0) {
                    const match = existingMatches[0];
                    const rejectedByUsers = match.rejected_by_users || [];
                    if (!rejectedByUsers.includes(currentUser.id)) {
                        await Match.update(match.id, { 
                            rejected_by_users: [...rejectedByUsers, currentUser.id], 
                            apartment_approved: false, 
                            is_mutual: false 
                        });
                    }
                } else {
                    await Match.create({
                        seeker_id: seekerId, 
                        apartment_id: apartmentId, 
                        seeker_liked: false, 
                        apartment_approved: false, 
                        is_mutual: false,
                        approved_by_users: [], 
                        rejected_by_users: [currentUser.id],
                        seeker_details: { 
                            full_name: itemToSwipe.full_name,
                            age: itemToSwipe.age, 
                            picture_url: itemToSwipe.picture_url 
                        },
                        apartment_details: apartmentDetailsForMatch
                    });
                }
            } else {
                const apartmentId = itemToSwipe.id;
                const existingMatches = await Match.filter({ seeker_id: currentUser.id, apartment_id: apartmentId }).catch(() => []);
                if (existingMatches.length > 0) {
                    await Match.update(existingMatches[0].id, { seeker_liked: false, is_mutual: false });
                } else {
                    await Match.create({
                        seeker_id: currentUser.id, apartment_id: apartmentId, seeker_liked: false, apartment_approved: false, is_mutual: false,
                        approved_by_users: [], rejected_by_users: [],
                        seeker_details: { full_name: currentUser.display_name || currentUser.full_name, age: currentUser.age, picture_url: currentUser.picture_url },
                        apartment_details: { title: itemToSwipe.title, city: itemToSwipe.city, neighborhood: itemToSwipe.neighborhood, images: itemToSwipe.images || [] }
                    });
                }
            }
        }
    } catch (error) {
        console.error("Error processing swipe:", error);
        if (error.message?.includes('401')) {
            navigate(createPageUrl("Main"), { replace: true });
        }
    }
  }, [currentUser, userType, filteredItems, items, navigate, controls, processSwipeAction]);

  const handleCardClick = (item) => {
    setSelectedItem(item);
  };
  
  const handleCloseModal = () => {
    setSelectedItem(null);
  };

  const handleModalLike = () => {
    handleSwipe('like');
    setSelectedItem(null);
  };
  
  const handleButtonClick = (action) => {
      // Since currentIndex is effectively 0 and items are removed, check filteredItems.length
      if (filteredItems.length === 0) return;
      handleSwipe(action);
  };

  const currentItem = filteredItems[currentIndex]; // currentIndex is 0, so it's filteredItems[0]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full" dir="rtl">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const getTitle = () => {
    if (userType === 'apartment_owner') {
      return 'מועמדים מתעניינים';
    }
    return 'מצא את הדירה המושלמת';
  };

  const getSubtitle = () => {
    // Since currentIndex is 0, this simplifies to filteredItems.length
    const remainingItems = filteredItems.length;
    
    if (userType === 'apartment_owner') {
      return currentItem ? `${remainingItems} מועמדים מחכים` : "אין עוד מועמדים";
    }
    return currentItem ? `${remainingItems} דירות מחכות לך` : "אין עוד דירות";
  };

  return (
    <div className="h-full overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 p-4 flex flex-col items-center" dir="rtl">
        <div className="text-center mb-4 pt-2 shrink-0 w-full max-w-sm">
            <div>
                <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                    className={`h-9 px-4 py-2 ${showFilters ? 'bg-blue-50 border-blue-200' : ''}`}
                >
                    <Filter className="w-4 h-4 ml-2" />
                    מסננים
                </Button>
                
                {Object.keys(filters).length > 0 && (
                    <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={clearFilters}
                        className="text-gray-500 h-9 px-4 py-2"
                    >
                        נקה הכל
                    </Button>
                )}
            </div>

            <h1 className="text-2xl md:text-3xl font-bold gradient-text mt-4">{getTitle()}</h1>
            <p className="text-gray-500 flex items-center justify-center gap-2 text-sm">
                {userType === 'apartment_owner' ? (
                    <Building2 className="w-4 h-4 text-blue-500" />
                ) : (
                    <Sparkles className="w-4 h-4 text-yellow-500" />
                )}
                {getSubtitle()}
            </p>
        </div>

        <AnimatePresence>
            {showFilters && (
                <FilterPanel 
                    userType={userType}
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onClose={() => setShowFilters(false)}
                />
            )}
        </AnimatePresence>

        <div className="relative w-full max-w-sm flex-1 mb-4 flex items-center justify-center">
          <AnimatePresence>
            {/* Displaying subsequent cards behind the current one */}
            {filteredItems.slice(currentIndex + 1, currentIndex + 3).reverse().map((item, index) => (
              <motion.div
                key={item.id || item.user_id} // Use appropriate key for item type
                className="absolute inset-0"
                style={{
                  scale: 1 - (index + 1) * 0.05,
                  y: (index + 1) * -15,
                }}
                initial={{ opacity: 0.8 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {userType === 'apartment_owner' ? (
                  <UserCard user={item} isTopCard={false} />
                ) : (
                  <ApartmentCard apartment={item} isTopCard={false} />
                )}
              </motion.div>
            ))}

            {currentItem && (
              <motion.div
                key={currentItem.id || currentItem.user_id} // Use appropriate key for item type
                ref={cardRef}
                className="absolute inset-0"
                animate={controls}
                initial={{ scale: 1, opacity: 1, x: 0, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                {userType === 'apartment_owner' ? (
                  <UserCard
                    user={currentItem}
                    onClick={() => handleCardClick(currentItem)}
                    isTopCard={true}
                  />
                ) : (
                  <ApartmentCard
                    apartment={currentItem}
                    onClick={() => handleCardClick(currentItem)}
                    isTopCard={true}
                  />
                )}
                
                {/* Emoji Overlay */}
                <AnimatePresence>
                    {swipeReaction && (
                        <motion.div
                            className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1.2 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div
                                className={`p-6 rounded-full shadow-2xl ${
                                swipeReaction === 'like' ? 'bg-green-500/80' : 'bg-red-500/80'
                                }`}
                            >
                                <div className="text-7xl">{swipeReaction === 'like' ? '❤️' : '✖️'}</div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          {!currentItem && (
            <EmptyState onReload={() => window.location.reload()} />
          )}
        </div>
      
        <div className="flex justify-center gap-8 pb-2 shrink-0">
            <Button
                size="lg"
                className="w-16 h-16 rounded-full bg-gradient-to-r from-pink-500 to-red-500 shadow-lg hover:shadow-xl"
                onClick={() => handleButtonClick('like')}
                disabled={!currentItem}
            >
                <Heart className="w-8 h-8 text-white" />
            </Button>
            <Button
                size="lg"
                variant="outline"
                className="w-16 h-16 rounded-full border-2 border-red-200 hover:border-red-300 hover:bg-red-50"
                onClick={() => handleButtonClick('dislike')}
                disabled={!currentItem}
            >
                <X className="w-8 h-8 text-red-500" />
            </Button>
        </div>

        <AnimatePresence>
          {selectedItem && (
            userType === 'apartment_seeker'
              ? <ApartmentDetailModal 
                  apartment={selectedItem} 
                  onClose={handleCloseModal}
                  onLike={handleModalLike}
                />
              : <UserDetailModal
                  user={selectedItem}
                  onClose={handleCloseModal}
                  onLike={handleModalLike}
                />
          )}
        </AnimatePresence>
        
        <AnimatePresence>
          {mutualMatchInfo && (
            <MatchAnimation 
              matchInfo={mutualMatchInfo}
              onClose={() => setMutualMatchInfo(null)}
              onGoToChat={() => {
                setMutualMatchInfo(null);
                navigate(createPageUrl('Messages'));
              }}
            />
          )}
        </AnimatePresence>
    </div>
  );
}

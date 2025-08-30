
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Banknote, Users, Home, Calendar, BedDouble, Bath, Heart, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ApartmentMember, User, PublicProfile } from '@/api/entities';
import UserDetailModal from './UserDetailModal';

export default function ApartmentDetailModal({ apartment, onClose, onLike }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [roommates, setRoommates] = useState([]);
  const [selectedRoommate, setSelectedRoommate] = useState(null);

  useEffect(() => {
    document.body.classList.add('modal-open');
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, []);

  const rentalType = apartment?.end_date ? 'סאבלט' : 'טווח ארוך';
  const rentalTypeColor = apartment?.end_date ? 'bg-pink-100 text-pink-800' : 'bg-blue-100 text-blue-800';
  
  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('he-IL', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  useEffect(() => {
    const fetchRoommates = async () => {
      if (apartment?.id) {
        try {
          const members = await ApartmentMember.filter({ apartment_id: apartment.id });
          const activeMembers = members.filter(m => !m.left_at);
          
          // Fetch full user details for each roommate
          const roommatesWithDetails = await Promise.all(
            activeMembers.map(async (member) => {
              try {
                // First try to get from PublicProfile for more complete data
                const publicProfiles = await PublicProfile.filter({ user_id: member.user_id });
                if (publicProfiles && publicProfiles.length > 0) {
                  const profile = publicProfiles[0];
                  return {
                    ...member,
                    // Merge with public profile data for complete information
                    full_name: member.full_name || profile.full_name,
                    picture_url: member.picture_url || profile.picture_url,
                    age: profile.age,
                    bio: profile.bio,
                    institution: profile.institution,
                    current_location: profile.current_location,
                    lifestyle: profile.lifestyle,
                    cleanliness: profile.cleanliness,
                    sleep_schedule: profile.sleep_schedule,
                    smoking: profile.smoking,
                    pets: profile.pets,
                    dietary: profile.dietary,
                    tags: profile.tags || [],
                    gender: profile.gender
                  };
                }

                // Fallback to User entity if PublicProfile not available
                const userDetails = await User.filter({ id: member.user_id });
                if (userDetails && userDetails.length > 0) {
                  const user = userDetails[0];
                  return {
                    ...member,
                    full_name: member.full_name || user.display_name || user.full_name,
                    picture_url: member.picture_url || user.picture_url,
                    age: user.age,
                    bio: user.bio,
                    institution: user.institution,
                    current_location: user.current_location,
                    lifestyle: user.lifestyle,
                    cleanliness: user.cleanliness,
                    sleep_schedule: user.sleep_schedule,
                    smoking: user.smoking,
                    pets: user.pets,
                    dietary: user.dietary,
                    tags: user.tags || [],
                    gender: user.gender
                  };
                }
                
                // Final fallback to member data only
                return {
                  ...member,
                  age: null,
                  bio: null,
                  institution: null,
                  current_location: null,
                  lifestyle: null,
                  cleanliness: null,
                  sleep_schedule: null,
                  smoking: false,
                  pets: false,
                  dietary: null,
                  tags: [],
                  gender: null
                };
              } catch (error) {
                console.error(`Error fetching user details for ${member.user_id}:`, error);
                // Return member with default values on error
                return {
                  ...member,
                  age: null,
                  bio: null,
                  institution: null,
                  current_location: null,
                  lifestyle: null,
                  cleanliness: null,
                  sleep_schedule: null,
                  smoking: false,
                  pets: false,
                  dietary: null,
                  tags: [],
                  gender: null
                };
              }
            })
          );
          
          setRoommates(roommatesWithDetails);
        } catch (error) {
          console.error("Error fetching roommates:", error);
        }
      }
    };
    fetchRoommates();
  }, [apartment?.id]);

  if (!apartment) return null;

  const handleNextImage = (e) => {
    e.stopPropagation();
    if (!apartment.images || apartment.images.length === 0) return;
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % apartment.images.length);
  };

  const handlePrevImage = (e) => {
    e.stopPropagation();
    if (!apartment.images || apartment.images.length === 0) return;
    setCurrentImageIndex((prevIndex) => (prevIndex - 1 + apartment.images.length) % apartment.images.length);
  };

  const amenityIcons = {
    'מזגן': '❄️', 'מרפסת': '🏠', 'חניה': '🚗', 'מעלית': '🛗',
    'מדיח כלים': '🍽️', 'מכונת כביסה': '👕', 'אינטרנט': '📶',
    'ריהוט חלקי': '🪑', 'ריהוט מלא': '🛏️'
  };

  const backdropVariants = {
    visible: { opacity: 1 },
    hidden: { opacity: 0 },
  };

  const modalVariants = {
    visible: { y: 0, opacity: 1 },
    hidden: { y: "100%", opacity: 0 },
  };

  const handleLikeClick = () => {
    if (onLike) {
      onLike();
    }
    onClose();
  };

  const handleRoommateClick = (roommate) => {
    setSelectedRoommate(roommate);
  };

  const handleCloseRoommateModal = () => {
    setSelectedRoommate(null);
  };

  const infoItems = [
    { icon: Banknote, label: 'שכ"ד חודשי', value: `₪${apartment.monthly_rent}`, color: 'text-green-500' },
    { icon: Users, label: 'שותפים', value: `${apartment.max_roommates || 1}`, color: 'text-blue-500' },
    { icon: BedDouble, label: 'חדרים', value: `${apartment.total_rooms || apartment.max_roommates || 1}`, color: 'text-purple-500' },
    { icon: Bath, label: 'חדרי רחצה', value: `${apartment.bathrooms || 1}`, color: 'text-indigo-500' },
  ];

  return (
    <>
      <AnimatePresence>
        <motion.div
          className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          onClick={onClose}
        >
          <motion.div
            className="bg-white rounded-t-2xl w-full max-w-2xl h-[90vh] overflow-y-auto text-right"
            variants={modalVariants}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
          >
            {/* Image Header */}
            <div className="relative">
              <AnimatePresence initial={false} mode="wait">
                <motion.img
                  key={currentImageIndex}
                  src={apartment.images?.[currentImageIndex] || 'https://placehold.co/600x400/e2e8f0/a0aec0/svg?text=Roomiz'}
                  alt={`${apartment.title} - תמונה ${currentImageIndex + 1}`}
                  className="w-full h-64 object-cover rounded-t-2xl"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                />
              </AnimatePresence>
              
              <Button size="icon" className="absolute top-4 right-4 rounded-full bg-black/50 z-20" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
              
              {apartment.images && apartment.images.length > 1 && (
                <>
                  {/* Prev button (on the right for RTL) */}
                  <Button size="icon" variant="ghost" className="absolute top-1/2 -translate-y-1/2 right-2 rounded-full bg-black/30 hover:bg-black/50 text-white z-20" onClick={handlePrevImage}>
                    <ChevronRight className="w-6 h-6" />
                  </Button>
                  {/* Next button (on the left for RTL) */}
                  <Button size="icon" variant="ghost" className="absolute top-1/2 -translate-y-1/2 left-2 rounded-full bg-black/30 hover:bg-black/50 text-white z-20" onClick={handleNextImage}>
                    <ChevronLeft className="w-6 h-6" />
                  </Button>

                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                    {apartment.images.map((_, index) => (
                      <div
                        key={index}
                        className={`w-2 h-2 rounded-full transition-all ${
                          index === currentImageIndex ? 'bg-white scale-125' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="p-6 space-y-6 pb-24">
              {/* Title and Location */}
              <div>
                <h1 className="text-3xl font-bold mb-2 text-right">{apartment.title}</h1>
                <div className="flex items-center justify-end gap-2 text-gray-600">
                  <span>{apartment.address}</span>
                  <MapPin className="w-5 h-5 text-blue-500" />
                </div>
              </div>
              
              <Separator />

              {/* Availability Section */}
              <div className="space-y-3">
                  <h2 className="text-xl font-semibold text-right">זמינות</h2>
                  <div className="flex flex-col sm:flex-row justify-end items-start sm:items-center gap-4 text-right">
                      <Badge className={`text-base px-4 py-1 ${rentalTypeColor}`}>{rentalType}</Badge>
                      <div className="p-3 bg-gray-50 rounded-lg flex-1 w-full text-center">
                          <div className="flex items-center justify-center gap-2 text-gray-700 font-medium">
                              <Calendar className="w-5 h-5 text-purple-500" />
                              <span>{formatDate(apartment.available_date)}</span>
                              {apartment.end_date && (
                                  <>
                                  <span className="text-gray-400">עד</span>
                                  <span>{formatDate(apartment.end_date)}</span>
                                  </>
                              )}
                          </div>
                          <p className="text-xs text-gray-500 mt-1">תאריך כניסה{apartment.end_date && " ויציאה"}</p>
                      </div>
                  </div>
              </div>


              {/* Key Info Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                {infoItems.map(item => (
                  <div key={item.label} className="p-3 bg-gray-50 rounded-lg">
                    <item.icon className={`w-6 h-6 mx-auto mb-2 ${item.color}`} />
                    <p className="font-bold text-lg">{item.value}</p>
                    <p className="text-xs text-gray-500">{item.label}</p>
                  </div>
                ))}
              </div>

              {/* Description */}
              {apartment.description && (
                <div>
                    <h2 className="text-xl font-semibold mb-2 text-right">על הדירה</h2>
                    <p className="text-gray-700 leading-relaxed text-right">{apartment.description}</p>
                </div>
              )}

              {/* Amenities */}
              {apartment.amenities && apartment.amenities.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-3 text-right">מה יש בדירה</h2>
                  <div className="flex flex-wrap justify-end gap-3">
                    {apartment.amenities.map(amenity => (
                      <Badge key={amenity} variant="outline" className="text-sm px-3 py-1">
                        {amenity}
                        <span className="mr-1">{amenityIcons[amenity] || '•'}</span>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
               {/* Roommates */}
              {roommates.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-3 text-right">השותפים בדירה</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {roommates.map(roommate => (
                      <div 
                        key={roommate.id} 
                        className="text-center p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors"
                        onClick={() => handleRoommateClick(roommate)}
                      >
                        <img 
                          src={roommate.picture_url} 
                          alt={roommate.full_name} 
                          className="w-16 h-16 rounded-full object-cover mx-auto mb-2 border-2 border-white shadow-md" 
                        />
                        <p className="font-semibold text-sm truncate">{roommate.full_name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {onLike && (
                <div className="pt-4 flex justify-center">
                     <Button size="lg" className="w-full max-w-md bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600" onClick={handleLikeClick}>
                        <Heart className="w-5 h-5 ml-2" />
                        שלח לייק!
                    </Button>
                </div>
              )}

            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Roommate Profile Modal */}
      <AnimatePresence>
        {selectedRoommate && (
          <UserDetailModal
            user={selectedRoommate}
            onClose={handleCloseRoommateModal}
            showLikeButton={false}
          />
        )}
      </AnimatePresence>
    </>
  );
}

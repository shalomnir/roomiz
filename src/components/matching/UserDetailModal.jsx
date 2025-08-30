import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, GraduationCap, Sparkles, Clock, Utensils, Cigarette, PawPrint, Heart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export default function UserDetailModal({ user, onClose, onLike, showLikeButton = true }) {
  useEffect(() => {
    // This effect runs when the modal is intended to be visible.
    if (user) {
      document.body.classList.add('modal-open');
    }
    // Cleanup function to remove the class when the modal is closed or component unmounts.
    return () => {
      document.body.classList.remove('modal-open');
    };
  }, [user]); // Dependency on `user` ensures the effect re-runs if the user object changes.

  const backdropVariants = {
    visible: { opacity: 1 },
    hidden: { opacity: 0 },
  };

  const modalVariants = {
    visible: { y: 0, opacity: 1 },
    hidden: { y: "100%", opacity: 0 },
  };
  
  const lifestyleIcons = {
      "חברתי": "🎉", "שקט": "🤫", "מעורב": "😊",
      "גבוהה": "🧼", "בינונית": "✨", "נמוכה": "🤷",
      "מוקדמות": "🌅", "מאוחרות": "🌃",
  };

  const handleLikeClick = () => {
    if (onLike) {
      onLike();
    }
    onClose();
  };
  
  if (!user) {
      return null;
  }

  return (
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
                <div className="relative">
                    <img src={user.picture_url} alt={user.full_name} className="w-full h-64 object-cover rounded-t-2xl" />
                    <Button size="icon" className="absolute top-4 left-4 rounded-full bg-black/50" onClick={onClose}>
                        <X className="w-5 h-5" />
                    </Button>
                </div>

                <div className="p-6 space-y-6 pb-24">
                    <div>
                        <h1 className="text-3xl font-bold mb-2 text-right">{user.full_name}, {user.age}</h1>
                        <div className="flex items-center justify-end gap-4 text-gray-600">
                            {user.current_location && (
                                <div className="flex items-center gap-2">
                                    <span>{user.current_location}</span>
                                    <MapPin className="w-5 h-5 text-blue-500" />
                                </div>
                            )}
                            {user.institution && (
                                <div className="flex items-center gap-2">
                                    <span>{user.institution}</span>
                                    <GraduationCap className="w-5 h-5 text-purple-500" />
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <Separator />
                    
                    {user.bio && (
                        <div>
                            <h2 className="text-xl font-semibold mb-2 text-right">קצת עליי</h2>
                            <p className="text-gray-700 leading-relaxed text-right">{user.bio}</p>
                        </div>
                    )}
                    
                    {user.tags && user.tags.length > 0 && (
                        <div>
                            <h2 className="text-xl font-semibold mb-3 text-right">תחומי עניין ותכונות</h2>
                            <div className="flex flex-wrap justify-end gap-2">
                                {user.tags.map(tag => (
                                    <Badge key={tag} variant="secondary" className="text-sm">{tag}</Badge>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    <div>
                        <h2 className="text-xl font-semibold mb-3 text-right">סגנון חיים</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
                            {user.lifestyle && <div className="p-3 bg-gray-50 rounded-lg"><Sparkles className="w-5 h-5 mx-auto mb-1 text-orange-500" /> <span className="font-semibold">{user.lifestyle}</span><p className="text-xs text-gray-500">אווירה</p></div>}
                            {user.cleanliness && <div className="p-3 bg-gray-50 rounded-lg"><span className="text-2xl">{lifestyleIcons[user.cleanliness]}</span><p className="font-semibold">{user.cleanliness}</p><p className="text-xs text-gray-500">רמת ניקיון</p></div>}
                            {user.sleep_schedule && <div className="p-3 bg-gray-50 rounded-lg"><Clock className="w-5 h-5 mx-auto mb-1 text-blue-500" /> <span className="font-semibold">{user.sleep_schedule}</span><p className="text-xs text-gray-500">שעות שינה</p></div>}
                            {user.dietary && <div className="p-3 bg-gray-50 rounded-lg"><Utensils className="w-5 h-5 mx-auto mb-1 text-green-500" /> <span className="font-semibold">{user.dietary}</span><p className="text-xs text-gray-500">תזונה</p></div>}
                            <div className="p-3 bg-gray-50 rounded-lg"><Cigarette className={`w-5 h-5 mx-auto mb-1 ${user.smoking ? 'text-red-500' : 'text-gray-400'}`} /> <span className="font-semibold">{user.smoking ? 'מעשן/ת' : 'לא מעשן/ת'}</span></div>
                            <div className="p-3 bg-gray-50 rounded-lg"><PawPrint className={`w-5 h-5 mx-auto mb-1 ${user.pets ? 'text-yellow-600' : 'text-gray-400'}`} /> <span className="font-semibold">{user.pets ? 'עם חיות מחמד' : 'בלי חיות מחמד'}</span></div>
                        </div>
                    </div>

                    {showLikeButton && (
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
  );
}
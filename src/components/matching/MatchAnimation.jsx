import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle } from 'lucide-react';

export default function MatchAnimation({ matchInfo, onClose, onGoToChat }) {
  if (!matchInfo) return null;

  const { party1, party2 } = matchInfo;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="relative w-full max-w-lg text-center"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, transition: { delay: 0.2, type: 'spring', stiffness: 150 } }}
        >
          <div className="absolute top-1/2 left-0 w-full">
            <motion.h1 
              className="text-5xl md:text-7xl font-bold text-white gradient-text-pink"
              initial={{ scale: 0, rotate: -15 }}
              animate={{ scale: 1, rotate: 0, transition: { delay: 0.5, type: 'spring' } }}
            >
              It's a Match!
            </motion.h1>
            <motion.p 
              className="text-white/80 mt-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.8 } }}
            >
              {party1.name} ו{party2.name} התחברתם!
            </motion.p>
          </div>

          <div className="flex items-center justify-center gap-4 md:gap-8">
            <motion.div 
              initial={{ x: '-100%', opacity: 0 }}
              animate={{ x: '-10%', opacity: 1, transition: { delay: 0.3, duration: 0.5 } }}
              className="relative"
            >
              <img src={party1.picture_url} alt={party1.name} className="w-32 h-32 md:w-48 md:h-48 object-cover rounded-full border-4 border-white shadow-2xl rotate-[-15deg]" />
            </motion.div>
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1, transition: { delay: 0.4 } }}
              className="absolute z-10 p-4 bg-white rounded-full shadow-lg"
            >
              <Heart className="w-8 h-8 text-pink-500" />
            </motion.div>
            <motion.div 
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: '10%', opacity: 1, transition: { delay: 0.3, duration: 0.5 } }}
              className="relative"
            >
              <img src={party2.picture_url} alt={party2.name} className="w-32 h-32 md:w-48 md:h-48 object-cover rounded-full border-4 border-white shadow-2xl rotate-[15deg]" />
            </motion.div>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 1.0 } }}
            className="mt-12 space-y-4"
          >
            <Button size="lg" className="w-full max-w-xs bg-gradient-to-r from-blue-500 to-purple-600 hover:scale-105 transition-transform" onClick={onGoToChat}>
              <MessageCircle className="w-5 h-5 ml-2" />
              שלח הודעה
            </Button>
            <Button size="lg" variant="ghost" className="w-full max-w-xs text-white/80 hover:bg-white/10 hover:text-white" onClick={onClose}>
              המשך לחפש
            </Button>
          </motion.div>
        </motion.div>
        <style>{`.gradient-text-pink { background: linear-gradient(135deg, #ec4899 0%, #f87171 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }`}</style>
      </motion.div>
    </AnimatePresence>
  );
}
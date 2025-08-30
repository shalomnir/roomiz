import React from 'react';
import { Button } from '@/components/ui/button';
import { User } from '@/api/entities';
import { CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LoginPrompt() {
  const handleLogin = async () => {
    try {
      await User.login();
      // The page will reload after successful login and the parent component will re-evaluate.
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center text-center p-8 bg-white/80 rounded-2xl shadow-xl"
    >
      <div className="flex items-center justify-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
          <CheckCircle className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-3xl font-bold gradient-text">RoomieMatch</h1>
      </div>
      <p className="text-gray-600 mb-6">כדי להתחיל בתהליך ההרשמה, יש להתחבר תחילה.</p>
      <Button onClick={handleLogin} size="lg" className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
        התחברות עם Google
      </Button>
    </motion.div>
  );
}
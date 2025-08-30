import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Building2, Search } from 'lucide-react';
import { motion } from 'framer-motion';

export default function UserTypeStep({ onSubmit, initialUserType = 'מחפש דירה' }) {
  const [selectedType, setSelectedType] = useState(initialUserType);

  const userTypes = [
    {
      value: 'מחפש דירה',
      title: 'מחפש/ת דירה',
      description: 'אני מחפש מקום לגור ושותפים',
      icon: Search,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      value: 'מציע חדר',
      title: 'מציע/ה חדר',
      description: 'יש לי דירה ואני מחפש שותפים',
      icon: Building2,
      color: 'from-purple-500 to-pink-500'
    }
  ];

  const handleSubmit = () => {
    onSubmit({ user_type: selectedType });
  };

  return (
    <Card className="glass-card shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">איך נוכל לעזור לך?</CardTitle>
        <p className="text-gray-600 text-center">בחר את המצב שמתאים לך כרגע</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {userTypes.map((type) => (
          <motion.div
            key={type.value}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
              selectedType === type.value
                ? `bg-gradient-to-r ${type.color} text-white border-transparent shadow-lg`
                : 'border-gray-200 hover:border-gray-300 bg-white'
            }`}
            onClick={() => setSelectedType(type.value)}
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-full ${
                selectedType === type.value ? 'bg-white/20' : 'bg-gray-100'
              }`}>
                <type.icon className={`w-6 h-6 ${
                  selectedType === type.value ? 'text-white' : 'text-gray-600'
                }`} />
              </div>
              <div className="text-right flex-1">
                <h3 className={`font-semibold text-lg ${
                  selectedType === type.value ? 'text-white' : 'text-gray-900'
                }`}>
                  {type.title}
                </h3>
                <p className={`text-sm ${
                  selectedType === type.value ? 'text-white/80' : 'text-gray-600'
                }`}>
                  {type.description}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </CardContent>
      <CardFooter>
        <Button onClick={handleSubmit} className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
          המשך
        </Button>
      </CardFooter>
    </Card>
  );
}
import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Home, MapPin, Edit, Users } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ApartmentCard({ apartment, onEdit, onManage }) {
  const statusColors = {
    'זמינה': 'bg-green-100 text-green-800',
    'תפוסה': 'bg-red-100 text-red-800',
    'לא פעילה': 'bg-gray-100 text-gray-800'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="glass-card overflow-hidden shadow-lg h-full flex flex-col text-right">
        <CardHeader className="p-0">
          <div className="relative">
            {apartment.images && apartment.images.length > 0 ? (
              <img src={apartment.images[0]} alt={apartment.title} className="w-full h-48 object-cover" />
            ) : (
              <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                <Home className="w-16 h-16 text-gray-400" />
              </div>
            )}
            <Badge className={`absolute top-4 left-4 ${statusColors[apartment.status] || statusColors['לא פעילה']}`}>
              {apartment.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-4 flex-1">
          <CardTitle className="text-lg font-bold mb-2">{apartment.title}</CardTitle>
          <div className="flex items-center justify-end gap-2 text-sm text-gray-600">
            <span>{apartment.city}</span>
            <MapPin className="w-4 h-4" />
          </div>
        </CardContent>
        <CardFooter className="p-4 bg-white/50 border-t border-gray-100 flex flex-row-reverse gap-2">
          <Button onClick={onEdit} variant="outline" className="w-full">
            <Edit className="w-4 h-4 mr-2" />
            עריכה
          </Button>
          <Button onClick={onManage} className="w-full">
            <Users className="w-4 h-4 mr-2" />
            ניהול
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
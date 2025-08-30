import React from 'react';
import { MapPin, Users, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function ApartmentCard({ apartment, onClick, isTopCard }) {
  const imageUrl = apartment.images && apartment.images.length > 0 ? apartment.images[0] : null;
  const rentalType = apartment.end_date ? 'סאבלט' : 'טווח ארוך';
  const rentalTypeColor = apartment.end_date ? 'bg-pink-100 text-pink-800' : 'bg-blue-100 text-blue-800';

  const formatDate = (dateString) => {
    if (!dateString) return null;
    // Format to "May 15" for example
    return new Date(dateString).toLocaleDateString('he-IL', { day: 'numeric', month: 'short' });
  };

  return (
    <div
      className={`h-full w-full rounded-3xl overflow-hidden shadow-2xl bg-white ${isTopCard ? 'cursor-pointer' : ''}`}
      onClick={isTopCard ? onClick : undefined}
      dir="rtl"
    >
      <div className="relative h-full flex flex-col">
        {/* Image section with overlay badge */}
        <div className="h-3/5 relative">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={apartment.title || 'תמונת דירה'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <div className="text-6xl">🏠</div>
            </div>
          )}
           <Badge className={`absolute top-3 right-3 shadow-md ${rentalTypeColor}`}>{rentalType}</Badge>
        </div>

        {/* Content section */}
        <div className="h-2/5 p-4 flex flex-col justify-between bg-white text-right">
          {/* Top part: Title, Address, and Price */}
          <div className="flex justify-between items-start">
            <div className="flex-1 text-right">
              <h3 className="font-bold text-lg truncate" title={apartment.title}>{apartment.title}</h3>
              <div className="flex items-center justify-end gap-1.5 text-sm text-gray-500 mt-1">
                  <span className="truncate" title={apartment.address}>{apartment.address}</span>
                  <MapPin className="w-4 h-4 shrink-0" />
              </div>
            </div>
            <div className="text-xl font-bold text-green-600 flex items-baseline ml-2 shrink-0">
                <span>₪{apartment.monthly_rent}</span>
            </div>
          </div>

          {/* Bottom part: Key details separated by a line */}
          <div className="border-t pt-3 mt-3 flex justify-between items-center text-sm text-gray-700">
            {apartment.max_roommates && (
                <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span>{apartment.max_roommates} שותפים</span>
                </div>
            )}
            <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-gray-400" />
                {apartment.end_date ? (
                    <span>{formatDate(apartment.available_date)} - {formatDate(apartment.end_date)}</span>
                ) : (
                    <span>כניסה: {formatDate(apartment.available_date)}</span>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
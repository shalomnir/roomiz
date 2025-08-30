
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, MapPin, Banknote, Users, Calendar, Home, User, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

const apartmentAmenities = ["מזגן", "מרפסת", "חניה", "מעלית", "מדיח כלים", "מכונת כביסה", "אינטרנט"];
const personalityTags = ["חברותי", "שקט", "אחראי", "גמיש", "מאורגן", "ספונטני", "אוהב מסיבות", "הומוריסט"];

export default function FilterPanel({ userType, filters, onFilterChange, onClose }) {
  const [localFilters, setLocalFilters] = useState(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleInputChange = (field, value) => {
    const newFilters = { ...localFilters, [field]: value };
    if (!value || value === '') {
      delete newFilters[field];
    }
    setLocalFilters(newFilters);
  };

  const handleArrayToggle = (field, value) => {
    const currentArray = localFilters[field] || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    
    const newFilters = { ...localFilters };
    if (newArray.length === 0) {
      delete newFilters[field];
    } else {
      newFilters[field] = newArray;
    }
    setLocalFilters(newFilters);
  };

  const applyFilters = () => {
    onFilterChange(localFilters);
    onClose();
  };

  const clearAll = () => {
    setLocalFilters({});
    onFilterChange({});
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-md mb-4 bg-white rounded-2xl shadow-xl border border-gray-100 p-6"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900">
          {userType === 'apartment_seeker' ? 'סינון דירות' : 'סינון מועמדים'}
        </h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-6 max-h-96 overflow-y-auto">
        {userType === 'apartment_seeker' ? (
          // Apartment filters
          <>
            {/* Price Range */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Banknote className="w-4 h-4 text-green-500" />
                <Label className="font-semibold">טווח מחירים (₪)</Label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-sm text-gray-600">מינימום</Label>
                  <Input
                    type="number"
                    placeholder="1000"
                    value={localFilters.minPrice || ''}
                    onChange={(e) => handleInputChange('minPrice', parseInt(e.target.value) || '')}
                  />
                </div>
                <div>
                  <Label className="text-sm text-gray-600">מקסימום</Label>
                  <Input
                    type="number"
                    placeholder="5000"
                    value={localFilters.maxPrice || ''}
                    onChange={(e) => handleInputChange('maxPrice', parseInt(e.target.value) || '')}
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-500" />
                <Label className="font-semibold">מיקום</Label>
              </div>
              <div className="space-y-2">
                <Input
                  placeholder="עיר"
                  value={localFilters.city || ''}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                />
                <Input
                  placeholder="שכונה"
                  value={localFilters.neighborhood || ''}
                  onChange={(e) => handleInputChange('neighborhood', e.target.value)}
                />
              </div>
            </div>

            {/* Rooms */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-purple-500" />
                <Label className="font-semibold">מספר חדרים מינימלי</Label>
              </div>
              <Select value={localFilters.minRooms?.toString() || ''} onValueChange={(value) => handleInputChange('minRooms', parseInt(value) || '')}>
                <SelectTrigger>
                  <SelectValue placeholder="בחר מספר חדרים" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>הכל</SelectItem>
                  <SelectItem value="1">1+ חדרים</SelectItem>
                  <SelectItem value="2">2+ חדרים</SelectItem>
                  <SelectItem value="3">3+ חדרים</SelectItem>
                  <SelectItem value="4">4+ חדרים</SelectItem>
                  <SelectItem value="5">5+ חדרים</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Atmosphere */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-500" />
                <Label className="font-semibold">אווירה</Label>
              </div>
              <Select value={localFilters.atmosphere || ''} onValueChange={(value) => handleInputChange('atmosphere', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="בחר אווירה" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>הכל</SelectItem>
                  <SelectItem value="חברתית">חברתית</SelectItem>
                  <SelectItem value="שקטה">שקטה</SelectItem>
                  <SelectItem value="מעורבת">מעורבת</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Amenities */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-500" />
                <Label className="font-semibold">שירותים</Label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {apartmentAmenities.map(amenity => (
                  <div key={amenity} className="flex items-center space-x-2 space-x-reverse">
                    <Checkbox
                      id={`amenity-${amenity}`}
                      checked={(localFilters.amenities || []).includes(amenity)}
                      onCheckedChange={() => handleArrayToggle('amenities', amenity)}
                    />
                    <Label htmlFor={`amenity-${amenity}`} className="text-sm">
                      {amenity}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          // User filters - Budget Range REMOVED
          <>
            {/* Age Range */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-blue-500" />
                <Label className="font-semibold">טווח גילאים</Label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-sm text-gray-600">מינימום</Label>
                  <Input
                    type="number"
                    placeholder="20"
                    value={localFilters.minAge || ''}
                    onChange={(e) => handleInputChange('minAge', parseInt(e.target.value) || '')}
                  />
                </div>
                <div>
                  <Label className="text-sm text-gray-600">מקסימום</Label>
                  <Input
                    type="number"
                    placeholder="35"
                    value={localFilters.maxAge || ''}
                    onChange={(e) => handleInputChange('maxAge', parseInt(e.target.value) || '')}
                  />
                </div>
              </div>
            </div>

            {/* Institution */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-500" />
                <Label className="font-semibold">מוסד לימודים/עבודה</Label>
              </div>
              <Input
                placeholder="לדוגמה: אוניברסיטת תל אביב"
                value={localFilters.institution || ''}
                onChange={(e) => handleInputChange('institution', e.target.value)}
              />
            </div>

            {/* Lifestyle */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-500" />
                <Label className="font-semibold">סגנון חיים</Label>
              </div>
              <Select value={localFilters.lifestyle || ''} onValueChange={(value) => handleInputChange('lifestyle', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="בחר סגנון חיים" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>הכל</SelectItem>
                  <SelectItem value="חברתי">חברתי</SelectItem>
                  <SelectItem value="שקט">שקט</SelectItem>
                  <SelectItem value="מעורב">מעורב</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Cleanliness */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-500" />
                <Label className="font-semibold">רמת ניקיון</Label>
              </div>
              <Select value={localFilters.cleanliness || ''} onValueChange={(value) => handleInputChange('cleanliness', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="בחר רמת ניקיון" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={null}>הכל</SelectItem>
                  <SelectItem value="גבוהה">גבוהה</SelectItem>
                  <SelectItem value="בינונית">בינונית</SelectItem>
                  <SelectItem value="נמוכה">נמוכה</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Personality Tags */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-pink-500" />
                <Label className="font-semibold">תכונות אופי</Label>
              </div>
              <div className="flex flex-wrap gap-2">
                {personalityTags.map(tag => (
                  <Badge
                    key={tag}
                    variant={(localFilters.tags || []).includes(tag) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => handleArrayToggle('tags', tag)}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 mt-6 pt-4 border-t">
        <Button variant="outline" onClick={clearAll} className="flex-1">
          נקה הכל
        </Button>
        <Button onClick={applyFilters} className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600">
          החל מסננים
        </Button>
      </div>
    </motion.div>
  );
}

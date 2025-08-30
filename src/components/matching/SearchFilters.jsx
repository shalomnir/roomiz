import React from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { DollarSign, MapPin, Calendar, Users } from "lucide-react";

export default function SearchFilters({ filters, onFilterChange }) {
  const locations = [
    "תל אביב", "ירושלים", "רמת גן", "גבעתיים", "הרצליה", 
    "כפר סבא", "רעננה", "חיפה", "נתניה", "פתח תקווה", "ראשון לציון"
  ];

  const handleChange = (field, value) => {
    onFilterChange({ [field]: value });
  };

  return (
    <Card className="glass-card border-0 shadow-lg">
      <CardContent className="p-4 space-y-4">
        <div className="text-center mb-4">
          <h3 className="font-semibold text-gray-800">מסננים מתקדמים</h3>
        </div>

        {/* Budget Range */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label className="text-xs flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              תקציב מינימום
            </Label>
            <Input
              type="number"
              placeholder="2000"
              value={filters.minBudget}
              onChange={(e) => handleChange('minBudget', e.target.value)}
              className="text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              תקציב מקסימום
            </Label>
            <Input
              type="number"
              placeholder="5000"
              value={filters.maxBudget}
              onChange={(e) => handleChange('maxBudget', e.target.value)}
              className="text-sm"
            />
          </div>
        </div>

        {/* Location */}
        <div className="space-y-2">
          <Label className="text-xs flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            עיר
          </Label>
          <Select value={filters.location} onValueChange={(value) => handleChange('location', value)}>
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="כל הערים" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>כל הערים</SelectItem>
              {locations.map(location => (
                <SelectItem key={location} value={location}>{location}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Move-in Date */}
        <div className="space-y-2">
          <Label className="text-xs flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            תאריך כניסה עד
          </Label>
          <Input
            type="date"
            value={filters.moveInDate}
            onChange={(e) => handleChange('moveInDate', e.target.value)}
            className="text-sm"
          />
        </div>

        {/* Lifestyle */}
        <div className="space-y-2">
          <Label className="text-xs flex items-center gap-1">
            <Users className="w-3 h-3" />
            אווירה בדירה
          </Label>
          <Select value={filters.lifestyle} onValueChange={(value) => handleChange('lifestyle', value)}>
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="כל הסוגים" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>כל הסוגים</SelectItem>
              <SelectItem value="חברתית">חברתית</SelectItem>
              <SelectItem value="שקטה">שקטה</SelectItem>
              <SelectItem value="מעורבת">מעורבת</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Reset Filters */}
        <button
          onClick={() => onFilterChange({
            minBudget: '',
            maxBudget: '',
            location: '',
            moveInDate: '',
            lifestyle: '',
            cleanliness: '',
            searchQuery: ''
          })}
          className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors mt-4 py-2"
        >
          נקה מסננים
        </button>
      </CardContent>
    </Card>
  );
}
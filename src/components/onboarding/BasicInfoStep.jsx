import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ProfileImageUpload from "../profile/ProfileImageUpload";
import { UploadFile } from "@/api/integrations";
import LocationAutocompleteInput from "../shared/LocationAutocompleteInput";
import { Loader2 } from "lucide-react";

export default function BasicInfoStep({ user, onSubmit }) {
  const [formData, setFormData] = useState({
    display_name: user?.display_name || user?.full_name || '',
    birth_date: user?.birth_date || '',
    gender: user?.gender || '',
    phone: user?.phone || '',
    current_location: user?.current_location || ''
  });
  const [pictureUrl, setPictureUrl] = useState(user?.picture_url || '');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const calculateAge = (birthDate) => {
    if (!birthDate) return 0;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const handleImageUpload = async (file) => {
    setIsSubmitting(true);
    try {
      const result = await UploadFile({ file });
      setPictureUrl(result.file_url);
      setError('');
    } catch (error) {
      console.error("Error uploading image:", error);
      setError("שגיאה בהעלאת התמונה.");
    }
    setIsSubmitting(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleLocationChange = (location) => {
      setFormData(prev => ({...prev, current_location: location}));
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!pictureUrl) {
      setError('יש להעלות תמונת פרופיל.');
      return;
    }
    
    if (!formData.display_name || !formData.birth_date || !formData.gender || !formData.phone || !formData.current_location) {
        setError("יש למלא את כל השדות.");
        return;
    }

    const age = calculateAge(formData.birth_date);
    if (age < 18) {
      setError("עליך להיות בן 18 ומעלה כדי להירשם.");
      return;
    }

    setIsSubmitting(true);
    onSubmit({ ...formData, age, picture_url: pictureUrl });
  };

  return (
    <Card className="glass-card shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">פרטים בסיסיים</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4" as="form" id="basic-info-form" onSubmit={handleSubmit}>
        <div className="flex justify-center">
            <ProfileImageUpload 
                currentImage={pictureUrl} 
                isEditing={true} 
                onImageUpload={handleImageUpload}
            />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label htmlFor="display_name">שם תצוגה</Label>
            <Input id="display_name" name="display_name" value={formData.display_name} onChange={handleChange} required />
          </div>
          <div className="space-y-1">
            <Label htmlFor="phone">טלפון</Label>
            <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} required />
          </div>
          <div className="space-y-1">
            <Label htmlFor="birth_date">תאריך לידה</Label>
            <Input id="birth_date" name="birth_date" type="date" value={formData.birth_date} onChange={handleChange} required />
          </div>
          <div className="space-y-1">
            <Label htmlFor="gender">מין</Label>
            <Select name="gender" value={formData.gender} onValueChange={(v) => setFormData(p => ({...p, gender: v}))} required>
              <SelectTrigger><SelectValue placeholder="בחר מין" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="זכר">זכר</SelectItem>
                <SelectItem value="נקבה">נקבה</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1">
            <Label htmlFor="current_location">אזור מגורים נוכחי</Label>
            <LocationAutocompleteInput 
                value={formData.current_location}
                onChange={handleLocationChange}
            />
        </div>
        
        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      </CardContent>
      <CardFooter>
        <Button type="submit" form="basic-info-form" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          המשך
        </Button>
      </CardFooter>
    </Card>
  );
}
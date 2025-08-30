import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Heart, Sparkles, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function ProfileSetup({ initialData, onComplete, onPrevious, isCompleting }) {
  const [formData, setFormData] = useState({
    bio: initialData?.bio || '',
    institution: initialData?.institution || '',
    current_location: initialData?.current_location || '',
    lifestyle: initialData?.lifestyle || '',
    cleanliness: initialData?.cleanliness || '',
    sleep_schedule: initialData?.sleep_schedule || '',
    dietary: initialData?.dietary || '',
    smoking: initialData?.smoking || false,
    pets: initialData?.pets || false,
    tags: initialData?.tags || [],
  });

  const personalityTags = [
    "חברותי", "שקט", "אחראי", "גמיש", "מאורגן", "ספונטני", 
    "אוהב מסיבות", "הומוריסט", "עוזר", "סבלני", "יצירתי", "אמביציוזי"
  ];

  const hobbyTags = [
    "ספורט", "כושר", "יוגה", "בישול", "אפייה", "קריאה", "סרטים", 
    "מוזיקה", "ריקוד", "נסיעות", "צילום", "אמנות", "גיימינג", 
    "קפה", "יציאות", "טבע", "טיולים", "כלבים", "חתולים"
  ];

  const [selectedPersonalityTags, setSelectedPersonalityTags] = useState(
    formData.tags?.filter(tag => personalityTags.includes(tag)) || []
  );
  const [selectedHobbyTags, setSelectedHobbyTags] = useState(
    formData.tags?.filter(tag => hobbyTags.includes(tag)) || []
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (name, checked) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };
  
  const handleTagToggle = (tag, type) => {
    if (type === 'personality') {
      setSelectedPersonalityTags(prev => {
        if (prev.includes(tag)) {
          return prev.filter(t => t !== tag);
        } else if (prev.length < 5) {
          return [...prev, tag];
        }
        return prev;
      });
    } else {
      setSelectedHobbyTags(prev => {
        if (prev.includes(tag)) {
          return prev.filter(t => t !== tag);
        } else if (prev.length < 8) {
          return [...prev, tag];
        }
        return prev;
      });
    }
  };

  const handleFinalSubmit = () => {
    const finalData = {
      ...formData,
      tags: [...selectedPersonalityTags, ...selectedHobbyTags]
    };
    onComplete(finalData);
  };
  
  const handleSkip = () => {
    onComplete({});
  };

  return (
    <Card className="glass-card shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">ספר לנו קצת על עצמך</CardTitle>
        <p className="text-gray-600">שלב זה הינו אופציונלי אך יעזור למצוא התאמות טובות יותר.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="bio">תיאור אישי</Label>
          <Textarea 
            id="bio" 
            name="bio" 
            value={formData.bio} 
            onChange={handleInputChange} 
            placeholder="ספר על עצמך, מה אתה אוהב לעשות, איך אתה רואה את החיים המשותפים..." 
            className="min-h-[100px]" 
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="institution">מוסד לימודים/עבודה</Label>
            <Input
              id="institution"
              name="institution"
              value={formData.institution}
              onChange={handleInputChange}
              placeholder="לדוגמה: אוניברסיטת תל אביב, גוגל, פרילנסר..."
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="current_location">אזור מגורים נוכחי</Label>
            <Input
              id="current_location"
              name="current_location"
              value={formData.current_location}
              onChange={handleInputChange}
              placeholder="לדוגמה: תל אביב, ירושלים..."
            />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>סגנון חיים</Label>
            <Select value={formData.lifestyle} onValueChange={(v) => handleSelectChange('lifestyle', v)}>
              <SelectTrigger><SelectValue placeholder="בחר סגנון" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="חברתי">חברתי</SelectItem>
                <SelectItem value="שקט">שקט</SelectItem>
                <SelectItem value="מעורב">מעורב</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>רמת ניקיון</Label>
            <Select value={formData.cleanliness} onValueChange={(v) => handleSelectChange('cleanliness', v)}>
              <SelectTrigger><SelectValue placeholder="בחר רמה" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="גבוהה">גבוהה מאוד</SelectItem>
                <SelectItem value="בינונית">בינונית</SelectItem>
                <SelectItem value="נמוכה">רגועה</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>שעות שינה</Label>
            <Select value={formData.sleep_schedule} onValueChange={(v) => handleSelectChange('sleep_schedule', v)}>
              <SelectTrigger><SelectValue placeholder="בחר זמנים" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="מוקדמות">מוקדמות (22:00-06:00)</SelectItem>
                <SelectItem value="בינוניות">בינוניות (00:00-08:00)</SelectItem>
                <SelectItem value="מאוחרות">מאוחרות (02:00-10:00)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>תזונה</Label>
            <Select value={formData.dietary} onValueChange={(v) => handleSelectChange('dietary', v)}>
              <SelectTrigger><SelectValue placeholder="סוג תזונה" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="אוכל הכל">אוכל הכל</SelectItem>
                <SelectItem value="צמחוני">צמחוני</SelectItem>
                <SelectItem value="טבעוני">טבעוני</SelectItem>
                <SelectItem value="כשר">כשר</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-3 pt-6">
            <Checkbox 
              id="smoking" 
              checked={formData.smoking} 
              onCheckedChange={(c) => handleCheckboxChange('smoking', c)} 
            />
            <Label htmlFor="smoking">מעשן/ת</Label>
          </div>
          
          <div className="flex items-center space-x-3 pt-6">
            <Checkbox 
              id="pets" 
              checked={formData.pets} 
              onCheckedChange={(c) => handleCheckboxChange('pets', c)} 
            />
            <Label htmlFor="pets">יש לי חיית מחמד</Label>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-5 h-5 text-red-500" />
            <Label className="text-lg font-semibold">תכונות אופי</Label>
            <span className="text-sm text-gray-500">(בחר עד 5 תכונות)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {personalityTags.map(tag => (
              <motion.div key={tag} whileTap={{ scale: 0.95 }}>
                <Badge
                  variant={selectedPersonalityTags.includes(tag) ? "default" : "outline"}
                  className={`cursor-pointer transition-all duration-200 text-sm py-2 px-4 ${
                    selectedPersonalityTags.includes(tag)
                      ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                      : "hover:bg-gray-100"
                  } ${selectedPersonalityTags.length >= 5 && !selectedPersonalityTags.includes(tag) ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={() => handleTagToggle(tag, 'personality')}
                >
                  {tag}
                </Badge>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-yellow-500" />
            <Label className="text-lg font-semibold">תחביבים ועניינים</Label>
            <span className="text-sm text-gray-500">(בחר עד 8 תחביבים)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {hobbyTags.map(tag => (
              <motion.div key={tag} whileTap={{ scale: 0.95 }}>
                <Badge
                  variant={selectedHobbyTags.includes(tag) ? "default" : "outline"}
                  className={`cursor-pointer transition-all duration-200 text-sm py-2 px-4 ${
                    selectedHobbyTags.includes(tag)
                      ? "bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700"
                      : "hover:bg-gray-100"
                  } ${selectedHobbyTags.length >= 8 && !selectedHobbyTags.includes(tag) ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={() => handleTagToggle(tag, 'hobby')}
                >
                  {tag}
                </Badge>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="flex justify-between items-center pt-6">
          <Button variant="outline" onClick={onPrevious} disabled={isCompleting}>
            <ArrowLeft className="w-4 h-4 ml-2" />
            חזור
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleSkip} disabled={isCompleting}>
              דלג וסיים
            </Button>
            <Button onClick={handleFinalSubmit} disabled={isCompleting} className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700">
              {isCompleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
              השלמת פרופיל
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
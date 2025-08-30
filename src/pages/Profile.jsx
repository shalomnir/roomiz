
import React, { useState, useEffect, useCallback } from "react";
import { User } from "@/api/entities";
import { PublicProfile } from "@/api/entities";
import { ApartmentMember } from "@/api/entities";
import { Match } from "@/api/entities";
import { UploadFile } from "@/api/integrations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge"; // Although tags UI removed, Badge component might still be needed for other display logic. Keeping it for now.
import { Separator } from "@/components/ui/separator";
import { Save, User as UserIcon, LogOut, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from "@/utils";

import ProfileImageUpload from "../components/profile/ProfileImageUpload";
// Removed: import UserStats from "../components/profile/UserStats";
// Removed: import ReviewsList from "../components/profile/ReviewsList";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [editedUser, setEditedUser] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  // Removed: const [selectedPersonalityTags, setSelectedPersonalityTags] = useState([]);
  // Removed: const [selectedHobbyTags, setSelectedHobbyTags] = useState([]);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // Removed: personalityTags and hobbyTags constants

  const calculateAge = (birthDate) => {
    if (!birthDate) return '';
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const getDisplayName = (user) => {
    return user?.display_name || user?.full_name || 'משתמש';
  };

  const loadUser = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log("Loading user data...");
      const userData = await User.me();
      console.log("User data loaded:", userData);
      
      if (!userData.display_name && userData.full_name) {
        userData.display_name = userData.full_name;
      }

      setUser(userData);
      setEditedUser(userData);

      // Removed: Logic for filtering and setting personality/hobby tags
      // As tags are no longer edited via specific tag selection on this page,
      // the `tags` array will simply be part of `editedUser` directly.

      console.log("User profile loaded successfully");
    } catch (error) {
      console.error("Authentication error in Profile:", error);
      setError("שגיאה בטעינת נתוני המשתמש");
      // Wait a bit before redirecting to avoid immediate navigation issues on mobile
      setTimeout(() => {
        navigate(createPageUrl("Main"), { replace: true });
      }, 1000);
    }
    setIsLoading(false);
  }, [navigate]); // Added navigate as a dependency

  useEffect(() => {
    loadUser();
  }, [loadUser]); // Added loadUser as a dependency

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updatedUserData = {
        ...editedUser,
        age: calculateAge(editedUser.birth_date),
        tags: editedUser.tags || [], // Tags are now directly on editedUser and not separated
      };

      await User.updateMyUserData(updatedUserData);
      
      const displayName = getDisplayName(updatedUserData);

      const publicProfileData = {
          user_id: updatedUserData.id,
          full_name: displayName,
          age: updatedUserData.age,
          gender: updatedUserData.gender,
          picture_url: updatedUserData.picture_url,
          bio: updatedUserData.bio,
          institution: updatedUserData.institution,
          current_location: updatedUserData.current_location,
          move_in_date: updatedUserData.move_in_date,
          lifestyle: updatedUserData.lifestyle,
          cleanliness: updatedUserData.cleanliness,
          sleep_schedule: updatedUserData.sleep_schedule,
          smoking: updatedUserData.smoking,
          pets: updatedUserData.pets,
          dietary: updatedUserData.dietary,
          tags: updatedUserData.tags,
          is_active_seeker: updatedUserData.user_type === 'מחפש דירה'
      };

      try {
        const existingProfiles = await PublicProfile.filter({ user_id: updatedUserData.id });
        if (existingProfiles.length > 0) {
          await PublicProfile.update(existingProfiles[0].id, publicProfileData);
        } else {
          await PublicProfile.create(publicProfileData);
        }
      } catch (profileError) {
        console.error("Error updating public profile:", profileError);
        // Don't fail the whole operation if public profile update fails
      }

      try {
        const userMemberships = await ApartmentMember.filter({ user_id: updatedUserData.id }).catch(() => []);
        if (userMemberships.length > 0) {
          await Promise.all(userMemberships.map(membership => 
            ApartmentMember.update(membership.id, { 
              full_name: displayName,
              picture_url: updatedUserData.picture_url
            }).catch(err => console.error("Error updating membership:", err))
          ));
        }
      } catch (membershipError) {
        console.error("Error updating memberships:", membershipError);
        // Don't fail the whole operation if membership update fails
      }

      try {
        const seekerMatches = await Match.filter({ seeker_id: updatedUserData.id }).catch(() => []);
        if (seekerMatches.length > 0) {
          await Promise.all(seekerMatches.map(match => 
            Match.update(match.id, {
              seeker_details: {
                ...match.seeker_details,
                full_name: displayName,
                picture_url: updatedUserData.picture_url
              }
            }).catch(err => console.error("Error updating match:", err))
          ));
        }
      } catch (matchError) {
        console.error("Error updating matches:", matchError);
        // Don't fail the whole operation if match update fails
      }

      // Re-fetch user from server to ensure state is 100% synced
      const freshlyFetchedUser = await User.me();
      setUser(freshlyFetchedUser); 
      setEditedUser(freshlyFetchedUser);
      
      setIsEditing(false);
      alert("הפרופיל עודכן בהצלחה!");
      
    } catch (error) {
      console.error("Error saving profile:", error);
      if (error.message?.includes('401')) {
        navigate(createPageUrl("Main"), { replace: true });
        return;
      }
      alert("אירעה שגיאה בשמירת הפרופיל.");
    }
    setIsSaving(false);
  };

  const handleLogout = async () => {
    if (window.confirm("האם אתה בטוח שברצונך להתנתק?")) {
      setIsLoggingOut(true);
      try {
        await User.logout();
      } catch (error) {
        console.error("Error logging out:", error);
        setIsLoggingOut(false);
      }
    }
  };

  // Removed: handleTagToggle function

  const handleImageUpload = async (file) => {
    try {
      const result = await UploadFile({ file });
      setEditedUser(prev => ({ ...prev, picture_url: result.file_url }));
    } catch (error) {
      console.error("Error uploading image:", error);
    }
  };

  const handleSelectChange = (name, value) => {
    setEditedUser(prev => ({ ...prev, [name]: value }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedUser(prev => ({ ...prev, [name]: value }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">טוען פרופיל...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6 bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">{error}</h2>
          <p className="text-gray-500 mb-4">מעבר לעמוד הראשי...</p>
          <Button onClick={() => navigate(createPageUrl("Main"))}>חזור לעמוד הראשי</Button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6 bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
        <div className="text-center">
          <UserIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-600 mb-2">לא ניתן לטעון את הפרופיל</h2>
          <Button onClick={loadUser}>נסה שוב</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 p-4">
      <div className="max-w-6xl mx-auto py-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">הפרופיל שלי</h1>
          <p className="text-gray-600">עדכן את המידע שלך כדי למצוא התאמות טובות יותר</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="glass-card border-0 shadow-xl">
              <CardHeader className="pb-6">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <CardTitle className="text-2xl font-bold">פרטים אישיים</CardTitle>
                  {!isEditing ? (
                    <Button onClick={() => setIsEditing(true)} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 w-full sm:w-auto">עריכה</Button>
                  ) : (
                    <div className="flex gap-2 w-full sm:w-auto">
                      <Button variant="outline" onClick={() => { setIsEditing(false); setEditedUser(user); }} className="flex-1 sm:flex-none">ביטול</Button>
                      <Button onClick={handleSave} disabled={isSaving} className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 flex-1 sm:flex-none">
                        <Save className="w-4 h-4 mr-2" />
                        {isSaving ? "שומר..." : "שמירה"}
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-8">
                <div className="text-center">
                  <ProfileImageUpload
                    currentImage={editedUser.picture_url}
                    isEditing={isEditing}
                    onImageUpload={handleImageUpload}
                  />
                  <div className="mt-4">
                    <h3 className="text-xl font-semibold">{getDisplayName(editedUser)}</h3>
                    <p className="text-gray-500 break-words">{editedUser.email}</p>
                    <Badge variant={editedUser.user_type === 'מציע חדר' ? 'default' : 'secondary'} className="mt-2">
                      {editedUser.user_type || 'לא הוגדר'}
                    </Badge>
                  </div>
                </div>
                
                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
                  <div>
                    <Label htmlFor="display_name">שם תצוגה</Label>
                    {isEditing ? (
                      <Input
                        id="display_name"
                        name="display_name"
                        value={editedUser.display_name || ''}
                        onChange={handleChange}
                        className="text-right"
                      />
                    ) : (
                      <p className="p-3 bg-gray-50 rounded-md break-words">{editedUser.display_name || 'לא הוגדר'}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="phone">טלפון</Label>
                    {isEditing ? (
                      <Input
                        id="phone"
                        name="phone"
                        value={editedUser.phone || ''}
                        onChange={handleChange}
                        className="text-right"
                      />
                    ) : (
                      <p className="p-3 bg-gray-50 rounded-md">{editedUser.phone || 'לא הוגדר'}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="birth_date">תאריך לידה</Label>
                    {isEditing ? (
                      <Input
                        id="birth_date"
                        name="birth_date"
                        type="date"
                        value={editedUser.birth_date || ''}
                        onChange={handleChange}
                        className="text-right"
                      />
                    ) : (
                      <p className="p-3 bg-gray-50 rounded-md">{editedUser.birth_date || 'לא הוגדר'}</p>
                    )}
                  </div>

                  <div>
                    <Label>מין</Label>
                    {isEditing ? (
                      <Select value={editedUser.gender || ''} onValueChange={(value) => handleSelectChange('gender', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="בחר מין" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="זכר">זכר</SelectItem>
                          <SelectItem value="נקבה">נקבה</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <p className="p-3 bg-gray-50 rounded-md">{editedUser.gender || 'לא הוגדר'}</p>
                    )}
                  </div>

                  <div>
                    <Label>גיל</Label>
                    <p className="p-3 bg-gray-50 rounded-md">{editedUser.age || calculateAge(editedUser.birth_date) || 'לא ידוע'}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label htmlFor="bio">תיאור אישי</Label>
                  {isEditing ? (
                    <Textarea
                      id="bio"
                      name="bio"
                      value={editedUser.bio || ''}
                      onChange={handleChange}
                      className="text-right"
                      rows={3}
                      placeholder="ספר קצת על עצמך..."
                    />
                  ) : (
                    <p className="p-3 bg-gray-50 rounded-md break-words">{editedUser.bio || 'לא הוגדר'}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
                  <div>
                    <Label htmlFor="institution">מוסד לימודים/עבודה</Label>
                    {isEditing ? (
                      <Input
                        id="institution"
                        name="institution"
                        value={editedUser.institution || ''}
                        onChange={handleChange}
                        className="text-right"
                      />
                    ) : (
                      <p className="p-3 bg-gray-50 rounded-md break-words">{editedUser.institution || 'לא הוגדר'}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="current_location">מיקום נוכחי</Label>
                    {isEditing ? (
                      <Input
                        id="current_location"
                        name="current_location"
                        value={editedUser.current_location || ''}
                        onChange={handleChange}
                        className="text-right"
                      />
                    ) : (
                      <p className="p-3 bg-gray-50 rounded-md break-words">{editedUser.current_location || 'לא הוגדר'}</p>
                    )}
                  </div>
                </div>

                {/* Removed "העדפות אישיות" (Personal Preferences) section */}
                {/* Removed Separator before "העדפות אישיות" */}
                {/* Removed "תגיות אישיות" (Personal Tags) section */}
              </CardContent>
            </Card>

            <Card className="glass-card border-0 shadow-xl mt-6">
                <CardHeader>
                    <CardTitle className="text-xl font-bold">ניהול חשבון</CardTitle>
                </CardHeader>
                <CardContent>
                    <Button variant="destructive" onClick={handleLogout} disabled={isLoggingOut} className="w-full sm:w-auto">
                      <LogOut className="w-4 h-4 ml-2" />
                      {isLoggingOut ? "מתנתק..." : "התנתק"}
                    </Button>
                </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* UserStats and ReviewsList components removed */}
          </div>
        </div>
      </div>
    </div>
  );
}

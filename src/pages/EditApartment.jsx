
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Apartment, User, ApartmentMember } from '@/api/entities';
import { UploadFile } from '@/api/integrations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Save, UploadCloud, Trash, ArrowLeft, Loader2, AlertTriangle } from 'lucide-react';
import { createPageUrl } from '@/utils';
import LocationAutocompleteInput from '../components/shared/LocationAutocompleteInput';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { v4 as uuidv4 } from 'uuid';

const amenitiesOptions = ["מזגן", "מרפסת", "חניה", "מעלית", "מדיח כלים", "מכונת כביסה", "אינטרנט", "ריהוט חלקי", "ריהוט מלא"];
const houseRulesOptions = ["ללא עישון", "ללא בעלי חיים", "מתאים לזוגות", "כשר", "שומרי שבת", "ללא ביקורים מאוחרים"];

export default function EditApartmentPage() {
  const [apartment, setApartment] = useState({
    title: '', description: '', address: '', city: '',
    monthly_rent: '', available_date: '', end_date: '', total_rooms: '', max_roommates: '', bathrooms: '',
    images: [], amenities: [], house_rules: [],
    atmosphere: 'מעורבת', bills_included: false, rental_type: 'טווח ארוך'
  });
  const [currentUser, setCurrentUser] = useState(null);
  const [apartmentId, setApartmentId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const checkPermissions = useCallback(async (userId, aptId) => {
    if (!aptId) return true;
    const memberRecord = await ApartmentMember.filter({ apartment_id: aptId, user_id: userId });
    return memberRecord.length > 0;
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    const init = async () => {
      try {
        const user = await User.me();
        setCurrentUser(user);
        if (id) {
          setApartmentId(id);
          const existingApartment = await Apartment.filter({id});
          if (existingApartment && existingApartment.length > 0) {
            const apt = existingApartment[0];
            setApartment({ 
              ...apt, 
              monthly_rent: apt.monthly_rent?.toString() || '',
              total_rooms: apt.total_rooms?.toString() || '',
              max_roommates: apt.max_roommates?.toString() || '',
              bathrooms: apt.bathrooms?.toString() || '',
              end_date: apt.end_date || ''
            });
            const canEdit = await checkPermissions(user.id, id);
            setHasPermission(canEdit);
          } else {
            setHasPermission(false);
          }
        } else {
          setHasPermission(true);
        }
      } catch (error) {
        console.error("Failed to load user:", error);
      }
      setIsLoading(false);
    };
    init();
  }, [navigate, checkPermissions]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setApartment(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (field, item) => {
    setApartment(prev => {
      const currentItems = prev[field] || [];
      const newItems = currentItems.includes(item) ? currentItems.filter(i => i !== item) : [...currentItems, item];
      return { ...prev, [field]: newItems };
    });
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    setIsSaving(true);
    setError('');
    try {
      const uploadPromises = files.map(file => UploadFile({ file }));
      const results = await Promise.all(uploadPromises);
      const urls = results.map(res => res.file_url);
      setApartment(prev => ({ ...prev, images: [...(prev.images || []), ...urls] }));
    } catch (uploadError) {
      console.error("Image upload failed:", uploadError);
      setError("שגיאה בהעלאת התמונות.");
    }
    setIsSaving(false);
  };

  const removeImage = (index) => {
    setApartment(prev => ({...prev, images: prev.images.filter((_, i) => i !== index)}));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    const requiredFields = ['title', 'city', 'address', 'monthly_rent', 'available_date', 'rental_type', 'max_roommates'];
    for (const field of requiredFields) {
        if (!apartment[field]) {
            setError(`שדה חובה חסר: ${field}`);
            return;
        }
    }
    if (!apartment.images || apartment.images.length === 0) {
        setError("יש להעלות לפחות תמונה אחת.");
        return;
    }
    if (apartment.rental_type === 'סאבלט' && !apartment.end_date) {
        setError("עבור סאבלט, חובה למלא תאריך יציאה.");
        return;
    }

    setIsSaving(true);
    try {
      const dataToSave = {
        ...apartment,
        monthly_rent: parseFloat(apartment.monthly_rent),
        total_rooms: apartment.total_rooms ? parseInt(apartment.total_rooms) : null,
        max_roommates: parseInt(apartment.max_roommates),
        bathrooms: apartment.bathrooms ? parseInt(apartment.bathrooms) : null,
        end_date: apartment.rental_type === 'סאבלט' ? apartment.end_date : null,
      };
      
      delete dataToSave.owner_details;
      delete dataToSave.invitation_code; // Ensure it's not set when updating

      if (apartmentId) {
        await Apartment.update(apartmentId, dataToSave);
      } else {
        dataToSave.manager_id = currentUser.id;
        dataToSave.status = 'פעיל';
        dataToSave.invitation_code = uuidv4(); // Generate a unique invitation code
        const newApartment = await Apartment.create(dataToSave);
        await ApartmentMember.create({
          apartment_id: newApartment.id, user_id: currentUser.id,
          full_name: currentUser.display_name || currentUser.full_name, email: currentUser.email,
          picture_url: currentUser.picture_url, joined_at: new Date().toISOString().split('T')[0]
        });
        if (currentUser.user_type !== 'מציע חדר') {
          await User.updateMyUserData({ user_type: 'מציע חדר' });
        }
      }
      navigate(createPageUrl("MyApartments"));
    } catch (error) {
      console.error("Failed to save apartment:", error);
      setError("שגיאה בשמירת הדירה.");
    }
    setIsSaving(false);
  };

  if (isLoading) return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  if (!hasPermission) {
    return (
      <div dir="rtl" className="flex flex-col items-center justify-center min-h-[80vh] bg-red-50 text-center p-6">
        <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-red-800 mb-2">אין לך הרשאת עריכה</h1>
        <p className="text-red-700">אינך רשאי לערוך את פרטי הדירה הזו.</p>
        <Button onClick={() => navigate(createPageUrl('MyApartments'))} className="mt-6">חזרה לדירות שלי</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50/20 p-6" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <Button variant="outline" onClick={() => navigate(createPageUrl('MyApartments'))} className="mb-4">
          <ArrowLeft className="w-4 h-4 ml-2" />
          חזרה
        </Button>
        <form onSubmit={handleSave}>
          <Card className="glass-card shadow-xl">
            <CardHeader>
              <CardTitle className="text-2xl font-bold gradient-text">
                {apartmentId ? 'עריכת פרטי דירה' : 'יצירת מודעה חדשה'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8 text-right">
              {/* Main Details */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">פרטים כלליים</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div><Label htmlFor="title">כותרת המודעה *</Label><Input id="title" name="title" value={apartment.title} onChange={handleChange} required className="text-right" /></div>
                  <div><Label htmlFor="city">עיר *</Label><LocationAutocompleteInput value={apartment.city} onChange={(val) => setApartment(p => ({...p, city: val}))} /></div>
                </div>
                <div><Label htmlFor="address">כתובת/שכונה *</Label><Input id="address" name="address" value={apartment.address} onChange={handleChange} required className="text-right" /></div>
                <div><Label htmlFor="description">תיאור</Label><Textarea id="description" name="description" value={apartment.description} onChange={handleChange} className="text-right" /></div>
              </div>

              {/* Room & Rent Details */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">מחיר וחדרים</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div><Label htmlFor="monthly_rent">שכ"ד חודשי (₪) *</Label><Input id="monthly_rent" name="monthly_rent" type="number" value={apartment.monthly_rent} onChange={handleChange} required className="text-right" /></div>
                  <div><Label htmlFor="max_roommates">סה"כ שותפים בדירה *</Label><Input id="max_roommates" name="max_roommates" type="number" value={apartment.max_roommates} onChange={handleChange} required className="text-right" placeholder="כולל אותך" /></div>
                  <div><Label htmlFor="total_rooms">סה"כ חדרים</Label><Input id="total_rooms" name="total_rooms" type="number" value={apartment.total_rooms} onChange={handleChange} className="text-right" /></div>
                  <div><Label htmlFor="bathrooms">חדרי רחצה</Label><Input id="bathrooms" name="bathrooms" type="number" value={apartment.bathrooms} onChange={handleChange} className="text-right" /></div>
                </div>
                <div className="flex items-center space-x-2 flex-row-reverse">
                  <Checkbox id="bills_included" checked={apartment.bills_included} onCheckedChange={(checked) => setApartment(p => ({...p, bills_included: checked}))} />
                  <Label htmlFor="bills_included">המחיר כולל חשבונות</Label>
                </div>
              </div>

              {/* Availability */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">זמינות</h3>
                <RadioGroup dir="rtl" value={apartment.rental_type} onValueChange={(v) => setApartment(p => ({...p, rental_type: v}))} className="flex gap-4">
                  <div className="flex items-center space-x-2 space-x-reverse"><RadioGroupItem value="טווח ארוך" id="long_term" /><Label htmlFor="long_term">טווח ארוך</Label></div>
                  <div className="flex items-center space-x-2 space-x-reverse"><RadioGroupItem value="סאבלט" id="sublet" /><Label htmlFor="sublet">סאבלט</Label></div>
                </RadioGroup>
                <div className="grid md:grid-cols-2 gap-4">
                  <div><Label htmlFor="available_date">תאריך כניסה *</Label><Input id="available_date" name="available_date" type="date" value={apartment.available_date} onChange={handleChange} required className="text-right" /></div>
                  {apartment.rental_type === 'סאבלט' && (
                    <div><Label htmlFor="end_date">תאריך יציאה *</Label><Input id="end_date" name="end_date" type="date" value={apartment.end_date} onChange={handleChange} required className="text-right"/></div>
                  )}
                </div>
              </div>

              {/* Images */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg border-b pb-2">תמונות *</h3>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
                  {(apartment.images || []).map((img, i) => (
                    <div key={i} className="relative group"><img src={img} alt={`Apartment image ${i+1}`} className="w-full h-24 object-cover rounded-lg" /><Button type="button" size="icon" variant="destructive" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeImage(i)}><Trash className="h-3 w-3" /></Button></div>
                  ))}
                </div>
                <Label htmlFor="image-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                  <UploadCloud className="w-8 h-8 text-gray-500" /><span className="mt-2 text-sm text-gray-500">לחץ להעלאת תמונות</span>
                  <Input id="image-upload" type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                </Label>
              </div>

              {/* Amenities & Rules */}
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2"><h3 className="font-semibold text-lg border-b pb-2">מה יש בדירה</h3>{amenitiesOptions.map(item => (<div key={item} className="flex items-center flex-row-reverse justify-end gap-2"><Checkbox id={`amenity-${item}`} onCheckedChange={() => handleCheckboxChange('amenities', item)} checked={(apartment.amenities || []).includes(item)} /> <Label htmlFor={`amenity-${item}`}>{item}</Label></div>))}</div>
                <div className="space-y-2"><h3 className="font-semibold text-lg border-b pb-2">חוקי הבית</h3>{houseRulesOptions.map(item => (<div key={item} className="flex items-center flex-row-reverse justify-end gap-2"><Checkbox id={`rule-${item}`} onCheckedChange={() => handleCheckboxChange('house_rules', item)} checked={(apartment.house_rules || []).includes(item)} /> <Label htmlFor={`rule-${item}`}>{item}</Label></div>))}</div>
              </div>
              
              {error && <p className="text-red-500 text-sm text-center pt-4">{error}</p>}

              <div className="flex justify-start pt-4">
                <Button type="submit" size="lg" disabled={isSaving} className="bg-gradient-to-r from-green-500 to-emerald-600">
                  {isSaving ? <Loader2 className="w-5 h-5 ml-2 animate-spin" /> : <Save className="w-5 h-5 ml-2" />}
                  {apartmentId ? 'שמור שינויים' : 'פרסם מודעה'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}

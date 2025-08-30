
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Apartment, ApartmentMember, User, Match } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, UserPlus, Share2, Trash2, Home, Users, Settings, LogOut } from 'lucide-react';
import { createPageUrl } from '@/utils';

export default function ManageApartmentPage() {
  const [apartment, setApartment] = useState(null);
  const [members, setMembers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const apartmentId = new URLSearchParams(location.search).get('id');

  const loadApartmentData = useCallback(async (aptId, userId) => {
    try {
      const aptData = await Apartment.filter({ id: aptId });
      if (aptData.length === 0) throw new Error("Apartment not found");
      
      const apt = aptData[0];
      setApartment(apt);

      const memberData = await ApartmentMember.filter({ apartment_id: aptId, left_at: null });
      setMembers(memberData);

      if (apt.manager_id !== userId) {
        // Non-managers should not be on this page, but as a safeguard:
        // navigate(createPageUrl('MyApartments'));
      }
    } catch (error) {
      console.error("Error loading apartment data:", error);
      navigate(createPageUrl('MyApartments'));
    }
  }, [navigate]);

  useEffect(() => {
    const init = async () => {
      try {
        const user = await User.me();
        setCurrentUser(user);
        await loadApartmentData(apartmentId, user.id);
      } catch (error) {
        console.error("Auth error:", error);
        navigate(createPageUrl('Main'));
      }
      setIsLoading(false);
    };
    init();
  }, [apartmentId, loadApartmentData, navigate]);

  const handleStatusChange = async (newStatus) => {
    if (!apartment) return;
    setIsUpdating(true);
    try {
      await Apartment.update(apartment.id, { status: newStatus });
      setApartment(prev => ({ ...prev, status: newStatus }));
    } catch (error) {
      console.error("Failed to update status:", error);
    }
    setIsUpdating(false);
  };
  
  const handleRemoveMember = async (memberIdToRemove) => {
    if (!window.confirm("האם אתה בטוח שברצונך להסיר את השותף מהדירה?")) return;
    
    setIsUpdating(true);
    try {
        const memberToRemove = members.find(m => m.user_id === memberIdToRemove);
        if(memberToRemove) {
            await ApartmentMember.update(memberToRemove.id, { left_at: new Date().toISOString().split('T')[0] });
            
            // Invalidate related matches
            const matchesToInvalidate = await Match.filter({ apartment_id: apartment.id, seeker_id: memberIdToRemove });
            for (const match of matchesToInvalidate) {
                await Match.update(match.id, { is_mutual: false }); 
            }

            // Update user's type back to seeker
            await User.update(memberIdToRemove, { user_type: 'מחפש דירה' });
            
            setMembers(prev => prev.filter(m => m.user_id !== memberIdToRemove));
        }
    } catch (error) {
        console.error("Failed to remove member:", error);
    }
    setIsUpdating(false);
  };

  const handleLeaveApartment = async () => {
    if (!window.confirm("האם אתה בטוח שברצונך לעזוב את הדירה?")) return;
    
    setIsUpdating(true);
    try {
        const myMembership = members.find(m => m.user_id === currentUser.id);
        if (myMembership) {
            await ApartmentMember.update(myMembership.id, { left_at: new Date().toISOString().split('T')[0] });
            
            await User.updateMyUserData({ user_type: 'מחפש דירה' });
            
            navigate(createPageUrl('MyApartments'), { replace: true });
        }
    } catch (error) {
        console.error("Failed to leave apartment:", error);
    }
    setIsUpdating(false);
  };

  const copyInvitationLink = () => {
    const invitationLink = `${window.location.origin}${createPageUrl(`JoinApartment?id=${apartment.invitation_code}`)}`;
    navigator.clipboard.writeText(invitationLink).then(() => {
      alert("קישור ההזמנה הועתק!");
    });
  };

  const isManager = currentUser && apartment && currentUser.id === apartment.manager_id;
  const canLeave = apartment && currentUser && members.length > 1 && !isManager;

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  if (!apartment) {
    return <div className="text-center p-8">לא נמצאה דירה.</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">{apartment.title}</h1>
        <p className="text-gray-600 mb-8">ניהול הגדרות הדירה והשותפים</p>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {isManager && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Settings className="w-5 h-5"/> הגדרות מודעה</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="status">סטטוס המודעה</Label>
                    <Select value={apartment.status} onValueChange={handleStatusChange} disabled={isUpdating}>
                      <SelectTrigger>
                        <SelectValue placeholder="בחר סטטוס" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="פעיל">פעיל (מוצג בחיפושים)</SelectItem>
                        <SelectItem value="לא פעיל">לא פעיל (מוסתר מחיפושים)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={() => navigate(createPageUrl(`EditApartment?id=${apartment.id}`))}>
                    <Home className="w-4 h-4 ml-2" />
                    ערוך את פרטי הדירה
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5"/> שותפים בדירה ({members.length}/{apartment.max_roommates})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {members.map(member => (
                    <div key={member.id} className="flex items-center justify-between p-3 bg-gray-100 rounded-lg">
                      <div className="flex items-center gap-3">
                        <img src={member.picture_url} alt={member.full_name} className="w-10 h-10 rounded-full object-cover"/>
                        <div>
                          <p className="font-semibold">{member.full_name}</p>
                          <p className="text-sm text-gray-500">{member.user_id === apartment.manager_id ? 'מנהל' : 'שותף'}</p>
                        </div>
                      </div>
                      {isManager && member.user_id !== currentUser.id && (
                        <Button variant="destructive-outline" size="sm" onClick={() => handleRemoveMember(member.user_id)} disabled={isUpdating}>
                          הסר
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Actions */}
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>פעולות מהירות</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {isManager && (
                  <>
                    <Button className="w-full" onClick={copyInvitationLink}>
                      <Share2 className="w-4 h-4 ml-2"/> העתק קישור הזמנה
                    </Button>
                    <Input type="text" readOnly value={apartment.invitation_code} className="text-center" />
                  </>
                )}
                {canLeave && (
                  <Button variant="outline" className="w-full" onClick={handleLeaveApartment} disabled={isUpdating}>
                    <LogOut className="w-4 h-4 ml-2"/> עזוב את הדירה
                  </Button>
                )}
                {isManager && (
                   <Button variant="destructive" className="w-full" disabled={isUpdating}>
                     <Trash2 className="w-4 h-4 ml-2"/> מחק דירה
                   </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Apartment, ApartmentMember, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, CheckCircle, XCircle, Home, User as UserIcon } from 'lucide-react';
import { createPageUrl } from '@/utils';

export default function JoinApartmentPage() {
  const [apartment, setApartment] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [joinStatus, setJoinStatus] = useState('idle'); // idle, joining, success, error
  const location = useLocation();
  const navigate = useNavigate();

  const invitationCode = new URLSearchParams(location.search).get('id');

  const loadData = useCallback(async (code) => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      const aptData = await Apartment.filter({ invitation_code: code });
      if (aptData.length === 0) {
        setError('קישור הזמנה לא תקין או שפג תוקפו.');
        return;
      }
      const apt = aptData[0];
      setApartment(apt);

      const members = await ApartmentMember.filter({ apartment_id: apt.id, left_at: null });
      if (members.length >= apt.max_roommates) {
        setError('הדירה כבר מלאה.');
      }
      
      const isAlreadyMember = members.some(m => m.user_id === user.id);
      if(isAlreadyMember) {
          setError('אתה כבר חבר בדירה זו.');
      }

    } catch (e) {
      console.error("Error loading data:", e);
      setError('אירעה שגיאה בטעינת פרטי ההזמנה.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!invitationCode) {
      navigate(createPageUrl('Home'));
    } else {
      loadData(invitationCode);
    }
  }, [invitationCode, navigate, loadData]);

  const handleJoin = async () => {
    if (!apartment || !currentUser || error) return;
    setJoinStatus('joining');
    try {
      await ApartmentMember.create({
        apartment_id: apartment.id,
        user_id: currentUser.id,
        full_name: currentUser.display_name || currentUser.full_name,
        email: currentUser.email,
        picture_url: currentUser.picture_url,
        joined_at: new Date().toISOString().split('T')[0],
      });
      
      if (currentUser.user_type !== 'מציע חדר') {
          await User.updateMyUserData({ user_type: 'מציע חדר' });
      }

      setJoinStatus('success');
      setTimeout(() => navigate(createPageUrl(`MyApartments`)), 2000);
    } catch (e) {
      console.error("Failed to join apartment:", e);
      setError('ההצטרפות נכשלה. נסה שוב מאוחר יותר.');
      setJoinStatus('error');
    }
  };

  const renderStatus = () => {
    if (isLoading) {
      return (
        <div className="text-center space-y-4">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-blue-500" />
          <p>טוען פרטי הזמנה...</p>
        </div>
      );
    }

    if (error) {
       return (
        <div className="text-center space-y-4">
          <XCircle className="mx-auto h-12 w-12 text-red-500" />
          <p className="font-semibold text-lg">{error}</p>
          <Button onClick={() => navigate(createPageUrl('Home'))}>חזרה לעמוד הבית</Button>
        </div>
      );
    }

    if (joinStatus === 'success') {
      return (
        <div className="text-center space-y-4">
          <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
          <p className="font-semibold text-lg">הצטרפת בהצלחה לדירה!</p>
          <p>מיד תועבר לעמוד הדירות שלי...</p>
        </div>
      );
    }
    
    if (!apartment) return null;

    return (
        <>
            <CardHeader>
                <CardTitle>הצטרפות לדירה</CardTitle>
                <CardDescription>הוזמנת להצטרף לדירה "{apartment.title}"</CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-6">
                <Home className="mx-auto h-16 w-16 text-blue-400"/>
                <p>האם ברצונך לאשר את ההצטרפות?</p>
                <Button onClick={handleJoin} disabled={joinStatus === 'joining'} className="w-full">
                    {joinStatus === 'joining' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserIcon className="mr-2 h-4 w-4" />}
                    כן, אני רוצה להצטרף!
                </Button>
            </CardContent>
        </>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md shadow-lg">
        {renderStatus()}
      </Card>
    </div>
  );
}
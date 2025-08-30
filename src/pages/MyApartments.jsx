import React, { useState, useEffect, useCallback } from "react";
import { User, Apartment, ApartmentMember } from "@/api/entities";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { PlusCircle, Building2 } from "lucide-react";
import ApartmentCard from "../components/my-apartments/ApartmentCard";
import { Loader2 } from "lucide-react";


export default function MyApartmentsPage() {
  const [user, setUser] = useState(null);
  const [myApartments, setMyApartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const loadUserApartments = useCallback(async (userId) => {
    try {
      // Find all active memberships for the user. This is now the single source of truth.
      const userMemberships = await ApartmentMember.filter({ user_id: userId });
      const activeApartmentIds = userMemberships
          .filter(m => !m.left_at) // Filter out memberships where the user has left
          .map(m => m.apartment_id);

      if (activeApartmentIds.length > 0) {
        // Fetch details for all apartments the user is a member of
        const apartmentsData = await Apartment.filter({ id: { $in: activeApartmentIds } });
        setMyApartments(apartmentsData.filter(Boolean)); // Filter out any nulls just in case
      } else {
        setMyApartments([]);
      }
    } catch (error) {
      console.error("Error loading user apartments:", error);
      setMyApartments([]);
    }
  }, []);
  
  const initializePage = useCallback(async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      await loadUserApartments(currentUser.id);
    } catch (error) {
      console.error("Authentication error in MyApartments:", error);
      navigate(createPageUrl("Main"), { replace: true });
    }
    setIsLoading(false);
  }, [loadUserApartments, navigate]);

  useEffect(() => {
    initializePage();
  }, [initializePage]);

  const handleEdit = (apartmentId) => {
    navigate(createPageUrl(`EditApartment?id=${apartmentId}`));
  };

  const handleManage = (apartmentId) => {
    navigate(createPageUrl(`ManageApartment?id=${apartmentId}`));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <Loader2 className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  const canAddApartment = myApartments.length === 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50/20 p-6" dir="rtl">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="text-center md:text-right">
            <h1 className="text-3xl font-bold gradient-text mb-2">הדירות שלי</h1>
            <p className="text-gray-600">כל הדירות שאתה חבר או מנהל</p>
          </div>
          {canAddApartment && (
            <div className="flex gap-4">
              <Link to={createPageUrl("EditApartment")}>
                <Button size="lg" className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl transition-transform hover:scale-105">
                  <PlusCircle className="w-5 h-5 ml-2" />
                  פרסם דירה חדשה
                </Button>
              </Link>
            </div>
          )}
        </header>

        {myApartments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myApartments.map(apt => (
              <ApartmentCard
                key={apt.id}
                apartment={apt}
                onEdit={() => handleEdit(apt.id)}
                onManage={() => handleManage(apt.id)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[50vh] bg-white/50 rounded-2xl shadow-sm p-8">
            <Building2 className="w-16 h-16 text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">אין לך דירות עדיין</h2>
            <p className="text-gray-500 mb-6">פרסם דירה ראשונה או חכה שמישהו יזמין אותך לדירה.</p>
            <Link to={createPageUrl("EditApartment")}>
              <Button>פרסם דירה ראשונה</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
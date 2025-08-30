import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Navigate, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import LoginPrompt from '../components/onboarding/LoginPrompt';
import BasicInfoStep from '../components/onboarding/BasicInfoStep';
import ProfileSetup from '../components/onboarding/ProfileSetup';
import UserTypeStep from '../components/onboarding/UserTypeStep';

export default function OnboardingPage() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [userTypeChoice, setUserTypeChoice] = useState('מחפש דירה');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        if (currentUser.onboarding_completed) {
          navigate(createPageUrl('Home'), { replace: true });
        }
      } catch (error) {
        // Not logged in
      } finally {
        setIsLoading(false);
      }
    };
    fetchUser();
  }, [navigate]);

  const handleLogin = async () => {
    try {
      await User.login();
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleUserTypeSubmit = (data) => {
    setUserTypeChoice(data.user_type);
    setStep(1);
  };

  const handleBasicInfoSubmit = async (data) => {
    setIsLoading(true);
    try {
      const dataToUpdate = {
        ...data,
        age: parseInt(data.age, 10),
        user_type: userTypeChoice
      };
      await User.updateMyUserData(dataToUpdate);
      const updatedUser = { ...user, ...dataToUpdate };
      setUser(updatedUser);
      
      if (userTypeChoice === 'מציע חדר') {
        // Complete onboarding and go directly to create apartment
        await User.updateMyUserData({ onboarding_completed: true });
        // Use navigate with replace to ensure correct history stack
        navigate(createPageUrl('EditApartment'), { replace: true }); 
      } else {
        // Continue to profile setup for seekers
        setStep(2);
      }
    } catch (error) {
      console.error("Failed to update basic info:", error);
    }
    setIsLoading(false);
  };
  
  const handleProfileSubmit = async (profileData) => {
    setIsLoading(true);
    try {
      await User.updateMyUserData({ ...profileData, onboarding_completed: true });
      navigate(createPageUrl('Home'), { replace: true });
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginPrompt onLogin={handleLogin} />;
  }

  const renderStep = () => {
    switch(step) {
      case 0:
        return <UserTypeStep onSubmit={handleUserTypeSubmit} initialUserType={userTypeChoice} />;
      case 1:
        return <BasicInfoStep onSubmit={handleBasicInfoSubmit} user={user} />;
      case 2:
        return (
          <ProfileSetup
            initialData={user}
            onComplete={handleProfileSubmit}
            onPrevious={() => setStep(1)}
            isCompleting={isLoading}
          />
        );
      default:
        // Default navigation for safety
        return <Navigate to={createPageUrl("Home")} replace />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-100 flex flex-col items-center justify-center p-4">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-lg"
        >
          {renderStep()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
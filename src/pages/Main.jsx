import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { Navigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import OnboardingPage from "./Onboarding";

export default function MainPage() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await User.me();
        console.log("Current user in Main:", currentUser);
        setUser(currentUser);
        
        // Check if user needs onboarding - be more explicit about conditions
        const needsOnboarding = !currentUser.onboarding_completed || 
                               !currentUser.age || 
                               !currentUser.phone || 
                               !currentUser.user_type;
        
        console.log("Needs onboarding:", needsOnboarding);
        setShouldShowOnboarding(needsOnboarding);
        
      } catch (error) {
        console.log("User not logged in, showing onboarding");
        // User not logged in - show onboarding (which will show login prompt)
        setUser(null);
        setShouldShowOnboarding(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Show onboarding if user is not logged in OR needs to complete onboarding
  if (!user || shouldShowOnboarding) {
    return <OnboardingPage />;
  }

  // User is fully set up, redirect to Home
  return <Navigate to={createPageUrl("Home")} replace />;
}
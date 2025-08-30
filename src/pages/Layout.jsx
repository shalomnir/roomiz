

import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, User, MessageCircle, Building2, Search, Heart } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const navigationItems = [
  {
    title: "עמוד הבית", // Changed from "גלייה" to "עמוד הבית"
    url: createPageUrl("Home"),
    icon: Home,
    description: "מצא התאמות חדשות"
  },
  {
    title: "לייקים",
    url: createPageUrl("Likes"),
    icon: Heart,
    description: "מי עשה לך לייק"
  },
  {
    title: "הודעות",
    url: createPageUrl("Messages"), 
    icon: MessageCircle,
    description: "שיחות פעילות"
  },
  {
    title: "הדירות שלי",
    url: createPageUrl("MyApartments"),
    icon: Building2,
    description: "נהל מודעות"
  },
  {
    title: "פרופיל",
    url: createPageUrl("Profile"),
    icon: User,
    description: "הגדרות אישיות"
  },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  
  // Check if current page is onboarding/main (signup flow)
  const isOnboardingFlow = currentPageName === "Onboarding" || 
                          currentPageName === "Main" ||
                          location.pathname.includes("onboarding") ||
                          location.pathname === createPageUrl("Main");

  // If in onboarding flow, don't show navigation
  if (isOnboardingFlow) {
    return (
      <div dir="rtl" className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
        <style>
          {`
            :root {
              --primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              --accent-color: #667eea;
              --text-primary: #1a202c;
              --text-secondary: #4a5568;
              --bg-card: rgba(255, 255, 255, 0.8);
              --border-soft: rgba(255, 255, 255, 0.2);
            }
            
            .glass-card {
              backdrop-filter: blur(10px);
              background: var(--bg-card);
              border: 1px solid var(--border-soft);
            }
            
            .gradient-text {
              background: var(--primary-gradient);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
              background-clip: text;
            }
          `}
        </style>
        {children}
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div dir="rtl" className="min-h-screen flex flex-row-reverse w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
        <style>
          {`
            :root {
              --primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              --accent-color: #667eea;
              --text-primary: #1a202c;
              --text-secondary: #4a5568;
              --bg-card: rgba(255, 255, 255, 0.8);
              --border-soft: rgba(255, 255, 255, 0.2);
            }
            
            .glass-card {
              backdrop-filter: blur(10px);
              background: var(--bg-card);
              border: 1px solid var(--border-soft);
            }
            
            .gradient-text {
              background: var(--primary-gradient);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
              background-clip: text;
            }
            body.chat-open .mobile-nav {
                display: none !important;
            }
            body.chat-open .mobile-header {
                display: none !important;
            }
            body.modal-open {
              overflow: hidden;
            }
          `}
        </style>

        {/* Desktop Sidebar (now on the right) */}
        <Sidebar className="border-none bg-white/80 backdrop-blur-xl hidden md:flex">
          <SidebarHeader className="border-b border-gray-100 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-xl gradient-text">ROOMIZ</h2>
                <p className="text-sm text-gray-500">Belong Where You Live</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-4">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-2">
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`h-12 rounded-xl transition-all duration-300 hover:scale-105 ${
                          location.pathname === item.url 
                            ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg' 
                            : 'hover:bg-white/80 hover:shadow-md'
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-4 px-4 py-3">
                          <item.icon className="w-5 h-5" />
                          <div className="text-right">
                            <div className="font-semibold">{item.title}</div>
                            <div className="text-xs opacity-70">{item.description}</div>
                          </div>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 flex flex-col pb-20 md:pb-0"> {/* Added bottom padding for mobile */}
          {/* Mobile Header */}
          <header className="mobile-header md:hidden bg-white/90 backdrop-blur-xl border-b border-gray-100 px-4 py-3 sticky top-0 z-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                    <Home className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-bold gradient-text">ROOMIZ</span>
                </div>
              </div>
               <SidebarTrigger className="p-2 hover:bg-gray-100 rounded-xl transition-colors" />
            </div>
          </header>

          {/* Main Content */}
          <div className="flex-1 overflow-auto">
            {children}
          </div>

          {/* Mobile Bottom Navigation - Panel Style */}
          <nav className="mobile-nav md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-gray-200/50">
            <div className="flex justify-around items-center h-16">
              {navigationItems.map((item) => (
                <Link
                  key={item.title}
                  to={item.url}
                  className={`relative flex flex-col items-center justify-center w-full h-full transition-colors duration-200 ${
                    location.pathname === item.url
                      ? 'text-blue-600'
                      : 'text-gray-500 hover:text-blue-600'
                  }`}
                >
                  {location.pathname === item.url && (
                    <div className="absolute top-0 h-1 w-10 bg-blue-600 rounded-b-full" />
                  )}
                  <item.icon className="w-6 h-6 mb-1" />
                  <span className="text-xs font-medium">{item.title}</span>
                </Link>
              ))}
            </div>
          </nav>
        </main>
      </div>
    </SidebarProvider>
  );
}


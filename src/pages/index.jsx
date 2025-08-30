import Layout from "./Layout.jsx";

import Home from "./Home";

import Profile from "./Profile";

import Messages from "./Messages";

import MyApartments from "./MyApartments";

import Search from "./Search";

import EditApartment from "./EditApartment";

import Main from "./Main";

import ManageApartment from "./ManageApartment";

import JoinApartment from "./JoinApartment";

import Onboarding from "./Onboarding";

import Likes from "./Likes";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Home: Home,
    
    Profile: Profile,
    
    Messages: Messages,
    
    MyApartments: MyApartments,
    
    Search: Search,
    
    EditApartment: EditApartment,
    
    Main: Main,
    
    ManageApartment: ManageApartment,
    
    JoinApartment: JoinApartment,
    
    Onboarding: Onboarding,
    
    Likes: Likes,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Home />} />
                
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Profile" element={<Profile />} />
                
                <Route path="/Messages" element={<Messages />} />
                
                <Route path="/MyApartments" element={<MyApartments />} />
                
                <Route path="/Search" element={<Search />} />
                
                <Route path="/EditApartment" element={<EditApartment />} />
                
                <Route path="/Main" element={<Main />} />
                
                <Route path="/ManageApartment" element={<ManageApartment />} />
                
                <Route path="/JoinApartment" element={<JoinApartment />} />
                
                <Route path="/Onboarding" element={<Onboarding />} />
                
                <Route path="/Likes" element={<Likes />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}
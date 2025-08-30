import React, { useRef } from "react";
import { Camera, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProfileImageUpload({ currentImage, isEditing, onImageUpload }) {
  const fileInputRef = useRef(null);

  const handleImageClick = () => {
    if (isEditing) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  return (
    <div className="relative">
      <div 
        className={`w-32 h-32 mx-auto rounded-full overflow-hidden border-4 border-white shadow-lg ${
          isEditing ? 'cursor-pointer hover:opacity-80' : ''
        }`}
        onClick={handleImageClick}
      >
        {currentImage ? (
          <img
            src={currentImage}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center">
            <User className="w-16 h-16 text-white" />
          </div>
        )}
      </div>
      
      {isEditing && (
        <Button
          type="button"
          size="icon"
          className="absolute bottom-0 right-0 rounded-full bg-blue-500 hover:bg-blue-600 shadow-lg"
          onClick={() => fileInputRef.current?.click()}
        >
          <Camera className="w-4 h-4" />
        </Button>
      )}
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
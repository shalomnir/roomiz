
import React, { useState } from 'react';
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const israeliLocations = [
  "תל אביב-יפו", "ירושלים", "חיפה", "ראשון לציון", "פתח תקווה", "אשדוד", "נתניה", "בני ברק", "באר שבע", "חולון", "רמת גן", "אשקלון", "רחובות", "בת ים", "הרצליה", "כפר סבא", "חדרה", "מודיעין-מכבים-רעות", "לוד", "רעננה", "רמלה", "הוד השרון", "גבעתיים", "קריית אתא", "קריית גת", "נהריה", "עפולה", "אילת", "עכו", "טבריה", "צפת", "דימונה", "שדרות", "אופקים", "נתיבות", "יבנה", "אור יהודה", "קריית שמונה", "נס ציונה", "יהוד-מונוסון", "טירת כרמל", "כרמיאל", "מגדל העמק", "מעלה אדומים", "אריאל"
];

const locations = israeliLocations.map(location => ({
  value: location.toLowerCase(),
  label: location,
}));

export default function LocationAutocompleteInput({ value, onChange, placeholder = "בחר מיקום..." }) {
  const [open, setOpen] = useState(false);

  const handleSelect = (currentValue) => {
    const newValue = currentValue === value ? "" : currentValue;
    onChange(newValue);
    setOpen(false);
  };
  
  const currentLabel = locations.find(location => location.value === value?.toLowerCase())?.label || value || placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          <span className="truncate">{currentLabel}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" dir="rtl">
        <Command>
          <CommandInput 
            placeholder="חפש עיר..." 
            onValueChange={(search) => {
                if(!locations.some(l => l.value === search.toLowerCase())) {
                    onChange(search); // Allow free text input
                }
            }}
          />
          <CommandEmpty>לא נמצאה עיר.</CommandEmpty>
          <ScrollArea className="h-48">
            <CommandGroup>
              {locations.map((location) => (
                <CommandItem
                  key={location.value}
                  value={location.label}
                  onSelect={(currentLabel) => {
                    const selectedValue = locations.find(l => l.label === currentLabel)?.value || currentLabel;
                    handleSelect(selectedValue);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value?.toLowerCase() === location.value ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {location.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </ScrollArea>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

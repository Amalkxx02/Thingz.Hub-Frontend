import React, { useState, useEffect } from "react";
import { SectionHeader } from "../SectionHeader";

const ThingsManager = () => {
  const [showForm, setShowForm] = useState(false);

    const [things, setThings] = useState(() => {
      const saved = localStorage.getItem("things");
      return saved ? JSON.parse(saved) : [];
    });
  
    const loadThings = async () => {
      try {
        // const thingsData = await apiThing.getThings();
        // setThings(thingsData);
        // localStorage.setItem("things", JSON.stringify(thingsData));
      } catch (error) {
        console.error("Failed to fetch user devices", error);
        setThings([])
      } finally {
      }
    };
    
    useEffect(() => {
      loadThings();
    }, []);

  return (
    <div className="space-y-4">
      <SectionHeader title="Things" count={things.length} />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {things.length === 0 ? (
          <div className={`col-span-full h-56 flex flex-col items-center justify-center border border-dashed border-neutral-800 rounded-xl`}>
            <div className="mb-3 text-neutral-700">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
              </svg>
            </div>
            <p className="text-sm text-neutral-600 font-medium">No things found</p>
            <p className="text-xs text-neutral-700 mt-1">Register devices to start seeing things</p>
          </div>
        ) : (
          <p>We will map through your things here!</p>
        )}
      </div>
    </div>
  );
};

export default ThingsManager;

import React, { useState } from "react";
import { SectionHeader } from "./SectionHeader";

const HomeManager = () => {
  const [cards, setCards] = useState([]);

  return (
    <div className="space-y-4">
      <SectionHeader title="Overview" count={cards.length} />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {cards.length === 0 ? (
          <div className={`col-span-full h-56 flex flex-col items-center justify-center border border-dashed border-neutral-800 rounded-xl`}>
            <div className="mb-3 text-neutral-700">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <p className="text-sm text-neutral-600 font-medium">No telemetry cards</p>
            <p className="text-xs text-neutral-700 mt-1">Data will appear here once devices are active</p>
          </div>
        ) : (
          <p>We will map through your things here!</p>
        )}
      </div>
    </div>
  );
};

export default HomeManager;

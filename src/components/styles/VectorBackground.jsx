import React from 'react';

// Clean subtle background — no distracting random lines
export const VectorBackground = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Radial glow: top-left accent */}
      <div
        className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)',
        }}
      />
      {/* Radial glow: bottom-right accent */}
      <div
        className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(16,185,129,0.04) 0%, transparent 70%)',
        }}
      />
    </div>
  );
};

'use client';

import React from 'react';

export const AmbientBackdrop: React.FC = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
    <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-vibe-violet/20 blur-[128px]" />
    <div className="absolute top-1/2 -right-40 w-96 h-96 rounded-full bg-vibe-rose/15 blur-[128px]" />
    <div className="absolute -bottom-40 left-1/3 w-96 h-96 rounded-full bg-vibe-cyan/15 blur-[128px]" />
    <div className="absolute top-1/4 left-1/2 w-64 h-64 rounded-full bg-vibe-amber/10 blur-[100px]" />
  </div>
);

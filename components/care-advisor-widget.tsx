'use client';

import { useState } from 'react';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CareAdvisorDrawer } from './care-advisor-drawer';

export function CareAdvisorWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-healthcare-teal to-healthcare-teal-dark hover:shadow-lg hover:scale-105 text-white px-4 py-3 rounded-full font-semibold transition-all duration-200 shadow-md hover:shadow-xl"
          aria-label="Open care advisor chat"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="hidden sm:inline text-sm">Need Help Finding Care?</span>
        </button>
      </div>

      {/* Drawer */}
      <CareAdvisorDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

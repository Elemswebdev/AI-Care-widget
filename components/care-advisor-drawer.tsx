'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { CareAssessment } from './care-assessment';

interface CareAdvisorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CareAdvisorDrawer({ isOpen, onClose }: CareAdvisorDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className="fixed right-0 top-0 bottom-0 w-full max-w-96 bg-white shadow-2xl z-50 flex flex-col overflow-hidden md:max-w-md"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-healthcare-teal to-healthcare-teal-dark text-white px-6 py-4 flex items-start justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold">PrimeCare AI</h2>
            <p className="text-sm text-healthcare-teal-light opacity-90">
              Find the right care for you
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-healthcare-teal-dark rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <CareAssessment />
      </div>
    </>
  );
}

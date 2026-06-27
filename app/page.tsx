'use client';

import { CareAdvisorWidget } from '@/components/care-advisor-widget';

export default function Page() {
  return (
    <>
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-healthcare-stone-light via-white to-healthcare-stone-light px-6 text-healthcare-text">
        <div className="flex w-full max-w-md flex-col items-start gap-8">
          <div className="inline-flex items-center gap-3 bg-healthcare-teal/10 px-4 py-2 rounded-full">
            <span className="text-2xl">💙</span>
            <span className="text-sm font-semibold text-healthcare-teal">PrimeCare</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-balance text-3xl font-bold tracking-tight text-healthcare-text">
              Finding the Right Care Made Simple
            </h1>
            <p className="text-pretty text-base leading-relaxed text-healthcare-text-muted">
              Our AI Care Advisor is here to help you understand your care options and find the perfect care home solution tailored to your needs.
            </p>
          </div>

          <div className="w-full pt-4 space-y-3">
            <div className="flex items-start gap-3 p-4 bg-white rounded-lg border border-healthcare-stone">
              <span className="text-xl flex-shrink-0">🏥</span>
              <div>
                <h3 className="font-semibold text-healthcare-text text-sm">Expert Guidance</h3>
                <p className="text-xs text-healthcare-text-muted mt-1">Understand nursing, residential, and dementia care</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-white rounded-lg border border-healthcare-stone">
              <span className="text-xl flex-shrink-0">📍</span>
              <div>
                <h3 className="font-semibold text-healthcare-text text-sm">Find Nearby Care Homes</h3>
                <p className="text-xs text-healthcare-text-muted mt-1">Browse local options and compare costs</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-white rounded-lg border border-healthcare-stone">
              <span className="text-xl flex-shrink-0">🛡️</span>
              <div>
                <h3 className="font-semibold text-healthcare-text text-sm">Your Privacy First</h3>
                <p className="text-xs text-healthcare-text-muted mt-1">We never share your personal information</p>
              </div>
            </div>
          </div>

          <button className="w-full bg-gradient-to-r from-healthcare-teal to-healthcare-teal-dark hover:shadow-lg hover:scale-105 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200">
            Get Started Now
          </button>
        </div>
      </main>

      {/* Care Advisor Widget */}
      <CareAdvisorWidget />
    </>
  );
}

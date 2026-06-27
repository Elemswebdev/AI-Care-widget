'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AssessmentData {
  whoNeedsCare: string;
  careType: string;
  timeline: string;
  location: string;
  budget: string;
}

const CARE_TYPES: { [key: string]: string } = {
  'Residential Care': 'Residential care homes provide safe environments with accommodation and personal care',
  'Nursing Care': 'Nursing care provides medical support with trained nurses on-site',
  'Dementia Care': 'Specialized dementia care with trained staff in secure environments',
  'Respite Care': 'Temporary short-term care for breaks in care routines',
};

export function CareAssessment() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<AssessmentData>({
    whoNeedsCare: '',
    careType: '',
    timeline: '',
    location: '',
    budget: '',
  });
  const [recommendation, setRecommendation] = useState<string>('');
  const [explanation, setExplanation] = useState<string>('');
  const [nextSteps, setNextSteps] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    } else {
      generateRecommendation();
    }
  };

  const handlePrevious = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleReset = () => {
    setStep(1);
    setData({
      whoNeedsCare: '',
      careType: '',
      timeline: '',
      location: '',
      budget: '',
    });
    setRecommendation('');
  };

  const generateRecommendation = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/care-advisor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          age: 65, // Default age, can be enhanced in future
          careType: data.careType,
          urgency: data.timeline,
          location: data.location,
          budget: data.budget,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get recommendation');
      }

      const result = await response.json();
      setRecommendation(result.recommendation);
      setExplanation(result.explanation || '');
      setNextSteps(result.nextSteps);
    } catch (error) {
      console.error('[v0] Error fetching recommendation:', error);
      // Fallback to local recommendation
      const recommendations: { [key: string]: string } = {
        Residential: `Residential Care in ${data.location} is recommended based on your needs.`,
        Nursing: `Nursing Care in ${data.location} is recommended based on your needs.`,
        Dementia: `Dementia Care in ${data.location} is recommended based on your needs.`,
        Respite: `Respite Care in ${data.location} is recommended based on your needs.`,
        'Not Sure': `Residential Care in ${data.location} is recommended to explore.`,
      };
      const fallbackExplanations: { [key: string]: string } = {
        Residential: 'Residential care provides a safe environment with accommodation and personal care support, including community activities and tailored support services.',
        Nursing: 'Nursing care offers medical support with trained nurses on-site for specialized care needs and health management.',
        Dementia: 'Dementia care provides specialized secure environments with trained staff experienced in dementia support and therapeutic activities.',
        Respite: 'Respite care offers temporary short-term care, perfect for breaks in care routines while maintaining continuity of support.',
        'Not Sure': 'Residential care is a good starting point to explore while you understand your care needs better.',
      };
      setRecommendation(
        recommendations[data.careType] || `Care in ${data.location} is recommended.`
      );
      setExplanation(
        fallbackExplanations[data.careType] || 'We recommend exploring available care options in your area.'
      );
      setNextSteps([
        'Speak with one of our care advisors for personalized guidance',
        'Schedule viewings at care homes in your area',
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const isStepComplete = (s: number): boolean => {
    switch (s) {
      case 1:
        return !!data.whoNeedsCare;
      case 2:
        return !!data.careType;
      case 3:
        return !!data.timeline;
      case 4:
        return !!data.location;
      case 5:
        return !!data.budget;
      default:
        return false;
    }
  };

  const canProceed = isStepComplete(step);

  return (
    <div className="w-full h-full flex flex-col">
      {/* Progress Bar */}
      <div className="px-6 pt-4 pb-2 shrink-0">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-healthcare-text">
            Step {step} of 5
          </h3>
          <span className="text-xs text-healthcare-text-muted">
            {Math.round((step / 5) * 100)}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-healthcare-stone rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-healthcare-teal to-healthcare-teal-dark"
            initial={{ width: '0%' }}
            animate={{ width: `${(step / 5) * 100}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 min-h-0 pb-4">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-lg font-semibold text-healthcare-text mb-4">
                Who needs care?
              </h2>
              <div className="space-y-3">
                {['Parent', 'Spouse', 'Relative', 'Myself'].map((option) => (
                  <button
                    key={option}
                    onClick={() => setData({ ...data, whoNeedsCare: option })}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      data.whoNeedsCare === option
                        ? 'border-healthcare-teal bg-healthcare-teal-light'
                        : 'border-healthcare-stone bg-white hover:border-healthcare-teal-light'
                    }`}
                  >
                    <span className="font-medium text-healthcare-text">
                      {option}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-lg font-semibold text-healthcare-text mb-4">
                What type of support is needed?
              </h2>
              <div className="space-y-3">
                {['Residential Care', 'Nursing Care', 'Dementia Care', 'Respite Care', 'Not Sure'].map((option) => (
                  <button
                    key={option}
                    onClick={() => setData({ ...data, careType: option })}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      data.careType === option
                        ? 'border-healthcare-teal bg-healthcare-teal-light'
                        : 'border-healthcare-stone bg-white hover:border-healthcare-teal-light'
                    }`}
                  >
                    <div className="font-medium text-healthcare-text">
                      {option}
                    </div>
                    <p className="text-xs text-healthcare-text-muted mt-1">
                      {CARE_TYPES[option]}
                    </p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-lg font-semibold text-healthcare-text mb-4">
                When is care needed?
              </h2>
              <div className="space-y-3">
                {['Immediately', 'Within 1 Month', 'Within 3 Months', 'Exploring Options'].map((option) => (
                  <button
                    key={option}
                    onClick={() => setData({ ...data, timeline: option })}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      data.timeline === option
                        ? 'border-healthcare-teal bg-healthcare-teal-light'
                        : 'border-healthcare-stone bg-white hover:border-healthcare-teal-light'
                    }`}
                  >
                    <span className="font-medium text-healthcare-text">
                      {option}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-lg font-semibold text-healthcare-text mb-4">
                What's your location?
              </h2>
              <p className="text-sm text-healthcare-text-muted mb-4">
                Enter your postcode or town to find care homes near you
              </p>
              <input
                type="text"
                placeholder="e.g. SW1A 1AA or London"
                value={data.location}
                onChange={(e) =>
                  setData({ ...data, location: e.target.value })
                }
                className="w-full px-4 py-3 border-2 border-healthcare-stone rounded-lg focus:outline-none focus:border-healthcare-teal placeholder-healthcare-text-muted text-healthcare-text"
              />
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="text-lg font-semibold text-healthcare-text mb-4">
                What's your budget range?
              </h2>
              <div className="space-y-3">
                {[
                  'Under £1,000/month',
                  '£1,000 - £2,000/month',
                  '£2,000 - £3,500/month',
                  '£3,500+/month',
                  'Not sure',
                ].map((option) => (
                  <button
                    key={option}
                    onClick={() => setData({ ...data, budget: option })}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                      data.budget === option
                        ? 'border-healthcare-teal bg-healthcare-teal-light'
                        : 'border-healthcare-stone bg-white hover:border-healthcare-teal-light'
                    }`}
                  >
                    <span className="font-medium text-healthcare-text">
                      {option}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {recommendation && (
            <motion.div
              key="recommendation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <div className="mb-4">
                <div className="inline-block p-4 bg-gradient-to-br from-healthcare-teal-light to-healthcare-stone rounded-full mb-4">
                  <div className="text-3xl">✓</div>
                </div>
              </div>
              <h2 className="text-xl font-semibold text-healthcare-text mb-2">
                We recommend:
              </h2>
              <p className="text-2xl font-bold text-healthcare-teal mb-6">
                {data.careType}
              </p>
              <p className="text-sm text-healthcare-text-muted mb-6">
                {recommendation}
              </p>
              {explanation && (
                <p className="text-sm text-healthcare-text mb-6 leading-relaxed">
                  {explanation}
                </p>
              )}
              <div className="bg-healthcare-stone rounded-lg p-4 mb-6 text-left">
                <p className="text-sm text-healthcare-text">
                  <span className="font-semibold">Person:</span> {data.whoNeedsCare}
                </p>
                <p className="text-sm text-healthcare-text mt-2">
                  <span className="font-semibold">Timeline:</span> {data.timeline}
                </p>
                <p className="text-sm text-healthcare-text mt-2">
                  <span className="font-semibold">Location:</span> {data.location}
                </p>
                <p className="text-sm text-healthcare-text mt-2">
                  <span className="font-semibold">Budget:</span> {data.budget}
                </p>
              </div>

              {nextSteps.length > 0 && (
                <div className="bg-white border border-healthcare-stone rounded-lg p-4 text-left">
                  <h3 className="font-semibold text-healthcare-text mb-3">
                    Next Steps:
                  </h3>
                  <ul className="space-y-2">
                    {nextSteps.map((step, index) => (
                      <li
                        key={index}
                        className="flex items-start text-sm text-healthcare-text"
                      >
                        <span className="mr-3 text-healthcare-teal font-bold">
                          {index + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="border-t border-healthcare-stone px-6 py-4 space-y-3 shrink-0 bg-white sticky bottom-0">
        {recommendation ? (
          <div className="space-y-2">
            <Button
              onClick={() => alert('Booking visit...')}
              className="w-full bg-healthcare-teal hover:bg-healthcare-teal-dark text-white"
            >
              Book a Visit
            </Button>
            <Button
              onClick={() => alert('Connecting to advisor...')}
              variant="outline"
              className="w-full border-healthcare-teal text-healthcare-teal hover:bg-healthcare-teal-light"
            >
              Speak to an Advisor
            </Button>
            <Button
              onClick={handleReset}
              variant="ghost"
              className="w-full text-healthcare-text-muted hover:text-healthcare-text"
            >
              Start Over
            </Button>
          </div>
        ) : isLoading ? (
          <div className="w-full py-3 flex items-center justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-healthcare-teal border-t-transparent mr-2"></div>
            <span className="text-sm text-healthcare-text-muted">
              Generating recommendation...
            </span>
          </div>
        ) : (
          <div className="flex gap-3">
            {step > 1 && (
              <Button
                onClick={handlePrevious}
                variant="outline"
                className="flex-1 border-healthcare-stone text-healthcare-text hover:bg-healthcare-stone-light"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
            )}
            <Button
              onClick={handleNext}
              disabled={!canProceed}
              className={`flex-1 ${
                canProceed
                  ? 'bg-healthcare-teal hover:bg-healthcare-teal-dark text-white'
                  : 'bg-healthcare-stone text-healthcare-text-muted cursor-not-allowed'
              }`}
            >
              {step === 5 ? 'Complete' : 'Next'}
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

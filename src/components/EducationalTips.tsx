import React, { useState, useEffect } from 'react';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import { sleepTips, SleepTip } from '../data/sleepTips';
import { soundGuideByAge, AgeGuide } from '../data/soundGuideByAge';
import { troubleshooting, TroubleshootingFAQ } from '../data/troubleshooting';
import { aapGuidelines, AAPGuideline } from '../data/aapGuidelines';

interface EducationalTipsProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'sleep-tips' | 'sound-guide' | 'troubleshooting' | 'aap-guidelines';

const EducationalTips: React.FC<EducationalTipsProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('sleep-tips');
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  // Handle Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const toggleItem = (index: number) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  if (!isOpen) return null;

  const tabs = [
    { id: 'sleep-tips' as TabType, label: 'Sleep Tips', icon: '💤' },
    { id: 'sound-guide' as TabType, label: 'Sound Guide', icon: '🔊' },
    { id: 'troubleshooting' as TabType, label: 'Troubleshooting', icon: '🔧' },
    { id: 'aap-guidelines' as TabType, label: 'AAP Guidelines', icon: '🛡️' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'sleep-tips':
        return (
          <div className="space-y-3">
            <p className="text-text-secondary text-sm mb-4">
              Evidence-based tips to help establish healthy sleep habits for your baby.
            </p>
            {sleepTips.map((tip, index) => (
              <div key={index} className="bg-background-elevated rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-neutral-100/5 transition-colors text-left"
                  aria-expanded={expandedItems.has(index)}
                  aria-controls={`tip-content-${index}`}
                >
                  <span className="font-medium text-cloud-whisper pr-2">{tip.title}</span>
                  {expandedItems.has(index) ? (
                    <ChevronUp className="w-5 h-5 text-aqua-calm flex-shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-neutral-400 flex-shrink-0" aria-hidden="true" />
                  )}
                </button>
                {expandedItems.has(index) && (
                  <div 
                    id={`tip-content-${index}`}
                    className="px-4 py-3 bg-neutral-100/5 border-t border-neutral-100/10"
                  >
                    <p className="text-text-secondary text-sm leading-relaxed">{tip.content}</p>
                    <span className="inline-block mt-2 text-xs text-aqua-calm/70 font-medium">
                      {tip.category}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        );

      case 'sound-guide':
        return (
          <div className="space-y-3">
            <p className="text-text-secondary text-sm mb-4">
              Choose the right sounds for your baby's age and developmental stage.
            </p>
            {soundGuideByAge.map((guide, index) => (
              <div key={index} className="bg-background-elevated rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-neutral-100/5 transition-colors text-left"
                  aria-expanded={expandedItems.has(index)}
                  aria-controls={`guide-content-${index}`}
                >
                  <div className="flex items-center gap-2 pr-2">
                    <span className="text-xl" aria-hidden="true">{guide.icon}</span>
                    <span className="font-medium text-cloud-whisper">{guide.ageRange}</span>
                  </div>
                  {expandedItems.has(index) ? (
                    <ChevronUp className="w-5 h-5 text-aqua-calm flex-shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-neutral-400 flex-shrink-0" aria-hidden="true" />
                  )}
                </button>
                {expandedItems.has(index) && (
                  <div 
                    id={`guide-content-${index}`}
                    className="px-4 py-3 bg-neutral-100/5 border-t border-neutral-100/10 space-y-3"
                  >
                    <div>
                      <h4 className="text-xs font-semibold text-aqua-calm uppercase mb-2">
                        Recommended Sounds
                      </h4>
                      <ul className="list-disc list-inside text-text-secondary text-sm space-y-1">
                        {guide.recommendedSounds.map((sound, idx) => (
                          <li key={idx}>{sound}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-aqua-calm uppercase mb-2">Reasoning</h4>
                      <p className="text-text-secondary text-sm leading-relaxed">{guide.reasoning}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-aqua-calm uppercase mb-2">
                        Volume Guidance
                      </h4>
                      <p className="text-text-secondary text-sm leading-relaxed">
                        {guide.volumeGuidance}
                      </p>
                    </div>
                    {guide.tips.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-aqua-calm uppercase mb-2">Tips</h4>
                        <ul className="list-disc list-inside text-text-secondary text-sm space-y-1">
                          {guide.tips.map((tip, idx) => (
                            <li key={idx}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        );

      case 'troubleshooting':
        return (
          <div className="space-y-3">
            <p className="text-text-secondary text-sm mb-4">
              Common questions and solutions for using sound machines effectively.
            </p>
            {troubleshooting.map((item, index) => (
              <div key={index} className="bg-background-elevated rounded-lg overflow-hidden">
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-neutral-100/5 transition-colors text-left"
                  aria-expanded={expandedItems.has(index)}
                  aria-controls={`faq-content-${index}`}
                >
                  <span className="font-medium text-cloud-whisper pr-2">{item.question}</span>
                  {expandedItems.has(index) ? (
                    <ChevronUp className="w-5 h-5 text-aqua-calm flex-shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-neutral-400 flex-shrink-0" aria-hidden="true" />
                  )}
                </button>
                {expandedItems.has(index) && (
                  <div 
                    id={`faq-content-${index}`}
                    className="px-4 py-3 bg-neutral-100/5 border-t border-neutral-100/10"
                  >
                    <p className="text-text-secondary text-sm leading-relaxed">{item.answer}</p>
                    <span className="inline-block mt-2 text-xs text-aqua-calm/70 font-medium">
                      {item.category}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        );

      case 'aap-guidelines':
        return (
          <div className="space-y-3">
            <p className="text-text-secondary text-sm mb-4">
              American Academy of Pediatrics guidelines for safe infant sleep.
            </p>
            {aapGuidelines.map((guideline, index) => (
              <div 
                key={index} 
                className={`bg-background-elevated rounded-lg overflow-hidden ${
                  guideline.category === 'Sound Machine Safety' ? 'border-l-4 border-aqua-calm' : ''
                }`}
              >
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-neutral-100/5 transition-colors text-left"
                  aria-expanded={expandedItems.has(index)}
                  aria-controls={`aap-content-${index}`}
                >
                  <span className="font-medium text-cloud-whisper pr-2">{guideline.guideline}</span>
                  {expandedItems.has(index) ? (
                    <ChevronUp className="w-5 h-5 text-aqua-calm flex-shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-neutral-400 flex-shrink-0" aria-hidden="true" />
                  )}
                </button>
                {expandedItems.has(index) && (
                  <div 
                    id={`aap-content-${index}`}
                    className="px-4 py-3 bg-neutral-100/5 border-t border-neutral-100/10 space-y-2"
                  >
                    <p className="text-text-secondary text-sm leading-relaxed">{guideline.explanation}</p>
                    <div className="flex items-center gap-2">
                      <span className="inline-block text-xs text-aqua-calm/70 font-medium">
                        {guideline.category}
                      </span>
                      {guideline.source && (
                        <a 
                          href={guideline.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-aqua-calm hover:underline"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Source ↗
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="educational-tips-title"
    >
      <div
        className="bg-background-primary rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100/10">
          <h2 id="educational-tips-title" className="text-xl font-comfortaa font-bold text-cloud-whisper">
            Tips & Guides
          </h2>
          <button
            onClick={onClose}
            className="touch-target p-2 hover:bg-neutral-100/10 rounded-lg transition-colors"
            aria-label="Close tips and guides"
          >
            <X className="w-6 h-6 text-neutral-100" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div 
          className="flex overflow-x-auto border-b border-neutral-100/10 px-2"
          role="tablist"
          aria-label="Educational content categories"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setExpandedItems(new Set()); // Collapse all items when switching tabs
              }}
              className={`flex-1 min-w-max px-4 py-3 text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'text-aqua-calm border-b-2 border-aqua-calm'
                  : 'text-text-secondary hover:text-cloud-whisper'
              }`}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
            >
              <span className="mr-2" aria-hidden="true">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div
          id={`panel-${activeTab}`}
          className="flex-1 overflow-y-auto px-6 py-4"
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
        >
          {renderContent()}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-neutral-100/5 border-t border-neutral-100/10 text-center">
          <p className="text-xs text-text-secondary">
            For medical concerns, always consult your pediatrician
          </p>
        </div>
      </div>
    </div>
  );
};

export default EducationalTips;

import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';

const SafetyFooter: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const expandButtonRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  
  const safetyTips = [
    'Keep volume between 60-65dB for safe listening',
    'Position speaker at least 2 meters from baby',
    'Limit continuous use to 2-3 hours',
    'Monitor baby comfort and adjust as needed',
    'Use colic mode sparingly and only when needed'
  ];

  // Announce expansion state changes
  useEffect(() => {
    const message = isExpanded 
      ? 'Safety tips expanded'
      : 'Safety tips collapsed';
    
    setAnnouncement(message);
    
    // Clear announcement after a delay
    const timer = setTimeout(() => setAnnouncement(''), 2000);
    return () => clearTimeout(timer);
  }, [isExpanded]);

  const handleToggle = () => {
    const newState = !isExpanded;
    setIsExpanded(newState);
    
    // Manage focus for accessibility
    if (newState && expandButtonRef.current) {
      expandButtonRef.current.setAttribute('aria-expanded', 'true');
    } else if (expandButtonRef.current) {
      expandButtonRef.current.setAttribute('aria-expanded', 'false');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggle();
    }
  };

  return (
    <footer className="bg-background-elevated rounded-xl overflow-hidden shadow-card" role="complementary" aria-labelledby="safety-tips-heading">
      <h2 id="safety-tips-heading" className="sr-only">Safety Tips for Baby Sleep</h2>
      
      <button
        ref={expandButtonRef}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-background-interactive/50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background-elevated"
        aria-expanded={isExpanded}
        aria-controls="safety-tips-content"
        aria-describedby="safety-tips-description"
      >
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-semantic-warning" aria-hidden="true" />
          <span className="text-sm font-medium text-neutral-100">
            Safety Tips
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-neutral-400" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-5 h-5 text-neutral-400" aria-hidden="true" />
        )}
      </button>
      
      <div 
        id="safety-tips-content"
        ref={contentRef}
        role="region"
        aria-labelledby="safety-tips-heading"
        className="px-4 border-t border-neutral-600/30"
        hidden={!isExpanded}
      >
        <div className="sr-only" id="safety-tips-description">
          {isExpanded ? 'Showing safety tips for baby sleep' : 'Click to view safety tips for baby sleep'}
        </div>
        
        <div id="safety-tips-announcement" className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
        
        <div className="pb-4 mt-3">
          <h3 className="sr-only">Safety Guidelines</h3>
          <ul className="space-y-2">
            {safetyTips.map((tip, index) => (
              <li key={index} className="text-sm text-neutral-100 leading-relaxed flex items-start gap-2">
                <span 
                  className="text-semantic-success text-xs mt-1 flex-shrink-0" 
                  aria-hidden="true"
                >
                  •
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default SafetyFooter;

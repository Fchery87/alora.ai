import React from 'react';

const SkipLinks: React.FC = () => {
  return (
    <nav className="skip-links" aria-label="Skip links">
      <a 
        href="#main-content" 
        className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-primary-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-md focus:z-50"
      >
        Skip to main content
      </a>
      <a 
        href="#sound-library" 
        className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-primary-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-md focus:z-50"
        style={{ top: '3.5rem' }}
      >
        Skip to sound library
      </a>
      <a 
        href="#volume-control" 
        className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-primary-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-md focus:z-50"
        style={{ top: '5rem' }}
      >
        Skip to volume control
      </a>
    </nav>
  );
};

export default SkipLinks;
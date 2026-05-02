import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './LanguageJobsFilter.css';

const LanguageJobsFilter = () => {
  const [showAll, setShowAll] = useState(false);

  // Main languages to display initially
  const mainLanguages = [
    { code: 'en', name: 'English', path: '/jobs?language=en' },
    { code: 'es', name: 'Spanish', path: '/jobs?language=es' },
    { code: 'pt', name: 'Portuguese', path: '/jobs?language=pt' },
    { code: 'fr', name: 'French', path: '/jobs?language=fr' },
    { code: 'de', name: 'German', path: '/jobs?language=de' },
    { code: 'hi', name: 'Hindi', path: '/jobs?language=hi' },
    { code: 'zh', name: 'Chinese', path: '/jobs?language=zh' },
    { code: 'ja', name: 'Japanese', path: '/jobs?language=ja' }
  ];

  // Additional languages shown when "View more" is clicked
  const additionalLanguages = [
    { code: 'ar', name: 'Arabic', path: '/jobs?language=ar' },
    { code: 'ko', name: 'Korean', path: '/jobs?language=ko' },
    { code: 'th', name: 'Thai', path: '/jobs?language=th' },
    { code: 'vi', name: 'Vietnamese', path: '/jobs?language=vi' },
    { code: 'it', name: 'Italian', path: '/jobs?language=it' },
    { code: 'ru', name: 'Russian', path: '/jobs?language=ru' },
    { code: 'pl', name: 'Polish', path: '/jobs?language=pl' },
    { code: 'tr', name: 'Turkish', path: '/jobs?language=tr' },
    { code: 'id', name: 'Indonesian', path: '/jobs?language=id' },
    { code: 'ms', name: 'Malay', path: '/jobs?language=ms' }
  ];

  const displayLanguages = showAll ? [...mainLanguages, ...additionalLanguages] : mainLanguages;

  return (
    <div className="language-jobs-filter">
      <div className="filter-header">
        <h3>Find work in different languages</h3>
      </div>
      
      <div className="language-list">
        {displayLanguages.map((language) => (
          <Link
            key={language.code}
            to={language.path}
            className="language-job-link"
          >
            Jobs in {language.name}
          </Link>
        ))}
        
        {!showAll && (
          <button 
            className="view-more-btn"
            onClick={() => setShowAll(true)}
          >
            View more 
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
        
        {showAll && (
          <button 
            className="view-less-btn"
            onClick={() => setShowAll(false)}
          >
            View less
          </button>
        )}
      </div>
    </div>
  );
};

export default LanguageJobsFilter;
import React from 'react';
import LanguageJobsFilter from '@/components/common/LanguageJobsFilter';
import './LanguageJobsSection.css';

const LanguageJobsSection = () => {
  return (
    <section className="language-jobs-section">
      <div className="container">
        <div className="row">
          <div className="col-lg-8">
            <div className="main-content">
              {/* Left side content - can be used for featured jobs or other content */}
              <div className="featured-content">
                <div className="content-header">
                  <h2>Hire the best freelancers for any job, online</h2>
                  <div className="feature-list">
                    <div className="feature-item">
                      <span className="feature-bullet">●</span>
                      <span>World's largest freelance marketplace</span>
                    </div>
                    <div className="feature-item">
                      <span className="feature-bullet">●</span>
                      <span>Any job you can possibly think of</span>
                    </div>
                    <div className="feature-item">
                      <span className="feature-bullet">●</span>
                      <span>Save up to 90% & get quotes for free</span>
                    </div>
                    <div className="feature-item">
                      <span className="feature-bullet">●</span>
                      <span>Pay only when you're 100% happy</span>
                    </div>
                  </div>
                  <div className="action-buttons">
                    <button className="btn btn-primary btn-hire">
                      Hire a Freelancer
                    </button>
                    <button className="btn btn-outline btn-earn">
                      Earn Money
                    </button>
                  </div>
                </div>
                
                <div className="by-skill-section">
                  <div className="skill-header">
                    <div className="skill-icon">🎯</div>
                    <div className="skill-content">
                      <h3>By skill</h3>
                      <p>Search for work that requires a particular skill.</p>
                    </div>
                  </div>
                </div>

                <div className="by-language-section">
                  <div className="language-header">
                    <div className="language-icon">🌐</div>
                    <div className="language-content">
                      <h3>By language</h3>
                      <p>Find projects that are in your language.</p>
                    </div>
                    <div className="hover-arrow">→</div>
                  </div>
                  
                  {/* Hover dropdown for languages */}
                  <div className="language-hover-dropdown">
                    <div className="language-dropdown-content">
                      <h4>Popular languages</h4>
                      <div className="language-links-grid">
                        <a href="/jobs?language=en" className="language-hover-link">Jobs in English</a>
                        <a href="/jobs?language=es" className="language-hover-link">Jobs in Spanish</a>
                        <a href="/jobs?language=pt" className="language-hover-link">Jobs in Portuguese</a>
                        <a href="/jobs?language=fr" className="language-hover-link">Jobs in French</a>
                        <a href="/jobs?language=de" className="language-hover-link">Jobs in German</a>
                        <a href="/jobs?language=hi" className="language-hover-link">Jobs in Hindi</a>
                        <a href="/jobs?language=zh" className="language-hover-link">Jobs in Chinese</a>
                        <a href="/jobs?language=ja" className="language-hover-link">Jobs in Japanese</a>
                        <a href="/jobs?language=ar" className="language-hover-link">Jobs in Arabic</a>
                        <a href="/jobs?language=ko" className="language-hover-link">Jobs in Korean</a>
                        <a href="/jobs?language=th" className="language-hover-link">Jobs in Thai</a>
                        <a href="/jobs?language=vi" className="language-hover-link">Jobs in Vietnamese</a>
                      </div>
                      <div className="dropdown-footer">
                        <a href="/jobs" className="view-all-languages">View all languages →</a>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="featured-jobs-section">
                  <div className="featured-header">
                    <div className="featured-icon">🏆</div>
                    <div className="featured-content">
                      <h3>Featured jobs</h3>
                      <p>Explore our current list of excited top featured projects.</p>
                    </div>
                  </div>
                </div>

                <div className="find-contests-section">
                  <div className="contests-header">
                    <div className="contests-icon">🏅</div>
                    <div className="contests-content">
                      <h3>Find contests</h3>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-lg-4">
            <div className="sidebar-content">
              <LanguageJobsFilter />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LanguageJobsSection;
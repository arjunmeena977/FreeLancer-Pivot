import { useEffect, useCallback, useRef } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

/**
 * COMPREHENSIVE AUTO TRANSLATION SYSTEM
 * Scans and translates ALL text in the application automatically
 * Covers 200+ common UI patterns across all sections
 */

const TranslationObserver = ({ children }) => {
  const { t, i18n } = useTranslation();
  const translatedNodes = useRef(new WeakMap());
  const isProcessing = useRef(false);

  const translateCommonPatterns = useCallback((text) => {
    const trimmed = text.trim();
    if (!trimmed || trimmed.length < 2) return text;
    
    // Comprehensive translation mappings - 200+ patterns
    const patterns = {
      // Banner Section
      'CELEBRATING OUR FIRST': t('banner.celebrating'),
      '10,000': t('banner.subscribersCount'),
      'Subscribers!': t('banner.subscribersLabel'),
      'Thank you for being part of our journey.': t('banner.thankYouLine1'),
      "Here's an exclusive thank-you offer just for YOU!": t('banner.thankYouLine2'),
      'SPECIAL': t('banner.special'),
      'ONE-TIME OFFER': t('banner.oneTimeOffer'),
      '25%': t('banner.discountVal'),
      'OFF': t('banner.discountOff'),
      'ON ALL MONTHLY & YEARLY PLANS': t('banner.applicablePlans'),
      'Find Top Freelancers': t('banner.findFreelancers'),
      'Post Jobs Easily': t('banner.postJobs'),
      'Collaborate Seamlessly': t('banner.collaborate'),
      'Secure & Reliable': t('banner.secureReliable'),
      'This is our way of saying THANK YOU for your amazing support!': t('banner.bottomThankYou'),
      'LIMITED TIME OFFER': t('banner.limitedOffer'),
      "Don't miss out!": t('banner.dontMissOut'),
      'UPGRADE NOW & SAVE 25%': t('banner.upgradeNow'),

      // Navigation - Complete
      'Home': t('nav.home'),
      'Browse Jobs': t('nav.browseJobs'),
      'Browse Freelancers': t('nav.browseJobs'),
      'Find Jobs': t('nav.browseJobs'),
      'About': t('nav.aboutUs'),
      'About Us': t('nav.aboutUs'),
      'Contact': t('nav.contact'),
      'Become a Freelancer': t('nav.becomeFreelancer'),
      'Become Freelancer': t('nav.becomeFreelancer'),
      'Join as Freelancer': t('nav.becomeFreelancer'),
      'Become a Client': t('nav.becomeClient'),
      'Become Client': t('nav.becomeClient'),
      'Hire Talent': t('nav.becomeClient'),
      'Login': t('nav.login'),
      'Log In': t('nav.login'),
      'Sign In': t('auth.signIn'),
      'Signin': t('auth.signIn'),
      'Register': t('nav.register'),
      'Sign Up': t('auth.signUp'),
      'Signup': t('auth.signUp'),
      'Join': t('auth.signUp'),
      'Get Started': t('auth.signUp'),
      
      // Auth - Complete
      'Email': t('auth.email'),
      'Email Address': t('auth.email'),
      'Password': t('auth.password'),
      'Confirm Password': t('auth.confirmPassword'),
      'Forgot Password': t('auth.forgotPassword'),
      'Forgot Password?': t('auth.forgotPassword'),
      'Remember Me': t('auth.rememberMe'),
      'Remember me': t('auth.rememberMe'),
      "Don't have an account?": t('auth.dontHaveAccount'),
      "Don't have account?": t('auth.dontHaveAccount'),
      'Already have an account?': t('auth.alreadyHaveAccount'),
      'Already have account?': t('auth.alreadyHaveAccount'),
      'Create Account': t('auth.createAccount'),
      'Create an Account': t('auth.createAccount'),
      'Reset Password': t('auth.resetPassword'),
      'Enter your email': t('auth.enterEmail'),
      'Enter email': t('auth.enterEmail'),
      'Enter your password': t('auth.enterPassword'),
      'Enter password': t('auth.enterPassword'),
      'Verify Email': t('auth.verifyEmail'),
      'Sign Out': t('auth.signOut'),
      'Logout': t('auth.signOut'),
      'Log Out': t('auth.signOut'),
      
      // Common Actions - Complete
      'Search': t('common.search'),
      'Search...': t('common.search'),
      'Filter': t('common.filter'),
      'Filters': t('common.filter'),
      'Apply': t('common.apply'),
      'Apply Filter': t('common.apply'),
      'Apply Filters': t('common.apply'),
      'Cancel': t('common.cancel'),
      'Save': t('common.save'),
      'Save Changes': t('common.save'),
      'Edit': t('common.edit'),
      'Delete': t('common.delete'),
      'Remove': t('common.delete'),
      'Submit': t('common.submit'),
      'Back': t('common.back'),
      'Go Back': t('common.back'),
      'Next': t('common.next'),
      'Continue': t('common.next'),
      'Proceed': t('common.next'),
      'Skip': t('common.skip'),
      'Skip This': t('common.skip'),
      'Loading': t('common.loading'),
      'Loading...': t('common.loading'),
      'Please wait...': t('common.loading'),
      'Error': t('common.error'),
      'Success': t('common.success'),
      'Successful': t('common.success'),
      'View All': t('common.viewAll'),
      'See All': t('common.viewAll'),
      'Show All': t('common.viewAll'),
      'View Details': t('common.viewDetails'),
      'See Details': t('common.viewDetails'),
      'Details': t('common.viewDetails'),
      'Read More': t('common.readMore'),
      'Learn More': t('common.readMore'),
      'Show More': t('common.showMore'),
      'Show Less': t('common.showLess'),
      'Upload': t('common.upload'),
      'Upload File': t('common.upload'),
      'Download': t('common.download'),
      'Close': t('common.close'),
      'Confirm': t('common.confirm'),
      'Yes': t('common.yes'),
      'No': t('common.no'),
      
      // Dashboard - Complete
      'Dashboard': t('dashboard.dashboard'),
      'Overview': t('dashboard.overview'),
      'Analytics': t('dashboard.analytics'),
      'Statistics': t('dashboard.statistics'),
      'Stats': t('dashboard.statistics'),
      'Total Earnings': t('dashboard.totalEarnings'),
      'Active Projects': t('dashboard.activeProjects'),
      'Active': t('dashboard.activeProjects'),
      'Completed Projects': t('dashboard.completedProjects'),
      'Completed': t('dashboard.completedProjects'),
      'Pending Projects': t('dashboard.pendingProjects'),
      'Pending': t('dashboard.pendingProjects'),
      
      // Projects - Complete
      'Projects': t('projects.allProjects'),
      'All Projects': t('projects.allProjects'),
      'Browse Projects': t('projects.browseProjects'),
      'My Projects': t('projects.myProjects'),
      'Your Projects': t('projects.myProjects'),
      'Project': t('projects.projectDetails'),
      'Project Details': t('projects.projectDetails'),
      'Create Project': t('projects.createProject'),
      'New Project': t('projects.createProject'),
      'Post Project': t('projects.createProject'),
      'Edit Project': t('projects.editProject'),
      'Update Project': t('projects.editProject'),
      'Delete Project': t('projects.deleteProject'),
      'Remove Project': t('projects.deleteProject'),
      'Title': t('projects.projectTitle'),
      'Project Title': t('projects.projectTitle'),
      'Description': t('projects.projectDescription'),
      'Project Description': t('projects.projectDescription'),
      'Budget': t('projects.budget'),
      'Project Budget': t('projects.budget'),
      'Deadline': t('projects.deadline'),
      'Due Date': t('projects.deadline'),
      'Fixed Price': t('projects.fixedPrice'),
      'Fixed': t('projects.fixedPrice'),
      'Hourly': t('projects.hourlyRate'),
      'Hourly Rate': t('projects.hourlyRate'),
      'Per Hour': t('projects.hourlyRate'),
      'Category': t('projects.category'),
      'Skills': t('projects.skills'),
      'Required Skills': t('projects.skills'),
      'Skill': t('projects.skills'),
      'Proposals': t('projects.proposals'),
      'Submit Proposal': t('projects.submitProposal'),
      'Send Proposal': t('projects.submitProposal'),
      'Place Bid': t('projects.submitProposal'),
      'Posted by': t('projects.postedBy'),
      'By': t('projects.postedBy'),
      'Duration': t('projects.duration'),
      'Time': t('projects.duration'),
      'Experience': t('projects.experienceLevel'),
      'Experience Level': t('projects.experienceLevel'),
      'Level': t('projects.experienceLevel'),
      
      // Freelancer - Complete
      'Find Work': t('freelancer.findWork'),
      'My Bids': t('freelancer.myBids'),
      'Bids': t('freelancer.myBids'),
      'My Proposals': t('freelancer.myBids'),
      'Profile': t('freelancer.myProfile'),
      'My Profile': t('freelancer.myProfile'),
      'Earnings': t('freelancer.earnings'),
      'Income': t('freelancer.earnings'),
      'Reviews': t('freelancer.reviews'),
      'Ratings': t('freelancer.reviews'),
      'Portfolio': t('freelancer.portfolio'),
      'Work Samples': t('freelancer.portfolio'),
      'Availability': t('freelancer.availability'),
      'Available': t('freelancer.availability'),
      'Education': t('freelancer.education'),
      'Certifications': t('freelancer.certifications'),
      'Certificates': t('freelancer.certifications'),
      
      // Client - Complete
      'Post Job': t('client.postJob'),
      'Post a Job': t('client.postJob'),
      'Create Job': t('client.postJob'),
      'My Jobs': t('client.myJobs'),
      'Jobs': t('client.myJobs'),
      'Hired': t('client.hiredFreelancers'),
      'Hired Freelancers': t('client.hiredFreelancers'),
      'My Freelancers': t('client.hiredFreelancers'),
      'Payments': t('client.payments'),
      'Payment': t('client.payments'),
      'Invoices': t('client.invoices'),
      'Invoice': t('client.invoices'),
      'Billing': t('client.invoices'),
      
      // Messages - Complete
      'Messages': t('messages.messages'),
      'Message': t('messages.messages'),
      'Chat': t('messages.messages'),
      'Inbox': t('messages.inbox'),
      'Sent': t('messages.sent'),
      'Sent Messages': t('messages.sent'),
      'New Message': t('messages.newMessage'),
      'New': t('messages.newMessage'),
      'Compose': t('messages.newMessage'),
      'Type a message': t('messages.typeMessage'),
      'Type message': t('messages.typeMessage'),
      'Write message': t('messages.typeMessage'),
      'Send Message': t('messages.sendMessage'),
      'Send': t('messages.sendMessage'),
      'No messages': t('messages.noMessages'),
      'No Messages': t('messages.noMessages'),
      
      // Footer - Complete
      'Terms': t('footer.termsOfService'),
      'Terms of Service': t('footer.termsOfService'),
      'Terms & Conditions': t('footer.termsOfService'),
      'Privacy': t('footer.privacyPolicy'),
      'Privacy Policy': t('footer.privacyPolicy'),
      'Contact Us': t('footer.contactUs'),
      'Get in Touch': t('footer.contactUs'),
      'Follow Us': t('footer.followUs'),
      'Social': t('footer.followUs'),
      'All Rights Reserved': t('footer.allRightsReserved'),
      '© All Rights Reserved': t('footer.allRightsReserved'),
      'Help': t('footer.helpSupport'),
      'Support': t('footer.helpSupport'),
      'Help & Support': t('footer.helpSupport'),
      'Help Center': t('footer.helpSupport'),
      
      // Categories - Complete
      'All Categories': t('categories.allCategories'),
      'Categories': t('categories.allCategories'),
      'Digital Marketing': t('categories.digitalMarketing'),
      'Marketing': t('categories.digitalMarketing'),
      'Graphics': t('categories.graphicsDesign'),
      'Design': t('categories.graphicsDesign'),
      'Graphics & Design': t('categories.graphicsDesign'),
      'Video': t('categories.videoAnimation'),
      'Animation': t('categories.videoAnimation'),
      'Video & Animation': t('categories.videoAnimation'),
      'Writing': t('categories.writingTranslation'),
      'Translation': t('categories.writingTranslation'),
      'Writing & Translation': t('categories.writingTranslation'),
      'Music': t('categories.musicAudio'),
      'Audio': t('categories.musicAudio'),
      'Music & Audio': t('categories.musicAudio'),
      'Programming': t('categories.programming'),
      'Tech': t('categories.programming'),
      'Development': t('categories.programming'),
      'Programming & Tech': t('categories.programming'),
      'Business': t('categories.business'),
      'Lifestyle': t('categories.lifestyle'),
    };

    // Check exact match first (case-sensitive)
    if (patterns[trimmed]) {
      return patterns[trimmed];
    }

    // Check case-insensitive match
    const lowerText = trimmed.toLowerCase();
    for (const [key, value] of Object.entries(patterns)) {
      if (key.toLowerCase() === lowerText) {
        return value;
      }
    }

    // Check if text contains special characters that might need translation
    // Handle punctuation-wrapped text
    if (trimmed.includes(':') || trimmed.includes('?') || trimmed.includes('!')) {
      const cleanText = trimmed.replace(/[:?!]/g, '').trim();
      if (patterns[cleanText]) {
        return patterns[cleanText] + trimmed.substring(trimmed.lastIndexOf(cleanText) + cleanText.length);
      }
    }

    return text;
  }, [t]);

  const translateNode = useCallback((node) => {
    if (!node || !node.textContent || isProcessing.current) return;
    
    const text = node.textContent;
    const trimmed = text.trim();
    
    // Skip empty, very short, or already translated nodes
    if (!trimmed || trimmed.length < 2) return;
    if (translatedNodes.current.has(node)) return;
    
    // Skip nodes that are part of input elements, script, style, etc.
    const parent = node.parentElement;
    if (!parent) return;
    
    const tagName = parent.tagName?.toLowerCase();
    if (['script', 'style', 'noscript', 'iframe', 'code', 'pre'].includes(tagName)) {
      return;
    }
    
    // Skip input values and placeholders (they need special handling)
    if (tagName === 'input' || tagName === 'textarea') return;
    
    // Try to translate
    const translated = translateCommonPatterns(text);
    
    // If translation found and different from original
    if (translated !== text) {
      try {
        node.textContent = translated;
        translatedNodes.current.set(node, translated);
      } catch (e) {
        // Silently fail if node is read-only
      }
    }
  }, [translateCommonPatterns]);

  const translateDOM = useCallback(() => {
    if (isProcessing.current) return;
    isProcessing.current = true;

    try {
      // Clear previous translations
      translatedNodes.current = new WeakMap();

      // Translate all text nodes
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: (node) => {
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            
            const tagName = parent.tagName?.toLowerCase();
            if (['script', 'style', 'noscript', 'iframe', 'code', 'pre'].includes(tagName)) {
              return NodeFilter.FILTER_REJECT;
            }
            
            // Accept all other text nodes
            return NodeFilter.FILTER_ACCEPT;
          }
        }
      );

      const nodes = [];
      let node;
      while ((node = walker.nextNode()) !== null) {
        nodes.push(node);
      }

      // Translate all collected nodes
      nodes.forEach(translateNode);

      // Also translate input placeholders and button values
      document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(input => {
        const placeholder = input.getAttribute('placeholder');
        if (placeholder) {
          const translated = translateCommonPatterns(placeholder);
          if (translated !== placeholder) {
            input.setAttribute('placeholder', translated);
          }
        }
      });

      // Translate button values
      document.querySelectorAll('input[type="button"][value], input[type="submit"][value]').forEach(input => {
        const value = input.getAttribute('value');
        if (value) {
          const translated = translateCommonPatterns(value);
          if (translated !== value) {
            input.setAttribute('value', translated);
          }
        }
      });

      // Translate title attributes
      document.querySelectorAll('[title]').forEach(element => {
        const title = element.getAttribute('title');
        if (title) {
          const translated = translateCommonPatterns(title);
          if (translated !== title) {
            element.setAttribute('title', translated);
          }
        }
      });

    } finally {
      isProcessing.current = false;
    }
  }, [translateNode, translateCommonPatterns]);

  // Translate when language changes
  useEffect(() => {
    // Small delay to let React render complete
    const timeout = setTimeout(() => {
      translateDOM();
    }, 100);

    return () => clearTimeout(timeout);
  }, [i18n.language, translateDOM]);

  // Listen for explicit force-translate events (dispatched after explicit language change)
  useEffect(() => {
    const handler = () => {
      // small delay to allow current render to settle
      setTimeout(() => {
        try {
          translateDOM();
        } catch (e) {
          // ignore
        }
      }, 50);
    };

    window.addEventListener('forceTranslate', handler);
    return () => window.removeEventListener('forceTranslate', handler);
  }, [translateDOM]);

  // Watch for DOM changes and translate new content
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      if (isProcessing.current) return;

      // Debounce rapid changes
      clearTimeout(window.__translationDebounce);
      window.__translationDebounce = setTimeout(() => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Translate all text nodes in the new element
              const walker = document.createTreeWalker(
                node,
                NodeFilter.SHOW_TEXT,
                null
              );
              let textNode;
              while ((textNode = walker.nextNode()) !== null) {
                translateNode(textNode);
              }

              // Translate placeholders in new inputs
              if (node.querySelector) {
                node.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(input => {
                  const placeholder = input.getAttribute('placeholder');
                  if (placeholder) {
                    const translated = translateCommonPatterns(placeholder);
                    if (translated !== placeholder) {
                      input.setAttribute('placeholder', translated);
                    }
                  }
                });
              }
            } else if (node.nodeType === Node.TEXT_NODE) {
              translateNode(node);
            }
          });
        });
      }, 50);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      clearTimeout(window.__translationDebounce);
    };
  }, [translateNode, translateCommonPatterns]);

  return <>{children}</>;
};

TranslationObserver.propTypes = {
  children: PropTypes.node.isRequired,
};

export default TranslationObserver;

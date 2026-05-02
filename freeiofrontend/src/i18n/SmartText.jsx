import React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * SMART TEXT COMPONENT - Enterprise Level Auto Translation
 * Automatically translates text without manual t() calls
 * Usage: Replace <span>Text</span> with <T>Text</T>
 */

export const T = ({ children, className, style, tag: Tag = 'span', ...props }) => {
  const { t } = useTranslation();

  const translateText = (text) => {
    if (!text || typeof text !== 'string') return text;

    const trimmed = text.trim();
    
    // Translation key mappings - auto-detects and translates
    const translations = {
      // Navigation
      'Home': 'nav.home',
      'Browse Jobs': 'nav.browseJobs',
      'About Us': 'nav.aboutUs',
      'Contact': 'nav.contact',
      'Become a Freelancer': 'nav.becomeFreelancer',
      'Become a Client': 'nav.becomeClient',
      'Login': 'nav.login',
      'Register': 'nav.register',
      'Sign In': 'auth.signIn',
      'Sign Up': 'auth.signUp',
      
      // Common
      'Search': 'common.search',
      'Filter': 'common.filter',
      'Apply': 'common.apply',
      'Cancel': 'common.cancel',
      'Save': 'common.save',
      'Edit': 'common.edit',
      'Delete': 'common.delete',
      'Submit': 'common.submit',
      'Back': 'common.back',
      'Next': 'common.next',
      'Continue': 'common.next',
      'Skip': 'common.skip',
      'Loading...': 'common.loading',
      'Loading': 'common.loading',
      'Error': 'common.error',
      'Success': 'common.success',
      'View All': 'common.viewAll',
      'View Details': 'common.viewDetails',
      'Read More': 'common.readMore',
      'Show More': 'common.showMore',
      'Show Less': 'common.showLess',
      'Upload': 'common.upload',
      'Download': 'common.download',
      'Close': 'common.close',
      'Confirm': 'common.confirm',
      'Yes': 'common.yes',
      'No': 'common.no',
      
      // Dashboard
      'Dashboard': 'dashboard.dashboard',
      'Overview': 'dashboard.overview',
      'Analytics': 'dashboard.analytics',
      'Statistics': 'dashboard.statistics',
      'Total Earnings': 'dashboard.totalEarnings',
      'Active Projects': 'dashboard.activeProjects',
      'Completed Projects': 'dashboard.completedProjects',
      'Pending Projects': 'dashboard.pendingProjects',
      
      // Projects
      'All Projects': 'projects.allProjects',
      'Browse Projects': 'projects.browseProjects',
      'My Projects': 'projects.myProjects',
      'Project Details': 'projects.projectDetails',
      'Create Project': 'projects.createProject',
      'New Project': 'projects.createProject',
      'Edit Project': 'projects.editProject',
      'Delete Project': 'projects.deleteProject',
      'Project Title': 'projects.projectTitle',
      'Title': 'projects.projectTitle',
      'Project Description': 'projects.projectDescription',
      'Description': 'projects.projectDescription',
      'Budget': 'projects.budget',
      'Deadline': 'projects.deadline',
      'Fixed Price': 'projects.fixedPrice',
      'Hourly Rate': 'projects.hourlyRate',
      'Category': 'projects.category',
      'Skills': 'projects.skills',
      'Proposals': 'projects.proposals',
      'Submit Proposal': 'projects.submitProposal',
      'Posted by': 'projects.postedBy',
      'Duration': 'projects.duration',
      'Experience Level': 'projects.experienceLevel',
      
      // Freelancer
      'Find Work': 'freelancer.findWork',
      'My Bids': 'freelancer.myBids',
      'My Profile': 'freelancer.myProfile',
      'Earnings': 'freelancer.earnings',
      'Reviews': 'freelancer.reviews',
      'Portfolio': 'freelancer.portfolio',
      'Availability': 'freelancer.availability',
      'Experience': 'freelancer.experience',
      'Education': 'freelancer.education',
      'Certifications': 'freelancer.certifications',
      
      // Client
      'Post Job': 'client.postJob',
      'Post a Job': 'client.postJob',
      'My Jobs': 'client.myJobs',
      'Hired Freelancers': 'client.hiredFreelancers',
      'Payments': 'client.payments',
      'Invoices': 'client.invoices',
      
      // Messages
      'Messages': 'messages.messages',
      'Inbox': 'messages.inbox',
      'Sent': 'messages.sent',
      'New Message': 'messages.newMessage',
      'Send Message': 'messages.sendMessage',
      'Type a message...': 'messages.typeMessage',
      'Type message...': 'messages.typeMessage',
      
      // Footer
      'Terms of Service': 'footer.termsOfService',
      'Privacy Policy': 'footer.privacyPolicy',
      'Contact Us': 'footer.contactUs',
      'Follow Us': 'footer.followUs',
      'All Rights Reserved': 'footer.allRightsReserved',
      'Help & Support': 'footer.helpSupport',
      
      // Categories
      'All Categories': 'categories.allCategories',
      'Digital Marketing': 'categories.digitalMarketing',
      'Graphics & Design': 'categories.graphicsDesign',
      'Video & Animation': 'categories.videoAnimation',
      'Writing & Translation': 'categories.writingTranslation',
      'Music & Audio': 'categories.musicAudio',
      'Programming & Tech': 'categories.programming',
      'Business': 'categories.business',
      'Lifestyle': 'categories.lifestyle',
    };

    // Check exact match
    if (translations[trimmed]) {
      return t(translations[trimmed]);
    }

    // Check case-insensitive
    const lowerText = trimmed.toLowerCase();
    for (const [key, value] of Object.entries(translations)) {
      if (key.toLowerCase() === lowerText) {
        return t(value);
      }
    }

    return text;
  };

  const translatedContent = typeof children === 'string' 
    ? translateText(children) 
    : children;

  return (
    <Tag className={className} style={style} {...props}>
      {translatedContent}
    </Tag>
  );
};

/**
 * Auto-translate prop values (for placeholders, titles, etc.)
 */
export const useAutoTranslate = () => {
  const { t } = useTranslation();

  return (text) => {
    if (!text || typeof text !== 'string') return text;

    const translations = {
      'Enter your email': 'auth.enterEmail',
      'Enter your password': 'auth.enterPassword',
      'Search...': 'common.search',
      'Filter...': 'common.filter',
    };

    return translations[text] ? t(translations[text]) : text;
  };
};

export default T;

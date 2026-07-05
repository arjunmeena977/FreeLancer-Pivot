import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import HomePage1 from "./pages/home";
import HomePage2 from "./pages/home/home-2";
import HomePage3 from "./pages/home/home-3";
import HomePage4 from "./pages/home/home-4";
import HomePage5 from "./pages/home/home-5";
import HomePage6 from "./pages/home/home-6";
import HomePage7 from "./pages/home/home-7";
import HomePage8 from "./pages/home/home-8";
import HomePage9 from "./pages/home/home-9";
import HomePage10 from "./pages/home/home-10";
import HomePage11 from "./pages/home/home-11";
import HomePage12 from "./pages/home/home-12";
import HomePage13 from "./pages/home/home-13";
import HomePage14 from "./pages/home/home-14";
import HomePage15 from "./pages/home/home-15";
import HomePage16 from "./pages/home/home-16";
import HomePage17 from "./pages/home/home-17";
import HomePage18 from "./pages/home/home-18";
import HomePage19 from "./pages/home/home-19";
import HomePage20 from "./pages/home/home-20";
import ServicePage1 from "./pages/service/service-1";
import ServicePage2 from "./pages/service/service-2";
import ServicePage4 from "./pages/service/service-4";
import ServicePage3 from "./pages/service/service-3";
import ServicePage5 from "./pages/service/service-5";
import ServicePage6 from "./pages/service/service-6";
import ServicePage7 from "./pages/service/service-7";
import ServicePageSingle1 from "./pages/service/service-single";
import ServicePageSingle11 from "./pages/service/service-single/[id]";
import ServicePageSingle2 from "./pages/service/service-single-v2";
import ServicePageSingle22 from "./pages/service/service-single-v2/[id]";
import ServicePageSingle3 from "./pages/service/service-single-v3";
import ServicePageSingle33 from "./pages/service/service-single-v3/[id]";
import ServicAllePage from "./pages/service/service-all";
import CategoryDetailsPage from "./pages/category/category-details";
import ProjectPage1 from "./pages/project/project-1";
import ProjectPage2 from "./pages/project/project-2";
import ProjectPage3 from "./pages/project/project-3";
import ProjectPage4 from "./pages/project/project-4";
import ProjectPageSingle1 from "./pages/project/project-single";
import ProjectPageSingle11 from "./pages/project/project-single/[id]";
import ProjectPageSingle2 from "./pages/project/project-single-v2";
import ProjectPageSingle22 from "./pages/project/project-single-v2/[id]";
import ProjectPageSingle3 from "./pages/project/project-single-v3";
import ProjectPageSingle33 from "./pages/project/project-single-v3/[id]";
import ProjectLanguagesPage from "./pages/project/project-languages";
import JobPage1 from "./pages/job/job-1";
import JobPage2 from "./pages/job/job-2";
import JobPage3 from "./pages/job/job-3";
import JobPageSingle1 from "./pages/job/job-single";
import JobPageSingle11 from "./pages/job/job-single/[id]";
import ContestsListingPage from "./pages/contests";
import DasbPageDashboard from "./pages/dashboard/dashboard";
import FreelancerDashboard from "./pages/dashboard/freelancerdashboard";


// Client Pages
import ClientDashboard from "./pages/dashboard/client-dashboard";
import PostProject from "./pages/clientpages/post-a-project";
import MyProjects from "./pages/clientpages/my-projects";
import BrowseFreelancers from "./pages/clientpages/browse-freelancers";
import ReceivedBids from "./pages/clientpages/received-bids";
import ClientContestsPage from "./pages/clientpages/contests";
import MessageChat from "./pages/clientpages/messages-chat";
import ClientMessages from "./pages/clientpages/messages";
import UnifiedMessagesChat from "./pages/common/messages-chat";
import NotificationsPage from "./pages/common/notifications";
import FavoritesPage from "./pages/common/favorites";
import Invoices from "./pages/clientpages/invoices";
import Milestones from "./pages/clientpages/milestones";
import Wallets from "./pages/clientpages/wallets";
import Analytics from "./pages/clientpages/analytics";
import CompanyProfile from "./pages/clientpages/company-profile";
import Settings from "./pages/clientpages/settings";

// Freelancer Pages
import FreelancerDashboardPage from "./pages/freelancerpages/freelancer-dashboard";
import BrowseProjects from "./pages/freelancerpages/browse-projects";
import FreelancerContestsPage from "./pages/freelancerpages/contests";
import FreelancerProjectSinglePage from "./pages/freelancerpages/project-single/[id]";
import ActiveProjects from "./pages/freelancerpages/active-projects";
import FreelancerMessages from "./pages/freelancerpages/messages";
import Withdrawals from "./pages/freelancerpages/withdrawals";
import FreelancerMilestones from "./pages/freelancerpages/milestones";
import Subscriptions from "./pages/freelancerpages/subscriptions";
import SubscriptionSuccess from "./pages/freelancerpages/subscriptions/success";
import SkillAssessment from "./pages/freelancerpages/skill-assessment";
import KYC from "./pages/freelancerpages/kyc";
import Disputes from "./pages/freelancerpages/disputes";

// New Freelancer Pages
import ListsPage from "./pages/freelancerpages/lists";
import TasklistsPage from "./pages/freelancerpages/tasklists";
import ServicesPage from "./pages/freelancerpages/services";
import FeedbackPage from "./pages/freelancerpages/feedback";
import ProjectupdatesPage from "./pages/freelancerpages/project-updates";
import BookmarksPage from "./pages/freelancerpages/bookmarks";
import PrototyperPage from "./pages/freelancerpages/prototyper";

// Profile Submenu
import EditProfile from "./pages/freelancerpages/profile";
import NewProfile from "./pages/freelancerpages/profile/NewProfile";
import Portfolio from "./pages/freelancerpages/profile/portfolio";
import Skills from "./pages/freelancerpages/profile/skills";
import Certifications from "./pages/freelancerpages/profile/certifications";
import Languages from "./pages/freelancerpages/profile/languages";

// My Bids Submenu
import BidsStatsSection from "./pages/freelancerpages/my-bids/";

// Wallet Submenu
import Wallet from "./pages/freelancerpages/wallet";
import PendingBalance from "./pages/freelancerpages/wallet/pending";
import HeldBalance from "./pages/freelancerpages/wallet/held";
import WalletSuccess from "./pages/freelancerpages/wallet/success";

// Freelancer Profile (Client View)
import FreelancerProfile from "./pages/clientpages/freelancer-profile";

// Analytics Submenu
import EarningsAnalytics from "./pages/freelancerpages/analytics";

// Settings Submenu
import AccountSettings from "./pages/freelancerpages/settings/account";
import Notifications from "./pages/freelancerpages/settings/notifications";
import Security from "./pages/freelancerpages/settings/security";

// Admin Pages (Finance, Support, Marketing, Content)
import FinanceAdminDashboard from "./pages/adminpages/finance-admin/dashboard";
import FinanceWithdrawals from "./pages/adminpages/finance-admin/withdrawals";
import FinanceTransactions from "./pages/adminpages/finance-admin/transactions";
import FinancePayments from "./pages/adminpages/finance-admin/payments";
import FinanceRefunds from "./pages/adminpages/finance-admin/refunds";
import FinanceReports from "./pages/adminpages/finance-admin/reports";

import SupportAdminDashboard from "./pages/adminpages/support-admin/dashboard";
import SupportDisputes from "./pages/adminpages/support-admin/disputes";
import SupportTickets from "./pages/adminpages/support-admin/tickets";
import SupportMessages from "./pages/adminpages/support-admin/messages";
import SupportUserReports from "./pages/adminpages/support-admin/user-reports";

import MarketingAdminDashboard from "./pages/adminpages/marketing-admin/dashboard";
import MarketingCampaigns from "./pages/adminpages/marketing-admin/campaigns";
import MarketingBanners from "./pages/adminpages/marketing-admin/banners";
import MarketingAnalytics from "./pages/adminpages/marketing-admin/analytics";
import MarketingNewsletters from "./pages/adminpages/marketing-admin/newsletters";
import MarketingSeoTools from "./pages/adminpages/marketing-admin/seo";

import ContentAdminDashboard from "./pages/adminpages/content-admin/dashboard";
import ContentBlogPosts from "./pages/adminpages/content-admin/blog-posts";
import ContentCMSPages from "./pages/adminpages/content-admin/cms-pages";
// import PrivacyPolicy from "./pages/adminpages/content-admin/cms-pages/privacy-policy";
// import TermsAndConditions from "./pages/adminpages/content-admin/cms-pages/terms-and-conditions";
// import ContentCategories from "./pages/adminpages/content-admin/categories";
import ContentFAQs from "./pages/adminpages/content-admin/faqs";
import AdminAnalyticsDashboard from "./pages/adminpages/super-admin/analytics";
import DasbPageUserManagement from "./pages/dashboard/user-management";
import DasbPageSaved from "./pages/dashboard/saved";
import DasbPageMessage from "./pages/dashboard/message";
import DasbPageReviews from "./pages/dashboard/reviews";
import DasbPageInvoice from "./pages/dashboard/invoice";
import InvoiceDetailsPage from "./pages/dashboard/invoice-details";
import DasbPagePayouts from "./pages/dashboard/payouts";
import DasbPageStatements from "./pages/dashboard/statements";
import DasbPageEscrowManager from "./pages/dashboard/Ecsrow-manager/index.jsx";
import DasbPageManageJobs from "./pages/dashboard/manage-jobs";
import DasbPageManageService from "./pages/dashboard/manage-services";
import DasbPageManageProjects from "./pages/dashboard/manage-projects";
import DasbPageSubscribtion from "./pages/dashboard/subcribtion";
import DashboardSystemLogs from "./pages/dashboard/system-logs";
import DasbPageAdminManagement from "./pages/dashboard/admin-management";
import DasbPageCreateProject from "./pages/dashboard/create-projects";
import DasbPageMyProfile from "./pages/dashboard/my-profile";
import LoginPage from "./pages/auth/login";
import SocialCallbackPage from "./pages/auth/social-callback";
import ForgotPassword from "./components/dashboard/section/ForgotPassword";
import EmploeePage1 from "./pages/employee/employee-1";
import EmploeePage2 from "./pages/employee/employee-2";
import EmploeePageSingle1 from "./pages/employee/employee-single";
import EmploeePageSingle11 from "./pages/employee/employee-single/[id]";
import FreelancerPage1 from "./pages/freelancer/freelancer-1";
import FreelancerPage2 from "./pages/freelancer/freelancer-2";
import FreelancerPage3 from "./pages/freelancer/freelancer-3";
import FreelancerPageSingle1 from "./pages/freelancer/freelancer-single";
import FreelancerPageSingle11 from "./pages/freelancer/freelancer-single/[id]";
import FreelancerPageSingle2 from "./pages/freelancer/freelancer-single-v2";
import FreelancerPageSingle22 from "./pages/freelancer/freelancer-single-v2/[id]";
import FreelancerPageSingle3 from "./pages/freelancer/freelancer-single-v3";
import FreelancerPageSingle33 from "./pages/freelancer/freelancer-single-v3/[id]";
import BecameSellerPage from "./pages/become-seller";
import SearchPage from "./pages/search";
import AboutPage1 from "./pages/about/about-1";
import AboutPage2 from "./pages/about/about-2";
import BlogPage1 from "./pages/blog/blog-1";
import BlogPage2 from "./pages/blog/blog-2";
import BlogPage3 from "./pages/blog/blog-3";
import BlogSinglePage1 from "./pages/blog/blog-single";
import BlogSinglePage11 from "./pages/blog/blog-single/[id]";
import ShopPageList from "./pages/shop/shop-list";
import ShopPageCart from "./pages/shop/shop-cart";
import ShopPageCheckout from "./pages/shop/shop-checkout";
import ShopPageOrder from "./pages/shop/shop-order";
import ShopPageSingle1 from "./pages/shop/shop-single";
import ShopPageSingle11 from "./pages/shop/shop-single/[id]";
import ContactPage from "./pages/contact";
import NotFound from "./pages/not_found";
import FaqPage from "./pages/faq";
import HelpPage from "./pages/help";
import InvoicePage from "./pages/invoices";
import PricingPage from "./pages/pricing";
import RegisterPage from "./pages/auth/register";
import SkillSelectionPage from "./pages/auth/skill-selection";
import ConnectProfilePage from "./pages/auth/connect-profile";
import ProfileSetupPage from "./pages/auth/profile-setup";
import ProfileDetailsPage from "./pages/auth/profile-details";
import LanguageDatePage from "./pages/auth/language-date";
import EmailVerificationPage from "./pages/auth/email-verification";
import PaymentVerificationPage from "./pages/auth/payment-verification";
import MembershipPage from "./pages/auth/membership";
import AddExperiencePage from "./pages/auth/add-experience";
import RequestReferencePage from "./pages/auth/request-reference";
import AddReferencesPage from "./pages/auth/add-references";
import ClientOnboardingPage from "./pages/auth/client-onboarding";
import TermsPage from "./pages/terms";
import PrivacyPolicyPage from "./pages/privacy-policy";
import HelpSupportPage from "./pages/help-support";
import TrustSafety from "./pages/trust-safety";
import CarrerPage from "./pages/careers";
import UIElementsPage from "./pages/ui-elements";
import { i } from "framer-motion/client";

export default function RoutesComponent() {
  return (
    <>
      <Routes>
        <Route path="/">
          <Route index element={<HomePage1 />} />
          <Route path="home-1" element={<HomePage1 />} />
          <Route path="home-2" element={<HomePage2 />} />
          <Route path="home-3" element={<HomePage3 />} />
          <Route path="home-4" element={<HomePage4 />} />
          <Route path="home-5" element={<HomePage5 />} />
          <Route path="home-6" element={<HomePage6 />} />
          <Route path="home-7" element={<HomePage7 />} />
          <Route path="home-8" element={<HomePage8 />} />
          <Route path="home-9" element={<HomePage9 />} />
          <Route path="home-10" element={<HomePage10 />} />
          <Route path="home-11" element={<HomePage11 />} />
          <Route path="home-12" element={<HomePage12 />} />
          <Route path="home-13" element={<HomePage13 />} />
          <Route path="home-14" element={<HomePage14 />} />
          <Route path="home-15" element={<HomePage15 />} />
          <Route path="home-16" element={<HomePage16 />} />
          <Route path="home-17" element={<HomePage17 />} />
          <Route path="home-18" element={<HomePage18 />} />
          <Route path="home-19" element={<HomePage19 />} />
          <Route path="home-20" element={<HomePage20 />} />
          <Route path="service-1" element={<ServicePage1 />} />
          <Route path="service-2" element={<ServicePage2 />} />
          <Route path="service-3" element={<ServicePage3 />} />
          <Route path="service-4" element={<ServicePage4 />} />
          <Route path="service-5" element={<ServicePage5 />} />
          <Route path="service-6" element={<ServicePage6 />} />
          <Route path="service-7" element={<ServicePage7 />} />
          <Route path="service-single" element={<ServicePageSingle1 />} />
          <Route path="service-single/:id" element={<ServicePageSingle11 />} />
          <Route path="service-single-v2" element={<ServicePageSingle2 />} />
          <Route
            path="service-single-v2/:id"
            element={<ServicePageSingle22 />}
          />
          <Route path="service-single-v3" element={<ServicePageSingle3 />} />
          <Route
            path="service-single-v3/:id"
            element={<ServicePageSingle33 />}
          />
          <Route path="service-all" element={<ServicAllePage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="category-details" element={<CategoryDetailsPage />} />
          <Route path="project-1" element={<ProjectPage1 />} />
          <Route path="project-2" element={<ProjectPage2 />} />
          <Route path="project-3" element={<ProjectPage3 />} />
          <Route path="project-4" element={<ProjectPage4 />} />
          <Route path="project-single" element={<ProjectPageSingle1 />} />
          <Route path="project-single/:id" element={<ProjectPageSingle11 />} />
          <Route path="project-single-v2" element={<ProjectPageSingle2 />} />
          <Route
            path="project-single-v2/:id"
            element={<ProjectPageSingle22 />}
          />
          <Route path="project-single-v3" element={<ProjectPageSingle3 />} />
          <Route
            path="project-single-v3/:id"
            element={<ProjectPageSingle33 />}
          />
          <Route path="project-languages" element={<ProjectLanguagesPage />} />
          <Route path="job-1" element={<JobPage1 />} />
          <Route path="job-2" element={<JobPage2 />} />
          <Route path="job-3" element={<JobPage3 />} />
          <Route path="job-single" element={<JobPageSingle1 />} />
          <Route path="job-single/:id" element={<JobPageSingle11 />} />
          <Route path="contests" element={<ContestsListingPage />} />

          {/* Client Routes - Protected */}
          <Route path="clientpages/clientdashboard" element={<ProtectedRoute allowedRoles={['client']}><ClientDashboard /></ProtectedRoute>} />
          <Route path="clientpages/post-a-project" element={<ProtectedRoute allowedRoles={['client']}><PostProject /></ProtectedRoute>} />
          <Route path="clientpages/my-projects" element={<ProtectedRoute allowedRoles={['client']}><MyProjects /></ProtectedRoute>} />
          <Route path="clientpages/browse-freelancers" element={<ProtectedRoute allowedRoles={['client']}><BrowseFreelancers /></ProtectedRoute>} />
          <Route path="clientpages/received-bids" element={<ProtectedRoute allowedRoles={['client']}><ReceivedBids /></ProtectedRoute>} />
          <Route path="clientpages/contests" element={<ProtectedRoute allowedRoles={['client']}><ClientContestsPage /></ProtectedRoute>} />
          <Route path="clientpages/messages" element={<ProtectedRoute allowedRoles={['client']}><ClientMessages /></ProtectedRoute>} />
          <Route path="clientpages/messages-chat" element={<ProtectedRoute allowedRoles={['client']}><MessageChat /></ProtectedRoute>} />
          
          {/* Unified Messages Chat - Works for both Client and Freelancer */}
          <Route path="messages-chat" element={<ProtectedRoute allowedRoles={['client', 'freelancer']}><UnifiedMessagesChat /></ProtectedRoute>} />
          <Route path="notifications" element={<ProtectedRoute allowedRoles={['client', 'freelancer']}><NotificationsPage /></ProtectedRoute>} />
          <Route path="favorites" element={<ProtectedRoute allowedRoles={['client', 'freelancer']}><FavoritesPage /></ProtectedRoute>} />
          
          <Route path="clientpages/invoices" element={<ProtectedRoute allowedRoles={['client']}><Invoices /></ProtectedRoute>} />
          <Route path="clientpages/milestones" element={<ProtectedRoute allowedRoles={['client']}><Milestones /></ProtectedRoute>} />
          <Route path="clientpages/wallets" element={<ProtectedRoute allowedRoles={['client']}><Wallets /></ProtectedRoute>} />
          <Route path="clientpages/company-profile" element={<ProtectedRoute allowedRoles={['client']}><CompanyProfile /></ProtectedRoute>} />
          <Route path="clientpages/analytics" element={<ProtectedRoute allowedRoles={['client']}><Analytics /></ProtectedRoute>} />
          <Route path="clientpages/settings" element={<ProtectedRoute allowedRoles={['client']}><Settings /></ProtectedRoute>} />

          {/* Old client routes - for backward compatibility - Protected */}
          <Route path="client-dashboard" element={<ProtectedRoute allowedRoles={['client']}><ClientDashboard /></ProtectedRoute>} />
          <Route path="post-a-project" element={<ProtectedRoute allowedRoles={['client']}><PostProject /></ProtectedRoute>} />
          <Route path="my-projects" element={<ProtectedRoute allowedRoles={['client']}><MyProjects /></ProtectedRoute>} />
          <Route path="browse-freelancers" element={<ProtectedRoute allowedRoles={['client']}><BrowseFreelancers /></ProtectedRoute>} />
          <Route path="received-bids" element={<ProtectedRoute allowedRoles={['client']}><ReceivedBids /></ProtectedRoute>} />
          <Route path="contests" element={<ProtectedRoute allowedRoles={['client']}><ClientContestsPage /></ProtectedRoute>} />
          <Route path="messages" element={<ProtectedRoute allowedRoles={['client']}><ClientMessages /></ProtectedRoute>} />
          {/* messages-chat is now a unified route defined above */}
          <Route path="invoices" element={<ProtectedRoute allowedRoles={['client']}><Invoices /></ProtectedRoute>} />
          <Route path="milestones" element={<ProtectedRoute allowedRoles={['client']}><Milestones /></ProtectedRoute>} />
          <Route path="wallets" element={<ProtectedRoute allowedRoles={['client']}><Wallets /></ProtectedRoute>} />
          <Route path="company-profile" element={<ProtectedRoute allowedRoles={['client']}><CompanyProfile /></ProtectedRoute>} />
          <Route path="analytics" element={<ProtectedRoute allowedRoles={['client']}><Analytics /></ProtectedRoute>} />
          <Route path="settings" element={<ProtectedRoute allowedRoles={['client']}><Settings /></ProtectedRoute>} />

          {/* Freelancer Routes */}
          <Route path="freelancerpages/freelancer-dashboard" element={<FreelancerDashboardPage />} />
          <Route path="freelancerpages/lists" element={<ListsPage />} />
          <Route path="freelancerpages/tasklists" element={<TasklistsPage />} />
          <Route path="freelancerpages/services" element={<ServicesPage />} />
          <Route path="freelancerpages/inbox" element={<ProtectedRoute allowedRoles={['freelancer']}><UnifiedMessagesChat /></ProtectedRoute>} />
          <Route path="freelancerpages/feedback" element={<FeedbackPage />} />
          <Route path="freelancerpages/project-updates" element={<ProjectupdatesPage />} />
          <Route path="freelancerpages/bookmarks" element={<BookmarksPage />} />
          <Route path="freelancerpages/prototyper" element={<PrototyperPage />} />
          <Route path="freelancerpages/browse-projects" element={<BrowseProjects />} />
          <Route path="freelancerpages/contests" element={<FreelancerContestsPage />} />
          <Route path="freelancerpages/project-single/:id" element={<FreelancerProjectSinglePage />} />
          <Route path="freelancerpages/active-projects" element={<ActiveProjects />} />
          <Route path="freelancerpages/my-projects" element={<ActiveProjects />} />
          <Route path="freelancerpages/messages" element={<ProtectedRoute allowedRoles={['freelancer']}><UnifiedMessagesChat /></ProtectedRoute>} />
          <Route path="freelancerpages/milestones" element={<FreelancerMilestones />} />
          <Route path="freelancerpages/withdrawals" element={<Withdrawals />} />
          <Route path="freelancerpages/subscriptions" element={<Subscriptions />} />
          <Route path="freelancerpages/skill-assessment" element={<SkillAssessment />} />
          <Route path="freelancerpages/kyc" element={<KYC />} />
          <Route path="freelancerpages/disputes" element={<Disputes />} />
          <Route path="freelancerpages/payment-sharing" element={<PaymentVerificationPage />} />

          {/* Profile Submenu Routes */}
          <Route path="freelancerpages/profile" element={<EditProfile />} />
          <Route path="freelancerpages/profile/portfolio" element={<Portfolio />} />
          <Route path="freelancerpages/profile/skills" element={<Skills />} />
          <Route path="freelancerpages/profile/certifications" element={<Certifications />} />
          <Route path="freelancerpages/profile/languages" element={<Languages />} />

          {/* My Bids Submenu Routes */}
          <Route path="freelancerpages/my-bids" element={<BidsStatsSection />} />

          {/* Wallet Submenu Routes */}
          <Route path="freelancerpages/wallet" element={<Wallet />} />
          <Route path="freelancerpages/wallet/pending" element={<PendingBalance />} />
          <Route path="freelancerpages/wallet/held" element={<HeldBalance />} />

          {/* Analytics Submenu Routes */}
          <Route path="freelancerpages/analytics" element={<EarningsAnalytics />} />

          {/* Settings Submenu Routes */}
          <Route path="freelancerpages/settings/account" element={<AccountSettings />} />
          <Route path="freelancerpages/settings/notifications" element={<Notifications />} />
          <Route path="freelancerpages/settings/security" element={<Security />} />

          {/* Old freelancer routes - for backward compatibility */}
          <Route path="freelancer-dashboard" element={<FreelancerDashboard />} />
          <Route path="freelancer/dashboard" element={<FreelancerDashboardPage />} />
          <Route path="freelancer/browse-projects" element={<BrowseProjects />} />
          <Route path="freelancer/contests" element={<FreelancerContestsPage />} />
          <Route path="freelancer/active-projects" element={<ActiveProjects />} />
          <Route path="freelancer/messages" element={<ProtectedRoute allowedRoles={['freelancer']}><UnifiedMessagesChat /></ProtectedRoute>} />
          <Route path="freelancer/withdrawals" element={<Withdrawals />} />
          <Route path="freelancer/subscriptions" element={<Subscriptions />} />
          <Route path="freelancer/subscription/success" element={<SubscriptionSuccess />} />
          <Route path="freelancer/skill-assessment" element={<SkillAssessment />} />
          <Route path="freelancer/kyc" element={<KYC />} />
          <Route path="freelancer/disputes" element={<Disputes />} />
          <Route path="freelancer/profile" element={<DasbPageMyProfile />} />
          <Route path="freelancer/profile/portfolio" element={<Portfolio />} />
          <Route path="freelancer/profile/skills" element={<Skills />} />
          <Route path="freelancer/profile/certifications" element={<Certifications />} />
          <Route path="freelancer/profile/languages" element={<Languages />} />
          <Route path="freelancer/my-bids" element={<BidsStatsSection />} />
          <Route path="freelancer/wallet" element={<Wallet />} />
          <Route path="freelancer/wallet/pending" element={<PendingBalance />} />
          <Route path="freelancer/wallet/held" element={<HeldBalance />} />
                    <Route path="freelancer/wallet/success" element={<WalletSuccess />} />
          <Route path="freelancer/analytics" element={<EarningsAnalytics />} />
          <Route path="freelancer/settings/account" element={<AccountSettings />} />
          <Route path="freelancer/settings/notifications" element={<Notifications />} />
          <Route path="freelancer/settings/security" element={<Security />} />

          {/* Admin Routes - 4 Admin Types (Super Admin uses /dashboard) */}

          {/* Finance Admin Routes - Protected */}
          <Route path="adminpages/finance-admin/dashboard" element={<ProtectedRoute allowedRoles={['finance_admin']}><FinanceAdminDashboard /></ProtectedRoute>} />
          <Route path="adminpages/finance-admin/withdrawals" element={<ProtectedRoute allowedRoles={['finance_admin']}><FinanceWithdrawals /></ProtectedRoute>} />
          <Route path="adminpages/finance-admin/transactions" element={<ProtectedRoute allowedRoles={['finance_admin']}><FinanceTransactions /></ProtectedRoute>} />
          <Route path="adminpages/finance-admin/payments" element={<ProtectedRoute allowedRoles={['finance_admin']}><FinancePayments /></ProtectedRoute>} />
          <Route path="adminpages/finance-admin/refunds" element={<ProtectedRoute allowedRoles={['finance_admin']}><FinanceRefunds /></ProtectedRoute>} />
          <Route path="adminpages/finance-admin/reports" element={<ProtectedRoute allowedRoles={['finance_admin']}><FinanceReports /></ProtectedRoute>} />

          {/* Support Admin Routes */}
          <Route path="adminpages/support-admin/dashboard" element={<SupportAdminDashboard />} />
          <Route path="adminpages/support-admin/disputes" element={<SupportDisputes />} />
          <Route path="adminpages/support-admin/tickets" element={<SupportTickets />} />
          <Route path="adminpages/support-admin/messages" element={<SupportMessages />} />
          <Route path="adminpages/support-admin/user-reports" element={<SupportUserReports />} />

          {/* Marketing Admin Routes */}
          <Route path="adminpages/marketing-admin/dashboard" element={<MarketingAdminDashboard />} />
          <Route path="adminpages/marketing-admin/campaigns" element={<MarketingCampaigns />} />
          <Route path="adminpages/marketing-admin/banners" element={<MarketingBanners />} />
          <Route path="adminpages/marketing-admin/analytics" element={<MarketingAnalytics />} />
          <Route path="adminpages/marketing-admin/newsletters" element={<MarketingNewsletters />} />
          <Route path="adminpages/marketing-admin/seo" element={<MarketingSeoTools />} />

          {/* Content Admin Routes */}
          <Route path="adminpages/content-admin/dashboard" element={<ContentAdminDashboard />} />
          <Route path="adminpages/content-admin/blog-posts" element={<ContentBlogPosts />} />
          <Route path="adminpages/content-admin/cms-pages" element={<ContentCMSPages />} />
          <Route path="adminpages/content-admin/faqs" element={<ContentFAQs />} />

          {/* Super Admin Analytics */}
          <Route path="adminpages/super-admin/analytics" element={<ProtectedRoute allowedRoles={['super_admin']}><AdminAnalyticsDashboard /></ProtectedRoute>} />

          {/* Main dashboard route - Super Admin uses original working dashboard - Protected */}
          <Route path="dashboard" element={<ProtectedRoute allowedRoles={['super_admin']}><DasbPageDashboard /></ProtectedRoute>} />
          <Route path="user-management" element={<DasbPageUserManagement />} />
          <Route path="saved" element={<DasbPageSaved />} />
          <Route path="message" element={<DasbPageMessage />} />
          <Route path="reviews" element={<DasbPageReviews />} />
          <Route path="invoice" element={<DasbPageInvoice />} />
          <Route
            path="/dashboard/invoice-details/:id"
            element={<InvoiceDetailsPage />}
          />          <Route path="payouts" element={<DasbPagePayouts />} />
          <Route path="statements" element={<DasbPageStatements />} />
          <Route path="escrow-manager" element={<DasbPageEscrowManager />} />
          <Route path="manage-services" element={<DasbPageManageService />} />
          <Route path="manage-jobs" element={<DasbPageManageJobs />} />
          <Route path="manage-projects" element={<DasbPageManageProjects />} />
          <Route path="subcribtion" element={<DasbPageSubscribtion />} />
          <Route path="admin-management" element={<DasbPageAdminManagement />} />
          <Route path="system-logs" element={<DashboardSystemLogs />} />
          <Route path="create-projects" element={<DasbPageCreateProject />} />
          <Route path="my-profile" element={<DasbPageMyProfile />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="social-callback" element={<SocialCallbackPage />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="employee-1" element={<EmploeePage1 />} />
          <Route path="employee-2" element={<EmploeePage2 />} />
          <Route path="employee-single" element={<EmploeePageSingle1 />} />
          <Route path="employee-single/:id" element={<EmploeePageSingle11 />} />
          <Route path="freelancer-1" element={<FreelancerPage1 />} />
          <Route path="freelancer-2" element={<FreelancerPage2 />} />
          <Route path="freelancer-3" element={<FreelancerPage3 />} />
          <Route path="freelancer-single" element={<FreelancerPageSingle1 />} />
          <Route
            path="freelancer-single/:id"
            element={<FreelancerPageSingle11 />}
          />
          <Route
            path="freelancer-single-v2"
            element={<FreelancerPageSingle2 />}
          />
          <Route
            path="freelancer-single-v2/:id"
            element={<FreelancerPageSingle22 />}
          />
          <Route
            path="freelancer-single-v3"
            element={<FreelancerPageSingle3 />}
          />
          <Route
            path="freelancer-single-v3/:id"
            element={<FreelancerPageSingle33 />}
          />
          {/* Public Freelancer Profile */}
          <Route path="freelancers/:freelancer_id" element={<ProtectedRoute allowedRoles={['client']}><FreelancerProfile /></ProtectedRoute>} />
          <Route path="become-seller" element={<BecameSellerPage />} />
          <Route path="about-1" element={<AboutPage1 />} />
          <Route path="about-2" element={<AboutPage2 />} />
          <Route path="blog-1" element={<BlogPage1 />} />
          <Route path="blog-2" element={<BlogPage2 />} />
          <Route path="blog-3" element={<BlogPage3 />} />
          <Route path="blog-single" element={<BlogSinglePage1 />} />
          <Route path="blog-single/:id" element={<BlogSinglePage11 />} />
          <Route path="shop-list" element={<ShopPageList />} />
          <Route path="shop-cart" element={<ShopPageCart />} />
          <Route path="shop-checkout" element={<ShopPageCheckout />} />
          <Route path="shop-order" element={<ShopPageOrder />} />
          <Route path="shop-single" element={<ShopPageSingle1 />} />
          <Route path="shop-single/:id" element={<ShopPageSingle11 />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="not-found" element={<NotFound />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="help" element={<HelpPage />} />
          <Route path="invoices" element={<InvoicePage />} />
          <Route path="pricing" element={<PricingPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="skill-selection" element={<SkillSelectionPage />} />
          <Route path="connect-profile" element={<ConnectProfilePage />} />
          <Route path="profile-setup" element={<ProfileSetupPage />} />
          <Route path="profile-details" element={<ProfileDetailsPage />} />
          <Route path="language-date" element={<LanguageDatePage />} />
          <Route path="email-verification" element={<EmailVerificationPage />} />
          <Route path="payment-verification" element={<PaymentVerificationPage />} />
          <Route path="membership" element={<MembershipPage />} />
          <Route path="add-experience" element={<AddExperiencePage />} />
          <Route path="request-reference" element={<RequestReferencePage />} />
          <Route path="add-references" element={<AddReferencesPage />} />
          <Route path="client-onboarding" element={<ClientOnboardingPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="terms-conditions" element={<TermsPage />} />
          <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="about-us" element={<AboutPage1 />} />
          <Route path="help-support" element={<HelpSupportPage />} />
          <Route path="trust-safety" element={<TrustSafety />} />
          <Route path="careers" element={<CarrerPage />} />
          <Route path="ui-elements" element={<UIElementsPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}

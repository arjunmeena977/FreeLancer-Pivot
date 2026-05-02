export const dasboardNavigation = [
  {
    id: 1,
    name: "Dashboard",
    icon: "flaticon-home mr15",
    path: "/dashboard",
  },
  {
    id: 2,
    name: "User Management",
    icon: "flaticon-document",
    path: "/user-management",
  },
  {
    id: 3,
    name: "Category Manager",
    icon: "flaticon-like",
    path: "/saved",
  },
  {
    id: 4,
    name: "Message",
    icon: "flaticon-chat",
    path: "/messages-chat",
  },
  {
    id: 5,
    name: "Reviews",
    icon: "flaticon-review-1",
    path: "/reviews",
  },
  {
    id: 6,
    name: "Invoice",
    icon: "flaticon-receipt",
    path: "/invoice",
  },
  {
    id: 7,
    name: "Payouts",
    icon: "flaticon-dollar",
    path: "/payouts",
  },
  {
    id: 8,
    name: "Statements",
    icon: "flaticon-web",
    path: "/statements",
  },
  {
    id: 9,
    name: "Escrow Manager",
    icon: "flaticon-web",
    path: "/escrow-manager",
  },
  {
    id: 10,
    name: "Manage Services",
    icon: "flaticon-presentation",
    path: "/manage-services",
  },
  {
    id: 11,
    name: "Manage Jobs",
    icon: "flaticon-briefcase",
    path: "/manage-jobs",
  },
  {
    id: 12,
    name: "Manage Project",
    icon: "flaticon-content",
    path: "/manage-projects",
  },
  {
    id: 13,
    name: "Subscribtion",
    icon: "flaticon-document",
    path: "/subcribtion",
  },
  {
    id: 14,
    name: "Admin Management",
    icon: "flaticon-document",
    path: "/admin-management",
  },
  // {
  //   id: 15,
  //   name: "Platform Settings",
  //   icon: "flaticon-settings",
  //   path: "/platform-settings",
  // },
  {
    id: 15,
    name: "System Logs",
    icon: "flaticon-document",
    path: "/system-logs",
  },
  {
    id: 16,
    name: "Create Project",
    icon: "flaticon-content",
    path: "/create-projects",
  },
  {
    id: 17,
    name: "My Profile",
    icon: "flaticon-photo",
    path: "/my-profile",
  },
  {
    id: 18,
    name: "Logout",
    icon: "flaticon-logout",
    path: "/login",
  },
];

// Client Dashboard Navigation
export const clientDashboardNavigation = [
  {
    id: 1,
    name: "Dashboard",
    icon: "flaticon-home",
    path: "/client-dashboard",
  },
  {
    id: 2,
    name: "Post a Projects",
    icon: "flaticon-content",
    path: "/post-a-project",
  },
  {
    id: 3,
    name: "My Projects",
    icon: "flaticon-content",
    path: "/my-projects",
  },
  {
    id: 4,
    name: "Browse Freelancers ",
    icon: "flaticon-content",
    path: "/browse-freelancers",
  },
  {
    id: 5,
    name: "Received Bids",
    icon: "flaticon-like",
    path: "/received-bids",
  },
  {
    id: 6,
    name: "Contests",
    icon: "flaticon-briefcase",
    path: "/contests",
  },
  {
    id: 7,
    name: "Milestones",
    icon: "flaticon-dollar",
    path: "/milestones",
  },
  {
    id: 8,
    name: "Wallet",
    icon: "flaticon-dollar",
    path: "/wallets",
  },
  {
    id: 9,
    name: "Messages",
    icon: "flaticon-review-1",
    path: "/messages-chat",
  },
  {
    id: 10,
    name: "Invoices",
    icon: "flaticon-receipt",
    path: "/invoices",
  },
  {
    id: 11,
    name: "Analytics",
    icon: "flaticon-photo",
    path: "/analytics",
  },
  {
    id: 12,
    name: "Company Profile",
    icon: "flaticon-photo",
    path: "/company-profile",
  },
   {
    id: 13,
    name: "Settings",
    icon: "flaticon-photo",
    path: "/settings",
  },
  {
    id: 14,
    name: "Logout",
    icon: "flaticon-logout",
    path: "/login",
  },
];

// Freelancer Dashboard Navigation
export const freelancerDashboardNavigation = [
  // ====================
  // START
  // ====================
  {
    id: 1,
    name: "Dashboard",
    icon: "flaticon-home mr15",
    path: "/freelancer/dashboard",
  },

  {
    id: 2,
    name: "My Profile",
    icon: "flaticon-photo mr15",
    path: "/my-profile",
  },

  {
    id: 3,
    name: "Browse Projects",
    icon: "flaticon-briefcase mr15",
    path: "/freelancer/browse-projects",
  },

  {
    id: 4,
    name: "Contests",
    icon: "flaticon-flag mr15",
    path: "/freelancer/contests",
  },

  {
    id: 5,
    name: "My Bids",
    icon: "flaticon-document mr15",
    path: "/freelancer/my-bids",
  },

  {
    id: 6,
    name: "Active Projects",
    icon: "flaticon-document mr15",
    path: "/freelancer/active-projects",
  },

  {
    id: 7,
    name: "Messages",
    icon: "flaticon-chat mr15",
    path: "/messages-chat",
  },

  {
  id: 8,
  name: "Wallet",
  icon: "flaticon-wallet mr15",
  path: "/freelancer/wallet",
  submenu: [
    { 
      name: "Available Balance", 
      path: "/freelancer/wallet",
      icon: "flaticon-money-bag" 
    },
    { 
      name: "Pending", 
      path: "/freelancer/wallet/pending",
      icon: "flaticon-clock" 
    },
    { 
      name: "Held (Dispute)", 
      path: "/freelancer/wallet/held",
      icon: "flaticon-warning" 
    },
  ],
},


  {
    id: 9,
    name: "Withdrawals",
    icon: "flaticon-dollar mr15",
    path: "/freelancer/withdrawals",
  },

  {
    id: 10,
    name: "Subscriptions",
    icon: "flaticon-content mr15",
    path: "/freelancer/subscriptions",
  },

  {
    id: 11,
    name: "Analytics",
    icon: "flaticon-content mr15",
    path: "/freelancer/analytics",
  },

  {
    id: 12,
    name: "Skill Assessment",
    icon: "flaticon-document mr15",
    path: "/freelancer/skill-assessment",
  },

  {
    id: 13,
    name: "KYC Verification",
    icon: "flaticon-document mr15",
    path: "/freelancer/kyc",
  },

  {
    id: 14,
    name: "Disputes",
    icon: "flaticon-wallet mr15",
    path: "/freelancer/disputes",
  },

  // ====================
  // ACCOUNT SETTINGS
  // ====================
  {
    id: 15,
    name: "Settings",
    icon: "flaticon-briefcase mr15",
    path: "/freelancer/settings",
    submenu: [
      { name: "Account Settings", path: "/freelancer/settings/account" },
      { name: "Notifications", path: "/freelancer/settings/notifications" },
      { name: "Security", path: "/freelancer/settings/security" },
    ],
  },

  {
    id: 16,
    name: "Logout",
    icon: "flaticon-logout mr15",
    path: "/logout",
  },
];


export const invoice = [
  {
    id: 1,
    invoiceId: 99,
    invoiceName: "App Services",
    purchaseDate: "April 9, 2023",
    amount: 1.2,
    status: 1,
  },
  {
    id: 2,
    invoiceId: 99,
    invoiceName: "App Services",
    purchaseDate: "April 9, 2023",
    amount: 1.2,
    status: 2,
  },
  {
    id: 3,
    invoiceId: 99,
    invoiceName: "App Services",
    purchaseDate: "April 9, 2023",
    amount: 1.2,
    status: 2,
  },
  {
    id: 4,
    invoiceId: 99,
    invoiceName: "App Services",
    purchaseDate: "April 9, 2023",
    amount: 1.2,
    status: 3,
  },
  {
    id: 5,
    invoiceId: 99,
    invoiceName: "App Services",
    purchaseDate: "April 9, 2023",
    amount: 1.2,
    status: 3,
  },
  {
    id: 6,
    invoiceId: 99,
    invoiceName: "App Services",
    purchaseDate: "April 9, 2023",
    amount: 1.2,
    status: 2,
  },
  {
    id: 7,
    invoiceId: 99,
    invoiceName: "App Services",
    purchaseDate: "April 9, 2023",
    amount: 1.2,
    status: 2,
  },
  {
    id: 8,
    invoiceId: 99,
    invoiceName: "App Services",
    purchaseDate: "April 9, 2023",
    amount: 1.2,
    status: 1,
  },
  {
    id: 9,
    invoiceId: 99,
    invoiceName: "App Services",
    purchaseDate: "April 9, 2023",
    amount: 1.2,
    status: 3,
  },
];

export const payout = [
  {
    id: 1,
    amount: 1.8,
    date: "April 9, 2023",
    method: "Paypal",
    status: 1,
  },
  {
    id: 2,
    amount: 1.8,
    date: "April 9, 2023",
    method: "Payoneer",
    status: 2,
  },
  {
    id: 3,
    amount: 1.8,
    date: "April 9, 2023",
    method: "Bank Transfer",
    status: 2,
  },
  {
    id: 4,
    amount: 1.8,
    date: "April 9, 2023",
    method: "Bank Transfer",
    status: 2,
  },
  {
    id: 5,
    amount: 1.8,
    date: "April 9, 2023",
    method: "Paypal",
    status: 2,
  },
  {
    id: 6,
    amount: 1.8,
    date: "April 9, 2023",
    method: "Bank Transfer",
    status: 2,
  },
  {
    id: 7,
    amount: 1.8,
    date: "April 9, 2023",
    method: "Paypal",
    status: 1,
  },
  {
    id: 8,
    amount: 1.8,
    date: "April 9, 2023",
    method: "Payoneer",
    status: 3,
  },
  {
    id: 9,
    amount: 1.8,
    date: "April 9, 2023",
    method: "Payoneer",
    status: 1,
  },
  {
    id: 10,
    amount: 1.8,
    date: "April 9, 2023",
    method: "Paypal",
    status: 3,
  },
];

export const statement = [
  {
    id: 1,
    date: "April 9, 2023",
    type: 1,
    detail: "I will design website UI UX in adobe xd or figma",
    price: 829,
    amount: 829,
  },
  {
    id: 2,
    date: "April 9, 2023",
    type: 1,
    detail: "I will design website UI UX in adobe xd or figma",
    price: 829,
    amount: 829,
  },
  {
    id: 3,
    date: "April 9, 2023",
    type: 2,
    detail: "I will design website UI UX in adobe xd or figma",
    price: 829,
    amount: 829,
  },
  {
    id: 4,
    date: "April 9, 2023",
    type: 2,
    detail: "I will design website UI UX in adobe xd or figma",
    price: 829,
    amount: 829,
  },
  {
    id: 5,
    date: "April 9, 2023",
    type: 2,
    detail: "I will design website UI UX in adobe xd or figma",
    price: 829,
    amount: 829,
  },
  {
    id: 6,
    date: "April 9, 2023",
    type: 1,
    detail: "I will design website UI UX in adobe xd or figma",
    price: 829,
    amount: 829,
  },
  {
    id: 7,
    date: "April 9, 2023",
    type: 2,
    detail: "I will design website UI UX in adobe xd or figma",
    price: 829,
    amount: 829,
  },
  {
    id: 8,
    date: "April 9, 2023",
    type: 2,
    detail: "I will design website UI UX in adobe xd or figma",
    price: 829,
    amount: 829,
  },
];

export const manageService = [
  {
    id: 1,
    img: "/images/listings/g-1.jpg",
    title: "I will design modern websites in figma or adobe xd",
    list: [
      "Delivered within a day",
      "Delivery Time Decreased",
      "Upload apps to Stores",
    ],
    category: "Web & App Design",
    cost: 500,
  },
  {
    id: 2,
    img: "/images/listings/g-2.jpg",
    title: "I will design modern websites in figma or adobe xd",
    list: [
      "Delivered within a day",
      "Delivery Time Decreased",
      "Upload apps to Stores",
    ],
    category: "Web & App Design",
    cost: 500,
  },
  {
    id: 3,
    img: "/images/listings/g-3.jpg",
    title: "I will design modern websites in figma or adobe xd",
    list: [
      "Delivered within a day",
      "Delivery Time Decreased",
      "Upload apps to Stores",
    ],
    category: "Web & App Design",
    cost: 500,
  },
  {
    id: 4,
    img: "/images/listings/g-4.jpg",
    title: "I will design modern websites in figma or adobe xd",
    list: [
      "Delivered within a day",
      "Delivery Time Decreased",
      "Upload apps to Stores",
    ],
    category: "Web & App Design",
    cost: 500,
  },
  {
    id: 5,
    img: "/images/listings/g-5.jpg",
    title: "I will design modern websites in figma or adobe xd",
    list: [
      "Delivered within a day",
      "Delivery Time Decreased",
      "Upload apps to Stores",
    ],
    category: "Web & App Design",
    cost: 500,
  },
];

export const managejob = [
  {
    id: 1,
    img: "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true",
    title: "Marketing and Communications Manager",
    server: "Mailchimp",
    application: 3,
    created: "October 27, 2017",
    expired: "April 25, 2011",
    status: 1,
  },
  {
    id: 2,
    img: "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true",
    title: "Software Engineer",
    server: "Google",
    application: 10,
    created: "June 15, 2022",
    expired: "August 30, 2022",
    status: 1,
  },
  {
    id: 3,
    img: "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true",
    title: "Graphic Designer",
    server: "Adobe",
    application: 5,
    created: "April 8, 2023",
    expired: "July 15, 2023",
    status: 1,
  },
  {
    id: 4,
    img: "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true",
    title: "Sales Associate",
    server: "Salesforce",
    application: 2,
    created: "January 12, 2023",
    expired: "March 20, 2023",
    status: 1,
  },
  {
    id: 5,
    img: "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true",
    title: "Product Manager",
    server: "Amazon",
    application: 8,
    created: "September 5, 2022",
    expired: "December 10, 2022",
    status: 1,
  },
  {
    id: 6,
    img: "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true",
    title: "Customer Support Specialist",
    server: "Zendesk",
    application: 4,
    created: "March 20, 2023",
    expired: "June 30, 2023",
    status: 1,
  },
  {
    id: 7,
    img: "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true",
    title: "Data Analyst",
    server: "Microsoft",
    application: 6,
    created: "November 10, 2022",
    expired: "February 28, 2023",
    status: 1,
  },
];

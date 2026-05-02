// Super Admin Navigation with grouped sections
export const superAdminNavigation = {
  sections: [
    {
      title: "Start",
      items: [
        {
          id: 1,
          name: "Dashboard",
          icon: "flaticon-home",
          path: "/dashboard",
        },
        {
          id: 2,
          name: "User Management",
          icon: "flaticon-document",
          path: "/adminpages/super-admin/user-management",
        },
        {
          id: 3,
          name: "Category Manager",
          icon: "flaticon-like",
          path: "/adminpages/super-admin/categories",
        },
        {
          id: 4,
          name: "Message",
          icon: "flaticon-chat",
          path: "/adminpages/super-admin/messages",
        },
        {
          id: 5,
          name: "Reviews",
          icon: "flaticon-review-1",
          path: "/adminpages/super-admin/reviews",
        },
        {
          id: 6,
          name: "Invoice",
          icon: "flaticon-receipt",
          path: "/adminpages/super-admin/invoices",
        },
        {
          id: 7,
          name: "Payouts",
          icon: "flaticon-dollar",
          path: "/adminpages/super-admin/payouts",
        },
        {
          id: 8,
          name: "Statements",
          icon: "flaticon-web",
          path: "/adminpages/super-admin/statements",
        },
        {
          id: 14,
          name: "Analytics",
          icon: "flaticon-web",
          path: "/adminpages/super-admin/analytics",
        },
      ],
    },
    {
      title: "Organize and Manage",
      items: [
        {
          id: 9,
          name: "Admin Management",
          icon: "flaticon-user",
          path: "/adminpages/super-admin/admin-management",
        },
        
        {
          id: 10,
          name: "System Logs",
          icon: "flaticon-document",
          path: "/adminpages/super-admin/system-logs",
        },
        {
          id: 11,
          name: "All Services",
          icon: "flaticon-content",
          path: "/adminpages/super-admin/services",
        },
      ],
    },
    {
      title: "Account",
      items: [
        {
          id: 12,
          name: "My Profile",
          icon: "flaticon-photo",
          path: "/adminpages/super-admin/profile",
        },
        {
          id: 13,
          name: "Logout",
          icon: "flaticon-logout",
          path: "/login",
          isLogout: true,
        },
      ],
    },
  ],
};

// Finance Admin Navigation
export const financeAdminNavigation = [
  {
    id: 1,
    name: "Dashboard",
    icon: "flaticon-home",
    path: "/adminpages/finance-admin/dashboard",
  },
  {
    id: 2,
    name: "Withdrawal Requests",
    icon: "flaticon-dollar",
    path: "/adminpages/finance-admin/withdrawals",
  },
  {
    id: 3,
    name: "Transactions",
    icon: "flaticon-receipt",
    path: "/adminpages/finance-admin/transactions",
  },
  {
    id: 4,
    name: "Payment Processing",
    icon: "flaticon-dollar",
    path: "/adminpages/finance-admin/payments",
  },
  {
    id: 5,
    name: "Refunds",
    icon: "flaticon-like",
    path: "/adminpages/finance-admin/refunds",
  },
  {
    id: 6,
    name: "Financial Reports",
    icon: "flaticon-web",
    path: "/adminpages/finance-admin/reports",
  },
];

// Support Admin Navigation
export const supportAdminNavigation = [
  {
    id: 1,
    name: "Dashboard",
    icon: "flaticon-home",
    path: "/adminpages/support-admin/dashboard",
  },
  {
    id: 2,
    name: "Disputes",
    icon: "flaticon-content",
    path: "/adminpages/support-admin/disputes",
  },
  {
    id: 3,
    name: "Support Tickets",
    icon: "flaticon-document",
    path: "/adminpages/support-admin/tickets",
  },
  {
    id: 4,
    name: "Messages",
    icon: "flaticon-chat",
    path: "/adminpages/support-admin/messages",
  },
  {
    id: 5,
    name: "User Reports",
    icon: "flaticon-review-1",
    path: "/adminpages/support-admin/user-reports",
  },
];

// Marketing Admin Navigation
export const marketingAdminNavigation = [
  {
    id: 1,
    name: "Dashboard",
    icon: "flaticon-home",
    path: "/adminpages/marketing-admin/dashboard",
  },
  {
    id: 2,
    name: "Email Campaigns",
    icon: "flaticon-mail",
    path: "/adminpages/marketing-admin/campaigns",
  },
  {
    id: 3,
    name: "Banners",
    icon: "flaticon-presentation",
    path: "/adminpages/marketing-admin/banners",
  },
  {
    id: 4,
    name: "Analytics",
    icon: "flaticon-web",
    path: "/adminpages/marketing-admin/analytics",
  },
  {
    id: 5,
    name: "Newsletters",
    icon: "flaticon-document",
    path: "/adminpages/marketing-admin/newsletters",
  },
  {
    id: 6,
    name: "SEO Tools",
    icon: "flaticon-search",
    path: "/adminpages/marketing-admin/seo",
  },
];

// Content Admin Navigation
export const contentAdminNavigation = [
  {
    id: 1,
    name: "Dashboard",
    icon: "flaticon-home",
    path: "/adminpages/content-admin/dashboard",
  },
  {
    id: 2,
    name: "Blog Posts",
    icon: "flaticon-content",
    path: "/adminpages/content-admin/blog-posts",
  },
  {
  id: 3,
  name: "CMS Pages",
    icon: "flaticon-document",
    path: "/adminpages/content-admin/cms-pages",
    children: [
      {
        id: 31,
        name: "Privacy Policy",
        path: "/adminpages/content-admin/cms-pages/privacy-policy",
      },
      {
        id: 32,
        name: "Terms & Conditions",
        path: "/adminpages/content-admin/cms-pages/terms-and-conditions",
      },
    ],
  },

  {
    id: 4,
    name: "FAQs",
    icon: "flaticon-chat",
    path: "/adminpages/content-admin/faqs",
  },
];

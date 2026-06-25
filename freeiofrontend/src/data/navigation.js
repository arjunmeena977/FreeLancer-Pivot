const menus = [
  {
    id: 1,
    name: "Hire Freelancers",
    path: "/freelancer-1",
    children: [
      {
        id: 1,
        name: "Browse Freelancers",
        path: "/freelancer-1",
      },
      {
        id: 2,
        name: "Browse Talent by Category",
        path: "/search",
      },
      {
        id: 3,
        name: "Project Marketplace",
        path: "/project-1",
      },
    ],
    megaMenu: {
      type: "hire-freelancers",
      leftItems: [
        {
          id: 1,
          title: "By skill",
          description: "Looking for a freelancer with a specific skill? Start here.",
          path: "/search",
          icon: "flaticon-developer",
          featured: true,
        },
        {
          id: 2,
          title: "By location",
          description: "Search for freelancers based on their location and timezone.",
          path: "/freelancer-1",
          icon: "fas fa-location-dot",
        },
        {
          id: 3,
          title: "By category",
          description: "Find freelancers that suit a certain project category.",
          path: "/search",
          icon: "fas fa-layer-group",
        },
      ],
      cards: [
        {
          id: 1,
          title: "Graphic designers",
          path: "/search?q=graphic%20design",
          image: "/images/hire-freelancers/black-graphix-01.png",
        },
        {
          id: 2,
          title: "Website designers",
          path: "/search?q=website%20design",
          image: "/images/hire-freelancers/web-developer-01.png",
        },
        {
          id: 3,
          title: "Mobile app developers",
          path: "/search?q=mobile%20app",
          image: "/images/hire-freelancers/mobile-app-developer-01.png",
        },
        {
          id: 4,
          title: "Software developers",
          path: "/search?q=software%20development",
          image: "/images/hire-freelancers/software-developer.png",
        },
        {
          id: 5,
          title: "3D artists",
          path: "/search?q=3d%20artist",
          image: "/images/hire-freelancers/3d-designer-01.png",
        },
        {
          id: 6,
          title: "Illustration",
          path: "/search?q=illustration",
          image: "/images/hire-freelancers/illustration-designer-01.png",
        },
      ],
      popularLabel: "Popular freelancer categories",
      viewMoreLabel: "View more",
      viewMorePath: "/freelancer-1",
    },
  },
  {
    id: 2,
    name: "Find Work",
    path: "/job-2",
    children: [
      {
        id: 1,
        name: "Browse Jobs",
        path: "/job-2",
      },
      {
        id: 2,
        name: "Featured Jobs",
        path: "/job-1",
      },
      {
        id: 3,
        name: "All Projects",
        path: "/project-1",
      },
      {
        id: 4,
        name: "By Skill",
        path: "/search",
      },
    ],
    megaMenu: {
      type: "find-work",
      leftItems: [
        {
          id: 1,
          title: "By skill",
          description: "Search for work that requires a particular skill.",
          path: "/search",
          icon: "flaticon-developer",
          featured: true,
        },
        {
          id: 2,
          title: "By language",
          description: "Find projects that are in your language.",
          path: "/project-languages",
          icon: "flaticon-translator",
        },
        {
          id: 3,
          title: "Featured jobs",
          description: "Explore our current list of featured projects.",
          path: "/job-2?featured=true",
          icon: "flaticon-goal",
        },
        {
          id: 4,
          title: "Find contests",
          description: "Browse contests and earn for your best ideas.",
          path: "/contests",
          icon: "flaticon-menu",
        },
      ],
      cards: [
        {
          id: 1,
          title: "Website jobs",
          path: "/job-2?q=website",
          image: "/images/find-work/web-design-01.png",
        },
        {
          id: 2,
          title: "Graphic design jobs",
          path: "/job-1?q=graphic%20design",
          image: "/images/find-work/geomatrix-01.png",
        },
        {
          id: 3,
          title: "Data entry jobs",
          path: "/project-1?q=data%20entry",
          image: "/images/find-work/data-entry-01.png",
        },
        {
          id: 4,
          title: "Mobile app development jobs",
          path: "/project-1?q=mobile%20app",
          image: "/images/find-work/app-developer-01.png",
        },
        {
          id: 5,
          title: "Internet marketing jobs",
          path: "/search?q=internet%20marketing&type=project",
          image: "/images/find-work/network-marketing-01.png",
        },
        {
          id: 6,
          title: "Local jobs",
          path: "/job-2?q=local",
          image: "/images/find-work/find-job-01.png",
        },
      ],
      popularLabel: "Other popular jobs",
      viewMoreLabel: "View more",
      viewMorePath: "/job-2",
    },
  },
  {
    id: 3,
    name: "Solutions",
    path: "/about-1",
    children: [
      {
        id: 1,
        name: "Enterprise",
        path: "/about-1",
      },
      {
        id: 2,
        name: "Pricing",
        path: "/pricing",
      },
      {
        id: 3,
        name: "Help Center",
        path: "/help",
      },
      {
        id: 4,
        name: "Contact",
        path: "/contact",
      },
    ],
  },
];

export default menus;

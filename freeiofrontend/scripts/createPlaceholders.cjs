const fs = require('fs');
const pages = ['lists', 'tasklists', 'services', 'feedback', 'project-updates', 'bookmarks', 'prototyper'];

pages.forEach(p => {
  const name = p.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('');
  const content = `import React from 'react';
import FreelancerDashboardLayout from '@/components/dashboard/FreelancerDashboardLayout';

export default function ${name}Page() {
  return (
    <FreelancerDashboardLayout>
      <div className="container p-5">
        <h2>${p.toUpperCase()}</h2>
        <p>This is a placeholder for the ${p} page.</p>
      </div>
    </FreelancerDashboardLayout>
  );
}
`;
  const dirPath = `C:/Users/ADMIN/Desktop/Arjun/Freelance Pivot/FreeLancer-Pivot/freeiofrontend/src/pages/freelancerpages/${p}`;
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  fs.writeFileSync(`${dirPath}/index.jsx`, content);
});

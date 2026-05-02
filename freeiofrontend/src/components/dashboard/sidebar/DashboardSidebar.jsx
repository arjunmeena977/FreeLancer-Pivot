import { dasboardNavigation, clientDashboardNavigation, freelancerDashboardNavigation } from "@/data/dashboard";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function DashboardSidebar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [navigation, setNavigation] = useState(dasboardNavigation);
  const [role, setRole] = useState("admin"); // Default to admin specific structure if needed

  useEffect(() => {
    // Determine user role and set navigation
    if (!user) return;

    const userType = user.user_type;

    if (userType === 'client') {
      setNavigation(clientDashboardNavigation);
      setRole('client');
    } else if (userType === 'freelancer') {
      setNavigation(freelancerDashboardNavigation);
      setRole('freelancer');
    } else {
      // Default / Admin
      setNavigation(dasboardNavigation);
      setRole('admin');
    }
  }, [user]);

  return (
    <>
      <div className="dashboard__sidebar d-none d-lg-block">
        <div className="dashboard_sidebar_list">
          {/* 
             Different roles often have slightly different grouping logic.
             We will render straight list for clients/freelancers if their data structure is flat, 
             or respect sections if defined.
             
             Looking at data/dashboard.js:
             - clientDashboardNavigation is flat list (id 1 to 13).
             - freelancerDashboardNavigation is flat list (id 1 to 15), some with submenus (submenu property).
             - dasboardNavigation (Admin) has logical grouping via slices in the original code.
          */}

          {role === 'admin' ? (
            // Original Admin Layout with sections
            <>
              <p className="fz15 fw400 ff-heading pl30">Start</p>
              {navigation.slice(0, 8).map((item, i) => (
                <div key={i} className="sidebar_list_item mb-1">
                  <Link
                    to={item.path}
                    className={`items - center ${pathname === item.path ? "-is-active" : ""
                      } `}
                  >
                    <i className={`${item.icon} mr15`} />
                    {item.name}
                  </Link>
                </div>
              ))}

              <p className="fz15 fw400 ff-heading pl30 mt30">Organize and Manage</p>

              {navigation.slice(8, 13).map((item, i) => (
                <div key={i} className="sidebar_list_item mb-1">
                  <Link
                    to={item.path}
                    className={`items - center ${pathname === item.path ? "-is-active" : ""
                      } `}
                  >
                    <i className={`${item.icon} mr15`} />
                    {item.name}
                  </Link>
                </div>
              ))}

              <p className="fz15 fw400 ff-heading pl30 mt30">Account</p>
              {navigation.slice(13, 20).map((item, i) => (
                <div key={i} className="sidebar_list_item mb-1">
                  <Link
                    to={item.path}
                    className={`items - center ${pathname === item.path ? "-is-active" : ""
                      } `}
                  >
                    <i className={`${item.icon} mr15`} />
                    {item.name}
                  </Link>
                </div>
              ))}
            </>
          ) : (
            // Client & Freelancer Layout (Dynamic Rendering)
            <>
              <p className="fz15 fw400 ff-heading pl30">Menu</p>
              {navigation.map((item, i) => (
                <div key={i} className="sidebar_list_item mb-1">
                  {/* Check if item has submenu (like Freelancer Wallet/Settings) */}
                  {item.submenu ? (
                    // For simplicity in this step, we just render the main link if path exists, or handle submenu 
                    // The original sidebar didn't seem to have recursive submenu logic visible in the snippet 1-62.
                    // We will just render the main item for now or simple link.
                    <Link
                      to={item.path}
                      className={`items - center ${pathname.startsWith(item.path) ? "-is-active" : ""
                        } `}
                    >
                      <i className={`${item.icon} mr15`} />
                      {item.name}
                    </Link>
                  ) : (
                    <Link
                      to={item.path}
                      className={`items - center ${pathname === item.path ? "-is-active" : ""
                        } `}
                    >
                      <i className={`${item.icon} mr15`} />
                      {item.name}
                    </Link>
                  )}
                </div>
              ))}
            </>
          )}

        </div>
      </div>
    </>
  );
}

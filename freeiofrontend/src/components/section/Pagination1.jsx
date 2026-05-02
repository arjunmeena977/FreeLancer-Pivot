import { useLocation } from "react-router-dom";

export default function Pagination1({ 
  currentPage = 1, 
  totalPages = 1, 
  totalCount = 0, 
  itemsPerPage = 10,
  onPageChange
}) {
  const { pathname } = useLocation();

  // Calculate range of items being shown
  const startItem = totalCount === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalCount);

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;
    
    if (totalPages <= maxPagesToShow) {
      // Show all pages if total is less than max
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show pages with ellipsis
      if (currentPage <= 3) {
        // Show first 5 pages
        for (let i = 1; i <= maxPagesToShow; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        // Show last 5 pages
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - maxPagesToShow + 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Show current page with 2 on each side
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  const handlePageClick = (page) => {
    if (page !== currentPage && page >= 1 && page <= totalPages) {
      onPageChange(page);
      // Scroll to top of page
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      handlePageClick(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      handlePageClick(currentPage + 1);
    }
  };

  // Don't show pagination if there are no items or only one page
  if (totalCount === 0 || totalPages <= 1) {
    return null;
  }

  const pageNumbers = getPageNumbers();

  return (
    <>
      <div
        className={`mbp_pagination text-center ${
          pathname === "/blog-2" || pathname === "/blog-3" ? "mb40-md" : ""
        } ${pathname === "/shop-list" ? "mt30" : ""}`}
      >
        <ul className="page_navigation">
          <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
            <a 
              className="page-link" 
              onClick={handlePrevious}
              style={{ cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
            >
              <span className="fas fa-angle-left" />
            </a>
          </li>
          
          {pageNumbers.map((page, index) => {
            if (page === '...') {
              return (
                <li key={`ellipsis-${index}`} className="page-item">
                  <span className="page-link">...</span>
                </li>
              );
            }
            
            return (
              <li 
                key={page} 
                className={`page-item ${currentPage === page ? 'active' : ''}`}
                aria-current={currentPage === page ? 'page' : undefined}
              >
                <a 
                  className="page-link" 
                  onClick={() => handlePageClick(page)}
                  style={{ cursor: 'pointer' }}
                >
                  {page}
                  {currentPage === page && <span className="sr-only"> (current)</span>}
                </a>
              </li>
            );
          })}
          
          <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
            <a 
              className="page-link" 
              onClick={handleNext}
              style={{ cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
            >
              <span className="fas fa-angle-right" />
            </a>
          </li>
        </ul>
        
        <p className="mt10 mb-0 pagination_page_count text-center">
          {startItem} – {endItem} of {totalCount}+ {totalCount === 1 ? 'project' : 'projects'} available
        </p>
      </div>
    </>
  );
}

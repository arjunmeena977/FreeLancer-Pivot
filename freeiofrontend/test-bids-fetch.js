// Test script to check if bids are being fetched correctly
// Run this in browser console after logging in

async function testBidsFetch() {
  // Get current project ID from URL
  const urlParts = window.location.pathname.split('/');
  const projectId = urlParts[urlParts.length - 1];
  
  console.log('Testing bids fetch for project:', projectId);
  
  // Get auth token from localStorage
  const token = localStorage.getItem('token');
  
  if (!token) {
    console.error('No auth token found. Please log in first.');
    return;
  }
  
  try {
    // Make API call
    const response = await fetch(`http://localhost:2004/api/freelancer/projects/${projectId}/bids`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      console.error('API Error:', response.status, response.statusText);
      const errorData = await response.json();
      console.error('Error details:', errorData);
      return;
    }
    
    const bids = await response.json();
    console.log('✅ Bids fetched successfully!');
    console.log('Number of bids:', bids.length);
    console.log('Bids data:', bids);
    
    // Check if the response is an array
    if (!Array.isArray(bids)) {
      console.warn('⚠️ Response is not an array:', typeof bids);
    }
    
    // Display each bid
    bids.forEach((bid, index) => {
      console.log(`\nBid ${index + 1}:`, {
        bid_id: bid.bid_id,
        freelancer_name: bid.freelancer_name,
        amount: bid.amount,
        delivery_time: bid.delivery_time,
        proposal: bid.proposal?.substring(0, 100) + '...',
        created_at: bid.created_at
      });
    });
    
  } catch (error) {
    console.error('❌ Fetch error:', error);
  }
}

// Run the test
testBidsFetch();

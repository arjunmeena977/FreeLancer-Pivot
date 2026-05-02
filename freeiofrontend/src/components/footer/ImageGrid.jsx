import "./imageGrid.css";

export default function ImageGrid() {
  const gridItems = [
    { 
      id: 1, 
      title: "Web Development", 
      description: "Professional web design and development services",
      image: "https://picsum.photos/300/200?random=1" 
    },
    { 
      id: 2, 
      title: "Mobile Apps", 
      description: "Native and cross-platform mobile applications",
      image: "https://picsum.photos/300/200?random=2" 
    },
    { 
      id: 3, 
      title: "UI/UX Design", 
      description: "User-centered design for modern interfaces",
      image: "https://picsum.photos/300/200?random=3" 
    },
    { 
      id: 4, 
      title: "Cloud Solutions", 
      description: "Scalable cloud infrastructure and services",
      image: "https://picsum.photos/300/200?random=4" 
    },
    { 
      id: 5, 
      title: "AI Integration", 
      description: "Machine learning and artificial intelligence solutions",
      image: "https://picsum.photos/300/200?random=5" 
    },
    { 
      id: 6, 
      title: "Data Analytics", 
      description: "Advanced analytics and business intelligence",
      image: "https://picsum.photos/300/200?random=6" 
    },
    { 
      id: 7, 
      title: "Cybersecurity", 
      description: "Enterprise-grade security and protection",
      image: "https://picsum.photos/300/200?random=7" 
    },
    { 
      id: 8, 
      title: "DevOps", 
      description: "Continuous integration and deployment",
      image: "https://picsum.photos/300/200?random=8" 
    },
  ];

  return (
    <div className="image-grid-container">
      <h4 className="grid-title">Our Services & Solutions</h4>
      
      <div className="image-grid">
        {gridItems.map((item) => (
          <div key={item.id} className="grid-item">
            <div className="grid-item-image">
              <img src={item.image} alt={item.title} />
              <div className="grid-item-overlay"></div>
            </div>
            <div className="grid-item-content">
              <h5 className="grid-item-title">{item.title}</h5>
              <p className="grid-item-description">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

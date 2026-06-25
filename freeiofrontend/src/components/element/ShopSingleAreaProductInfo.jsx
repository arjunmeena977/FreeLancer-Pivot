import { useState, useEffect } from "react";
import shopStore from "@/store/shopStore";
import { useParams, useNavigate } from "react-router-dom";
import { getProductById } from "@/services/shopApi";

export default function ShopSingleAreaProductInfo() {
  const { id } = useParams();
  const navigate = useNavigate();
  const products = shopStore((state) => state.products);
  const addToCart = shopStore((state) => state.addToCart);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQty, setCurrentQty] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const res = await getProductById(id);
        if (res.success) {
          setProduct({
            id: res.data.product_id,
            img: res.data.image_url || "https://ui-avatars.com/api/?name=Product&size=300&background=ff3c6a&color=fff",
            title: res.data.title,
            shortTitle: res.data.title,
            brandInfo: res.data.description || "Digital Asset",
            description: res.data.description || "No description provided.",
            price: Number(res.data.price),
            category: res.data.category || "General",
            salesCount: res.data.sales_count || 0,
            inStock: "Available",
            sku: "DIGI-" + res.data.product_id.substring(0, 5).toUpperCase(),
            tag: res.data.category || "Digital"
          });
        }
      } catch (err) {
        console.error("Failed to load product details:", err);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const incQty = () => {
    setCurrentQty((prev) => prev + 1);
  };

  const decQty = () => {
    if (currentQty > 1) {
      setCurrentQty((prev) => prev - 1);
    }
  };

  const addToCartHandler = () => {
    if (product) {
      const item = { ...product, qty: currentQty };
      addToCart(item);
      navigate("/shop-cart");
    }
  };

  const isAddedCart = products.some((p) => p.id === id);

  if (loading) {
    return (
      <div className="shop-single-content py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="shop-single-content py-5 text-center text-muted">
        <p>Product details not found.</p>
      </div>
    );
  }

  return (
    <>
      <div className="shop-single-content">
        <h2 className="mb15 fw-bold text-dark">{product.title}</h2>
        <div className="list-style1 mb10">
          <ul className="mb-1">
            <li className="mb-1 text-success fw-semibold">
              <i className="far fa-check text-success bgc-thm3-light me-2" />
              Digital Download Available ({product.salesCount} sold)
            </li>
          </ul>
        </div>
        <p className="text text-muted mb-4" style={{ lineHeight: "1.6" }}>
          {product.description}
        </p>
        <h4 className="price fw-bold text-success fs-3 mb30">
          ${product.price.toFixed(2)}
        </h4>
        <div className="d-sm-flex gap-3">
          {!isAddedCart && (
            <div className="cart-quantity mb10-xs">
              <div className="quantity-block">
                <button className="quantity-arrow-minus" onClick={decQty}>
                  <span className="fa fa-minus" />
                </button>
                <input
                  className="quantity-num"
                  type="number"
                  value={currentQty}
                  onChange={(e) => setCurrentQty(Math.max(1, parseInt(e.target.value) || 1))}
                  style={{ width: "60px", textAlign: "center" }}
                />
                <button className="quantity-arrow-plus" onClick={incQty}>
                  <span className="fas fa-plus" />
                </button>
              </div>
            </div>
          )}

          <button
            onClick={addToCartHandler}
            className={`btn py-2.5 px-4 rounded-3 fw-bold shadow-sm transition-all ${
              isAddedCart ? "btn-secondary text-white" : "btn-primary text-white"
            }`}
            style={!isAddedCart ? { backgroundColor: "#ff3c6a", borderColor: "#ff3c6a" } : {}}
          >
            {isAddedCart ? "Added to Cart" : "Add to cart"}
          </button>
        </div>
        
        <div className="d-flex mt-5 pt-3 border-top border-light">
          <ul className="ps-0">
            <li className="text text-muted small fw-bold">SKU:</li>
            <li className="text text-muted small fw-bold">Category:</li>
            <li className="text text-muted small fw-bold">Tag:</li>
          </ul>
          <ul className="ps-0 ms-4">
            <li className="text text-dark fw-semibold">{product.sku}</li>
            <li className="text text-dark fw-semibold">{product.category}</li>
            <li className="text text-dark fw-semibold">{product.tag}</li>
          </ul>
        </div>
      </div>
    </>
  );
}

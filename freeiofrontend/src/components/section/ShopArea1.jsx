import React, { useState, useEffect } from "react";
import { browseProducts } from "@/services/shopApi";
import ShopListCard1 from "../card/ShopListCard1";
import ShopListInfo1 from "../element/ShopListInfo1";
import ShopAreaSidebar1 from "../sidebar/ShopAreaSidebar1";
import Pagination1 from "./Pagination1";
import priceStore from "@/store/priceStore";
import listingStore from "@/store/listingStore";
import { ShoppingBag } from "lucide-react";

export default function ShopArea1() {
  const getCategory = listingStore((state) => state.getCategory);
  const priceRange = priceStore((state) => state.priceRange);
  const getBestSeller = listingStore((state) => state.getBestSeller);
  const getSearch = listingStore((state) => state.getSearch);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await browseProducts();
        if (res.success && Array.isArray(res.data)) {
          const formatted = res.data.map(item => ({
            id: item.product_id,
            img: item.image_url || "https://ui-avatars.com/api/?name=Product&size=300&background=ff3c6a&color=fff",
            shortTitle: item.title,
            brandInfo: item.description || "Digital Asset",
            price: Number(item.price),
            category: item.category || "General",
          }));
          setProducts(formatted);
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // category filter
  const categoryFilter = (item) =>
    getCategory?.length !== 0 ? getCategory.includes(item.category) : item;

  // salary filter
  const salaryFilter = (item) =>
    priceRange.min <= item.price && priceRange.max >= item.price;

  const searchFilter = (item) =>
    getSearch !== ""
      ? item.shortTitle.toLowerCase().includes(getSearch.toLowerCase())
      : item;

  const filteredProducts = products
    .filter(categoryFilter)
    .filter(salaryFilter)
    .filter(searchFilter);

  const content = filteredProducts.map((item, i) => (
    <div key={item.id} className="col-sm-6 col-xl-4 mb-4">
      <ShopListCard1 data={item} />
    </div>
  ));

  return (
    <>
      <section className="shop-checkout pt-0">
        <div className="container">
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            <div className="col-lg-3">
              <ShopAreaSidebar1 />
            </div>
            <div className="col-lg-9">
              <ShopListInfo1 length={filteredProducts.length} />
              
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-5 px-4 bg-white rounded-4 shadow-sm border border-light mb-5">
                  <div className="d-inline-flex p-4 bg-primary bg-opacity-10 text-primary rounded-circle mb-4">
                    <ShoppingBag size={40} />
                  </div>
                  <h4 className="fw-bold text-dark mb-2">No Products Available</h4>
                  <p className="text-muted mx-auto mb-0" style={{ maxWidth: "360px" }}>
                    There are no items listed in the shop catalog yet. Add products via database seeds or listing forms.
                  </p>
                </div>
              ) : (
                <div className="row">{content}</div>
              )}
              
              <Pagination1 />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

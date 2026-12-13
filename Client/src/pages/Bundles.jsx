import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API, { getServerImage } from "../services/api";

function Bundles() {
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadBundles() {
      try {
        const res = await API.get("/bundles", { params: { page: 1, limit: 12 } });
        if (!active) return;
        const list =
          res.data?.data?.bundles ||
          res.data?.data ||
          res.data?.bundles ||
          [];
        setBundles(Array.isArray(list) ? list : []);
      } catch {
        if (active) setBundles([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBundles();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div data-page="bundles">
      <div className="bundles-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Bundles</span>
      </div>

      <h1 className="bundles-title">Modimal Bundles</h1>

      {loading ? (
        <p className="bundles-status">Loading...</p>
      ) : bundles.length === 0 ? (
        <div className="bundles-empty">
          <p>No active bundles available.</p>
          <Link to="/shop-all" className="favorites-explore-btn">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="bundles-grid">
          {bundles.map((bundle, index) => {
            const id = bundle._id || bundle.id || index;
            const firstImg = Array.isArray(bundle.images)
              ? bundle.images[0]
              : bundle.image;
            const imgUrl = getServerImage(firstImg);

            return (
              <article key={id} className="bundle-card">
                <div className="bundle-media">
                  {imgUrl && <img src={imgUrl} alt={bundle.name} />}
                </div>

                <div className="bundle-body">
                  <h2>{bundle.name}</h2>
                  {bundle.description && (
                    <p className="bundle-desc">{bundle.description}</p>
                  )}

                  {Array.isArray(bundle.products) && bundle.products.length > 0 && (
                    <ul className="bundle-items">
                      {bundle.products.map((item, itemIdx) => {
                        const prodId = item.productId || item.product?._id || item.product?.id;
                        return (
                          <li key={prodId || itemIdx}>
                            {item.product && prodId ? (
                              <Link to={`/product/${prodId}`}>
                                {item.product.name} × {item.quantity || 1}
                              </Link>
                            ) : (
                              <span>
                                {item.product?.name || "Bundle Item"} × {item.quantity || 1}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <div className="bundle-pricing">
                    {bundle.individualFinalPriceTotal != null &&
                      Number(bundle.individualFinalPriceTotal) >
                        Number(bundle.finalPrice ?? bundle.price ?? 0) && (
                        <del>${bundle.individualFinalPriceTotal}</del>
                      )}
                    <strong>${bundle.finalPrice ?? bundle.price}</strong>
                    {Number(bundle.totalSavings) > 0 && (
                      <span className="bundle-save">Save ${bundle.totalSavings}</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Bundles;
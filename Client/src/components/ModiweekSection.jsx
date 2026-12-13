import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart } from "lucide-react";
import { fetchProducts } from "../store/slices/productSlice";
import { toggleWishlist } from "../store/slices/wishlistSlice";
import { getServerImage } from "../services/api";

const WEEK_DAYS = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

function Modiweek() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const products = useSelector((state) => state.products.items);
  const loading = useSelector((state) => state.products.loading);
  const wishlistItems = useSelector((state) => state.wishlist.items);

  const urlDay = searchParams.get("day");
  const [activeDay, setActiveDay] = useState(
    WEEK_DAYS.includes(urlDay) ? urlDay : "Saturday"
  );

  useEffect(() => {
    dispatch(fetchProducts({ limit: 30 }));
  }, [dispatch]);

  function handleSelectDay(dayName) {
    setActiveDay(dayName);
    setSearchParams({ day: dayName });
  }

  function isLiked(id) {
    return wishlistItems.some((item) => (item._id || item.id) === id);
  }

  function getDayLooks(dayName, dayIndex) {
    const matched = products.filter(
      (p) =>
        p.modiweekDay?.toLowerCase() === dayName.toLowerCase() ||
        (Array.isArray(p.modiweekDays) &&
          p.modiweekDays.some((d) => d.toLowerCase() === dayName.toLowerCase()))
    );

    const first = matched[0] || products[(dayIndex * 2) % (products.length || 1)];
    const second = matched[1] || products[(dayIndex * 2 + 1) % (products.length || 1)];
    const items = [first, second].filter(Boolean);

    const coverImage = first
      ? getServerImage(Array.isArray(first.images) ? first.images[0] : first.image)
      : "";

    return { coverImage, items };
  }

  const currentIdx = WEEK_DAYS.indexOf(activeDay);
  const currentDayData = getDayLooks(activeDay, currentIdx >= 0 ? currentIdx : 0);

  return (
    <div>
      <div>
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Modiweek</span>
      </div>

      <h1>{activeDay}</h1>

      {loading && products.length === 0 ? (
        <p>Yüklənir...</p>
      ) : (
        <>
          <section>
            <div>
              {currentDayData.coverImage && (
                <img src={currentDayData.coverImage} alt={activeDay} />
              )}
            </div>

            <div>
              <div>
                <h2>Shop The Look</h2>
                <span>{currentDayData.items.length} Items</span>
              </div>

              <div>
                {currentDayData.items.map((item, idx) => {
                  const id = item._id || item.id || idx;
                  const imgUrl = getServerImage(
                    Array.isArray(item.images) ? item.images[0] : item.image
                  );
                  const liked = isLiked(id);

                  return (
                    <div key={`${id}-${idx}`}>
                      <div>
                        {item.isNew && <span>New</span>}
                        <button
                          type="button"
                          onClick={() => dispatch(toggleWishlist(item))}
                        >
                          <Heart size={16} fill={liked ? "#222222" : "none"} />
                        </button>
                        <Link to={`/product/${id}`}>
                          <img src={imgUrl} alt={item.name} />
                        </Link>
                      </div>

                      <div>
                        <Link to={`/product/${id}`}>{item.name}</Link>
                        <div>
                          <span>{item.subtitle || "Modiweek"}</span>
                          <strong>${item.finalPrice ?? item.price}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section>
            {WEEK_DAYS.map((dayName, idx) => {
              const info = getDayLooks(dayName, idx);
              return (
                <div key={dayName} onClick={() => handleSelectDay(dayName)}>
                  {info.coverImage && <img src={info.coverImage} alt={dayName} />}
                  <h3>{dayName}</h3>
                </div>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}

export default Modiweek;
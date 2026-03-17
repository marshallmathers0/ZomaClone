import React from "react";
import "./RestaurantFilter.css";

const RestaurantFilter = ({
  restaurants,
  selectedRestaurant,
  setSelectedRestaurant,
}) => {
  // Don't render until restaurants are loaded
  if (!restaurants || restaurants.length === 0) {
    return null;
  }

  return (
    <div className="restaurant-filter" id="restaurant-filter">
      <h1>Browse by Restaurant</h1>
      <p className="restaurant-filter-text">
        Select your favorite restaurant and explore their delicious menu
      </p>
      <div className="restaurant-filter-list">
        <div
          onClick={() => setSelectedRestaurant("All")}
          className={`restaurant-filter-item ${
            selectedRestaurant === "All" ? "active" : ""
          }`}
        >
          <div className="restaurant-card">
            <div className="restaurant-icon">🍽️</div>
            <h3>All Restaurants</h3>
            <p>Browse all available dishes</p>
          </div>
        </div>
        {restaurants.map((restaurant, index) => {
          return (
            <div
              onClick={() => setSelectedRestaurant(restaurant.name)}
              key={index}
              className={`restaurant-filter-item ${
                selectedRestaurant === restaurant.name ? "active" : ""
              }`}
            >
              <div className="restaurant-card">
                <img src={restaurant.image} alt={restaurant.name} />
                <div className="restaurant-info">
                  <h3>{restaurant.name}</h3>
                  <p>{restaurant.description}</p>
                  <div className="restaurant-meta">
                    <span className="rating">⭐ {restaurant.rating}</span>
                    <span className="delivery-time">
                      🕒 {restaurant.deliveryTime}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <hr />
    </div>
  );
};

export default RestaurantFilter;

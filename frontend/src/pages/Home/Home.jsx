import React, { useState, useContext } from "react";
import "./Home.css";
import Header from "../../components/Header/Header";
import ExploreMenu from "../../components/ExploreMenu/ExploreMenu";
import FoodDisplay from "../../components/FoodDisplay/FoodDisplay";
import AppDownload from "../../components/AppDownload/AppDownload";
import RestaurantFilter from "../../components/RestaurantFilter/RestaurantFilter";
import { StoreContext } from "../../context/StoreContext";

const Home = () => {
  const [category, setCategory] = useState("All");
  const [selectedRestaurant, setSelectedRestaurant] = useState("All");
  const { restaurant_list } = useContext(StoreContext);

  return (
    <div>
      <Header />
      <RestaurantFilter
        restaurants={restaurant_list}
        selectedRestaurant={selectedRestaurant}
        setSelectedRestaurant={setSelectedRestaurant}
      />
      <ExploreMenu category={category} setCategory={setCategory} />
      <FoodDisplay category={category} restaurant={selectedRestaurant} />
      <AppDownload />
    </div>
  );
};

export default Home;

import express from "express";
import {
  listRestaurants,
  addRestaurant,
} from "../controllers/restaurantController.js";

const restaurantRoute = express.Router();

restaurantRoute.get("/list", listRestaurants);
restaurantRoute.post("/add", addRestaurant);

export default restaurantRoute;

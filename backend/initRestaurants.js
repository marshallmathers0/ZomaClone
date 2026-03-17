import mongoose from "mongoose";
import restaurantModel from "./models/restaurantModel.js";
import foodModel from "./models/foodModel.js";
import "dotenv/config";

const initializeRestaurants = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URL);
    console.log("DB Connected");

    // Create 2 restaurants
    const restaurants = [
      {
        name: "Delicious Bites",
        description:
          "Your favorite comfort food destination with a wide variety of cuisines",
        image:
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400",
        rating: 4.5,
        deliveryTime: "25-35 min",
      },
      {
        name: "Flavor Town Express",
        description:
          "Fast, fresh, and flavorful meals delivered to your doorstep",
        image:
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400",
        rating: 4.7,
        deliveryTime: "30-40 min",
      },
    ];

    // Clear existing restaurants
    await restaurantModel.deleteMany({});
    console.log("Cleared existing restaurants");

    // Add new restaurants
    const createdRestaurants = await restaurantModel.insertMany(restaurants);
    console.log(
      "Restaurants created:",
      createdRestaurants.map((r) => r.name)
    );

    // Get all foods and duplicate them for each restaurant
    const existingFoods = await foodModel.find({});
    console.log(`Found ${existingFoods.length} existing food items`);

    // Clear all foods first
    await foodModel.deleteMany({});
    console.log("Cleared existing foods");

    // Create food items for each restaurant
    const newFoods = [];

    for (const restaurant of createdRestaurants) {
      for (const food of existingFoods) {
        newFoods.push({
          name: food.name,
          description: food.description,
          price: food.price,
          image: food.image,
          category: food.category,
          restaurant: restaurant.name,
        });
      }
    }

    if (newFoods.length > 0) {
      await foodModel.insertMany(newFoods);
      console.log(
        `Created ${newFoods.length} food items across ${createdRestaurants.length} restaurants`
      );
    }

    console.log("✅ Restaurants and foods initialized successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error initializing restaurants:", error);
    process.exit(1);
  }
};

initializeRestaurants();

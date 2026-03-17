import mongoose from "mongoose";
import foodModel from "./models/foodModel.js";
import "dotenv/config";

const addDishes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("DB Connected");

    const dishes = [
      // Starters
      {
        name: "Paneer Tikka",
        description: "Marinated cottage cheese grilled to perfection",
        price: 250,
        category: "Salad",
        image: "food_1.png",
        restaurant: "Delicious Bites",
      },
      {
        name: "Chicken Tikka",
        description: "Tender chicken pieces marinated in spices and grilled",
        price: 280,
        category: "Rolls",
        image: "food_2.png",
        restaurant: "Delicious Bites",
      },
      {
        name: "Spring Rolls",
        description: "Crispy vegetable spring rolls with sweet chili sauce",
        price: 180,
        category: "Deserts",
        image: "food_3.png",
        restaurant: "Flavor Town Express",
      },
      {
        name: "Samosa Platter",
        description: "Crispy samosas filled with spiced potatoes",
        price: 120,
        category: "Sandwich",
        image: "food_4.png",
        restaurant: "Flavor Town Express",
      },

      // Main Course
      {
        name: "Butter Chicken",
        description: "Creamy tomato-based curry with tender chicken",
        price: 350,
        category: "Deserts",
        image: "food_5.png",
        restaurant: "Delicious Bites",
      },
      {
        name: "Dal Makhani",
        description: "Rich and creamy black lentils cooked overnight",
        price: 220,
        category: "Cake",
        image: "food_6.png",
        restaurant: "Delicious Bites",
      },
      {
        name: "Biryani Special",
        description: "Fragrant basmati rice with spiced meat",
        price: 380,
        category: "Pure Veg",
        image: "food_7.png",
        restaurant: "Flavor Town Express",
      },
      {
        name: "Veg Biryani",
        description: "Aromatic vegetable biryani with raita",
        price: 280,
        category: "Pasta",
        image: "food_8.png",
        restaurant: "Flavor Town Express",
      },

      // Breads
      {
        name: "Garlic Naan",
        description: "Soft naan bread topped with garlic and butter",
        price: 60,
        category: "Noodles",
        image: "food_9.png",
        restaurant: "Delicious Bites",
      },
      {
        name: "Butter Naan",
        description: "Classic soft naan brushed with butter",
        price: 50,
        category: "Salad",
        image: "food_10.png",
        restaurant: "Delicious Bites",
      },
      {
        name: "Tandoori Roti",
        description: "Whole wheat flatbread from tandoor",
        price: 40,
        category: "Rolls",
        image: "food_11.png",
        restaurant: "Flavor Town Express",
      },

      // Rice Dishes
      {
        name: "Jeera Rice",
        description: "Basmati rice tempered with cumin seeds",
        price: 150,
        category: "Deserts",
        image: "food_12.png",
        restaurant: "Flavor Town Express",
      },
      {
        name: "Fried Rice",
        description: "Indo-Chinese style fried rice with vegetables",
        price: 180,
        category: "Sandwich",
        image: "food_13.png",
        restaurant: "Delicious Bites",
      },

      // Desserts
      {
        name: "Gulab Jamun",
        description: "Sweet milk dumplings soaked in sugar syrup",
        price: 100,
        category: "Deserts",
        image: "food_14.png",
        restaurant: "Flavor Town Express",
      },
      {
        name: "Rasgulla",
        description: "Soft cottage cheese balls in sweet syrup",
        price: 100,
        category: "Cake",
        image: "food_15.png",
        restaurant: "Delicious Bites",
      },
      {
        name: "Kulfi",
        description: "Traditional Indian ice cream with nuts",
        price: 80,
        category: "Pure Veg",
        image: "food_16.png",
        restaurant: "Delicious Bites",
      },

      // Beverages
      {
        name: "Mango Lassi",
        description: "Refreshing yogurt drink with mango pulp",
        price: 90,
        category: "Pasta",
        image: "food_17.png",
        restaurant: "Flavor Town Express",
      },
      {
        name: "Masala Chai",
        description: "Spiced Indian tea with milk",
        price: 40,
        category: "Noodles",
        image: "food_18.png",
        restaurant: "Flavor Town Express",
      },
      {
        name: "Fresh Lime Soda",
        description: "Refreshing lime soda with salt or sugar",
        price: 60,
        category: "Salad",
        image: "food_19.png",
        restaurant: "Delicious Bites",
      },

      // Snacks
      {
        name: "Pav Bhaji",
        description: "Spiced vegetable curry served with buttered buns",
        price: 150,
        category: "Rolls",
        image: "food_20.png",
        restaurant: "Delicious Bites",
      },
      {
        name: "Chole Bhature",
        description: "Chickpea curry with deep-fried bread",
        price: 160,
        category: "Deserts",
        image: "food_21.png",
        restaurant: "Flavor Town Express",
      },
      {
        name: "Dosa Special",
        description: "Crispy rice crepe with potato filling",
        price: 120,
        category: "Sandwich",
        image: "food_22.png",
        restaurant: "Flavor Town Express",
      },
      {
        name: "Idli Sambar",
        description: "Steamed rice cakes with lentil soup",
        price: 100,
        category: "Deserts",
        image: "food_23.png",
        restaurant: "Delicious Bites",
      },
      {
        name: "Vada Pav",
        description: "Spiced potato fritter in a bun",
        price: 50,
        category: "Cake",
        image: "food_24.png",
        restaurant: "Delicious Bites",
      },
    ];

    await foodModel.insertMany(dishes);
    console.log(`✅ Successfully added ${dishes.length} dishes!`);

    process.exit(0);
  } catch (error) {
    console.error("Error adding dishes:", error);
    process.exit(1);
  }
};

addDishes();

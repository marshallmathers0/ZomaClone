import restaurantModel from "../models/restaurantModel.js";

// get all restaurants
const listRestaurants = async (req, res) => {
  try {
    const restaurants = await restaurantModel.find({});
    res.json({ success: true, data: restaurants });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// add restaurant (admin only)
const addRestaurant = async (req, res) => {
  try {
    const restaurant = new restaurantModel({
      name: req.body.name,
      description: req.body.description,
      image: req.body.image,
      rating: req.body.rating || 4.5,
      deliveryTime: req.body.deliveryTime || "30-40 min",
    });
    await restaurant.save();
    res.json({ success: true, message: "Restaurant Added", data: restaurant });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export { listRestaurants, addRestaurant };

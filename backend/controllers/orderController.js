import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// placing user order for frontend
const placeOrder = async (req, res) => {
  const frontend_url = "http://localhost:5173"; // change if deployed

  try {
    const baseOrder = {
      userId: req.body.userId,
      items: req.body.items,
      amount: req.body.amount,
      address: req.body.address,
    };

    // --------------------------
    // 🚀 CASH ON DELIVERY (COD)
    // --------------------------
    if (
      req.body.paymentMethod &&
      req.body.paymentMethod.toLowerCase() === "cod"
    ) {
      const newOrder = new orderModel({
        ...baseOrder,
        payment: false,
        paymentMethod: "COD",
        paymentStatus: "pending",
        status: "Placed",
      });

      await newOrder.save();

      return res.json({
        success: true,
        message: "Order placed with Cash on Delivery",
        orderId: newOrder._id,
      });
    }

    // --------------------------
    // 🚀 STRIPE PAYMENT (ONLINE)
    // --------------------------

    const newOrder = new orderModel({
      ...baseOrder,
      paymentMethod: "stripe",
      paymentStatus: "pending",
    });

    await newOrder.save();

    let line_items = [];

    req.body.items.forEach((item) => {
      line_items.push({
        price_data: {
          currency: "usd", // change to "inr" if needed
          product_data: {
            name: item.name || item.title || "Item",
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity || 1,
      });
    });

    // delivery charges
    line_items.push({
      price_data: {
        currency: "usd",
        product_data: { name: "Delivery Charges" },
        unit_amount: 2 * 100,
      },
      quantity: 1,
    });

    const session = await stripe.checkout.sessions.create({
      line_items: line_items,
      mode: "payment",
      success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
      cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
    });

    return res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.log("placeOrder error:", error);
    res.json({ success: false, message: "Error placing order" });
  }
};

// verify payment
const verifyOrder = async (req, res) => {
  try {
    if (req.body.success === "true") {
      await orderModel.findByIdAndUpdate(req.body.orderId, { payment: true, paymentStatus: "paid" });
      res.json({ success: true });
    } else {
      await orderModel.findByIdAndUpdate(req.body.orderId, { payment: false, paymentStatus: "failed" });
      res.json({ success: false });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// user orders
const userOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({ userId: req.body.userId });
    res.json({ success: true, data: orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// list all orders (admin)
const listOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({});
    res.json({ success: true, data: orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// update status
const updateStatus = async (req, res) => {
  try {
    const userData = await userModel.findById(req.body.userId);

    if (userData && userData.role === "admin") {
      await orderModel.findByIdAndUpdate(req.body.orderId, {
        status: req.body.status,
      });

      res.json({ success: true, message: "Status Updated Successfully" });
    } else {
      res.json({ success: false, message: "You are not an admin" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

export { placeOrder, verifyOrder, userOrders, listOrders, updateStatus };

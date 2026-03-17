import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  items: { type: Array, required: true },
  amount: { type: Number, required: true },
  address: { type: Object, required: true },
  status: { type: String, default: "Food Processing" },
  date: { type: Date, default: Date.now() },

  // PAYMENT FIELDS
  payment: { type: Boolean, default: false },             // paid or not
  paymentMethod: { type: String, default: "stripe" },     // "stripe" or "COD"
  paymentStatus: { type: String, default: "pending" },    // pending / paid
});

const orderModel =
  mongoose.models.order || mongoose.model("order", orderSchema);

export default orderModel;

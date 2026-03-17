import React, { useContext, useEffect, useState } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const PlaceOrder = () => {
  const navigate = useNavigate();
  const {
    getTotalCartAmount,
    token,
    food_list,
    cartItems,
    url,
    discount,
    promoCode,
  } = useContext(StoreContext);

  const [paymentMethod, setPaymentMethod] = useState("stripe");

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((data) => ({ ...data, [name]: value }));
  };

  const placeOrder = async (event) => {
    event.preventDefault();

    console.log("DEBUG placeOrder called. paymentMethod =", paymentMethod);

    // Build order items (needed later for COD confirm page)
    let orderItems = [];
    food_list.forEach((item) => {
      if (cartItems[item._id] > 0) {
        const newItem = { ...item, quantity: cartItems[item._id] };
        orderItems.push(newItem);
      }
    });

    // Calculate total with discount
    const subtotal = getTotalCartAmount();
    const deliveryFee = 2;
    const discountAmount = (subtotal * discount) / 100;
    const finalTotal = subtotal + deliveryFee - discountAmount;

    if (paymentMethod === "cod") {
      console.log(
        "DEBUG: COD selected — saving to localStorage and navigating to /confirm-cod"
      );
      localStorage.setItem("orderAddress", JSON.stringify(data));
      localStorage.setItem("orderItems", JSON.stringify(orderItems));
      localStorage.setItem("orderAmount", finalTotal);

      navigate("/confirm-cod");
      return;
    }

    // Stripe payment - call backend API
    console.log("DEBUG: Stripe selected — calling backend API");
    let orderData = {
      address: data,
      items: orderItems,
      amount: finalTotal,
      paymentMethod: "stripe",
    };

    try {
      const response = await axios.post(url + "/api/order/place", orderData, {
        headers: { token },
      });

      if (response.data.success) {
        // Redirect to Stripe checkout page
        window.location.replace(response.data.session_url);
      } else {
        toast.error("Failed to initiate payment");
      }
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error("Error placing order");
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/cart");
    }
  }, [token]);

  return (
    <form className="place-order" onSubmit={placeOrder}>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input
            required
            name="firstName"
            value={data.firstName}
            onChange={onChangeHandler}
            type="text"
            placeholder="First name"
          />
          <input
            required
            name="lastName"
            value={data.lastName}
            onChange={onChangeHandler}
            type="text"
            placeholder="Last name"
          />
        </div>
        <input
          required
          name="email"
          value={data.email}
          onChange={onChangeHandler}
          type="email"
          placeholder="Email address"
        />
        <input
          required
          name="street"
          value={data.street}
          onChange={onChangeHandler}
          type="text"
          placeholder="Street"
        />
        <div className="multi-fields">
          <input
            required
            name="city"
            value={data.city}
            onChange={onChangeHandler}
            type="text"
            placeholder="City"
          />
          <input
            required
            name="state"
            value={data.state}
            onChange={onChangeHandler}
            type="text"
            placeholder="State"
          />
        </div>
        <div className="multi-fields">
          <input
            required
            name="zipcode"
            value={data.zipcode}
            onChange={onChangeHandler}
            type="text"
            placeholder="Zip Code"
          />
          <input
            required
            name="country"
            value={data.country}
            onChange={onChangeHandler}
            type="text"
            placeholder="Country"
          />
        </div>
        <input
          required
          name="phone"
          value={data.phone}
          onChange={onChangeHandler}
          type="text"
          placeholder="Phone"
        />

        {/* PAYMENT METHOD SELECTION */}
        <div style={{ marginTop: "20px" }}>
          <p className="title">Payment Method</p>

          <label style={{ marginRight: "15px" }}>
            <input
              type="radio"
              name="paymentMethod"
              value="stripe"
              checked={paymentMethod === "stripe"}
              onChange={() => setPaymentMethod("stripe")}
            />
            Pay Online (Stripe)
          </label>

          <label>
            <input
              type="radio"
              name="paymentMethod"
              value="cod"
              checked={paymentMethod === "cod"}
              onChange={() => setPaymentMethod("cod")}
            />
            Cash on Delivery (COD)
          </label>
        </div>

        <button type="submit">PROCEED TO PAYMENT</button>
      </div>

      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <p>Subtotal</p>
            <p>${getTotalCartAmount()}</p>
          </div>
          <hr />
          <div>
            <p>Delivery Fee</p>
            <p>$2</p>
          </div>
          <hr />
          {discount > 0 && (
            <>
              <div style={{ color: "green" }}>
                <p>
                  Discount ({promoCode} - {discount}%)
                </p>
                <p>-${((getTotalCartAmount() * discount) / 100).toFixed(2)}</p>
              </div>
              <hr />
            </>
          )}
          <div>
            <b>Total</b>
            <b>
              $
              {(
                getTotalCartAmount() +
                2 -
                (getTotalCartAmount() * discount) / 100
              ).toFixed(2)}
            </b>
          </div>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;

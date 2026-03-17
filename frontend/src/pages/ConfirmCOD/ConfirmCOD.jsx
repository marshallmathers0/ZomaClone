import React, { useContext, useMemo } from "react";
import "./ConfirmCOD.css";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const ConfirmCOD = () => {
  const { getTotalCartAmount, url, token } = useContext(StoreContext);
  const navigate = useNavigate();

  // Read from localStorage
  const address = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("orderAddress")) || {};
    } catch {
      return {};
    }
  }, []);

  const items = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("orderItems")) || [];
    } catch {
      return [];
    }
  }, []);

  const amount = useMemo(() => {
    const a = parseFloat(localStorage.getItem("orderAmount"));
    return isNaN(a) ? getTotalCartAmount() + 2 : a;
  }, [getTotalCartAmount]);

  const placeCODOrder = async () => {
    // simple guard
    if (!token) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }
    if (!items.length) {
      toast.error("No items in order");
      return;
    }

    const orderData = {
      items,
      amount,
      address,
      paymentMethod: "cod",
    };

    try {
      const response = await axios.post(url + "/api/order/place", orderData, {
        headers: { token },
      });

      if (response.data.success) {
        toast.success(response.data.message || "Order placed (COD)");
        // cleanup localStorage
        localStorage.removeItem("orderAddress");
        localStorage.removeItem("orderItems");
        localStorage.removeItem("orderAmount");
        navigate("/myorders");
      } else {
        toast.error(response.data.message || "Failed to place order");
      }
    } catch (err) {
      console.error("placeCODOrder error:", err);
      toast.error("Server error");
    }
  };

  return (
    <div className="cod-container">
      <h1>Pay to delivery agent with CASH</h1>
      <p>
        Your order will be paid in cash to the delivery person upon delivery.
        Please confirm to place the order.
      </p>

      <div className="cod-summary">
        <h3>Delivery Address</h3>
        <div className="addr">
          <div>{address.firstName} {address.lastName}</div>
          <div>{address.street}</div>
          <div>{address.city}, {address.state} - {address.zipcode}</div>
          <div>{address.country}</div>
          <div>Phone: {address.phone}</div>
        </div>

        <h3 style={{marginTop:12}}>Order Summary</h3>
        <ul className="cod-items">
          {items.map((it, idx) => (
            <li key={idx}>{it.name || it.title} × {it.quantity} — ₹{it.price}</li>
          ))}
        </ul>

        <div className="cod-total">
          <b>Total: ₹{amount}</b>
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <button className="cod-btn" onClick={placeCODOrder}>CONFIRM ORDER</button>
      </div>
    </div>
  );
};

export default ConfirmCOD;

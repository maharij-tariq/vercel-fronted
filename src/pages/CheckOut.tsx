import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";
interface AddressType {
  _id: string;
  FullName: string;
  phone: string;
  address: string;
  City: string;
  State: string;
  PinCode: string;
}
interface CartItem {
  quantity: number;
  product: {
    price: number;
  };
}

interface CartType {
  items: CartItem[];
}
const CheckOut = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");
const [address, setAddress] = useState<AddressType | null>(null);
  const [cart, setCart] = useState<CartType>({
    items: [],
  });
  useEffect(() => {
    const loadFunction = async () => {
      try {
        const token = localStorage.getItem("token");
        console.log("User ID:", userId);
        console.log("Token:", token);
        const cart = await api.get(`/cart/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("cart:", cart.data);
        setCart(cart.data.cart);

        const Address = await api.get(`/address/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("Address:", Address.data);
        setAddress(Address.data.User);
      } catch (error) {
        console.log("Error loading checkout data:", error);
      }
    };

    if (userId) {
      loadFunction();
    }
  }, [userId]);

  if (!cart) {
    return <div>Loading...</div>;
  }
 const total = (cart?.items ?? []).reduce(
  (sum: number, i: any) =>
    sum + (Number(i?.quantity) || 0) * (Number(i?.productId?.price) || 0),
  0,
);

  const handlePlaceOrder = async () => {
  try {
    const token = localStorage.getItem("token");

    const orderItems = (cart?.items ?? [])
      .filter((item: any) => {
        const pid =
          typeof item?.productId === "object"
            ? item?.productId?._id
            : item?.productId;
        return Boolean(pid);
      })
      .map((item: any) => ({
        productId:
          typeof item.productId === "object"
            ? item.productId._id
            : item.productId,
        quantity: Number(item.quantity) || 1,
      }));

    if (!userId || orderItems.length === 0) {
      alert("No valid items in cart to place order.");
      return;
    }

    const orderData = {
      userId,
      items: orderItems,
      totalAmount: total,
      address: address,
      paymentMethod: "Cash on Delivery",
    };
    const response = await api.post("/order/add", orderData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.data.success) {
      await api.delete(`/cart/clear/${userId}`);
      localStorage.setItem("cartCount", "0");
      window.dispatchEvent(new Event("cartUpdated"));
      setCart({ items: [] });
      alert("Order placed successfully!");
      navigate("/my-orders");
    }
  } catch (error: any) {
    console.log("Order Error:", error);
    console.log("Backend Error:", error.response?.data);
    alert(error.response?.data?.message || "Order failed");
  }
};

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">CheckOut</h1>
        <h2 className="text-xl font-semibold text-gray-700 mb-4">
          Select Address
        </h2>

        <div className="space-y-4">
          {address && (
            <div
              key={address._id}
              className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition"
            >
              <p className="font-semibold text-gray-800">
                FullName:{address.FullName}
              </p>
              <p className="font-semibold text-gray-800">
                Phone:{address.phone}
              </p>
              <p className="text-gray-600 mt-1">
                Address:{address.address}, City:{address.City}, State:
                {address.State} - PinCode:{address.PinCode}
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 mt-6 pt-5">
          <h1 className="text-xl font-bold text-gray-800 mb-4">
            Order Summary
          </h1>

          <p className="text-lg text-gray-700 mb-5">
            Total Amount:{" "}
            <span className="font-bold text-blue-600">Rs. ${total}</span>
          </p>

          <button
            onClick={handlePlaceOrder}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition duration-200"
          >
            Place Order (COD)
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckOut;

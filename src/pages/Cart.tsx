import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

export const Cart = () => {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate()
  const [cart, setCart] = useState({
    items: [],
  });

  //load cart
  // Load Cart
  const loadCart = async () => {
    try {
      if (!userId) return;
      const response = await api.get(`/cart/${userId}`);

      // console.log("Cart Object:", response.data.cart);
      // console.log("Cart Items:", response.data.cart?.items);
        const updatedCart = response.data.cart; 
       setCart(updatedCart);

  const totalCount = updatedCart.items.reduce(
    (sum: number, item: any) => sum + item.quantity,
    0
  );

  localStorage.setItem("cartCount", totalCount.toString());

  window.dispatchEvent(new Event("cartUpdated"));

    } catch (error) {
      console.log("Cart Error:", error);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);
  const removeItem = async (productId: string) => {
    try {
      await api.post(`/cart/delete`, { userId, productId });
      loadCart();
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.log(error);
    }
  };
  const updatedItem = async (productId: string, quantity: number) => {
    try {
      if (quantity === 0) {
        return removeItem(productId);
      }
      await api.post(`/cart/update`, { userId, productId, quantity });
      loadCart();
   window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.log(error);
    }
  };
  if (!cart) {
    return <div>Loading...</div>;
  }
// Total price
const total = cart.items.reduce(
  (sum: number, item: any) =>
    sum + item.productId.price * item.quantity,
  0
);

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10 flex flex-col jsutify-center items-center">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
        Your Cart
      </h1>
      {cart.items.length === 0 ? (
        <div className="text-center bg-white p-10 rounded-xl shadow-sm">
          Your cart is empty.
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-5">
          {cart.items.map((item: any) => (
            <div
              className="bg-white p-5 rounded-xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-5"
              key={item.productId._id}
            >
              <div className="flex items-center gap-4 w-full">
                <img
                  className="w-24 h-24 object-cover rounded-lg"
                  src={item.productId.images}
                  alt={item.productId.title}
                />
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {item.productId.title}
                  </h2>
                  <p className="text-blue-600 font-bold mt-2">
                    ${item.productId.price.toFixed(2)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <button
                  className="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded-md font-bold"
                  onClick={() =>
                    updatedItem(item.productId._id, item.quantity - 1)
                  }
                >
                  -
                </button>
                <span className="font-semibold">{item.quantity}</span>
                <button
                  className="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded-md font-bold"
                  onClick={() =>
                    updatedItem(item.productId._id, item.quantity + 1)
                  }
                >
                  +
                </button>
              </div>
              <div className="font-bold text-gray-800">
                <p>${(item.productId.price * item.quantity).toFixed(2)}</p>
              </div>
              <button
                className="text-red-500 hover:text-red-700 font-medium"
                onClick={() => removeItem(item.productId._id)}
              >
                Remove
              </button>
              <div className="bg-white p-6 rounded-xl shadow-sm flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800">
                  Total:${total.toFixed(2)}
                </h2>
              </div>
            </div>
          ))}
        </div>  
      )}
       <button
  onClick={() => navigate('/CheckAddress')}
  className="bg-blue-600 hover:bg-blue-700 mt-3 text-white font-semibold px-6 py-3 rounded-lg shadow-md transition duration-300 hover:scale-105 active:scale-95"
>
  Proceed to Checkout →
</button>
    </div>
  );
};

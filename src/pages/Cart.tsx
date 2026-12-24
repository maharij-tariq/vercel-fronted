import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";

interface CartProduct {
  _id: string;
  title: string;
  price: number;
  images?: string[] | string;
}

interface CartItem {
  _id?: string;
  quantity: number;
  productId?: CartProduct | null;
}

interface CartState {
  items: CartItem[];
}

interface CartResponse {
  cart?: CartState | null;
}

const FALLBACK_IMAGE = "/placeholder.png";

function getSafeImageUrl(images?: string[] | string): string {
  const first = Array.isArray(images) ? images[0] : images;
  if (typeof first !== "string") return FALLBACK_IMAGE;

  const cleaned = first.replace(/^["'\[\]]+|["'\]\s]+$/g, "").trim();
  if (!cleaned || /\.html?(\?|#|$)/i.test(cleaned)) return FALLBACK_IMAGE;
  return cleaned;
}

export const Cart = () => {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartState>({
    items: [],
  });

  // Load Cart
  const loadCart = async () => {
    try {
      if (!userId) return;
      const response = await api.get<CartResponse>(`/cart/${userId}`);
      const updatedCart: CartState = response.data?.cart ?? { items: [] };
      const items = Array.isArray(updatedCart.items) ? updatedCart.items : [];

      setCart({ items });

      const totalCount = items.reduce(
        (sum, item) =>
          item?.productId ? sum + (Number(item.quantity) || 0) : sum,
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
      await loadCart();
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
      await loadCart();
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.log(error);
    }
  };

  if (!cart) {
    return <div>Loading...</div>;
  }

  const validItems = (cart.items ?? []).filter(
    (item): item is CartItem & { productId: CartProduct } =>
      Boolean(item?.productId)
  );

  // Total price
  const total = validItems.reduce(
    (sum, item) =>
      sum + (Number(item.productId.price) || 0) * (Number(item.quantity) || 0),
    0
  );

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10 flex flex-col justify-center items-center">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
        Your Cart
      </h1>

      {validItems.length === 0 ? (
        <div className="text-center bg-white p-10 rounded-xl shadow-sm">
          Your cart is empty.
        </div>
      ) : (
        <div className="max-w-4xl w-full mx-auto space-y-5">
          {validItems.map((item, index) => {
            const product = item.productId;
            const unitPrice = Number(product.price) || 0;

            return (
              <div
                className="bg-white p-5 rounded-xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-5"
                key={item._id || product._id || index}
              >
                <div className="flex items-center gap-4 w-full">
                  <img
                    className="w-24 h-24 object-cover rounded-lg"
                    src={getSafeImageUrl(product.images)}
                    alt={product.title || "Product"}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.dataset.fallbackApplied) return;
                      img.dataset.fallbackApplied = "true";
                      img.src = FALLBACK_IMAGE;
                    }}
                  />
                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                      {product.title}
                    </h2>
                    <p className="text-blue-600 font-bold mt-2">
                      ${unitPrice.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    className="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded-md font-bold"
                    onClick={() =>
                      updatedItem(product._id, item.quantity - 1)
                    }
                  >
                    -
                  </button>
                  <span className="font-semibold">{item.quantity}</span>
                  <button
                    className="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded-md font-bold"
                    onClick={() =>
                      updatedItem(product._id, item.quantity + 1)
                    }
                  >
                    +
                  </button>
                </div>

                <div className="font-bold text-gray-800">
                  <p>${(unitPrice * item.quantity).toFixed(2)}</p>
                </div>

                <button
                  className="text-red-500 hover:text-red-700 font-medium"
                  onClick={() => removeItem(product._id)}
                >
                  Remove
                </button>
              </div>
            );
          })}

          <div className="bg-white p-6 rounded-xl shadow-sm flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-800">
              Total: ${total.toFixed(2)}
            </h2>
          </div>
        </div>
      )}

      <button
        onClick={() => navigate("/CheckAddress")}
        className="bg-blue-600 hover:bg-blue-700 mt-5 text-white font-semibold px-6 py-3 rounded-lg shadow-md transition duration-300 hover:scale-105 active:scale-95"
      >
        Proceed to Checkout →
      </button>
    </div>
  );
};

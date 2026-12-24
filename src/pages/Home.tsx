import { useEffect, useState } from "react";
import api from "../api/axios";
import { Link, useNavigate } from "react-router";
interface Product {
  _id: string;
  title: string;
  images: string[];
  price: string;
}

export const Home = () => {
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const loadProduct = async () => {
    const response = await api.get(`/api/product`, {
      params: {
        search,
        category,
      },
    });
    setProduct(response.data.product);
  };
  useEffect(() => {
    loadProduct();
  }, [search, category]);

  const addToCart = async (productId: string) => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    try {
      const response = await api.post("/cart/add", {
        userId,
        productId,
      });

      alert("Product added successfully!");

      const total = response.data.cart.items.reduce(
        (sum: number, item: any) => sum + item.quantity,
        0,
      );

      localStorage.setItem("cartCount", total.toString());
      window.dispatchEvent(new Event("cartUpdated"));

      setTimeout(() => {}, 2000);
    } catch (error) {
      alert("Failed to add product!");
    }
  };
  return (
    <div className="bg-gray-100 min-h-screen px-6 py-6">
      <div className="flex justify-between items-center gap-4 mb-8">
        <input
          type="text"
          placeholder="Search Product...."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-1/2 border border-gray-300 rounded-md outline-none py-2 px-3 focus:border-blue-500"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-1/4 border bg-blue-500 border-gray-300 rounded-md py-2 px-3 outline-none focus:border-blue-500"
        >
          <option value="">All Category</option>
          <option value="Phone">Phone</option>
          <option value="Laptop">Laptop</option>
          <option value="Tablets">Tablets</option>
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3  gap-6">
        {product.map((item) => (
          <div
            key={item._id}
            className="p-4 rounded-lg bg-white shadow hover:shadow-lg transition flex flex-col items-center text-center"
          >
            <Link to={`/product/${item._id}`}>
              <img
                src={item.images?.[0] || "/placeholder.png"}
                alt={item.title}
                className="w-full h-40 object-cover rounded-md"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/placeholder.png";
                }}
              />
              <h2 className="text-lg font-bold text-gray-800 mt-4 text-center hover:text-blue-600 transition">
                {item.title}
              </h2>

              <p className="text-xl font-extrabold text-blue-600 mt-2">
                ${item.price}
              </p>
            </Link>

            <button
              onClick={() => addToCart(item._id)}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg mt-4 hover:bg-blue-700"
            >
              Add To Cart
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ShoppingCart } from "lucide-react";

export const Navbar = () => {
  const navigate = useNavigate();

  const [count, setCount] = useState(
    Number(localStorage.getItem("cartCount")) || 0,
  );
  const userId = localStorage.getItem("userId");
  useEffect(() => {
    const updateCart = () => {
      setCount(Number(localStorage.getItem("cartCount")) || 0);
    };
    updateCart();
    window.addEventListener("cartUpdated", updateCart);

    return () => {
      window.removeEventListener("cartUpdated", updateCart);
    };
  }, []);
  const logout = () => {
    localStorage.clear();
    setCount(0);
    navigate("/login");
  };
  return (
    <nav className="bg-white shadow-md px-6 py-4 flex items-center justify-between">
      <Link
        className="text-2xl font-bold text-blue-600 hover:text-blue-700"
        to="/"
      >
        Product Store{" "}
      </Link>
      <div className="flex items-center gap-6">
        <Link
          to="/cart"
          className="relative text-gray-700 hover:text-blue-600 transition"
        >
          <div className="relative">
            <ShoppingCart size={25} />

            {count > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">
                {count}
              </span>
            )}
          </div>
        </Link>
        {!userId ? (
          <>
            <Link
              className="text-gray-700 hover:text-blue-600 font-medium"
              to="/login"
            >
              Login
            </Link>

            <Link
              className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
              to="/signup"
            >
              Signup
            </Link>
          </>
        ) : (
          <>
            <Link
              className="text-gray-700 hover:text-blue-600 font-medium"
              to="/cart"
            >
              Cart
            </Link>

            <button
              className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-600 transition"
              onClick={logout}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

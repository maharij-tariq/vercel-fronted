import {useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";
export const CheckAddress = () => {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    FullName: "",
    Address: "",
    phone: "",
    City: "",
    State: "",
    PinCode: "",
    PostalCode: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const saveAddress = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (loading) return;

    try {
      setLoading(true);
        console.log("Form Data:", form);
      const response = await api.post("/address/add", {
        ...form,
        userId,
      });
      console.log("response:", response.data);
      if (response.data.Address) {
        alert("Address saved successfully!");
        navigate("/Checkout");
      }
    } catch (error) {
      console.log(error);
      alert("Address save failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center p-5">
      <div className="bg-white w-full max-w-lg p-8 rounded-2xl shadow-lg">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Delivery Address
        </h1>

        {Object.keys(form).map((key) => (
          <div key={key} className="mb-4">
            <input
              type="text"
              name={key}
              placeholder={key}
              value={form[key as keyof typeof form]}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition"
            />
          </div>
        ))}

        <button
          type="button"
          onClick={saveAddress}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 rounded-lg shadow-md transition duration-300"
        >
          {loading ? "Saving..." : "Save Address"}
        </button>
      </div>
    </div>
  );
};

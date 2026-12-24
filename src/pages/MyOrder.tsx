import { useEffect, useState } from "react";
import api from "../api/axios";
import axios from "axios";

interface ProductType {
  _id: string;
  title: string;
  price: number;
  images: string[];
}
interface OrderItem {
  productId: ProductType;
  quantity: number;
}

interface OrderType {
  _id: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  address: {
    FullName: string;
    phone: string;
    address: string;
    City: string;
    State: string;
    PinCode: string;
  };
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}
export const MyOrder = () => {
  const [orders, setOrder] = useState<OrderType[]>([]);
  const [error, setError] = useState("");
  const userId = localStorage.getItem("userId");
  useEffect(() => {
    const getOrder = async () => {
      try {
        if (!userId) {
          setError("Please Login first");
          return;
        }
        const response = await api.get(`/order/${userId}`);
        setOrder(response.data.orders);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          setError(error.response?.data?.message || "Failed to Load order");
        }
      }
    };
    getOrder();
  }, [userId]);

  if (error) {
    return <div className="text-center text-red-500 mt-10">{error}</div>;
  }
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">My Order</h1>
        {orders.length === 0 ? (
          <div className="bg-white p-8 rounded-xl text-center">
            <h2 className="text-xl font-semibold">My Order found</h2>
            <p className="text-gray-500 mt-2">
              you have not placed any order yet
            </p>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-xl shadow p-6 mb-6"
            >
              <div className="flex justify-between flex-wrap gap-3 border-b pb-4">
                <div>
                  <h2 className="font-bold text-lg">Order Details</h2>
                  <p className="text-sm text-gray-500">Order ID: {order._id}</p>
                </div>
                <span className="bg-green-100 text-green-700 px-4 py-2 rounded-lg">
                  {order.orderStatus}
                </span>
              </div>
              <div className="py-4">
                {order.items.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 border-b py-4"
                  >
                    <img
                      src={item.productId?.images?.[0]}
                      alt={item.productId?.title || "Product"}
                      className="w-20 h-20 object-cover rounded-lg"
                    />

                    <div className="flex-1">
                      <h3 className="font-semibold">{item.productId?.title}</h3>
                      <p className="text-gray-500">Quantity: {item.quantity}</p>
                      <p className="font-semibold text-blue-600">
                        Rs. {item.productId?.price}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-b pb-4">
                <h3 className="font-bold mb-2">Delivery Address</h3>
                <p>{order.address.FullName}</p>
                <p>{order.address.phone}</p>
                <p>{order.address.address}</p>

                <p>
                  {order.address.City}, {order.address.State}
                </p>
                <p>{order.address.PinCode}</p>
              </div>
              <div className="pt-4 flex justify-between flex-wrap gap-3">
                <div>
                  <p className="text-gray-500">Payment Method</p>
                  <p className="font-semibold">{order.paymentMethod}</p>

                  <p className="text-sm text-gray-500 mt-2">
                    Payment Status: {order.paymentStatus}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500">Total Amount</p>
                  <h2 className="text-2xl font-bold text-blue-600">
                    Rs. ${order.totalAmount}
                  </h2>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

import { useEffect, useState } from "react";
import { TbTrash } from "react-icons/tb";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import axios from "axios";
import { BiArrowBack } from "react-icons/bi";
import { FaUser, FaPhone, FaMapMarkerAlt } from "react-icons/fa";

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token == null) {
      toast.error("Please login to checkout");
      navigate("/login");
      return;
    } else {
      axios
        .get(import.meta.env.VITE_BACKEND_URL + "/user/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then((res) => {
          setUser(res.data);
          setName(res.data.firstName + " " + res.data.lastName);
          setPhone(res.data.phone || "");
        })
        .catch((err) => {
          console.error(err);
          toast.error("Failed to fetch user details");
        });
    }
  }, []);

  const [cart, setCart] = useState(location.state?.items || []);

  if (!location.state?.items) {
    toast.error("Please select items to checkout");
    navigate("/products");
  }

  function getTotal() {
    let total = 0;
    cart.forEach((item) => {
      total += item.quantity * item.price;
    });
    return total;
  }

  async function placeOrder() {
    const token = localStorage.getItem("token");
    if (token == null) {
      toast.error("Please login to place an order");
      navigate("/login");
      return;
    }
    if (name === "" || address === "" || phone === "") {
      toast.error("Please fill all the required fields");
      return;
    }

    setIsProcessing(true);

    const order = {
      address: address,
      phone: phone,
      items: [],
    };
    cart.forEach((item) => {
      order.items.push({
        productId: item.productId,
        qty: item.quantity,
      });
    });

    try {
      await axios.post(
        import.meta.env.VITE_BACKEND_URL + "/api/orders",
        order,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success("Order placed successfully!");
      localStorage.removeItem("cart");
      setTimeout(() => {
        navigate("/profile");
      }, 1500);
    } catch (err) {
      console.error(err);
      toast.error("Failed to place order");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="w-full min-h-screen bg-neutral-50 px-4 sm:px-8 lg:px-16 py-8">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => navigate("/cart")}
          className="flex items-center gap-2 text-[#0B0B0C] hover:text-[#E1743C] transition mb-8"
        >
          <BiArrowBack size={24} />
          <span className="font-semibold">Back to Cart</span>
        </button>

        <h1 className="text-4xl sm:text-5xl font-bold text-[#0B0B0C] mb-8">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6 border border-neutral-100">
              <h2 className="text-2xl font-bold text-[#0B0B0C] mb-6">Order Items</h2>
              <div className="space-y-4">
                {cart.length === 0 ? (
                  <p className="text-neutral-500 text-center py-8">No items in cart</p>
                ) : (
                  cart.map((item, index) => (
                    <div
                      key={item.productId}
                      className="flex items-center gap-4 p-4 border border-neutral-200 rounded-lg hover:shadow-md transition"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-lg"
                      />

                      <div className="flex-1">
                        <h3 className="font-bold text-[#0B0B0C] text-sm sm:text-base">
                          {item.name}
                        </h3>
                        <p className="text-neutral-500 text-sm">
                          ${item.price.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })} each
                        </p>
                      </div>

                      <div className="flex items-center gap-2 bg-neutral-100 px-3 py-2 rounded-lg">
                        <button
                          onClick={() => {
                            const newCart = [...cart];
                            newCart[index].quantity -= 1;
                            if (newCart[index].quantity <= 0) {
                              newCart.splice(index, 1);
                            }
                            setCart(newCart);
                          }}
                          className="font-bold text-[#0B0B0C] hover:text-[#E1743C]"
                        >
                          −
                        </button>
                        <span className="font-semibold min-w-[30px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => {
                            const newCart = [...cart];
                            newCart[index].quantity += 1;
                            setCart(newCart);
                          }}
                          className="font-bold text-[#0B0B0C] hover:text-[#E1743C]"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="font-bold text-[#E1743C]">
                          ${(item.quantity * item.price).toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          const newCart = [...cart];
                          newCart.splice(index, 1);
                          setCart(newCart);
                        }}
                        className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition"
                      >
                        <TbTrash size={20} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>


            <div className="bg-white rounded-lg shadow-md p-6 border border-neutral-100">
              <h2 className="text-2xl font-bold text-[#0B0B0C] mb-6">
                Delivery Information
              </h2>

              <div className="space-y-4">

                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-2 flex items-center gap-2">
                    <FaUser className="text-[#E1743C]" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-neutral-300 rounded-lg focus:outline-none focus:border-[#E1743C] transition"
                  />
                </div>


                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-2 flex items-center gap-2">
                    <FaMapMarkerAlt className="text-[#E1743C]" />
                    Delivery Address
                  </label>
                  <textarea
                    placeholder="Enter your full delivery address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows="3"
                    className="w-full px-4 py-3 border-2 border-neutral-300 rounded-lg focus:outline-none focus:border-[#E1743C] transition"
                  />
                </div>


                <div>
                  <label className="block text-sm font-semibold text-neutral-700 mb-2 flex items-center gap-2">
                    <FaPhone className="text-[#E1743C]" />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="Enter your phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-neutral-300 rounded-lg focus:outline-none focus:border-[#E1743C] transition"
                  />
                </div>
              </div>
            </div>
          </div>


          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-24 border border-neutral-100">
              <h2 className="text-2xl font-bold text-[#0B0B0C] mb-6">
                Order Summary
              </h2>


              <div className="space-y-3 mb-6 pb-6 border-b-2 border-neutral-200">
                {cart.map((item) => (
                  <div key={item.productId} className="flex justify-between text-neutral-700 text-sm">
                    <span className="line-clamp-1">
                      {item.name} x{item.quantity}
                    </span>
                    <span className="font-semibold flex-shrink-0 ml-2">
                      ${(item.quantity * item.price).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                ))}
              </div>


              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-neutral-700">
                  <span>Subtotal</span>
                  <span className="font-semibold">
                    ${getTotal().toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-700">
                  <span>Shipping</span>
                  <span className="font-semibold">Calculated at checkout</span>
                </div>
              </div>

              <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                We currently accept orders only for Colombo area deliveries.
              </p>


              <div className="flex justify-between items-center mb-8 text-xl font-bold border-t-2 border-neutral-200 pt-4">
                <span className="text-[#0B0B0C]">Total</span>
                <span className="text-[#E1743C]">
                  ${getTotal().toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>


              <button
                onClick={placeOrder}
                disabled={isProcessing || cart.length === 0}
                className="w-full bg-[#E1743C] hover:bg-[#C9622E] disabled:bg-neutral-300 text-white font-bold py-4 px-6 rounded-lg transition transform hover:scale-105 text-lg"
              >
                {isProcessing ? "Processing..." : "Place Order"}
              </button>


              <button
                onClick={() => navigate("/products")}
                className="w-full mt-3 border-2 border-[#0B0B0C] text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white font-semibold py-3 px-6 rounded-lg transition text-base"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import React, { useState, useEffect, useCallback } from "react";
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { heroVideo, smallHeroVideo } from '../utils'; // Reusing assets from Hero.jsx

// --- SVG Icons for a cleaner UI ---
const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    <line x1="10" y1="11" x2="10" y2="17"></line>
    <line x1="14" y1="11" x2="14" y2="17"></line>
  </svg>
);

const LogoutIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
        <polyline points="16 17 21 12 16 7"></polyline>
        <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
);


const Admin = () => {
  // --- State Management ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Modal State: Replaces window.alert and window.confirm
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: '', onConfirm: null });
  
  // Reusing video logic from Hero.jsx
  const [videoSrc, setVideoSrc] = useState(window.innerWidth < 760 ? smallHeroVideo : heroVideo);

  // --- API URL ---
  const BASE_URL = "http://localhost/iphone_bookings/fetch_orders.php";

  // --- Handlers & Effects ---
  const handleVideoSrcSet = useCallback(() => {
    setVideoSrc(window.innerWidth < 760 ? smallHeroVideo : heroVideo);
  }, []);

  useEffect(() => {
    window.addEventListener('resize', handleVideoSrcSet);
    return () => window.removeEventListener('resize', handleVideoSrcSet);
  }, [handleVideoSrcSet]);

  useGSAP(() => {
    // Animate login form and dashboard on load
    if (!isLoggedIn) {
        gsap.fromTo('#login-form', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out', delay: 0.5 });
    } else {
        gsap.fromTo('#dashboard-header', { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
        gsap.fromTo('.order-row', { opacity: 0 }, { opacity: 1, stagger: 0.1, delay: 0.5 });
    }
  }, [isLoggedIn, orders]); // Rerun animation when logging in or when orders load


  // --- Core Logic (Login, Fetch, Update, Delete) ---
  const handleLogin = async (e) => {
    e.preventDefault();
    // In a real app, this would be a POST request to a secure endpoint
    if (username === "admin" && password === "admin123") {
      setIsLoggedIn(true);
      setError("");
      fetchOrders();
    } else {
      setError("Invalid username or password");
    }
  };

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(BASE_URL);
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setError("Error fetching orders. Please check the console.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    // Optimistic UI update
    const originalOrders = [...orders];
    const newOrders = orders.map((order) =>
        order.id === id ? { ...order, status: status } : order
    );
    setOrders(newOrders);

    try {
      await fetch(BASE_URL, {
        method: "POST",
        body: new URLSearchParams({ id, status }),
      });
    } catch (err) {
      console.error("Failed to update status:", err);
      // Revert on error
      setOrders(originalOrders);
      setModalContent({ title: 'Update Error', message: 'Failed to update order status.', onConfirm: null });
      setShowModal(true);
    }
  };

  const confirmDelete = (id) => {
    // Use the modal instead of window.confirm
    setModalContent({
        title: 'Confirm Deletion',
        message: `Are you sure you want to delete order #${id}? This action cannot be undone.`,
        onConfirm: () => () => deleteOrder(id)
    });
    setShowModal(true);
  };

  const deleteOrder = async (id) => {
    setShowModal(false); // Close modal before proceeding
    const originalOrders = [...orders];
    setOrders(orders.filter((order) => order.id !== id));

    try {
      await fetch(`${BASE_URL}?id=${id}`, { method: "DELETE" });
    } catch (err) {
      console.error("Failed to delete order:", err);
      setOrders(originalOrders); // Revert on error
      setModalContent({ title: 'Delete Error', message: 'Failed to delete the order.', onConfirm: null });
      setShowModal(true);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername("");
    setPassword("");
    setOrders([]);
  };

  // --- Custom Modal Component (Replaces alerts) ---
  const Modal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-900 rounded-2xl p-8 max-w-sm w-full border border-gray-700 shadow-lg">
            <h3 className="text-xl font-bold mb-4">{modalContent.title}</h3>
            <p className="text-gray-300 mb-6">{modalContent.message}</p>
            <div className="flex justify-end space-x-4">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors font-semibold">
                    Cancel
                </button>
                {modalContent.onConfirm && (
                    <button onClick={modalContent.onConfirm()} className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition-colors font-semibold">
                        Confirm
                    </button>
                )}
            </div>
        </div>
    </div>
  );

  // --- Render Logic ---
  if (!isLoggedIn) {
    return (
        <section className="w-full common-padding nav-height bg-black relative flex items-center justify-center">
            {/* Reused from BookingStatus.jsx for consistency */}
            <div className="absolute top-0 left-0 w-full h-full z-0">
                <video className="w-full h-full object-cover" autoPlay muted loop playsInline key={videoSrc}>
                    <source src={videoSrc} type="video/mp4" />
                </video>
                <div className="absolute top-0 left-0 w-full h-full bg-black/70" />
            </div>
            
            <form id="login-form" onSubmit={handleLogin} className="bg-zinc p-8 rounded-2xl shadow-2xl w-full max-w-md z-10 border border-gray-700">
                <h2 className="text-3xl font-bold mb-6 text-center">Admin Portal</h2>
                {error && <p className="text-red-500 mb-4 text-center">{error}</p>}
                {/* Styled inputs to match BookingStatus.jsx */}
                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full p-4 mb-4 bg-gray-800 border-2 border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-4 mb-6 bg-gray-800 border-2 border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button type="submit" className="btn w-full text-lg">
                    Login
                </button>
            </form>
        </section>
    );
  }

  return (
    <section className="common-padding bg-black">
      {showModal && <Modal />}
      <div className="screen-max-width">
        <div id="dashboard-header" className="flex justify-between items-center mb-8">
          <h1 className="section-heading">Admin Dashboard</h1>
          <button onClick={handleLogout} className="btn-secondary flex items-center gap-2">
              <LogoutIcon/>
              Logout
          </button>
        </div>

        {isLoading ? (
          <div className="text-center text-xl text-gray-400">Loading orders...</div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-800 bg-zinc">
            <table className="w-full text-left">
              <thead className="bg-gray-900 text-sm uppercase text-gray-300">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Shipping Address</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.length > 0 ? (
                  orders.map((order) => (
                    <tr key={order.id} className="order-row bg-zinc border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-4 font-bold">#{order.id}</td>
                      <td className="px-6 py-4">{order.fname} {order.lname}</td>
                      <td className="px-6 py-4">
                        <div>{order.email}</div>
                        <div className="text-gray-400">{order.phone}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div>{order.model}</div>
                        <div className="text-gray-400">{order.storage}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div>{order.address}</div>
                        <div className="text-gray-400">{order.city}</div>
                      </td>
                      <td className="px-6 py-4">
                        {/* Improved status update with a select dropdown */}
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          className="bg-gray-800 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <button onClick={() => confirmDelete(order.id)} className="text-red-500 hover:text-red-400 transition-colors mx-auto flex">
                          <TrashIcon />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center p-8 text-gray-400">
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default Admin;

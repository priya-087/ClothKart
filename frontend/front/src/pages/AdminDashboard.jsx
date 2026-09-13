import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const {
    products,
    orders,
    currency,
    setOrders,
    fetchAllOrders,
  } = useContext(ShopContext);

  // ================= AUTH =================

  useEffect(() => {
    const isAdmin = localStorage.getItem("isAdmin");

    if (isAdmin !== "true") {
      navigate("/admin-login", { replace: true });
      return;
    }

    fetchAllOrders();
    fetchCustomDressRequests();
    fetchDonationRequests();
  }, []);

  // ================= STATES =================

  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [activeSection, setActiveSection] = useState("all");

  // ================= PRODUCT STATES =================

  const availableSizes = ["S", "M", "L", "XL", "XXL"];

  const [showAddProduct, setShowAddProduct] = useState(false);

  const [productData, setProductData] = useState({
    name: "",
    description: "",
    price: "",
    stock: 10,
    category: "Men",
    subCategory: "Topwear",
    sizes: [],
    image: "",
    bestseller: false,
  });

  const [addingProduct, setAddingProduct] = useState(false);

  const [editingProduct, setEditingProduct] = useState(null);

  const [updatingProduct, setUpdatingProduct] = useState(false);
  // ================= CUSTOM DRESS REQUESTS =================

  const [customDressRequests, setCustomDressRequests] = useState([]);
  const [loadingCustomRequests, setLoadingCustomRequests] = useState(false);
  const [customRequestSearch, setCustomRequestSearch] = useState("");
  const [customRequestStatusFilter, setCustomRequestStatusFilter] =
    useState("All");
  const [selectedCustomRequest, setSelectedCustomRequest] = useState(null);
  const [updatingCustomRequest, setUpdatingCustomRequest] = useState(false);
  // ================= DONATION STATES =================
  const [donationRequests, setDonationRequests] = useState([]);
  const [loadingDonations, setLoadingDonations] = useState(false);
  const [donationSearch, setDonationSearch] = useState("");
  const [donationStatusFilter, setDonationStatusFilter] = useState("All");
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [updatingDonation, setUpdatingDonation] = useState(false);
  const [donationAdminNote, setDonationAdminNote] = useState("");
  const [donationStatus, setDonationStatus] = useState("");
  // ================= PRODUCT SEARCH & FILTER =================

  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] =
    useState("All");

  // ================= STATISTICS =================

  const totalProducts = products.length;
  const filteredProducts = products.filter((product) => {
    const search = productSearch.toLowerCase().trim();

    const productName = String(
      product.name || ""
    ).toLowerCase();

    const productCategory = String(
      product.category || ""
    );

    const matchesSearch =
      !search || productName.includes(search);

    const matchesCategory =
      productCategoryFilter === "All" ||
      productCategory === productCategoryFilter;

    return matchesSearch && matchesCategory;
  });

  const totalOrders = orders.length;

  const totalSales = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce(
      (total, order) => total + Number(order.total || 0),
      0
    );

  const pendingOrders = orders.filter(
    (order) =>
      order.status !== "Delivered" &&
      order.status !== "Cancelled"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  const cancelledOrders = orders.filter(
    (order) => order.status === "Cancelled"
  ).length;

  const confirmedOrders = orders.filter(
    (order) => order.status === "Confirmed"
  ).length;

  const shippedOrders = orders.filter(
    (order) => order.status === "Shipped"
  ).length;

  const outForDeliveryOrders = orders.filter(
    (order) => order.status === "Out for Delivery"
  ).length;

  // ================= PAYMENT SALES =================

  const codSales = orders
    .filter(
      (order) =>
        order.paymentMethod === "COD" &&
        order.status !== "Cancelled"
    )
    .reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

  const onlineSales = orders
    .filter(
      (order) =>
        order.paymentMethod === "ONLINE" &&
        order.status !== "Cancelled"
    )
    .reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

  // ================= SALES ANALYTICS =================

  const monthlySales = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    return {
      month: date.toLocaleString("en-IN", { month: "short" }),
      year: date.getFullYear(),
      key: `${date.getFullYear()}-${date.getMonth()}`,
      sales: 0,
    };
  });

  orders.forEach((order) => {
    if (order.status === "Cancelled") return;

    const orderDate = order.createdAt
      ? new Date(order.createdAt)
      : order.date
        ? new Date(order.date)
        : null;

    if (!orderDate || Number.isNaN(orderDate.getTime())) return;

    const key = `${orderDate.getFullYear()}-${orderDate.getMonth()}`;
    const monthData = monthlySales.find((item) => item.key === key);

    if (monthData) {
      monthData.sales += Number(order.total || 0);
    }
  });

  const maxMonthlySales = Math.max(
    ...monthlySales.map((item) => item.sales),
    1
  );

  // ================= LOGOUT =================

  const handleAdminLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("isAdmin");

    navigate("/admin-login", { replace: true });
  };
  // ================= FETCH CUSTOM DRESS REQUESTS =================

  const fetchCustomDressRequests = async () => {
    try {
      setLoadingCustomRequests(true);



      const response = await fetch(
        "http://localhost:5001/api/custom-dress/all"
      );

      const data = await response.json();
      console.log("CUSTOM DRESS API RESPONSE:", data);

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch custom dress requests"
        );
      }

      setCustomDressRequests(data.requests || []);
    } catch (error) {
      console.error("Fetch Custom Dress Requests Error:", error);
      alert(error.message);

    } finally {
      setLoadingCustomRequests(false);
    }
  };
  const fetchDonationRequests = async () => {
    try {
      setLoadingDonations(true);

      const response = await fetch(
        "http://localhost:5001/api/donations/all"
      );

      const data = await response.json();
      console.log("DONATION API RESPONSE:", data);

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch donations"
        );
      }

      setDonationRequests(data.donations || []);
    } catch (error) {
      console.error("Fetch Donation Requests Error:", error);
      alert(error.message);
    } finally {
      setLoadingDonations(false);
    }
  };
  // ================= SCROLL =================

  const scrollToSection = (id) => {
    setTimeout(() => {
      const element = document.getElementById(id);

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 100);
  };

  // ================= CARD CLICK =================

  const showProducts = () => {
    setActiveSection("products");
    scrollToSection("products-section");
  };

  const showOrders = () => {
    setActiveSection("orders");
    setOrderSearch("");
    setOrderStatusFilter("All");
    scrollToSection("orders-section");
  };

  const showSales = () => {
    setActiveSection("sales");
    scrollToSection("sales-section");
  };

  const showPendingOrders = () => {
    setActiveSection("pending");
    setOrderSearch("");
    setOrderStatusFilter("All");
    scrollToSection("orders-section");
  };

  // ================= FILTER ORDERS =================

  const filteredOrders = orders.filter((order) => {
    const search = orderSearch.toLowerCase().trim();

    const customerName = `
      ${order.customer?.firstName || ""}
      ${order.customer?.lastName || ""}
    `.toLowerCase();

    const phone = String(
      order.customer?.phone || ""
    ).toLowerCase();

    const email = String(
      order.customer?.email || ""
    ).toLowerCase();

    const orderId = String(
      order._id || ""
    ).toLowerCase();

    const matchesSearch =
      !search ||
      customerName.includes(search) ||
      phone.includes(search) ||
      email.includes(search) ||
      orderId.includes(search);

    const matchesStatus =
      orderStatusFilter === "All" ||
      order.status === orderStatusFilter;

    const matchesPending =
      activeSection === "pending"
        ? order.status !== "Delivered" &&
        order.status !== "Cancelled"
        : true;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPending
    );
  });

  // ================= UPDATE ORDER STATUS =================

  const updateOrderStatus = async (
    orderId,
    newStatus
  ) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5001/api/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(
          data.message ||
          "Failed to update status"
        );
        return;
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId
            ? {
              ...order,
              status: data.order.status,
            }
            : order
        )
      );

      setSelectedOrder((prev) =>
        prev && prev._id === orderId
          ? {
            ...prev,
            status: data.order.status,
          }
          : prev
      );

      alert(
        "Order status updated successfully! ✅"
      );
    } catch (error) {
      console.error(
        "Update Status Error:",
        error
      );

      alert(
        "Server error. Please try again."
      );
    }
  };

  // =========================================================
  //                    PRODUCT HANDLERS
  // =========================================================

  // ================= ADD INPUT =================

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    setProductData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  // ================= ADD SIZE =================

  const handleSizeChange = (size) => {
    setProductData((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(
          (item) => item !== size
        )
        : [...prev.sizes, size],
    }));
  };

  // ================= ADD PRODUCT =================

  const handleAddProduct = async (e) => {
    e.preventDefault();

    if (!productData.name.trim()) {
      alert("Please enter product name");
      return;
    }

    if (!productData.price) {
      alert("Please enter product price");
      return;
    }

    if (!productData.image.trim()) {
      alert("Please enter product image URL");
      return;
    }

    if (productData.sizes.length === 0) {
      alert("Please select at least one size");
      return;
    }

    try {
      setAddingProduct(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5001/api/products",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: productData.name,
            description:
              productData.description,
            price: Number(productData.price),
            stock: Number(productData.stock),
            category:
              productData.category,
            subCategory:
              productData.subCategory,
            sizes: productData.sizes,
            image: [productData.image],
            bestseller:
              Boolean(productData.bestseller),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(
          data.message ||
          "Failed to add product"
        );
        return;
      }

      alert(
        "Product added successfully! ✅"
      );

      setProductData({
        name: "",
        description: "",
        price: "",
        stock: 10,
        category: "Men",
        subCategory: "Topwear",
        sizes: [],
        image: "",
        bestseller: false,
      });

      setShowAddProduct(false);

      // Product list refresh
      window.location.reload();
    } catch (error) {
      console.error(
        "Add Product Error:",
        error
      );

      alert(
        "Server error while adding product."
      );
    } finally {
      setAddingProduct(false);
    }
  };

  // ================= OPEN EDIT =================

  const handleEditProduct = (product) => {
    setEditingProduct({
      ...product,

      sizes: Array.isArray(product.sizes)
        ? product.sizes
        : [],

      image: Array.isArray(product.image)
        ? product.image[0] || ""
        : product.image || "",

      description:
        product.description || "",

      price:
        product.price || "",

      stock:
        product.stock ?? 10,

      category:
        product.category || "Men",

      subCategory:
        product.subCategory || "Topwear",

      bestseller:
        Boolean(product.bestseller),
    });

    setShowAddProduct(false);

    setTimeout(() => {
      document
        .getElementById("products-section")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 100);
  };

  // ================= EDIT INPUT =================

  const handleEditInputChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setEditingProduct((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  // ================= EDIT SIZE =================

  const handleEditSizeChange = (size) => {
    setEditingProduct((prev) => {
      if (!prev) return prev;

      const currentSizes =
        Array.isArray(prev.sizes)
          ? prev.sizes
          : [];

      return {
        ...prev,

        sizes: currentSizes.includes(size)
          ? currentSizes.filter(
            (item) => item !== size
          )
          : [...currentSizes, size],
      };
    });
  };

  // ================= UPDATE PRODUCT =================

  const handleUpdateProduct = async (e) => {
    e.preventDefault();

    if (!editingProduct) return;

    if (!editingProduct.name?.trim()) {
      alert("Please enter product name");
      return;
    }

    if (!editingProduct.price) {
      alert("Please enter product price");
      return;
    }

    if (
      !Array.isArray(editingProduct.sizes) ||
      editingProduct.sizes.length === 0
    ) {
      alert("Please select at least one size");
      return;
    }

    try {
      setUpdatingProduct(true);

      const token =
        localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5001/api/products/${editingProduct._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editingProduct.name,
            description:
              editingProduct.description || "",
            price: Number(
              editingProduct.price
            ),
            stock: Number(editingProduct.stock ?? 0),
            category:
              editingProduct.category,
            subCategory:
              editingProduct.subCategory,
            sizes:
              editingProduct.sizes || [],
            image: editingProduct.image
              ? [editingProduct.image]
              : [],
            bestseller:
              Boolean(
                editingProduct.bestseller
              ),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(
          data.message ||
          "Failed to update product"
        );
        return;
      }

      alert(
        "Product updated successfully! ✅"
      );

      setEditingProduct(null);

      // Product list refresh
      window.location.reload();
    } catch (error) {
      console.error(
        "Update Product Error:",
        error
      );

      alert(
        "Server error while updating product."
      );
    } finally {
      setUpdatingProduct(false);
    }
  };

  // ================= DELETE PRODUCT =================

  const handleDeleteProduct = async (
    productId
  ) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      const token =
        localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5001/api/products/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        alert(
          data.message ||
          "Failed to delete product"
        );
        return;
      }

      alert(
        "Product deleted successfully! "
      );

      window.location.reload();
    } catch (error) {
      console.error(
        "Delete Product Error:",
        error
      );

      alert(
        "Server error while deleting product."
      );
    }
  };

  // ================= DATE =================

  const getOrderDate = (order) => {
    if (order.date) return order.date;

    if (order.createdAt) {
      return new Date(
        order.createdAt
      ).toLocaleDateString("en-IN");
    }

    return "-";
  };

  // ================= STATUS STYLE =================

  const getStatusClass = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-700";

      case "Cancelled":
        return "bg-red-100 text-red-700";

      case "Shipped":
        return "bg-blue-100 text-blue-700";

      case "Out for Delivery":
        return "bg-purple-100 text-purple-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  // =========================================================
  //                         UI
  // =========================================================

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ================= HEADER ================= */}

      <div className="bg-black text-white px-6 sm:px-10 py-7">

        <p className="text-xs tracking-[0.2em] text-gray-400">
          ADMIN PANEL
        </p>

        <div className="flex items-center justify-between gap-4">

          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold mt-2">
              Dashboard
            </h1>

            <p className="text-gray-400 mt-2">
              Manage your store and monitor orders
            </p>
          </div>

          <button
            onClick={handleAdminLogout}
            className="bg-white text-black px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-200 transition"
          >
            Logout
          </button>

        </div>

      </div>

      <div className="px-5 sm:px-8 lg:px-12 py-8">

        {/* ================= STATS ================= */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

          {/* PRODUCTS */}

          <button
            type="button"
            onClick={showProducts}
            className="text-left bg-white border rounded-2xl p-6 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1 transition"
          >
            <div className="flex justify-between items-start">

              <div>
                <p className="text-sm text-gray-500">
                  Total Products
                </p>

                <h2 className="text-3xl font-bold mt-2">
                  {totalProducts}
                </h2>

                <p className="text-xs text-gray-400 mt-2">
                  Click to view products →
                </p>
              </div>

              <div className="text-3xl">
                📦
              </div>

            </div>
          </button>

          {/* ORDERS */}

          <button
            type="button"
            onClick={showOrders}
            className="text-left bg-white border rounded-2xl p-6 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1 transition"
          >
            <div className="flex justify-between items-start">

              <div>
                <p className="text-sm text-gray-500">
                  Total Orders
                </p>

                <h2 className="text-3xl font-bold mt-2">
                  {totalOrders}
                </h2>

                <p className="text-xs text-gray-400 mt-2">
                  Click to view orders →
                </p>
              </div>

              <div className="text-3xl">
                🛒
              </div>

            </div>
          </button>

          {/* SALES */}

          <button
            type="button"
            onClick={showSales}
            className="text-left bg-white border rounded-2xl p-6 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1 transition"
          >
            <div className="flex justify-between items-start">

              <div>
                <p className="text-sm text-gray-500">
                  Total Sales
                </p>

                <h2 className="text-3xl font-bold mt-2">
                  {currency}
                  {totalSales}
                </h2>

                <p className="text-xs text-gray-400 mt-2">
                  Click for sales details →
                </p>
              </div>

              <div className="text-3xl">
                💰
              </div>

            </div>
          </button>

          {/* PENDING */}

          <button
            type="button"
            onClick={showPendingOrders}
            className="text-left bg-white border rounded-2xl p-6 shadow-sm cursor-pointer hover:shadow-lg hover:-translate-y-1 transition"
          >
            <div className="flex justify-between items-start">

              <div>
                <p className="text-sm text-gray-500">
                  Pending Orders
                </p>

                <h2 className="text-3xl font-bold mt-2">
                  {pendingOrders}
                </h2>

                <p className="text-xs text-gray-400 mt-2">
                  Click to view pending →
                </p>
              </div>

              <div className="text-3xl">
                🚚
              </div>

            </div>
          </button>

        </div>

        {/* ================================================= */}
        {/*                     ORDERS                        */}
        {/* ================================================= */}

        <div
          id="orders-section"
          className="bg-white border rounded-2xl mt-8 shadow-sm overflow-hidden"
        >

          <div className="p-6 border-b">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

              <div>
                <h2 className="text-xl font-semibold">
                  Recent Orders
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Manage customer orders and delivery status
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">

                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) =>
                    setOrderSearch(
                      e.target.value
                    )
                  }
                  placeholder="Search order / customer / phone"
                  className="border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-black w-full sm:w-72"
                />

                <select
                  value={orderStatusFilter}
                  onChange={(e) =>
                    setOrderStatusFilter(
                      e.target.value
                    )
                  }
                  className="border rounded-lg px-4 py-2.5 text-sm outline-none focus:border-black"
                >
                  <option value="All">
                    All Status
                  </option>

                  <option value="Confirmed">
                    Confirmed
                  </option>

                  <option value="Shipped">
                    Shipped
                  </option>

                  <option value="Out for Delivery">
                    Out for Delivery
                  </option>

                  <option value="Delivered">
                    Delivered
                  </option>

                  <option value="Cancelled">
                    Cancelled
                  </option>
                </select>

              </div>

            </div>

          </div>

          {activeSection === "pending" && (
            <div className="px-6 py-3 bg-yellow-50 border-b text-sm text-yellow-700">
              🚚 Showing pending orders only
            </div>
          )}

          {orders.length === 0 ? (

            <div className="py-16 text-center">

              <div className="text-5xl mb-4">
                📦
              </div>

              <p className="text-gray-500">
                No orders available
              </p>

            </div>

          ) : filteredOrders.length === 0 ? (

            <div className="py-16 text-center">

              <div className="text-5xl mb-4">
                🔍
              </div>

              <p className="text-gray-500">
                No matching orders found
              </p>

              <button
                onClick={() => {
                  setOrderSearch("");
                  setOrderStatusFilter("All");
                  setActiveSection("orders");
                }}
                className="mt-4 border border-black px-4 py-2 rounded-lg text-sm hover:bg-black hover:text-white transition"
              >
                Clear Filters
              </button>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-gray-50">

                  <tr>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Order
                    </th>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Customer
                    </th>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Date
                    </th>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Amount
                    </th>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Action
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {filteredOrders.map(
                    (order) => (

                      <tr
                        key={order._id}
                        className="border-t hover:bg-gray-50"
                      >

                        <td className="px-6 py-5">

                          <p className="font-semibold text-sm">
                            #
                            {String(
                              order._id
                            ).slice(-8)}
                          </p>

                          <p className="text-xs text-gray-400 mt-1">
                            {order.paymentMethod ||
                              "-"}
                          </p>

                        </td>

                        <td className="px-6 py-5">

                          <p className="font-medium text-sm">
                            {order.customer
                              ?.firstName ||
                              ""}
                            {" "}
                            {order.customer
                              ?.lastName ||
                              ""}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            {order.customer
                              ?.phone ||
                              "-"}
                          </p>

                        </td>

                        <td className="px-6 py-5 text-sm text-gray-500">
                          {getOrderDate(
                            order
                          )}
                        </td>

                        <td className="px-6 py-5">

                          <p className="font-semibold">
                            {currency}
                            {order.total}
                          </p>

                        </td>

                        <td className="px-6 py-5">

                          <select
                            value={
                              order.status ||
                              "Confirmed"
                            }
                            onChange={(e) =>
                              updateOrderStatus(
                                order._id,
                                e.target.value
                              )
                            }
                            className={`border rounded-lg px-3 py-2 text-sm outline-none focus:border-black ${getStatusClass(
                              order.status
                            )}`}
                          >

                            <option value="Confirmed">
                              Confirmed
                            </option>

                            <option value="Shipped">
                              Shipped
                            </option>

                            <option value="Out for Delivery">
                              Out for Delivery
                            </option>

                            <option value="Delivered">
                              Delivered
                            </option>

                            <option value="Cancelled">
                              Cancelled
                            </option>

                          </select>

                        </td>

                        <td className="px-6 py-5">

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedOrder(
                                order
                              )
                            }
                            className="border border-black text-black px-4 py-2 rounded-lg text-xs font-medium hover:bg-black hover:text-white transition whitespace-nowrap"
                          >
                            👁 VIEW DETAILS
                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

        {/* ================================================= */}
        {/*                 ORDER OVERVIEW                     */}
        {/* ================================================= */}

        <div className="bg-white border rounded-2xl mt-8 shadow-sm">

          <div className="p-6 border-b">

            <h2 className="text-xl font-semibold">
              Order Status Overview
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Current order status summary
            </p>

          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 p-6">

            <div className="border rounded-xl p-4">
              <p className="text-xs text-gray-500">
                Confirmed
              </p>
              <p className="text-2xl font-bold mt-2">
                {confirmedOrders}
              </p>
            </div>

            <div className="border rounded-xl p-4">
              <p className="text-xs text-gray-500">
                Shipped
              </p>
              <p className="text-2xl font-bold mt-2">
                {shippedOrders}
              </p>
            </div>

            <div className="border rounded-xl p-4">
              <p className="text-xs text-gray-500">
                Out for Delivery
              </p>
              <p className="text-2xl font-bold mt-2">
                {outForDeliveryOrders}
              </p>
            </div>

            <div className="border rounded-xl p-4">
              <p className="text-xs text-gray-500">
                Delivered
              </p>
              <p className="text-2xl font-bold mt-2">
                {deliveredOrders}
              </p>
            </div>

            <div className="border rounded-xl p-4">
              <p className="text-xs text-gray-500">
                Cancelled
              </p>
              <p className="text-2xl font-bold mt-2">
                {cancelledOrders}
              </p>
            </div>

            <div className="border rounded-xl p-4">
              <p className="text-xs text-gray-500">
                Pending
              </p>
              <p className="text-2xl font-bold mt-2">
                {pendingOrders}
              </p>
            </div>

          </div>

        </div>

        {/* ================================================= */}
        {/*                     PRODUCTS                      */}
        {/* ================================================= */}

        <div
          id="products-section"
          className="bg-white border rounded-2xl mt-8 shadow-sm"
        >

          {/* PRODUCT HEADER */}

          {/* PRODUCT HEADER */}

          <div className="p-6 border-b">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

              <div>

                <h2 className="text-xl font-semibold">
                  Products
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Add, edit and manage your products
                </p>

              </div>

              <button
                type="button"
                onClick={() => {
                  setShowAddProduct(!showAddProduct);
                  setEditingProduct(null);
                }}
                className="bg-black text-white px-5 py-3 rounded-xl text-sm font-medium hover:bg-gray-800 transition"
              >
                {showAddProduct
                  ? "✕ Close"
                  : "+ Add Product"}
              </button>

            </div>

          </div>

          {/* ================= PRODUCT SEARCH & FILTER ================= */}

          <div className="p-6 border-b bg-gray-50">

            <div className="flex flex-col md:flex-row gap-3">

              {/* SEARCH */}

              <div className="flex-1">

                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) =>
                    setProductSearch(e.target.value)
                  }
                  placeholder="🔍 Search product by name..."
                  className="w-full border rounded-lg px-4 py-3 bg-white outline-none focus:border-black"
                />

              </div>

              {/* CATEGORY FILTER */}

              <select
                value={productCategoryFilter}
                onChange={(e) =>
                  setProductCategoryFilter(e.target.value)
                }
                className="border rounded-lg px-4 py-3 bg-white outline-none focus:border-black"
              >

                <option value="All">
                  All Categories
                </option>

                <option value="Men">
                  Men
                </option>

                <option value="Women">
                  Women
                </option>

                <option value="Kids">
                  Kids
                </option>

              </select>

              {/* CLEAR FILTER */}

              {(productSearch ||
                productCategoryFilter !== "All") && (

                  <button
                    type="button"
                    onClick={() => {
                      setProductSearch("");
                      setProductCategoryFilter("All");
                    }}
                    className="border border-black px-5 py-3 rounded-lg bg-white hover:bg-black hover:text-white transition"
                  >
                    Clear
                  </button>

                )}

            </div>

            {/* RESULT COUNT */}

            <p className="text-xs text-gray-500 mt-3">

              Showing{" "}
              <span className="font-semibold text-black">
                {filteredProducts.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-black">
                {products.length}
              </span>{" "}
              products

            </p>

          </div>
          {/* ================================================= */}
          {/*                    ADD PRODUCT                     */}
          {/* ================================================= */}

          {showAddProduct && (

            <div className="border-b bg-gray-50 p-6">

              <div className="max-w-3xl">

                <h3 className="text-lg font-semibold mb-5">
                  Add New Product
                </h3>

                <form
                  onSubmit={handleAddProduct}
                  className="space-y-5"
                >

                  {/* NAME */}

                  <div>

                    <label className="text-sm font-medium">
                      Product Name
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={
                        productData.name
                      }
                      onChange={
                        handleInputChange
                      }
                      placeholder="Enter product name"
                      className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black"
                    />

                  </div>

                  {/* DESCRIPTION */}

                  <div>

                    <label className="text-sm font-medium">
                      Description
                    </label>

                    <textarea
                      name="description"
                      value={
                        productData.description
                      }
                      onChange={
                        handleInputChange
                      }
                      placeholder="Enter product description"
                      rows="4"
                      className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black resize-none"
                    />

                  </div>

                  {/* PRICE */}

                  <div>

                    <label className="text-sm font-medium">
                      Price
                    </label>

                    <input
                      type="number"
                      name="price"
                      value={
                        productData.price
                      }
                      onChange={
                        handleInputChange
                      }
                      placeholder="Enter price"
                      className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black"
                    />

                  </div>

                  {/* STOCK */}

                  <div>
                    <label className="text-sm font-medium">
                      Stock Quantity
                    </label>

                    <input
                      type="number"
                      name="stock"
                      min="0"
                      value={productData.stock}
                      onChange={handleInputChange}
                      placeholder="Enter stock quantity"
                      className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black"
                    />
                  </div>

                  {/* CATEGORY */}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>

                      <label className="text-sm font-medium">
                        Category
                      </label>

                      <select
                        name="category"
                        value={
                          productData.category
                        }
                        onChange={
                          handleInputChange
                        }
                        className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black"
                      >
                        <option value="Men">
                          Men
                        </option>

                        <option value="Women">
                          Women
                        </option>

                        <option value="Kids">
                          Kids
                        </option>
                      </select>

                    </div>

                    <div>

                      <label className="text-sm font-medium">
                        Sub Category
                      </label>

                      <select
                        name="subCategory"
                        value={
                          productData.subCategory
                        }
                        onChange={
                          handleInputChange
                        }
                        className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black"
                      >

                        <option value="Topwear">
                          Topwear
                        </option>

                        <option value="Bottomwear">
                          Bottomwear
                        </option>

                        <option value="Winterwear">
                          Winterwear
                        </option>

                        <option value="Ethnic">
                          Ethnic
                        </option>

                        <option value="Dress">
                          Dress
                        </option>

                      </select>

                    </div>

                  </div>

                  {/* SIZES */}

                  <div>

                    <label className="text-sm font-medium">
                      Select Sizes
                    </label>

                    <div className="flex flex-wrap gap-3 mt-3">

                      {availableSizes.map(
                        (size) => (

                          <button
                            key={size}
                            type="button"
                            onClick={() =>
                              handleSizeChange(
                                size
                              )
                            }
                            className={`px-5 py-2.5 rounded-lg border text-sm font-medium transition ${productData.sizes.includes(
                              size
                            )
                              ? "bg-black text-white border-black"
                              : "bg-white text-black border-gray-300 hover:border-black"
                              }`}
                          >
                            {size}
                          </button>

                        )
                      )}

                    </div>

                    <p className="text-xs text-gray-500 mt-2">
                      Selected:{" "}
                      {productData.sizes.length
                        ? productData.sizes.join(
                          ", "
                        )
                        : "None"}
                    </p>

                  </div>

                  {/* IMAGE */}

                  <div>

                    <label className="text-sm font-medium">
                      Image URL
                    </label>

                    <input
                      type="text"
                      name="image"
                      value={
                        productData.image
                      }
                      onChange={
                        handleInputChange
                      }
                      placeholder="Paste image URL"
                      className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black"
                    />

                  </div>

                  {/* BESTSELLER */}

                  <label className="flex items-center gap-3 cursor-pointer">

                    <input
                      type="checkbox"
                      name="bestseller"
                      checked={
                        productData.bestseller
                      }
                      onChange={
                        handleInputChange
                      }
                      className="w-4 h-4"
                    />

                    <span className="text-sm font-medium">
                      Mark as Bestseller
                    </span>

                  </label>

                  {/* BUTTON */}

                  <button
                    type="submit"
                    disabled={
                      addingProduct
                    }
                    className="bg-black text-white px-6 py-3 rounded-xl font-medium hover:bg-gray-800 transition disabled:opacity-50"
                  >
                    {addingProduct
                      ? "Adding..."
                      : "Add Product"}
                  </button>

                </form>

              </div>

            </div>

          )}

          {/* ================================================= */}
          {/*                    EDIT PRODUCT                    */}
          {/* ================================================= */}

          {editingProduct && (

            <div className="border-b bg-blue-50 p-6">

              <div className="max-w-3xl">

                <div className="flex items-center justify-between mb-5">

                  <div>

                    <p className="text-xs text-blue-600 font-semibold tracking-wider">
                      EDIT PRODUCT
                    </p>

                    <h3 className="text-lg font-semibold mt-1">
                      {editingProduct.name}
                    </h3>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct(null)
                    }
                    className="w-9 h-9 rounded-full border bg-white flex items-center justify-center hover:bg-black hover:text-white transition"
                  >
                    ✕
                  </button>

                </div>

                <form
                  onSubmit={
                    handleUpdateProduct
                  }
                  className="space-y-5"
                >

                  {/* NAME */}

                  <div>

                    <label className="text-sm font-medium">
                      Product Name
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={
                        editingProduct.name ||
                        ""
                      }
                      onChange={
                        handleEditInputChange
                      }
                      className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black bg-white"
                    />

                  </div>

                  {/* DESCRIPTION */}

                  <div>

                    <label className="text-sm font-medium">
                      Description
                    </label>

                    <textarea
                      name="description"
                      value={
                        editingProduct.description ||
                        ""
                      }
                      onChange={
                        handleEditInputChange
                      }
                      rows="4"
                      className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black resize-none bg-white"
                    />

                  </div>

                  {/* PRICE */}

                  <div>

                    <label className="text-sm font-medium">
                      Price
                    </label>

                    <input
                      type="number"
                      name="price"
                      value={
                        editingProduct.price ||
                        ""
                      }
                      onChange={
                        handleEditInputChange
                      }
                      className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black bg-white"
                    />

                  </div>

                  {/* STOCK */}

                  <div>
                    <label className="text-sm font-medium">
                      Stock Quantity
                    </label>

                    <input
                      type="number"
                      name="stock"
                      min="0"
                      value={editingProduct.stock ?? 0}
                      onChange={handleEditInputChange}
                      placeholder="Enter stock quantity"
                      className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black bg-white"
                    />
                  </div>

                  {/* CATEGORY */}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>

                      <label className="text-sm font-medium">
                        Category
                      </label>

                      <select
                        name="category"
                        value={
                          editingProduct.category ||
                          "Men"
                        }
                        onChange={
                          handleEditInputChange
                        }
                        className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black bg-white"
                      >

                        <option value="Men">
                          Men
                        </option>

                        <option value="Women">
                          Women
                        </option>

                        <option value="Kids">
                          Kids
                        </option>

                      </select>

                    </div>

                    <div>

                      <label className="text-sm font-medium">
                        Sub Category
                      </label>

                      <select
                        name="subCategory"
                        value={
                          editingProduct.subCategory ||
                          "Topwear"
                        }
                        onChange={
                          handleEditInputChange
                        }
                        className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black bg-white"
                      >

                        <option value="Topwear">
                          Topwear
                        </option>

                        <option value="Bottomwear">
                          Bottomwear
                        </option>

                        <option value="Winterwear">
                          Winterwear
                        </option>

                        <option value="Ethnic">
                          Ethnic
                        </option>

                        <option value="Dress">
                          Dress
                        </option>

                      </select>

                    </div>

                  </div>

                  {/* ================================================= */}
                  {/*                    EDIT SIZES                      */}
                  {/* ================================================= */}

                  <div className="border rounded-xl p-4 bg-white">

                    <label className="text-sm font-semibold">
                      Product Sizes
                    </label>

                    <p className="text-xs text-gray-500 mt-1">
                      Existing sizes are already selected. Click to add or remove.
                    </p>

                    <div className="flex flex-wrap gap-3 mt-4">

                      {availableSizes.map(
                        (size) => {

                          const isSelected =
                            Array.isArray(
                              editingProduct.sizes
                            ) &&
                            editingProduct.sizes.includes(
                              size
                            );

                          return (

                            <button
                              key={size}
                              type="button"
                              onClick={() =>
                                handleEditSizeChange(
                                  size
                                )
                              }
                              className={`px-6 py-3 rounded-lg border font-medium transition ${isSelected
                                ? "bg-black text-white border-black"
                                : "bg-white text-black border-gray-300 hover:border-black"
                                }`}
                            >

                              {isSelected
                                ? "✓ "
                                : ""}
                              {size}

                            </button>

                          );
                        }
                      )}

                    </div>

                    <div className="mt-4 bg-gray-50 rounded-lg px-4 py-3">

                      <p className="text-sm">

                        <span className="font-medium">
                          Selected sizes:
                        </span>{" "}

                        {editingProduct.sizes?.length
                          ? editingProduct.sizes.join(
                            ", "
                          )
                          : "None"}

                      </p>

                    </div>

                  </div>

                  {/* IMAGE */}

                  <div>

                    <label className="text-sm font-medium">
                      Image URL
                    </label>

                    <input
                      type="text"
                      name="image"
                      value={
                        editingProduct.image ||
                        ""
                      }
                      onChange={
                        handleEditInputChange
                      }
                      placeholder="Paste image URL"
                      className="mt-2 w-full border rounded-lg px-4 py-3 outline-none focus:border-black bg-white"
                    />

                  </div>

                  {/* IMAGE PREVIEW */}

                  {editingProduct.image && (

                    <div>

                      <p className="text-sm font-medium mb-2">
                        Image Preview
                      </p>

                      <img
                        src={
                          editingProduct.image
                        }
                        alt={
                          editingProduct.name
                        }
                        className="w-32 h-40 object-cover rounded-lg border"
                        onError={(e) => {
                          e.currentTarget.style.display =
                            "none";
                        }}
                      />

                    </div>

                  )}

                  {/* BESTSELLER */}

                  <label className="flex items-center gap-3 cursor-pointer">

                    <input
                      type="checkbox"
                      name="bestseller"
                      checked={
                        Boolean(
                          editingProduct.bestseller
                        )
                      }
                      onChange={
                        handleEditInputChange
                      }
                      className="w-4 h-4"
                    />

                    <span className="text-sm font-medium">
                      Mark as Bestseller
                    </span>

                  </label>

                  {/* BUTTONS */}

                  <div className="flex flex-col sm:flex-row gap-3">

                    <button
                      type="submit"
                      disabled={
                        updatingProduct
                      }
                      className="bg-black text-white px-6 py-3 rounded-xl font-medium hover:bg-gray-800 transition disabled:opacity-50"
                    >
                      {updatingProduct
                        ? "Updating..."
                        : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setEditingProduct(null)
                      }
                      className="border border-black px-6 py-3 rounded-xl font-medium hover:bg-black hover:text-white transition"
                    >
                      Cancel
                    </button>

                  </div>

                </form>

              </div>

            </div>

          )}

          {/* ================================================= */}
          {/*                  PRODUCT LIST                      */}
          {/* ================================================= */}

          {products.length === 0 ? (

            <div className="py-16 text-center">

              <div className="text-5xl mb-4">
                📦
              </div>

              <p className="text-gray-500">
                No products available
              </p>

            </div>

          ) : (

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5 p-6">

              {filteredProducts.map(
                (product) => (

                  <div
                    key={product._id}
                    className="border rounded-xl overflow-hidden hover:shadow-lg transition bg-white"
                  >

                    {/* IMAGE */}

                    <div className="relative">

                      <img
                        src={
                          product.image?.[0] ||
                          "/placeholder.png"
                        }
                        alt={product.name}
                        className="w-full h-48 object-cover"
                      />

                      {product.bestseller && (

                        <span className="absolute top-2 left-2 bg-black text-white text-[10px] px-2 py-1 rounded-full">
                          BESTSELLER
                        </span>

                      )}

                    </div>

                    {/* INFO */}

                    <div className="p-4">

                      <h3 className="font-medium text-sm line-clamp-2 min-h-[40px]">
                        {product.name}
                      </h3>

                      <p className="font-semibold mt-2">
                        {currency}
                        {product.price}
                      </p>

                      <p className="text-xs text-gray-500 mt-2">
                        {product.category}{" "}
                        •{" "}
                        {product.subCategory}
                      </p>

                      <p className={`text-xs mt-2 font-medium ${Number(product.stock ?? 0) === 0
                        ? "text-red-600"
                        : Number(product.stock ?? 0) <= 5
                          ? "text-yellow-600"
                          : "text-green-600"
                        }`}>
                        Stock: {Number(product.stock ?? 0)}
                        {Number(product.stock ?? 0) === 0
                          ? " • Out of Stock"
                          : Number(product.stock ?? 0) <= 5
                            ? " • Low Stock"
                            : " • In Stock"}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        Sizes:{" "}
                        {product.sizes?.join(
                          ", "
                        ) || "N/A"}
                      </p>

                      {/* ACTION BUTTONS */}

                      <div className="grid grid-cols-2 gap-2 mt-4">

                        <button
                          type="button"
                          onClick={() =>
                            handleEditProduct(
                              product
                            )
                          }
                          className="border border-black px-2 py-2 rounded-lg text-xs font-medium hover:bg-black hover:text-white transition"
                        >
                          EDIT
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteProduct(
                              product._id
                            )
                          }
                          className="border border-red-500 text-red-600 px-2 py-2 rounded-lg text-xs font-medium hover:bg-red-500 hover:text-white transition"
                        >
                          DELETE
                        </button>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </div>
        {/* ================================================= */}
        {/*              CUSTOM DRESS REQUESTS               */}
        {/* ================================================= */}

        <div
          id="custom-dress-section"
          className="bg-white border rounded-2xl mt-8 shadow-sm overflow-hidden"
        >

          {/* HEADER */}

          <div className="p-6 border-b">

            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

              <div>

                <h2 className="text-xl font-semibold">
                  Custom Dress Requests
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Manage customer custom dress requirements
                </p>

              </div>

              <button
                type="button"
                onClick={fetchCustomDressRequests}
                disabled={loadingCustomRequests}
                className="border border-black px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-black hover:text-white transition disabled:opacity-50"
              >
                {loadingCustomRequests
                  ? "Loading..."
                  : "↻ Refresh Requests"}
              </button>

            </div>

          </div>

          {/* SEARCH + FILTER */}

          <div className="p-6 border-b bg-gray-50">

            <div className="flex flex-col md:flex-row gap-3">

              <input
                type="text"
                value={customRequestSearch}
                onChange={(e) =>
                  setCustomRequestSearch(e.target.value)
                }
                placeholder="🔍 Search name / phone / dress type..."
                className="flex-1 border rounded-lg px-4 py-3 bg-white outline-none focus:border-black"
              />

              <select
                value={customRequestStatusFilter}
                onChange={(e) =>
                  setCustomRequestStatusFilter(e.target.value)
                }
                className="border rounded-lg px-4 py-3 bg-white outline-none focus:border-black"
              >

                <option value="All">
                  All Status
                </option>

                <option value="Pending">
                  Pending
                </option>

                <option value="Contacted">
                  Contacted
                </option>

                <option value="Accepted">
                  Accepted
                </option>

                <option value="In Production">
                  In Production
                </option>

                <option value="Completed">
                  Completed
                </option>

                <option value="Rejected">
                  Rejected
                </option>

              </select>

            </div>

            <p className="text-xs text-gray-500 mt-3">
              Showing{" "}
              <span className="font-semibold text-black">
                {
                  customDressRequests.filter((request) => {

                    const search =
                      customRequestSearch
                        .toLowerCase()
                        .trim();

                    const matchesSearch =
                      !search ||
                      String(request.name || "")
                        .toLowerCase()
                        .includes(search) ||
                      String(request.phone || "")
                        .toLowerCase()
                        .includes(search) ||
                      String(request.dressType || "")
                        .toLowerCase()
                        .includes(search);

                    const matchesStatus =
                      customRequestStatusFilter === "All" ||
                      request.status === customRequestStatusFilter;

                    return matchesSearch && matchesStatus;

                  }).length
                }
              </span>{" "}
              requests
            </p>

          </div>

          {/* REQUEST LIST */}

          {loadingCustomRequests ? (

            <div className="py-16 text-center">

              <div className="text-4xl mb-4">
                ⏳
              </div>

              <p className="text-gray-500">
                Loading custom dress requests...
              </p>

            </div>

          ) : customDressRequests.length === 0 ? (

            <div className="py-16 text-center">

              <div className="text-5xl mb-4">

              </div>

              <p className="text-gray-500">
                No custom dress requests yet
              </p>

              <p className="text-xs text-gray-400 mt-2">
                Customer requests will appear here.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-gray-50">

                  <tr>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Customer
                    </th>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Dress
                    </th>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Budget
                    </th>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Date
                    </th>

                    <th className="text-left px-6 py-4 text-xs uppercase text-gray-500">
                      Action
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {customDressRequests
                    .filter((request) => {

                      const search =
                        customRequestSearch
                          .toLowerCase()
                          .trim();

                      const matchesSearch =
                        !search ||
                        String(request.name || "")
                          .toLowerCase()
                          .includes(search) ||
                        String(request.phone || "")
                          .toLowerCase()
                          .includes(search) ||
                        String(request.dressType || "")
                          .toLowerCase()
                          .includes(search);

                      const matchesStatus =
                        customRequestStatusFilter === "All" ||
                        request.status === customRequestStatusFilter;

                      return matchesSearch && matchesStatus;

                    })
                    .map((request) => (

                      <tr
                        key={request._id}
                        className="border-t hover:bg-gray-50"
                      >

                        {/* CUSTOMER */}

                        <td className="px-6 py-5">

                          <p className="font-semibold text-sm">
                            {request.name}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            {request.phone}
                          </p>

                        </td>

                        {/* DRESS */}

                        <td className="px-6 py-5">

                          <p className="font-medium text-sm">
                            {request.dressType}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            {request.color || "Color not specified"}
                          </p>

                        </td>

                        {/* BUDGET */}

                        <td className="px-6 py-5">

                          <p className="font-medium text-sm">
                            {request.budget || "Not specified"}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            {request.fabric || "Fabric not specified"}
                          </p>

                        </td>

                        {/* STATUS */}

                        <td className="px-6 py-5">

                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${request.status === "Completed"
                              ? "bg-green-100 text-green-700"
                              : request.status === "Rejected"
                                ? "bg-red-100 text-red-700"
                                : request.status === "In Production"
                                  ? "bg-blue-100 text-blue-700"
                                  : request.status === "Accepted"
                                    ? "bg-purple-100 text-purple-700"
                                    : request.status === "Contacted"
                                      ? "bg-indigo-100 text-indigo-700"
                                      : "bg-yellow-100 text-yellow-700"
                              }`}
                          >
                            {request.status || "Pending"}
                          </span>

                        </td>

                        {/* DATE */}

                        <td className="px-6 py-5 text-sm text-gray-500">

                          {request.createdAt
                            ? new Date(
                              request.createdAt
                            ).toLocaleDateString("en-IN")
                            : "-"}

                        </td>

                        {/* ACTION */}

                        <td className="px-6 py-5">

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedCustomRequest(request)
                            }
                            className="border border-black text-black px-4 py-2 rounded-lg text-xs font-medium hover:bg-black hover:text-white transition whitespace-nowrap"
                          >
                            👁 VIEW
                          </button>

                        </td>

                      </tr>

                    ))}

                </tbody>

              </table>

            </div>

          )}

        </div>
        {/* ================================================= */}
        {/*                  DONATION REQUESTS                */}
        {/* ================================================= */}

        <div
          id="donation-section"
          className="bg-white border border-gray-200 rounded-2xl mt-8 shadow-sm overflow-hidden"
        >
          {/* ================= HEADER ================= */}

          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

              <div>
                <h2 className="text-xl font-semibold">
                  Donation Requests
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Manage clothes donated by ClothKart customers.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchDonationRequests}
                disabled={loadingDonations}
                className="border border-black px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-black hover:text-white transition disabled:opacity-50"
              >
                {loadingDonations
                  ? "Loading..."
                  : "Refresh Donations"}
              </button>

            </div>
          </div>

          {/* ================= SEARCH + FILTER ================= */}

          <div className="p-6 bg-gray-50 border-b border-gray-200">

            <div className="flex flex-col md:flex-row gap-3">

              <input
                type="text"
                value={donationSearch}
                onChange={(e) =>
                  setDonationSearch(e.target.value)
                }
                placeholder="Search by name, phone or clothes type"
                className="flex-1 border border-gray-300 rounded-lg px-4 py-3 bg-white outline-none focus:border-black"
              />

              <select
                value={donationStatusFilter}
                onChange={(e) =>
                  setDonationStatusFilter(e.target.value)
                }
                className="border border-gray-300 rounded-lg px-4 py-3 bg-white outline-none focus:border-black"
              >
                <option value="All">
                  All Status
                </option>

                <option value="Submitted">
                  Submitted
                </option>

                <option value="Verified">
                  Verified
                </option>

                <option value="Collected">
                  Collected
                </option>

                <option value="Donated">
                  Donated
                </option>

                <option value="Rejected">
                  Rejected
                </option>
              </select>

            </div>

          </div>

          {/* ================= LIST ================= */}

          {loadingDonations ? (

            <div className="py-16 text-center">
              <p className="text-gray-500">
                Loading donation requests...
              </p>
            </div>

          ) : donationRequests.length === 0 ? (

            <div className="py-16 text-center">

              <p className="text-gray-500">
                No donation requests yet.
              </p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-gray-50">

                  <tr>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Donor
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Clothes
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Quantity
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Condition
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Status
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Action
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {donationRequests
                    .filter((donation) => {

                      const search =
                        donationSearch
                          .toLowerCase()
                          .trim();

                      const donorName =
                        donation.user?.name ||
                        donation.name ||
                        "";

                      const donorEmail =
                        donation.user?.email ||
                        "";

                      const phone =
                        donation.phone ||
                        "";

                      const clothesType =
                        donation.clothesType ||
                        "";

                      const matchesSearch =
                        !search ||
                        donorName
                          .toLowerCase()
                          .includes(search) ||
                        donorEmail
                          .toLowerCase()
                          .includes(search) ||
                        phone
                          .toLowerCase()
                          .includes(search) ||
                        clothesType
                          .toLowerCase()
                          .includes(search);
                      const currentStatus = String(
                        donation.status || "Submitted"
                      )
                        .trim()
                        .toLowerCase();

                      const selectedStatus = String(
                        donationStatusFilter || "All"
                      )
                        .trim()
                        .toLowerCase();

                      const matchesStatus =
                        selectedStatus === "all" ||
                        currentStatus === selectedStatus;

                      return (
                        matchesSearch &&
                        matchesStatus
                      );
                    })
                    .map((donation) => (

                      <tr
                        key={donation._id}
                        className="border-t border-gray-200 hover:bg-gray-50"
                      >

                        {/* DONOR */}

                        <td className="px-6 py-5">

                          <p className="font-medium text-sm">
                            {donation.user?.name ||
                              donation.name ||
                              "-"}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            {donation.phone || "-"}
                          </p>

                        </td>

                        {/* CLOTHES */}

                        <td className="px-6 py-5">

                          <p className="text-sm font-medium">
                            {donation.clothesType ||
                              "-"}
                          </p>

                        </td>

                        {/* QUANTITY */}

                        <td className="px-6 py-5">

                          <p className="text-sm">
                            {donation.quantity || 0}
                          </p>

                        </td>

                        {/* CONDITION */}

                        <td className="px-6 py-5">

                          <p className="text-sm">
                            {donation.condition ||
                              "-"}
                          </p>

                        </td>

                        {/* STATUS */}

                        <td className="px-6 py-5">

                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${donation.status ===
                              "Donated"
                              ? "bg-green-100 text-green-700"
                              : donation.status ===
                                "Rejected"
                                ? "bg-red-100 text-red-700"
                                : donation.status ===
                                  "Collected"
                                  ? "bg-blue-100 text-blue-700"
                                  : donation.status ===
                                    "Verified"
                                    ? "bg-purple-100 text-purple-700"
                                    : "bg-yellow-100 text-yellow-700"
                              }`}
                          >
                            {donation.status ||
                              "Submitted"}
                          </span>

                        </td>

                        {/* VIEW */}

                        <td className="px-6 py-5">

                          <button
                            type="button"
                            onClick={() => {

                              setSelectedDonation(
                                donation
                              );

                              setDonationStatus(
                                donation.status ||
                                "Submitted"
                              );

                              setDonationAdminNote(
                                donation.adminNote ||
                                ""
                              );

                            }}
                            className="border border-black px-4 py-2 rounded-lg text-xs font-medium hover:bg-black hover:text-white transition"
                          >
                            VIEW
                          </button>

                        </td>

                      </tr>

                    ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

        {/* ================================================= */}
        {/*                  SALES OVERVIEW                     */}
        {/* ================================================= */}

        <div
          id="sales-section"
          className="bg-white border rounded-2xl mt-8 shadow-sm"
        >

          <div className="p-6 border-b">

            <h2 className="text-xl font-semibold">
              Sales Overview
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Complete sales and payment summary
            </p>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 p-6">

            <div className="border rounded-xl p-5">

              <p className="text-sm text-gray-500">
                Total Sales
              </p>

              <h3 className="text-2xl font-bold mt-2">
                {currency}
                {totalSales}
              </h3>

            </div>

            <div className="border rounded-xl p-5">

              <p className="text-sm text-gray-500">
                Total Orders
              </p>

              <h3 className="text-2xl font-bold mt-2">
                {totalOrders}
              </h3>

            </div>

            <div className="border rounded-xl p-5">

              <p className="text-sm text-gray-500">
                Delivered
              </p>

              <h3 className="text-2xl font-bold mt-2">
                {deliveredOrders}
              </h3>

            </div>

            <div className="border rounded-xl p-5">

              <p className="text-sm text-gray-500">
                Cancelled
              </p>

              <h3 className="text-2xl font-bold mt-2">
                {cancelledOrders}
              </h3>

            </div>

          </div>

          {/* ================= MONTHLY SALES CHART ================= */}

          <div className="px-6 pb-6">

            <div className="border rounded-xl p-5">

              <div className="flex items-center justify-between gap-3 mb-6">

                <div>
                  <h3 className="font-semibold">
                    Monthly Sales
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    Sales performance for the last 6 months
                  </p>
                </div>

                <span className="text-xs text-gray-500">
                  {currency}
                  {totalSales}
                </span>

              </div>

              <div className="flex items-end gap-3 sm:gap-5 h-56">

                {monthlySales.map((item) => {
                  const barHeight =
                    item.sales > 0
                      ? Math.max(
                        (item.sales / maxMonthlySales) * 100,
                        8
                      )
                      : 3;

                  return (
                    <div
                      key={item.key}
                      className="flex-1 h-full flex flex-col items-center justify-end"
                    >

                      <div className="text-[10px] sm:text-xs text-gray-600 mb-2">
                        {currency}
                        {Math.round(item.sales)}
                      </div>

                      <div className="w-full max-w-12 h-40 flex items-end">

                        <div
                          className="w-full bg-black rounded-t-lg transition-all"
                          style={{
                            height: `${barHeight}%`,
                          }}
                          title={`${item.month} ${item.year}: ${currency}${Math.round(item.sales)}`}
                        />

                      </div>

                      <p className="text-xs text-gray-500 mt-2">
                        {item.month}
                      </p>

                    </div>
                  );
                })}

              </div>

            </div>

          </div>

          {/* PAYMENT SUMMARY */}

          <div className="px-6 pb-6">

            <div className="border rounded-xl overflow-hidden">

              <div className="bg-gray-50 px-5 py-4 font-semibold">
                Payment Summary
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5">

                <div>

                  <p className="text-sm text-gray-500">
                    Cash on Delivery
                  </p>

                  <p className="text-xl font-bold mt-1">
                    {currency}
                    {codSales}
                  </p>

                </div>

                <div>

                  <p className="text-sm text-gray-500">
                    Online Payment
                  </p>

                  <p className="text-xl font-bold mt-1">
                    {currency}
                    {onlineSales}
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ================================================= */}
      {/*                ORDER DETAILS MODAL                */}
      {/* ================================================= */}

      {selectedOrder && (

        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() =>
            setSelectedOrder(null)
          }
        >

          <div
            className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* HEADER */}

            <div className="sticky top-0 bg-white border-b px-6 py-5 flex items-center justify-between">

              <div>

                <p className="text-xs text-gray-500">
                  ORDER DETAILS
                </p>

                <h2 className="text-xl font-bold mt-1">
                  #{selectedOrder._id}
                </h2>

              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedOrder(null)
                }
                className="w-9 h-9 rounded-full border flex items-center justify-center hover:bg-black hover:text-white transition"
              >
                ✕
              </button>

            </div>

            <div className="p-6">

              {/* CUSTOMER */}

              <div className="border rounded-xl p-5">

                <h3 className="font-semibold text-lg">
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">

                  <div>

                    <p className="text-xs text-gray-500">
                      Name
                    </p>

                    <p className="font-medium mt-1">
                      {selectedOrder.customer
                        ?.firstName || ""}
                      {" "}
                      {selectedOrder.customer
                        ?.lastName || ""}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-gray-500">
                      Phone
                    </p>

                    <p className="font-medium mt-1">
                      {selectedOrder.customer
                        ?.phone || "-"}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-gray-500">
                      Email
                    </p>

                    <p className="font-medium mt-1 break-all">
                      {selectedOrder.customer
                        ?.email || "-"}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-gray-500">
                      Payment
                    </p>

                    <p className="font-medium mt-1">
                      {selectedOrder.paymentMethod ||
                        "-"}
                    </p>

                  </div>

                </div>

              </div>

              {/* ADDRESS */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Delivery Address
                </h3>

                <p className="text-gray-600 mt-3 leading-6">
                  {selectedOrder.customer
                    ?.address ||
                    selectedOrder.address ||
                    "Address not available"}
                </p>

              </div>

              {/* ORDER INFO */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Order Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">

                  <div>

                    <p className="text-xs text-gray-500">
                      Order Date
                    </p>

                    <p className="font-medium mt-1">
                      {getOrderDate(
                        selectedOrder
                      )}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-gray-500">
                      Payment Method
                    </p>

                    <p className="font-medium mt-1">
                      {selectedOrder.paymentMethod ||
                        "-"}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-gray-500">
                      Status
                    </p>

                    <span
                      className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(
                        selectedOrder.status
                      )}`}
                    >
                      {selectedOrder.status ||
                        "Confirmed"}
                    </span>

                  </div>

                </div>

              </div>

              {/* PRODUCTS */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Ordered Products
                </h3>

                {selectedOrder.products?.length > 0 ? (

                  <div className="mt-4 space-y-4">

                    {selectedOrder.products.map(
                      (item, index) => (

                        <div
                          key={
                            item._id ||
                            item.productId ||
                            index
                          }
                          className="flex gap-4 border-b pb-4 last:border-b-0 last:pb-0"
                        >

                          <img
                            src={
                              item.image?.[0] ||
                              item.image ||
                              "/placeholder.png"
                            }
                            alt={
                              item.name ||
                              "Product"
                            }
                            className="w-20 h-24 object-cover rounded-lg border"
                          />

                          <div className="flex-1">

                            <h4 className="font-medium">
                              {item.name ||
                                item.product?.name ||
                                "Product"}
                            </h4>

                            <p className="text-sm text-gray-500 mt-1">
                              Size:{" "}
                              {item.size ||
                                "N/A"}
                            </p>

                            <p className="text-sm text-gray-500">
                              Quantity:{" "}
                              {item.quantity ||
                                1}
                            </p>

                            <p className="font-semibold mt-2">
                              {currency}
                              {Number(
                                item.price ||
                                item.product?.price ||
                                0
                              ) *
                                Number(
                                  item.quantity ||
                                  1
                                )}
                            </p>

                          </div>

                        </div>

                      )
                    )}

                  </div>

                ) : (

                  <p className="text-gray-500 mt-4">
                    Product details not available.
                  </p>

                )}

              </div>

              {/* TOTAL */}

              <div className="border rounded-xl p-5 mt-5">

                <div className="flex justify-between py-2">

                  <span className="text-gray-500">
                    Subtotal
                  </span>

                  <span>
                    {currency}
                    {selectedOrder.subtotal ??
                      selectedOrder.total ??
                      0}
                  </span>

                </div>

                <div className="flex justify-between py-2">

                  <span className="text-gray-500">
                    Delivery Fee
                  </span>

                  <span>
                    {currency}
                    {selectedOrder.delivery_fee ??
                      selectedOrder.deliveryFee ??
                      0}
                  </span>

                </div>

                <div className="border-t mt-3 pt-3 flex justify-between">

                  <span className="font-bold">
                    Total
                  </span>

                  <span className="font-bold text-lg">
                    {currency}
                    {selectedOrder.total ||
                      0}
                  </span>

                </div>

              </div>

              {/* CHANGE STATUS */}

              <div className="mt-5">

                <label className="text-sm font-medium">
                  Update Order Status
                </label>

                <select
                  value={
                    selectedOrder.status ||
                    "Confirmed"
                  }
                  onChange={(e) =>
                    updateOrderStatus(
                      selectedOrder._id,
                      e.target.value
                    )
                  }
                  className={`mt-2 w-full border rounded-lg px-4 py-3 outline-none ${getStatusClass(
                    selectedOrder.status
                  )}`}
                >

                  <option value="Confirmed">
                    Confirmed
                  </option>

                  <option value="Shipped">
                    Shipped
                  </option>

                  <option value="Out for Delivery">
                    Out for Delivery
                  </option>

                  <option value="Delivered">
                    Delivered
                  </option>

                  <option value="Cancelled">
                    Cancelled
                  </option>

                </select>

              </div>

            </div>

          </div>

        </div>

      )}
      {/* ================================================= */}
      {/*             CUSTOM DRESS REQUEST MODAL            */}
      {/* ================================================= */}

      {selectedCustomRequest && (

        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() =>
            setSelectedCustomRequest(null)
          }
        >

          <div
            className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* HEADER */}

            <div className="sticky top-0 bg-white border-b px-6 py-5 flex items-center justify-between">

              <div>

                <p className="text-xs text-gray-500">
                  CUSTOM DRESS REQUEST
                </p>

                <h2 className="text-xl font-bold mt-1">
                  {selectedCustomRequest.name}
                </h2>

              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedCustomRequest(null)
                }
                className="w-9 h-9 rounded-full border flex items-center justify-center hover:bg-black hover:text-white transition"
              >
                ✕
              </button>

            </div>

            {/* CONTENT */}

            <div className="p-6">

              {/* REFERENCE IMAGE */}

              {selectedCustomRequest.referenceImage && (

                <div className="border rounded-xl p-5 mb-5">

                  <h3 className="font-semibold text-lg mb-4">
                    Reference Dress Image
                  </h3>

                  <div className="flex justify-center">

                    <img
                      src={
                        selectedCustomRequest.referenceImage
                      }
                      alt="Custom dress reference"
                      className="max-h-[400px] max-w-full object-contain rounded-xl border"
                    />

                  </div>

                </div>

              )}

              {/* CUSTOMER INFORMATION */}

              <div className="border rounded-xl p-5">

                <h3 className="font-semibold text-lg">
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">

                  <div>

                    <p className="text-xs text-gray-500">
                      Name
                    </p>

                    <p className="font-medium mt-1">
                      {selectedCustomRequest.name}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-gray-500">
                      Phone
                    </p>

                    <p className="font-medium mt-1">
                      {selectedCustomRequest.phone}
                    </p>

                  </div>

                </div>

              </div>

              {/* DRESS REQUIREMENTS */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Dress Requirements
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">

                  <div>

                    <p className="text-xs text-gray-500">
                      Dress Type
                    </p>

                    <p className="font-medium mt-1">
                      {selectedCustomRequest.dressType || "-"}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-gray-500">
                      Color
                    </p>

                    <p className="font-medium mt-1">
                      {selectedCustomRequest.color || "-"}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-gray-500">
                      Fabric
                    </p>

                    <p className="font-medium mt-1">
                      {selectedCustomRequest.fabric || "-"}
                    </p>

                  </div>

                  <div>

                    <p className="text-xs text-gray-500">
                      Budget
                    </p>

                    <p className="font-medium mt-1">
                      {selectedCustomRequest.budget || "-"}
                    </p>

                  </div>

                </div>

              </div>

              {/* MEASUREMENTS */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Measurements
                </h3>

                <p className="text-gray-600 mt-3 whitespace-pre-wrap">
                  {selectedCustomRequest.measurements ||
                    "Measurements not provided."}
                </p>

              </div>

              {/* DESIGN DESCRIPTION */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Design Description
                </h3>

                <p className="text-gray-600 mt-3 leading-7 whitespace-pre-wrap">
                  {selectedCustomRequest.description ||
                    "No description provided."}
                </p>

              </div>

              {/* ADMIN NOTE */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Admin Note
                </h3>

                <textarea
                  value={
                    selectedCustomRequest.adminNote || ""
                  }
                  onChange={(e) =>
                    setSelectedCustomRequest((prev) => ({
                      ...prev,
                      adminNote: e.target.value,
                    }))
                  }
                  rows="4"
                  placeholder="Add note about customer discussion, price, production etc."
                  className="mt-3 w-full border rounded-lg px-4 py-3 outline-none focus:border-black resize-none"
                />

              </div>

              {/* STATUS */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Update Request Status
                </h3>

                <select
                  value={
                    selectedCustomRequest.status ||
                    "Pending"
                  }
                  onChange={(e) =>
                    setSelectedCustomRequest((prev) => ({
                      ...prev,
                      status: e.target.value,
                    }))
                  }
                  className="mt-3 w-full border rounded-lg px-4 py-3 outline-none focus:border-black"
                >

                  <option value="Pending">
                    Pending
                  </option>

                  <option value="Contacted">
                    Contacted
                  </option>

                  <option value="Accepted">
                    Accepted
                  </option>

                  <option value="In Production">
                    In Production
                  </option>

                  <option value="Completed">
                    Completed
                  </option>

                  <option value="Rejected">
                    Rejected
                  </option>

                </select>

              </div>

              {/* BUTTONS */}

              <div className="flex flex-col sm:flex-row gap-3 mt-6">

                <button
                  type="button"
                  disabled={updatingCustomRequest}
                  onClick={async () => {

                    try {

                      setUpdatingCustomRequest(true);

                      const token =
                        localStorage.getItem("token");

                      const response = await fetch(
                        `http://localhost:5001/api/custom-dress/${selectedCustomRequest._id}/status`,
                        {
                          method: "PUT",

                          headers: {
                            "Content-Type":
                              "application/json",

                            Authorization:
                              `Bearer ${token}`,
                          },

                          body: JSON.stringify({
                            status:
                              selectedCustomRequest.status ||
                              "Pending",

                            adminNote:
                              selectedCustomRequest.adminNote ||
                              "",
                          }),
                        }
                      );

                      const data =
                        await response.json();

                      if (
                        !response.ok ||
                        !data.success
                      ) {

                        alert(
                          data.message ||
                          "Failed to update request."
                        );

                        return;
                      }

                      setCustomDressRequests(
                        (prevRequests) =>
                          prevRequests.map(
                            (request) =>
                              request._id ===
                                selectedCustomRequest._id
                                ? data.request
                                : request
                          )
                      );

                      setSelectedCustomRequest(
                        data.request
                      );

                      alert(
                        "Custom dress request updated successfully! ✅"
                      );

                    } catch (error) {

                      console.error(
                        "Update Custom Request Error:",
                        error
                      );

                      alert(
                        "Server error. Please try again."
                      );

                    } finally {

                      setUpdatingCustomRequest(false);

                    }

                  }}
                  className="bg-black text-white px-6 py-3 rounded-xl font-medium hover:bg-gray-800 transition disabled:opacity-50"
                >
                  {updatingCustomRequest
                    ? "Saving..."
                    : "Save Request"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedCustomRequest(null)
                  }
                  className="border border-black px-6 py-3 rounded-xl font-medium hover:bg-black hover:text-white transition"
                >
                  Close
                </button>

              </div>

            </div>

          </div>

        </div>

      )}
      {/* ================================================= */}
      {/*                  DONATION MODAL                    */}
      {/* ================================================= */}

      {selectedDonation && (

        <div
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          onClick={() =>
            setSelectedDonation(null)
          }
        >

          <div
            className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            {/* HEADER */}

            <div className="sticky top-0 bg-white border-b px-6 py-5 flex items-center justify-between">

              <div>

                <p className="text-xs text-gray-500 uppercase">
                  Donation Request
                </p>

                <h2 className="text-xl font-semibold mt-1">
                  {selectedDonation.name ||
                    selectedDonation.user?.name ||
                    "Donor"}
                </h2>

              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedDonation(null)
                }
                className="w-9 h-9 rounded-full border hover:bg-black hover:text-white transition"
              >
                ✕
              </button>

            </div>

            <div className="p-6">

              {/* PHOTO */}

              {selectedDonation.referenceImage && (

                <div className="border rounded-xl p-5 mb-5">

                  <h3 className="font-semibold mb-4">
                    Clothes Photo
                  </h3>

                  <div className="flex justify-center">

                    <img
                      src={
                        selectedDonation.referenceImage
                      }
                      alt="Donation clothes"
                      className="max-h-[400px] max-w-full object-contain rounded-xl border"
                    />

                  </div>

                </div>

              )}

              {/* DONOR DETAILS */}

              <div className="border rounded-xl p-5">

                <h3 className="font-semibold text-lg">
                  Donor Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">

                  <div>
                    <p className="text-xs text-gray-500">
                      Name
                    </p>

                    <p className="font-medium mt-1">
                      {selectedDonation.name ||
                        selectedDonation.user?.name ||
                        "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Phone
                    </p>

                    <p className="font-medium mt-1">
                      {selectedDonation.phone ||
                        "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Email
                    </p>

                    <p className="font-medium mt-1 break-all">
                      {selectedDonation.user?.email ||
                        "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Date
                    </p>

                    <p className="font-medium mt-1">
                      {selectedDonation.createdAt
                        ? new Date(
                          selectedDonation.createdAt
                        ).toLocaleDateString(
                          "en-IN"
                        )
                        : "-"}
                    </p>
                  </div>

                </div>

              </div>

              {/* CLOTHES DETAILS */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Clothes Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-4">

                  <div>
                    <p className="text-xs text-gray-500">
                      Clothes Type
                    </p>

                    <p className="font-medium mt-1">
                      {selectedDonation.clothesType ||
                        "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Quantity
                    </p>

                    <p className="font-medium mt-1">
                      {selectedDonation.quantity ||
                        0}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Condition
                    </p>

                    <p className="font-medium mt-1">
                      {selectedDonation.condition ||
                        "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Status
                    </p>

                    <p className="font-medium mt-1">
                      {selectedDonation.status ||
                        "Submitted"}
                    </p>
                  </div>

                </div>

              </div>

              {/* DESCRIPTION */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Description
                </h3>

                <p className="text-gray-600 mt-3 whitespace-pre-wrap leading-7">
                  {selectedDonation.description ||
                    "No description provided."}
                </p>

              </div>

              {/* PICKUP ADDRESS */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Pickup Address
                </h3>

                <p className="text-gray-600 mt-3 whitespace-pre-wrap leading-7">
                  {selectedDonation.pickupAddress ||
                    "Address not available."}
                </p>

              </div>

              {/* ADMIN NOTE */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Admin Note
                </h3>

                <textarea
                  value={donationAdminNote}
                  onChange={(e) =>
                    setDonationAdminNote(
                      e.target.value
                    )
                  }
                  rows="4"
                  placeholder="Add admin note..."
                  className="w-full border rounded-lg px-4 py-3 mt-3 outline-none focus:border-black resize-none"
                />

              </div>

              {/* STATUS */}

              <div className="border rounded-xl p-5 mt-5">

                <h3 className="font-semibold text-lg">
                  Update Status
                </h3>

                <select
                  value={
                    donationStatus ||
                    selectedDonation.status ||
                    "Submitted"
                  }
                  onChange={(e) =>
                    setDonationStatus(
                      e.target.value
                    )
                  }
                  className="w-full border rounded-lg px-4 py-3 mt-3 outline-none focus:border-black"
                >

                  <option value="Submitted">
                    Submitted
                  </option>

                  <option value="Verified">
                    Verified
                  </option>

                  <option value="Collected">
                    Collected
                  </option>

                  <option value="Donated">
                    Donated
                  </option>

                  <option value="Rejected">
                    Rejected
                  </option>

                </select>

              </div>

              {/* BUTTONS */}

              <div className="flex flex-col sm:flex-row gap-3 mt-6">

                <button
                  type="button"
                  disabled={updatingDonation}
                  onClick={async () => {

                    if (!selectedDonation)
                      return;

                    try {

                      setUpdatingDonation(true);

                      const token =
                        localStorage.getItem(
                          "token"
                        );

                      const response =
                        await fetch(
                          `http://localhost:5001/api/donations/${selectedDonation._id}/status`,
                          {
                            method: "PUT",

                            headers: {
                              "Content-Type":
                                "application/json",

                              Authorization:
                                `Bearer ${token}`,
                            },

                            body: JSON.stringify({
                              status:
                                donationStatus ||
                                "Submitted",

                              adminNote:
                                donationAdminNote ||
                                "",
                            }),
                          }
                        );

                      const data =
                        await response.json();

                      if (
                        !response.ok ||
                        !data.success
                      ) {

                        alert(
                          data.message ||
                          "Failed to update donation."
                        );

                        return;
                      }

                      setDonationRequests(
                        (prev) =>
                          prev.map((item) =>
                            item._id ===
                              data.donation._id
                              ? data.donation
                              : item
                          )
                      );

                      setSelectedDonation(
                        data.donation
                      );

                      setDonationStatus(
                        data.donation.status
                      );

                      setDonationAdminNote(
                        data.donation.adminNote ||
                        ""
                      );

                      alert(
                        "Donation status updated successfully."
                      );

                    } catch (error) {

                      console.error(
                        "Update Donation Error:",
                        error
                      );

                      alert(
                        "Server error. Please try again."
                      );

                    } finally {

                      setUpdatingDonation(false);

                    }

                  }}
                  className="flex-1 bg-black text-white py-3 rounded-xl font-medium hover:bg-gray-800 transition disabled:opacity-50"
                >
                  {updatingDonation
                    ? "Saving..."
                    : "Save Donation"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedDonation(null)
                  }
                  className="flex-1 border border-black py-3 rounded-xl font-medium hover:bg-black hover:text-white transition"
                >
                  Close
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

export default AdminDashboard;
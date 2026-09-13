import {
  createContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { products as localProducts } from "../assets/assets";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {
  const currency = "₹";
  const delivery_fee = 10;

  // =====================================================
  // PRODUCTS
  // =====================================================

  const [mongoProducts, setMongoProducts] = useState([]);
  const [productsLoading, setProductsLoading] =
    useState(true);

  const fetchProducts = async () => {
    try {
      setProductsLoading(true);

      const response = await fetch(
        "http://localhost:5001/api/products"
      );

      const data = await response.json();

      if (data.success) {
        setMongoProducts(data.products || []);
      } else {
        console.log(
          "Products Error:",
          data.message
        );
      }
    } catch (error) {
      console.error(
        "Fetch Products Error:",
        error
      );
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);
 // Local products + MongoDB products
  const products = [
    ...mongoProducts,
    ...localProducts.filter((localProduct) => {
      return !mongoProducts.some(
        (mongoProduct) =>
          String(mongoProduct._id) ===
          String(localProduct._id) ||
          mongoProduct.name?.trim().toLowerCase() ===
          localProduct.name?.trim().toLowerCase()
      );
    }),
  ];
  // =====================================================
  // AUTHENTICATION
  // =====================================================

  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  const [user, setUser] = useState(null);

  const [authLoading, setAuthLoading] =
    useState(true);

  // =====================================================
  // CHECK LOGGED-IN USER
  // =====================================================

  useEffect(() => {
    const fetchCurrentUser = async () => {
      const savedToken =
        localStorage.getItem("token");

      if (!savedToken) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5001/api/auth/me",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${savedToken}`,
            },
          }
        );

        const data = await response.json();

        if (data.success) {
          setToken(savedToken);
          setUser(data.user);
        } else {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          localStorage.removeItem(
            "clothkart_orders"
          );

          setToken("");
          setUser(null);
        }
      } catch (error) {
        console.error(
          "Auth check failed:",
          error
        );
      } finally {
        setAuthLoading(false);
      }
    };

    fetchCurrentUser();
  }, []);

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem(
      "clothkart_orders"
    );

    setToken("");
    setUser(null);
    setOrders([]);
    setOrdersLoading(false);
  };

  // =====================================================
  // SEARCH
  // =====================================================

  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] =
    useState(false);

  // =====================================================
  // CART
  // =====================================================

  const [cartItems, setCartItems] = useState(() => {
    const savedCart =
      localStorage.getItem("cartItems");

    return savedCart
      ? JSON.parse(savedCart)
      : {};
  });

  useEffect(() => {
    localStorage.setItem(
      "cartItems",
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  // =====================================================
  // WISHLIST
  // =====================================================

  const [wishlist, setWishlist] = useState(() => {
    const savedWishlist =
      localStorage.getItem("wishlist");

    return savedWishlist
      ? JSON.parse(savedWishlist)
      : [];
  });

  useEffect(() => {
    localStorage.setItem(
      "wishlist",
      JSON.stringify(wishlist)
    );
  }, [wishlist]);

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        return prev.filter(
          (id) => id !== productId
        );
      }

      return [...prev, productId];
    });
  };

  const isInWishlist = (productId) => {
    return wishlist.includes(productId);
  };

  // =====================================================
  // COUPON
  // =====================================================

  const [couponCode, setCouponCode] =
    useState("");

  const [discount, setDiscount] =
    useState(0);

  const [couponMessage, setCouponMessage] =
    useState("");

  const applyCoupon = async (
    code,
    subtotal
  ) => {
    const coupon = code.trim().toUpperCase();

    if (!coupon) {
      setCouponMessage(
        "Please enter a coupon code"
      );
      setDiscount(0);
      return;
    }

    // ================= OLD COUPONS =================

    if (coupon === "SAVE10") {
      const discountAmount =
        Math.round(subtotal * 0.1);

      setCouponCode(coupon);
      setDiscount(discountAmount);

      setCouponMessage(
        "10% discount applied successfully!"
      );

      return;
    }

    if (coupon === "FIRST20") {
      const discountAmount =
        Math.round(subtotal * 0.2);

      setCouponCode(coupon);
      setDiscount(discountAmount);

      setCouponMessage(
        "20% discount applied successfully!"
      );

      return;
    }

    // ================= DONATION COUPON =================

    try {
      const savedToken =
        localStorage.getItem("token");

      if (!savedToken) {
        setCouponMessage(
          "Please login to use this coupon."
        );
        setDiscount(0);
        return;
      }

      const response = await fetch(
        "http://localhost:5001/api/coupons/apply",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${savedToken}`,
          },

          body: JSON.stringify({
            code: coupon,
            cartTotal: subtotal,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setCouponCode("");
        setDiscount(0);

        setCouponMessage(
          data.message ||
          "Invalid coupon code"
        );

        return;
      }

      setCouponCode(
        data.coupon.code
      );

      setDiscount(
        Math.round(data.discount)
      );

      setCouponMessage(
        `${data.coupon.discountValue}% donation discount applied successfully!`
      );
    } catch (error) {
      console.error(
        "Coupon Apply Error:",
        error
      );

      setCouponCode("");
      setDiscount(0);

      setCouponMessage(
        "Unable to verify coupon."
      );
    }
  };

  const removeCoupon = () => {
    setCouponCode("");
    setDiscount(0);
    setCouponMessage("");
  };

  // =====================================================
  // ORDERS
  // =====================================================

  const [orders, setOrders] = useState(() => {
    try {
      const savedOrders =
        localStorage.getItem(
          "clothkart_orders"
        );

      return savedOrders
        ? JSON.parse(savedOrders)
        : [];
    } catch (error) {
      console.error(
        "Saved Orders Parse Error:",
        error
      );

      return [];
    }
  });

  // IMPORTANT:
  // Agar cached orders hain to loading screen
  // refresh ke time nahi dikhegi.
  const [ordersLoading, setOrdersLoading] =
    useState(() => {
      try {
        const savedOrders =
          localStorage.getItem(
            "clothkart_orders"
          );

        return !savedOrders;
      } catch (error) {
        return true;
      }
    });

  // =====================================================
  // GET MY ORDERS
  // =====================================================

  const fetchOrders = useCallback(
    async () => {
      const savedToken =
        localStorage.getItem("token");

      if (!savedToken) {
        setOrders([]);
        setOrdersLoading(false);
        return;
      }

      try {
        // Agar already orders screen par hain,
        // to loading screen mat dikhao.
        if (orders.length === 0) {
          setOrdersLoading(true);
        }

        const response = await fetch(
          "http://localhost:5001/api/orders/my-orders",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${savedToken}`,
            },
          }
        );

        const data =
          await response.json();

        if (data.success) {
          const latestOrders =
            data.orders || [];

          setOrders(latestOrders);

          // Latest orders cache karo
          localStorage.setItem(
            "clothkart_orders",
            JSON.stringify(latestOrders)
          );
        } else {
          console.log(
            "Orders Error:",
            data.message
          );
        }
      } catch (error) {
        console.error(
          "Fetch Orders Error:",
          error
        );
      } finally {
        setOrdersLoading(false);
      }
    },
    [orders.length]
  );

  // =====================================================
  // GET ALL ORDERS - ADMIN ONLY
  // =====================================================

  const fetchAllOrders = async () => {
    const savedToken =
      localStorage.getItem("token");

    if (!savedToken) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    try {
      setOrdersLoading(true);

      const response = await fetch(
        "http://localhost:5001/api/orders/all",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        }
      );

      const data =
        await response.json();

      if (data.success) {
        const allOrders =
          data.orders || [];

        setOrders(allOrders);

        // Admin orders bhi cache
        localStorage.setItem(
          "clothkart_orders",
          JSON.stringify(allOrders)
        );
      } else {
        console.log(
          "All Orders Error:",
          data.message
        );
      }
    } catch (error) {
      console.error(
        "Fetch All Orders Error:",
        error
      );
    } finally {
      setOrdersLoading(false);
    }
  };

  // =====================================================
  // LOAD ORDERS AFTER LOGIN
  // =====================================================

  useEffect(() => {
    if (token) {
      fetchOrders();
    } else {
      setOrders([]);
      setOrdersLoading(false);
    }
  }, [token, fetchOrders]);

  // =====================================================
  // ADD TO CART
  // =====================================================

  const addToCart = (
    itemId,
    size
  ) => {
    if (!size) {
      alert("Please select a size");
      return;
    }

    const key = `${itemId}_${size}`;

    setCartItems((prev) => {
      return {
        ...prev,
        [key]:
          (prev[key] || 0) + 1,
      };
    });
  };

  // =====================================================
  // REMOVE FROM CART
  // =====================================================

  const removeFromCart = (
    itemId,
    size
  ) => {
    const key = `${itemId}_${size}`;

    setCartItems((prev) => {
      const updatedCart = {
        ...prev,
      };

      if (updatedCart[key] > 1) {
        updatedCart[key] -= 1;
      } else {
        delete updatedCart[key];
      }

      return updatedCart;
    });
  };

  // =====================================================
  // CASHFREE ONLINE PAYMENT
  // =====================================================

  const createCashfreePayment = async (
    amount,
    formData
  ) => {
    try {
      const savedToken =
        localStorage.getItem("token");

      if (!savedToken) {
        alert("Please login first");
        return null;
      }

      const response = await fetch(
        "http://localhost:5001/api/orders/cashfree/create",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
            Authorization:
              `Bearer ${savedToken}`,
          },
          body: JSON.stringify({
            amount: amount,
            customerName:
              `${formData.firstName || ""} ${formData.lastName || ""}`.trim(),
            customerEmail:
              formData.email,
            customerPhone:
              formData.phone,
          }),
        }
      );

      const data =
        await response.json();

      console.log(
        "Cashfree Response:",
        data
      );

      if (
        !response.ok ||
        !data.success
      ) {
        alert(
          data.message ||
          "Unable to start online payment"
        );

        return null;
      }

      return data;
    } catch (error) {
      console.error(
        "Cashfree Payment Error:",
        error
      );

      alert(
        "Unable to start online payment"
      );

      return null;
    }
  };

  // =====================================================
  // PLACE ORDER
  // =====================================================

  const placeOrder = async (
    formData,
    paymentMethod
  ) => {
    try {
      // Check login
      const savedToken =
        localStorage.getItem("token");

      if (!savedToken) {
        alert("Please login first");
        return false;
      }

      // =================================================
      // PRODUCTS
      // =================================================

      const orderProducts =
        Object.keys(cartItems)
          .map((key) => {
            const lastUnderscore =
              key.lastIndexOf("_");

            const itemId =
              key.substring(
                0,
                lastUnderscore
              );

            const size =
              key.substring(
                lastUnderscore + 1
              );

            const product =
              products.find(
                (item) =>
                  String(item._id) ===
                  String(itemId)
              );

            if (!product) {
              return null;
            }

            return {
              productId:
                product._id,

              name:
                product.name,

              image:
                product.image,

              price:
                product.price,

              size:
                size,

              quantity:
                cartItems[key],

              total:
                product.price *
                cartItems[key],
            };
          })
          .filter(Boolean);

      // No products
      if (
        orderProducts.length === 0
      ) {
        alert(
          "Your cart is empty"
        );

        return false;
      }

      // =================================================
      // SUBTOTAL
      // =================================================

      const subtotal =
        orderProducts.reduce(
          (total, item) =>
            total + item.total,
          0
        );

      // =================================================
      // TOTAL
      // =================================================

      const finalDiscount =
        discount;

      const finalTotal =
        Math.max(
          0,
          subtotal +
          delivery_fee -
          finalDiscount
        );

      // =================================================
      // ORDER DATA
      // =================================================

      const orderData = {
        products:
          orderProducts,

        subtotal:
          subtotal,

        deliveryFee:
          delivery_fee,

        discount:
          finalDiscount,

        couponCode:
          couponCode,

        total:
          finalTotal,

        paymentMethod:
          paymentMethod,

        status:
          "Confirmed",

        customer:
          formData,
      };

      console.log(
        "Sending Order:",
        orderData
      );

      // =================================================
      // SEND TO BACKEND
      // =================================================

      const response =
        await fetch(
          "http://localhost:5001/api/orders",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              Authorization:
                `Bearer ${savedToken}`,
            },

            body:
              JSON.stringify(
                orderData
              ),
          }
        );

      const data =
        await response.json();

      console.log(
        "Backend Response:",
        data
      );

      // =================================================
      // ERROR
      // =================================================

      if (
        !response.ok ||
        !data.success
      ) {
        alert(
          data.message ||
          "Failed to create order"
        );

        return false;
      }

      // =================================================
      // SUCCESS
      // =================================================

      alert(
        "Order placed successfully! 🎉"
      );

      // Add returned order
      // + update localStorage cache
      setOrders((prev) => {
        const updatedOrders = [
          data.order,
          ...prev,
        ];

        localStorage.setItem(
          "clothkart_orders",
          JSON.stringify(
            updatedOrders
          )
        );

        return updatedOrders;
      });

      // Empty cart
      setCartItems({});

      // Remove coupon
      removeCoupon();

      return true;

    } catch (error) {
      console.error(
        "Place Order Error:",
        error
      );

      alert(
        "Server error. Please try again."
      );

      return false;
    }
  };

  // =====================================================
  // CONTEXT VALUE
  // =====================================================

  const value = {
    // Products
    products,
    mongoProducts,
    productsLoading,
    fetchProducts,

    // Currency
    currency,
    delivery_fee,

    // Authentication
    token,
    setToken,
    user,
    setUser,
    authLoading,
    logout,

    // Search
    search,
    setSearch,
    showSearch,
    setShowSearch,

    // Cart
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,

    // Wishlist
    wishlist,
    toggleWishlist,
    isInWishlist,

    // Coupon
    couponCode,
    discount,
    couponMessage,
    applyCoupon,
    removeCoupon,

    // Orders
    orders,
    setOrders,
    fetchOrders,
    fetchAllOrders,
    ordersLoading,
    placeOrder,
    createCashfreePayment,
  };

  return (
    <ShopContext.Provider
      value={value}
    >
      {props.children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;
import React, { useContext } from 'react';
import { ShopContext } from '../context/ShopContext';

const CartTotal = () => {

  const {
    currency,
    delivery_fee,
    products,
    cartItems
  } = useContext(ShopContext);

  // Subtotal calculate
  const subtotal = Object.keys(cartItems || {}).reduce((total, itemId) => {

    const product = products.find(
      (item) => item._id === itemId
    );

    const quantity = cartItems[itemId];

    if (product && quantity > 0) {
      return total + product.price * quantity;
    }

    return total;

  }, 0);

  // Delivery
  const delivery = subtotal > 0 ? delivery_fee : 0;

  // Final total
  const total = subtotal + delivery;


  return (
    <div className="w-full">

      <div className="text-2xl">

        <div className="inline-flex gap-2 items-center mb-3">

          <p className="text-gray-500">
            CART
          </p>

          <p className="font-medium">
            TOTAL
          </p>

        </div>

      </div>


      {/* Subtotal */}
      <div className="flex justify-between text-sm mb-3">

        <p>
          Subtotal
        </p>

        <p>
          {currency}{subtotal}
        </p>

      </div>


      {/* Delivery */}
      <div className="flex justify-between text-sm mb-3">

        <p>
          Delivery Fee
        </p>

        <p>
          {currency}{delivery}
        </p>

      </div>


      <hr />


      {/* Total */}
      <div className="flex justify-between text-lg font-bold mt-4">

        <p>
          Total
        </p>

        <p>
          {currency}{total}
        </p>

      </div>

    </div>
  );
};

export default CartTotal;
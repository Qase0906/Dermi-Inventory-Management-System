import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../AuthContext/AuthContex";

import { TiEdit } from "react-icons/ti";
import { MdDelete } from "react-icons/md";
import toast from "react-hot-toast";
import CashierDashboard from "./CashierDashboard";
import DisplaySales from "../Components/DisplaySales";

const Sales = () => {  
  const [products, setProducts] = useState([]);
  const [oldQuantity, setOldQuantity] = useState(0);
  const [productName, setProductName] = useState("");
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [stockType, setStockType] = useState("Out");
  const [quantitySold, setQuantitySold] = useState(0);
  const [unitPrice, setUnitPrice] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(false);

  const { profile, user } = useAuth();

  useEffect(() => {
    if (!productName) {
      setQuantitySold(0);
      setUnitPrice(0);
      setTotalAmount(0);
      setOldQuantity(0);
    } else {
      const total = Number(quantitySold || 0) * Number(unitPrice || 0);
      setTotalAmount(total);
    }
  }, [productName, quantitySold, unitPrice]);

  useEffect(() => {
    fetchProductsName();
  }, []);

  //   Fetch Products
  const fetchProductsName = async () => {
    const { data, error } = await supabase.from("products").select("*");

    if (error) throw error;

    try {
      setLoading(true);
      setProducts(data);
    } catch (error) {
      console.error("error fetching product names: ", error);
    } finally {
      setLoading(false);
    }

    return data;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (productName === "" || quantitySold === 0 || quantitySold < 0) {
      setMessage("Please fill required fields (product_name or quantity)");
      return;
    }

    if(oldQuantity < quantitySold){
      toast.error("Insufficient quantity. Please try less quantity? ")
      return
    }

    try {
      setLoading(true);
      const newSales = {
        product_id: selectedProductId,
        quantity_sold: Number(quantitySold) || 0,
        sold_by: user.id,
        total_amount: Number(totalAmount) || 0,
      };

      const { data: productSold, error } = await supabase
        .from("sales")
        .insert(newSales)
        .select("*, products(name,quantity)")
        .single();

      if (error) throw error;

      // update products quantity
      const prevQuantity = Number(oldQuantity) || 0;
      const newQuantity = prevQuantity - Number(quantitySold);

      await supabase
        .from("products")
        .update({ quantity: newQuantity })
        .eq("id", selectedProductId);

      // Outing stock movement when product is sold
      const { error: stockError } = await supabase
        .from("stock_movements")
        .insert({
          product_id: selectedProductId,
          type: stockType || 'out',
          quantity: quantitySold,
          note: note || "Sold product",
        })
        .select("*")
        .single();

      if (stockError) throw error;

      toast.success(`${productName} successfully sold and stocked out`);

      setSelectedProductId(null);
      setQuantitySold("");
      setProductName("");
      setNote("");
      setUnitPrice("");
      setTotalAmount("");
      setOldQuantity("");
    } catch (error) {
      console.error("Error inserting sales: ", error);
    } finally {
      setLoading(false);
    }
  };

  // Get products' id to sell
  const getSelectedProduct = (p) => {
    setSelectedProductId(p.id);
    setUnitPrice(p.price);
    setOldQuantity(p.quantity);
  };


  return (
    <div className="p-4">
      {profile?.role === "cashier" ? (
        <div className=" rounded-xl max-w-3xl mx-auto p-6 bg-white shadow-sm">
          {message && (
            <p className="mt-3 text-center text-base text-red-500">{message}</p>
          )}
          <h3 className="text-lg font-semibold mb-4">Record Sales</h3>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              {/* Dropdown Products Name and type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Dropdown Products Name */}
                <div className="flex flex-col space-y-1">
                  <label htmlFor="name" className="text-gray-600">
                    product name:
                  </label>
                  <select
                    value={productName}
                    id="name"
                    onChange={(e) => {
                      const selectedName = e.target.value;
                      setProductName(selectedName);
                      const selected = products.find(
                        (p) => p.name === selectedName
                      );
                      if (selected) {
                        getSelectedProduct(selected);
                      }
                    }}
                    className="border p-2 w-full rounded-md "
                  >
                    <option value="">Select Product</option>
                    {products?.length > 0 &&
                      products.map((product) => (
                        <option value={product.name} key={product.id}>
                          {product.name}
                        </option>
                      ))}
                  </select>
                </div>

                {/* Stock Type: IN or OUT */}
                <div className="flex flex-col space-y-1">
                  <label htmlFor="name" className="text-gray-600">
                    Stock type
                  </label>
                  <select
                    value={stockType}
                    id="name"
                    onChange={(e) => setStockType(e.target.value)}
                    className="border p-2 w-full rounded-md "
                  >
                    <option value="">Select Type</option>                    
                    <option value="out">{stockType}</option>
                  </select>
                </div>
              </div>

              {/* Quantity and Price*/}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col space-y-1">
                  <label htmlFor="quantity" className="text-gray-600">
                    quantity_sold:
                  </label>
                  <input
                    type="number"
                    id="quantity"
                    disabled={!productName}
                    // required
                    min={0}
                    value={quantitySold}
                    onChange={(e) => setQuantitySold(Number(e.target.value))}
                    className={`border p-2 w-full ${
                      productName
                        ? "border-gray-500"
                        : "border-gray-300 text-gray-400 cursor-not-allowed"
                    } rounded-md  `}
                  />
                  <span className="text-sm text-gray-500">
                    current quantity: {oldQuantity}
                  </span>
                </div>

                <div className="flex flex-col space-y-1">
                  <label htmlFor="unit_price" className="text-gray-600">
                    unit price:
                  </label>
                  <input
                    type="number"
                    id="unit_price"
                    value={unitPrice}
                    disabled
                    className={`border text-gray-500 p-2 w-full ${
                      unitPrice
                        ? "border-gray-500"
                        : "border-gray-300 text-gray-400"
                    } rounded-md cursor-not-allowed`}
                  />
                </div>
              </div>

              {/* Total Amount */}
              <div className="flex flex-col space-y-1">
                <label htmlFor="price" className="text-gray-600">
                  Total Amount:
                </label>
                <input
                  type="number"
                  id="quantity"
                  disabled
                  className={`p-2 text-gray-500 w-full rounded-md ${
                    totalAmount
                      ? "border"
                      : "border border-gray-300 text-gray-400"
                  } cursor-not-allowed`}
                  value={totalAmount}
                />
              </div>

              {/* Note */}
              <div className="flex flex-col ">
                {/* <label htmlFor="note" className="text-gray-600">
                  Note:
                </label> */}
                <textarea
                  id="note"
                  rows={5}
                  className="border p-2 w-full rounded-md placeholder-gray-400"
                  value={note}
                  placeholder="Write product note..."
                  onChange={(e) => setNote(e.target.value)}
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 rounded-lg cursor-pointer"
              >
                {loading ? "Recording..." : "Record sells"}
              </button>
            </div>
          </form>

          {/* <button
            onClick={() => setShowModal(false)}
            className="mt-4 text-sm text-gray-500 underline cursor-pointer"
          >
            Cancel
          </button> */}

          
        </div>
      ) : (
        
        <DisplaySales/>
      )}
    </div>
  );
};

export default Sales;

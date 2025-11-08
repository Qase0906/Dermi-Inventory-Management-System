import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { fetchSales } from "../lib/sales";

export default function SalesChart() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState([]);

  const COLORS = [
    "#1E3A8A",
    "#3B82F6",
    "#60A5FA",
    "#93C5FD",
    "#BFDBFE",
    "#DBEAFE",
  ];

  useEffect(() => {
    fetchSalesData();
  }, []);

  // fetch sales data
  const fetchSalesData = async () => {
    setIsLoading(true);

    const sales = await fetchSales();

    console.log("cells");

    const monthlyData = {};

    sales.forEach((sale) => {
      const month = new Date(sale.created_at).toLocaleString("default", {
        month: "short",
      });

      if (!monthlyData[month]) {
        monthlyData[month] = { name: month, sales: 0 };
      }

      monthlyData[month].sales += sale.total_amount;
    });

    setData(Object.values(monthlyData));

    setIsLoading(false);
  };
  

  return (
    <div className="">
      <h2 className="text-base font-bold text-gray-600 mb-4 pl-4 border-b border-gray-200 pb-4">
         Monthly Sales Overview
      </h2>

      {isLoading ? (
        <p className="text-gray-500 text-center">Loading chart...</p>
      ) : data.length === 0 ? (
        <p className="text-gray-400 text-center">
          No sales data available yet.
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          {" "}
          <PieChart>
            {" "}
            <Pie
              data={data}
              dataKey="sales"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              fill="#FF7A00"
              label={(entry) =>
                `${entry.name}: ${entry.sales.toLocaleString()}`
              }
            >              
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => value.toLocaleString()}
              contentStyle={{
                backgroundColor: "white",
                borderRadius: "10px",
                border: "1px solid #E5E7EB",
                boxShadow: "0px 4px 8px rgba(0,0,0,0.05)",
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

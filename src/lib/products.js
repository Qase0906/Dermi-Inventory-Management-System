import { supabase } from "./supabase";

// fetch data
export const fetchTotalProducts = async () => {
  const { data, error } = await supabase
        .from("products")
        .select("*");

  if (error) throw error;

  return data;
};

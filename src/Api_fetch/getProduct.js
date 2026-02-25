import axios from "axios";
import base_url from "../base_url";

export const get_all_product = async (id, lang) => {
  try {
    let rs;
    if (id) {
      rs = await axios.get(`${base_url}/api/categories/category/${id}`, {
        params: { lang },
      });
    } else {
      rs = await axios.get(
        "https://threebapi-1067354145699.asia-south1.run.app/api/products/all",
        {
          params: { lang },
        }
      );
    }
    return rs.data;
  } catch (error) {
    return error;
  }
};

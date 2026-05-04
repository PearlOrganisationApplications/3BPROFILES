// Api_fetch/getProduct.js

import axios from "axios";
import base_url from "../base_url";

export const get_all_product = async (id, lang, page = 1, limit = 9999) => { 
  try {
    let rs;
    if (id) {
      rs = await axios.get(`${base_url}/api/categories/category/${id}`, {
        params: { lang, page, limit },
      });
    } else {
      rs = await axios.get(
        "https://threebapi-1067354145699.asia-south1.run.app/api/products/all",
        {
          params: { lang, page, limit }, 
        }
      );
    }
    return rs.data;
  } catch (error) {
    return error;
  }
};
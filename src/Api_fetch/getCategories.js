import axios from "axios";
import base_url from "../base_url";

export const get_all_categories = async (lang) => {
  try {
    const rs = await axios.get(base_url + "/api/categories/all-category", {
      params: { lang },
    });
    return rs.data;
  } catch (error) {
    return error;
  }
};

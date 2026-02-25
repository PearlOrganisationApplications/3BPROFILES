import axios from "axios";
import base_url from "../../base_url";

export const getOtherCateogry = async (lang) => {
  const response = await axios.get(`${base_url}/api/other-categories/get`, {
    params: { lang },
  });
  return response.data;
};

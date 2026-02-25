import axios from "axios";
import base_url from "../../base_url";

export const get_otherCat_product = async (id, lang) => {
  // console.log("Yes we are calling other category api with id: ", id);
  try {
    const response = await axios.get(
      `${base_url}/api/other-products/product/${id}`,
      {
        params: { lang },
      }
    );
    // console.log("📦 API Response:", response.data);
    return response.data;
  } catch (error) {
    console.error(
      "Error fetching other category product: ",
      error?.message || error
    );
    return null;
  }
};

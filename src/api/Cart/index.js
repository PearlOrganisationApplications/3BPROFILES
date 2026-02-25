import base_url from "../../base_url/index";

const addToCart = async () => {
  const response = await axios.post(`${base_url}/api/cart/add`);
  return response.data;
};

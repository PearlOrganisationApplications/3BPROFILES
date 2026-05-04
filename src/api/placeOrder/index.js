import axios from "axios";
// import base_url from "../../base_url/index.js";
const base_url = "https://threebapi-1067354145699.asia-south1.run.app";

export const placeOrder = async (orderPayload) => {
  try {
    const response = await axios.post(
      `${base_url}/api/orders/place-order`,
      orderPayload
    );
    return response.data;
  } catch (error) {
    throw (
      error.response?.data || {
        message: "Something went wrong during place order!",
      }
    );
  }
};

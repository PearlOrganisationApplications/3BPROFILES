import base_url from "../../base_url";
import axios from "axios";

const second_base = "https://threebapi-1067354145699.asia-south1.run.app";

export const returnProduct = async (formData) => {
  try {
    const response = await axios.post(
      `${second_base}/api/returns/request`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Return product error:", error);
    throw (
      error.response?.data || {
        message: "Something went wrong during return request!",
      }
    );
  }
};

export const getReturnRequests = async (userId) => {
  try {
    const response = await axios.get(
      `${base_url}/api/returns/my-requests/${userId}`
    );
    return response.data;
  } catch (error) {
    console.error("Return product error:", error);
    throw (
      error.response?.data || {
        message: "Something went wrong during return request!",
      }
    );
  }
};

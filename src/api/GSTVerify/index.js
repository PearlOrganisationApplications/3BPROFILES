import axios from "axios";
// import base_url from "../../base_url";

const base_url = "https://threeb-1067354145699.asia-south1.run.app";

export const verifyGSTNumber = async (userId, gstNumber) => {
  try {
    const response = await axios.post(`${base_url}/api/gst/verify`, {
      userId,
      gstNumber,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || "Registration failed");
  }
};

export const getGSTNumber = async (userId) => {
  try {
    const response = await axios.get(`${base_url}/api/gst/${userId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Registration failed" };
  }
};

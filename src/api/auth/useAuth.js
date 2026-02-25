import axios from "axios";
import base_url from "../../base_url";

export const registerUser = async (name, number, email, fcmToken) => {
  // console.log("name", name);
  // console.log("number", number);
  // console.log("email", email);

  try {
    const response = await axios.post(`${base_url}/api/auth/signup`, {
      name,
      number,
      email,
      fcmToken,
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Registration failed" };
  }
};

export const loginUser = async ({ number = null }) => {
  try {
    const response = await axios.post(`${base_url}/api/auth/login/send-otp`, {
      number,
    });
    console.log("login res",response)
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Login failed" };
  }
};

// export const verifyLoginOTP = async (otp, sessionId, userId) => {
//   try {
//     const response = await axios.post(`${base_url}/api/auth/login/verify-otp`, {
//       sessionId,
//       otp,
//       userId,
//     });
//     return response.data;
//   } catch (error) {
//     throw error.response?.data || { message: "Login failed" };
//   }
// };

export const verifyLoginOTP = async (otp, sessionId, userId,  number) => {
  try {

    const payload = {
      sessionId,
      otp,
      number, 
      userId,
    };

    console.log("📦 Sending Payload:", payload);   // 👈 yaha dekh paogi console me

    const response = await axios.post(
      `${base_url}/api/auth/login/verify-otp`,
      payload
    );

    return response.data;

  } catch (error) {
    throw error.response?.data || { message: "Login failed" };
  }
};

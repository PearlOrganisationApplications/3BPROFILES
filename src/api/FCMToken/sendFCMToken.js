import axios from "axios";
import base_url from "../../base_url/index";
export const sendFcmTokenToServer = async (id, token) => {
  const response = await axios.post(
    `${base_url}/api/fcm/add-fcm`,
    {
      _id: id,
      fcmToken: token,
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  return response.data;
};

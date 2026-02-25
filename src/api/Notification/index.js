import axios from "axios";
import base_url from "../../base_url/index";

export const getNotificaiton = async (id, lang) => {
  const response = await axios.get(`${base_url}/api/notifications/${id}`, {
    params: {
      lang,
    },
  });
  return response?.data;
};
export const clearAllNotificaiton = async (id) => {
  const response = await axios.delete(
    `${base_url}/api/notifications/clear/${id}`
  );
  return response?.data;
};

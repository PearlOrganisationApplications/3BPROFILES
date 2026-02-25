import axios from "axios";
import base_url from "../base_url";

export const profile = async () => {
  const id = "682585ebe11a0f9d58e5eca2";
  try {
    const rs = await axios.get(base_url + `/api/auth/users/${id}`);
    return rs.data;
  } catch (error) {
    return error;
  }
};

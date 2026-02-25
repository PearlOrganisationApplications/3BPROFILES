import axios from "axios"
import base_url from "../../base_url"

export const deleteAccount =  async (userId) => {
    const res = await axios.delete(`${base_url}/api/auth/users/${userId}`);
    return res.data;
}
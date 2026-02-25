import axios from "axios";
import base_url from "../../base_url";

const delteAddress = async (id, addressId) => {
  console.log("deleted id address id : ", id, addressId);

  try {
    const rs = await axios.delete(
      `${base_url}/api/user/${id}/address/${addressId}`
    );

    return rs.data;
  } catch (error) {
    return error;
  }
};

export default delteAddress;

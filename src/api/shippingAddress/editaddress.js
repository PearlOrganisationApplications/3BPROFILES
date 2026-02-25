import base_url from "../../base_url";

const editAddress = async (userId, addressId, payload) => {
  try {
    const response = await fetch(
      `${base_url}/api/user/${userId}/address/${addressId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

export default editAddress;

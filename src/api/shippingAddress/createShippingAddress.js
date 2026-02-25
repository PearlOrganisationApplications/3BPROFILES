import base_url from "../../base_url";

export const createShippingAddress = async (userId, payload) => {
  console.log("create id user  : ", userId);
  console.log("create jsdbfasb : ", payload);

  try {
    const response = await fetch(`${base_url}/api/user/${userId}/address`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
};

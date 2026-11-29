
import axios from "axios";

const productsapi = axios.create({
    baseURL: "/api",
    withCredentials: true
});

export async function createProduct(formData) {
    const response = await productsapi.post(
        "/products",
        formData
    );

    return response.data;
}


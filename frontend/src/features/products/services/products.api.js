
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

export async function getAllProducts()
{
    const response = await productsapi.get("/products")

    return response.data
}

export async function getProductById(productId)
{
    const response = await productsapi.get(`/products/${productId}`)

    return response.data
}


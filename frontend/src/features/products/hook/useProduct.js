import { useDispatch } from "react-redux";
import { addProduct } from "../state/product.slice.js";
import { createProduct } from "../services/products.api.js";

export const useProduct = () => {
    const dispatch = useDispatch();

    async function handleCreateProduct(formData) {
        const data = await createProduct(formData);

        dispatch(addProduct(data.product));

        return data;
    }

    return { handleCreateProduct };
};
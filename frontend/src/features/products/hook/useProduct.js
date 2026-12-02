import { useDispatch } from "react-redux";
import { addProduct,setProducts } from "../state/product.slice.js";
import { createProduct,getAllProducts } from "../services/products.api.js";

export const useProduct = () => {
    const dispatch = useDispatch();

    async function handleCreateProduct(formData) {
        const data = await createProduct(formData);

        dispatch(addProduct(data.product));

        return data;
    }

    async function handleGetAllProducts()
    {
        const data = await getAllProducts()
        dispatch(setProducts(data.products));

        return data 
    }

    return { handleCreateProduct,handleGetAllProducts };
};
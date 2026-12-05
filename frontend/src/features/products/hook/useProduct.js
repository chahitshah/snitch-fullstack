
import { useCallback } from "react";
import { useDispatch } from "react-redux";

import {
    addProduct,
    setProducts,
    setSelectedProduct
} from "../state/product.slice.js";

import {
    createProduct,
    getAllProducts,
    getProductById
} from "../services/products.api.js";

export const useProduct = () => {
    const dispatch = useDispatch();

    const handleCreateProduct = useCallback(async (formData) => {
        const data = await createProduct(formData);

        dispatch(addProduct(data.product));

        return data;
    }, [dispatch]);

    const handleGetAllProducts = useCallback(async () => {
        const data = await getAllProducts();

        dispatch(setProducts(data.products));

        return data;
    }, [dispatch]);

    const handleGetProductByID = useCallback(async (productId) => {
        const data = await getProductById(productId);

        dispatch(setSelectedProduct(data.product));

        return data;
    }, [dispatch]);

    return {
        handleCreateProduct,
        handleGetAllProducts,
        handleGetProductByID
    };
};

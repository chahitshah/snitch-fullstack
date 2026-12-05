import { Router } from "express";
import { createProductValidator } from "../validator/product.validator.js";
import { verifySeller } from "../middleware/seller.middleware.js";
import { verifyUser } from "../middleware/auth.middleware.js";
import { uploadMiddleware } from "../middleware/upload.middleware.js";
import { registerProduct,getAllProducts,getProductById} from "../controllers/product.controller.js";

const router = Router()


router.post("/products",verifyUser,verifySeller,uploadMiddleware,createProductValidator,registerProduct)
router.get("/products",getAllProducts)
router.get("/products/:productId",getProductById)
export default router
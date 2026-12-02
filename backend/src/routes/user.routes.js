import { Router } from "express";
import { updateProfileValidator } from "../validator/auth.validator.js";
import { verifyUser } from "../middleware/auth.middleware.js";
import { getProfile,updateProfile } from "../controllers/user.controller.js";

const router = Router();

router.get("/profile", verifyUser,getProfile);
router.get("/getMe",verifyUser,getProfile)

router.patch(
    "/profile",
    verifyUser,
    updateProfileValidator,
    updateProfile
);

export default router;
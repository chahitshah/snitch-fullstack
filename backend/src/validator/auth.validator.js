
import { body, validationResult } from "express-validator";

function validateRequest(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array()
        });
    }

    next();
}

export const registerUserRules = [
    body("email")
        .isEmail()
        .withMessage("Please enter a valid email"),

    body("password")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters long"),

    body("fullname")
        .notEmpty()
        .withMessage("Fullname is required"),

    body("contact")
        .notEmpty()
        .withMessage("Contact is required"),

    body("isSeller")
        .isBoolean()
        .withMessage("isSeller must be boolean"),

    validateRequest
];

export const loginUserRules = [
    body("email")
        .optional()
        .isEmail()
        .withMessage("Please enter a valid email"),

    body("contact")
        .optional({ values: "falsy" })
        .isMobilePhone("en-IN")
        .withMessage("Please enter a valid contact number"),

    body().custom((value, { req }) => {
        if (!req.body.email && !req.body.contact) {
            throw new Error("Either email or contact is required");
        }
        return true;
    }),

    body("password")
        .notEmpty()
        .withMessage("Password is required"),

    validateRequest
];


export const updateProfileValidator = [
    body("fullname")
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage("Name must be between 2 and 50 characters"),

    body("contact")
        .optional()
        .isMobilePhone("en-IN")
        .withMessage("Please enter a valid contact number"),

    // Ensure at least one field is provided
    body().custom((value, { req }) => {
        const providedFields = Object.keys(req.body || {});

        if (providedFields.length === 0) {
            throw new Error("At least one field is required to update");
        }

        return true;
    }),

    // Reject fields that are not allowed
    body().custom((value, { req }) => {
        const allowedFields = ["fullname", "contact"];

        const invalidFields = Object.keys(req.body || {}).filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            throw new Error(
                `You cannot update these fields: ${invalidFields.join(", ")}`
            );
        }

        return true;
    }),

    validateRequest
];


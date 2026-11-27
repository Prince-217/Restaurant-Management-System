import { body } from "express-validator";

const orderValidator = [
    body("customerId").notEmpty().withMessage("Customer ID reference link is required.").bail().isMongoId().withMessage("Invalid Customer ID format."),
    body("restaurantId").notEmpty().withMessage("Restaurant ID reference link is required.").bail().isMongoId().withMessage("Invalid Restaurant ID format."),

    body("items").isArray({ min: 1 }).withMessage("Items shopping array cannot be empty."),
    body("items.*.foodId").notEmpty().withMessage("Each item must have a foodId.").bail().isMongoId().withMessage("Invalid Food ID layout format."),
    body("items.*.quantity").isInt({ min: 1 }).withMessage("Item quantity must be a whole number of 1 or higher."),
    body("items.*.price").isFloat({ min: 0 }).withMessage("Item purchase price value must be a valid positive calculation."),

    body("totalAmount").isFloat({ min: 0 }).withMessage("Total order checkout summary amount must be a positive math number."),
    body("deliveryAddress").trim().notEmpty().withMessage("Delivery address details are required."),
    body("paymentMode").optional().isIn(["COD", "Card", "UPI"]).withMessage("Payment mode must be COD, Card, or UPI.")
];

export default orderValidator;
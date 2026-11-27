import Order from '../models/orders.models.js'

export const placeOrder = async (req, res, next) => {
    try {

        const { customerId, restaurantId, items, totalAmount, deliveryAddress, paymentMode, status } = req.body;

        const order = await Order.create({
            customerId,
            restaurantId,
            items,
            totalAmount,
            deliveryAddress,
            paymentMode,
            status: status || "Placed"
        })

        if (!order) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields...!!"
            })
        }

        res.status(201).json({
            success: true,
            message: "Order placed successfully...!!",
            data: order
        });

    } catch (error) {
        next(error)
    }
}


export const getAllOrders = async (req, res, next) => {
    try {
        const { status, paymentMode, customerId, restaurantId, sort, order } = req.query;

        let queryObj = {};

        if (status) queryObj.status = status;
        if (paymentMode) queryObj.paymentMode = paymentMode;
        if (customerId) queryObj.customerId = customerId;
        if (restaurantId) queryObj.restaurantId = restaurantId;


        let sortObj = {};
        if (sort) {
            const sortOrder = order === 'desc' ? -1 : 1;
            sortObj[sort] = sortOrder;
        } else {
            sortObj.createdAt = -1;
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const totalOrders = await Order.countDocuments(queryObj);

        const orders = await Order.find(queryObj)
            .populate("customerId", "name phone")
            .populate("restaurantId", "restaurantName city")
            .populate("items.foodId", "foodTitle price")
            .sort(sortObj)
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            success: true,
            message: "All orders retrieved successfully...!!",
            pagination: {
                totalItems: totalOrders,
                currentPage: page,
                totalPages: Math.ceil(totalOrders / limit),
                itemsPerPage: limit
            },
            count: orders.length,
            data: orders
        });


    } catch (error) {
        next(error)
    }
}


export const getSingleOrder = async (req, res, next) => {
    try {
        const { id } = req.params;

        const order = await Order.findById(id)
            .populate('customerId', 'name phone')
            .populate('restaurantId', 'restaurantName phone address')
            .populate('items.foodId', 'foodTitle price');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Order details retrieved successfully...!!",
            data: order
        });

    } catch (err) {
        next(err);
    }
};


export const updateOrderStatus = async (req, res, next) => {
    try {
        const id = req.params.id || req.query.id || req.body.id;
        const { status } = req.body;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Order ID is required."
            });
        }

        if (!status) {
            return res.status(400).json({
                success: false,
                message: "Please provide the updated status value."
            });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        );

        if (!updatedOrder) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Order status updated successfully...!!",
            data: updatedOrder
        });

    } catch (err) {
        next(err);
    }
};

export const cancelOrder = async (req, res, next) => {
    try {
        const { id } = req.params;

        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        if (order.status === "Out for Delivery" || order.status === "Delivered") {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel an order that is already ${order.status.toLowerCase()}.`
            });
        }

        order.status = "Cancelled";
        await order.save();

        res.status(200).json({
            success: true,
            message: "Order cancelled successfully...!!",
            data: order
        });

    } catch (err) {
        next(err);
    }
};
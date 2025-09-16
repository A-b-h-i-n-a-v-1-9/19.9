import {User }from "../model/user.model.js";

export const getAllUsers = async (req, res, next) => {
    try {
        const currentUser = req.auth.userId; // Assuming req.user is set by the authentication middleware
        const users = await User.find({clerkId: {$ne: currentUser}});
        res.status(200).json(users);
    }
    catch (error) {
        next(error);
    }
};
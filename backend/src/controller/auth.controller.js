import { User } from "../model/user.model.js";

export const authCallback = async (req, res, next) => {
    try {
        const {id, firstName, lastName, imageUrl} = req.body;

        // checking if user with given id already exists in database
        // If exists, update their information
        // If not, create a new user entry
        const user  = await User.findOneAndUpdate({clerkId: id});
        if(!user) {
            // Signup
            await User.create({
                clerkId: id,
                firstName: `${firstName} ${lastName}`,
                imageUrl: imageUrl
            })
        }
        res.status(200).json({ message: "User signed up / logged in successfully" });
    }
    catch (error) {
        console.error("Error in callback:", error);
        next(error);
    }
};
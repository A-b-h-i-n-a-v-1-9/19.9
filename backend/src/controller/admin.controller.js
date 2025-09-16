import {Song} from "../model/song.model.js";
import {Album} from "../model/album.model.js";
import cloudinary from "../lib/cloudinary.js";

const uploadToCloudinary = async (file) => {
    try {
        const result = await cloudinary.uploder.upload(file.tempFilePath, {
            resource_type: "auto",
        });
        return result.secure_url;
    }
    catch (error) {
        console.error("Cloudinary upload error:", error);
        throw new Error("Failed to upload file");
    }
}

export const createSong = async (req, res, next) => {
    try{
        if(!req.files || !req.file.audioFile || !req.file.imageFile){
            return res.status(400).json({message: "Audio file and image file are required"});
    }

    const {title, albumId, artist, duration} = req.body;
    const audioFile = req.file.audioFile;
    const imageFile = req.file.iamgeFile;

    const audioUrl = await uploadToCloudinary(audioFile);
    const imageUrl = await uploadToCloudinary(imageFile);

    const song = new Song({
        title, 
        artist,
        audioUrl,
        imageUrl,
        duration,
        albumId: albumId || null
    });

    await song.save();

    // for song belonging to album
    if(albumId){
        await Album.findByIdAndUpdate(albumId, {
            $push: {songs: song._id},
    });
}
return res.status(201).json({message: "Song created successfully", song});
    }
    catch(error){
        console.error("Error creating song:", error);
        next(error);
    }
};

export const deleteSong = async (req, res, next) => {
    try{
        const{id} = req.params;

        const song = await Song.findById(id);
        if(song.albumId){
            await Album.findByIdAndUpdate(song.albumId, {
                $pull: {songs: song._id}
            });
        }
    await Song.findByIdAndDelete(id);
    res.status(200).json({message: "Song deleted successfully"});
    }
    catch(error){
        console.error("Error deleting song:", error);
        next(error);
    }
};

export const createAlbum = async (req, res, next) => {
    try{
        const {title, artist, releaseYear}= req.body;
        const {imageFile} = req.files;

        const imageUrl = await uploadToCloudinary(imageFile);
        const album = new Album({
            title,
            artist,
            imageUrl,
            releaseYear,
        });

    await album.save();
    res.status(201).json({message: "Album created successfully", album});
} catch(error){
    console.error("Error creating album:", error);
    next(error);
}
};

export const deleteAlbum = async (req, res, next) => {
try{
    const {id} = req.params;
    await Song.deleteMany({albumId: id});
    await Album.findByIdAndDelete(id);
    res.status(200).json({message: "Album and its songs deleted successfully"});
}
catch(error){
    console.error("Error deleting album:", error);
    next(error);
}
};

export const checkAdmin = async (req, res, next) => {
    res.status(200).json({admin: true});
}
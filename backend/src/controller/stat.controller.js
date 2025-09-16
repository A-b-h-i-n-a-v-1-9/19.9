import {Song } from "../model/song.model.js";
import {User} from "../model/user.model.js";
import {Album} from "../model/album.model.js";

export const getStats = async (req, res) => async (req, res) => {
    try{

        const [totalSongs, totalAlbums, totalUsers, uniqueArtist] = await Promise.all([
            Song.countDocuments(),
            Album.countDocuments(),
            User.countDocuments(),

            Song,aggregate([
                {
                    $unionWith: {
                        coll: "albums",
                        pipeline: [],
                },
            },
            {
                $group: {
                    _id: "$artist",
                }
            },
            { $count: "count", },
            ])
        ]);
        res.json({
            totalSongs,
            totalAlbums,
            totalUsers,
            uniqueArtist: uniqueArtist[0]?.count || 0,
        });
    }
    catch(error)
    {
        next(error);
    }
}
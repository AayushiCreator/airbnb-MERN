const { ObjectId } = require('mongodb');
const mongoose = require('mongoose');
const favourite = require('./favourite.js')

// const registeredHomes = [];

const homeSchema = new mongoose.Schema({
    homeName: { type: String, required: true },
    price: { type: Number, required: true },
    rating: { type: Number, required: true },
    location: { type: String, required: true },
    photo: String,
    description: String
})

// homeSchema.pre('findOneAndDelete', async function(next){
//     console.log("came to pre hook while deleting home");
//     const homeId= this.getQuery()._id;
//     await favourite.deleteMany({homeID:homeId});
//     next();
// })

module.exports = mongoose.model('Home',homeSchema);

const { MongoClient } = require('mongodb');

const Mongo_url = "mongodb+srv://CodeWithME:Aayushi%40123@codewithme.jxekkwr.mongodb.net/?retryWrites=true&w=majority&appName=CodeWithME";
let _db;

const mongoConnect = (callback) => {
    console.log('Attempting to connect to MongoDB...');
    
    MongoClient.connect(Mongo_url)
        .then(client => {
            console.log('Connected to MongoDB successfully!');
            _db = client.db('airbnb'); // Get the default database
            callback();
        })
        .catch(err => {
            console.log("Error while connecting to MongoDB:", err);
            console.log("Please check:");
            console.log("1. Your internet connection");
            console.log("2. MongoDB Atlas cluster is running");
            console.log("3. Database user credentials are correct");
            console.log("4. IP address is whitelisted in MongoDB Atlas");
            throw err;
        });
};

const getDb = () => {
    if (_db) {
        return _db;
    }
    throw 'No database found!';
};

module.exports = {
    mongoConnect: mongoConnect,
    getDb: getDb
};
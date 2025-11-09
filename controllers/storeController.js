const e = require('express');
const Home = require('../models/homesData');
const User = require('../models/user');

exports.getIndex = (req, res, next) => {
    console.log("session value:", req.session);
    Home.find().then(registeredHome => {
        // console.log("Fetched homes:", registeredHome);
        // console.log("Number of homes:", registeredHome ? registeredHome.length : 'undefined');
        res.render('store/index',
            {
                registeredHome: registeredHome,
                pageTitle: 'homepage',
                currentPage: 'home',
                isLoggedIn: req.isLoggedIn,
                user: req.session.user,
            });
    });
};

exports.getHomes = (req, res, next) => {
    Home.find().then(registeredHome => {
        res.render('store/home_list',
            {
                registeredHome: registeredHome,
                pageTitle: 'list of homes',
                currentPage: 'home-list',
                isLoggedIn: req.isLoggedIn,
                user: req.session.user,
            });
    });
};

exports.getBookings = (req, res, next) => {

    res.render('store/bookings',
        {
            pageTitle: 'bookings',
            currentPage: 'booked-homes',
            isLoggedIn: req.isLoggedIn,
            user: req.session.user,
        });
};


exports.getFavourites = async(req, res, next) => {
    const userId = req.session.user._id;
    const user = await User.findById(userId).populate('favourites');
    console.log("User:", user);
        res.render('store/favourite',
            {
                favouriteHomes: user.favourites,
                pageTitle: 'favourite homes',
                currentPage: 'my favourites',
                isLoggedIn: req.isLoggedIn,
                user: req.session.user,
            });
};

exports.postAddToFavourite = async (req, res, next) => {
    console.log("came to add to fav with id: ", req.body);
    const homeId = req.body.id;
    const userId = req.session.user._id;
    const user = await User.findById(userId);
    if(!user.favourites.includes(homeId)){
        user.favourites.push(homeId);
        await user.save();
    }

    res.redirect('/favourite');
}

exports.postRemoveFavourite = async(req, res, next) => {
    const homeId = req.params.homeId;
    const userId = req.session.user._id;
    const user = await User.findById(userId);
    if(user.favourites.includes(homeId)){
        user.favourites = user.favourites.filter(favId => favId.toString() !== homeId);
        await user.save();
    }
    res.redirect('/favourite');
};

exports.getHomeDetails = (req, res, next) => {
    const homeId = req.params.homeId;
    Home.findById(homeId).then(home => {
        if (!home) {
            console.log("home not found");
            res.redirect("/home");
        }
        else {
            console.log("home details found", home);
            res.render('store/home_detail',
                {
                    home: home,
                    pageTitle: 'home Details',
                    currentPage: 'home',
                    isLoggedIn: req.isLoggedIn,
                    user: req.session.user,
                });
        }

    });

};


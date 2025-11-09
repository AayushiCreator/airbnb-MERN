const Home = require('../models/homesData');

exports.getAddHomes = (req, res, next) => {
    console.log(req.url, req.method);
    res.render('host/editHome', {
        pageTitle: 'adding-home',
        currentPage: 'hostHome',
        editing: false,
        isLoggedIn: req.isLoggedIn,
        user: req.session.user,
    });
};

exports.postAddHomes = (req, res, next) => {
    console.log("home registration successful for: ", req.body);
    const { homeName, price, rating, location, description } = req.body;
    console.log(req.file);
    if (!req.file) {
        return res.status(422).send("No image provided");
    }
    const photo = req.file.path;

    const home = new Home({ homeName, price, rating, location, photo, description });

    home.save().then(() => {
        console.log("home saved successfully");
    })

    res.redirect('/host/host-homes');
};

exports.getEditHomes = (req, res, next) => {
    console.log("entered");
    const homeId = req.params.homeId;
    const editing = req.query.editing === 'true';

    Home.findById(homeId).then(home => {
        if (!home) {
            console.log("no home found for editing");
            return res.redirect('/host/host-homes');
        }
        res.render('host/editHome', {
            home: home,
            pageTitle: 'editing-home',
            currentPage: 'hostHome',
            editing: editing,
            isLoggedIn: req.isLoggedIn,
            user: req.session.user,
        });
    });
};

exports.postEditHomes = (req, res, next) => {
    console.log("home updation successful for: ", req.body);
    const { id, homeName, price, rating, location, description } = req.body;
    Home.findById(id).then((home) => {
        home.homeName = homeName;
        home.price = price;
        home.rating = rating;
        home.location = location;
        home.description = description;
        if (req.file) {
            fs.unlink(home.photo, (err) => {
                if (err) {
                    console.log("error while deleting previous image", err);
                }
            });
            home.photo = req.file.path;
        }

        home.save().then(result => {
            console.log("Home updated", result);
        }).catch(err => {
            console.log("error while updating", err);
        });
        res.redirect('/host/host-homes');
    }).catch(err => {
        console.log("error while finding home", err);
    });
};

exports.postDeleteHomes = (req, res, next) => {
    const homeId = req.params.homeId;
    console.log('Deleting home with ID:', homeId);

    if (!homeId) {
        console.log("No home ID provided for deletion");
        return res.redirect("/host/host-homes");
    }

    Home.findByIdAndDelete(homeId).then(() => {

        res.redirect("/host/host-homes");
    }).catch(error => {
        console.log("Error while deleting home", error);
    });
};

exports.getHostHomes = (req, res, next) => {
    Home.find().then(registeredHome => {
        console.log(req.url, req.method);
        res.render('host/host_home_list', {
            registeredHome: registeredHome,
            pageTitle: 'host-homes-list',
            currentPage: 'host-homes',
            isLoggedIn: req.isLoggedIn,
            user: req.session.user,
        });
    });
};

//exports.registeredHome = registeredHome;
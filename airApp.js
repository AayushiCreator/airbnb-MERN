//external modules
const path = require('path');//to serve  html files
const express = require('express');
const multer = require('multer');
const session = require('express-session');
const rootDir = require('./Utils/pathUtils');
const MongoDBStore = require('connect-mongodb-session')(session);
const { mongoConnect } = require('./Utils/databaseUtil');
const { default: mongoose } = require('mongoose');
const db_path = "mongodb+srv://CodeWithME:Aayushi%40123@codewithme.jxekkwr.mongodb.net/airbnb?retryWrites=true&w=majority&appName=CodeWithME";
//local modules
const hostRouter = require('./routes/hostRouter');
const storeRouter = require('./routes/storeRouter');
const authRouter = require('./routes/authRouter');
const errorController = require('./controllers/errors');

const app = express();

app.set('view engine','ejs');
//app.set('views','views');
app.set('views', path.join(rootDir, 'views'));

const store = new MongoDBStore({
    uri: db_path,
    collection: 'session',
    databaseName: 'airbnb'
})

const storage =  multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname)
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg') {
        cb(null, true);
    } else {
        cb(null, false);
    }
};

const multerOptions = {
    storage: storage,
    fileFilter: fileFilter,
};

app.use(express.urlencoded({extended:false}));//body parser
app.use(express.json()); // JSON parser
app.use(express.static(path.join(rootDir,'public')));
app.use('/uploads', express.static(path.join(rootDir, 'uploads'))); // Serve uploaded images statically
app.use('/host/uploads', express.static(path.join(rootDir, 'uploads')));
app.use(multer(multerOptions).single('photo')); // multer for file upload

app.use(session({
    secret: "Secrete key for encrypting data",
    resave: false,
    saveUninitialized: true,
    store:store,

}));

app.use((req,res,next) =>{
    req.isLoggedIn = req.session.isLoggedIn;
    // console.log("cookie middileware check", req.get('cookie'));
    // req.isLoggedIn = req.get('Cookie') ? req.get('Cookie').split('=') [1] === 'true' : false;
    next();
})

app.use(authRouter);
app.use('/', storeRouter); // Root path for user routes
app.use('/host',(req,res,next)=>{
    if(req.isLoggedIn){
        next();
    }
    else{
        res.redirect('/login');
    }
})
app.use('/host', hostRouter); // Host path for host routes


app.use(express.static(path.join(rootDir,'public')));

app.use(errorController.get500);

app.use(errorController.get404);



const PORT = 3000;
// mongoConnect(() =>{
//     console.log();
//     app.listen(PORT,()=>{
//     console.log(`server is listening on port : http://localhost:${PORT}`);
// })
// })

mongoose.connect(db_path).then(()=>{
    console.log("connected to mongo");
    app.listen(PORT,()=>{
    console.log(`server is listening on port : http://localhost:${PORT}`);
    })
}).catch(err =>{
    console.log("error while connecting to mongo",err);
})
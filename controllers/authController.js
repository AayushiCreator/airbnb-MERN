const { check, validationResult } = require("express-validator");
const User = require("../models/user");
const bcrypt = require("bcryptjs");

exports.getLogin = (req, res, next) => {
    console.log(req.url, req.method);
    res.render('auth/login', {
        pageTitle: 'login',
        currentPage: 'login-page',
        errorMessages: [],
        oldInput: {email: ""},
        isLoggedIn: false,
        user: {},
    });
};
exports.postLogin = async (req, res, next) => {
    console.log(req.body);
    const {email,password} = req.body;
    const user = await User.findOne({email: email})

    if (!user) {
        return res.status(422).render('auth/login', {
            pageTitle: 'login',
            currentPage: 'login-page',
            isLoggedIn: false,
            errorMessages: ["User not found"],
            oldInput: {email: email},
            user: {}
        });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(422).render('auth/login', {
            pageTitle: 'login',
            currentPage: 'login-page',
            isLoggedIn: false,
            errorMessages: ["Invalid password"],
            oldInput: {email: email},
            user: {}
        });
    }

    req.session.isLoggedIn = true;
    req.session.user = user;
    await req.session.save();
    // res.cookie('isLoggedIn',true);
    // req.isLoggedIn = true;
    res.redirect('/');
    
};

exports.getSignup = (req, res, next) => {
    res.render('auth/signup', {
        pageTitle: 'signup',
        currentPage: 'signup-page',
        isLoggedIn: false,
        errorMessages: [],
        oldInput: {firstName: "",lastName: "",email: "",userType: ""},
        user: {}
    });
};

exports.postSignup = [
    check("firstName")
    .trim()
    .isLength({min: 2})
    .withMessage("First name should be atleast 2 characters long")
    .matches(/^[a-zA-Z\s]+$/) // plus sign shows min one character
    .withMessage("First name should only contain alphabets"),

    check("lastName")
    .matches(/^[a-zA-Z\s]*$/) // star shows 0 or 1 char
    .withMessage("Last name should only contain alphabets"),

    check("email")
    .isEmail()
    .withMessage("Enter a valid email")
    .normalizeEmail(),

    check("password")
    .isLength({min:8})
    .withMessage("Password should be 8 characters long")
    .matches(/[A-Z]/)
    .withMessage("Atleast a uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Atleast a lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password should contain atleast a number")
    .matches(/[@#&*$]/)
    .trim(),

    check("confirmPassword")
    .trim()
    .custom((value,{req})=>{
        if(value !== req.body.password){
            throw new Error ("Password do not match");
        }
        return true;
    }),

    check("userType")
    .notEmpty()
    .withMessage("Please select a user type")
    .isIn(['guest','host'])
    .withMessage("Invalid user type"),

    check("terms")
    .notEmpty()
    .withMessage("Please accept the terms and conditions")
    .custom((value,{req})=>{
        if(value !== "on"){
            throw new Error ("Please accept the terms and conditions");
        }
        return true;
    }),

    (req,res,next)=>{
        const {firstName,lastName,email,password,userType} = req.body;
        const errors = validationResult(req);
        if(!errors.isEmpty()){
            console.log(errors.array());
            return res.status(422).render('auth/signup',{
                pageTitle: 'signup',
                currentPage: 'signup-page',
                isLoggedIn: false,
                errorMessages: errors.array().map(err=>err.msg),
                oldInput: {firstName,lastName,email,password,userType},
                user: {}
            });
        }

        bcrypt.hash(password,12).then(hashedPassword=>{
        const user = new User({firstName,lastName,email,password:hashedPassword,userType});
        return user.save();
        })
        .then(()=>{
            console.log("User signed up successfully");
            res.redirect('/login');
        })
        .catch(err=>{
            return res.status(422).render('auth/signup',{
                pageTitle: 'signup',
                currentPage: 'signup-page',
                isLoggedIn: false,
                errorMessages: [err.message],
                oldInput: {firstName,lastName,email,password,userType},
                user: {}
            });
        });
    
    }
]
    
    


exports.postLogout = (req,res,next)=>{
    req.session.destroy(()=>{
        res.clearCookie("isLoggedIn");
        res.redirect('/login');
    });
    // res.clearCookie("isLoggedIn");
    // res.cookie('isLoggedIn', false);
}
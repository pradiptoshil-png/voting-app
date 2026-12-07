const express = require('express');
const router = express.Router();
const User = require('./../models/user');
const {jwtAuthMiddleware, generateToken} = require('./../jwt');

// post route to add a person
router.post('/signup', async (req, res) => {
    try {
        const newUser = new User(req.body);
        const response = await newUser.save();
        console.log('data saved');

        const payload = { id: response.id };
        const token = generateToken(payload);

        res.status(200).json({ response: response, token: token });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

//  Login Route

router.post('/login', async(req, res) =>{
    try{
    //  extract aadharCardNumber and password from request body
        const{aadharCardNumber, password} = req.body;

    //  find the user by aadharCardNumber
        const user = await user.findOne({aadharCardNumber: aadharCardNumber});

        // Id user does not exist or password does not match, return error
        if( !user || !(await user.comparePassword(password))){
            return res.status(401).json({error: 'Invalid username or password'});

        }
       
        //  generate token
        const payload = {
            id: user.id
        }
        const token = generateToken(payload);

    //    return token to response
        res.json({token})

    }catch(err){
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error'});
    }
});

// profile route

router.get('/profile', jwtAuthMiddleware, async (req, res) => {
    try{
        const userData = req.user;
       
        const userId = userData.id;
        const user = await user.findbyId(userId);

        res.status(200).json({user});
    }catch(err){
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error'});
    }
})


router.put('/profile/password', async (req,res) =>{
    try{
        const userId = req.user;
        const {currentPassword, newPassword} = req.body;

    //    find the user by userId
    const user = await user.findById(userId);

    //  if password does not match, return error
    if( !(await user.comparePassword(currentPassword))){
            return res.status(401).json({error: 'Invalid username or password'});
        }

        //  update the user's password
        user.password = newPassword;
        await user.save();

    console.log('password updated');
    res.status(200).json({message: "Password Updated"});
    }catch(err){
        console.log(err);
        res.status(500).json({ error: 'Internal Server Error'})
    }
})


module.exports = router;

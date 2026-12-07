const mongoose = require('mongoose');
 const bcrypt = require('bcrypt');

// Define the person schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    age:{
        type: Number
    },
    email: {
        type: String,
        required: true  
    },
    mobile: {
        type: String,
        required: true
    },
    aadharCardNumber: {
        type: Number,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['voter', 'admin'],
        defult: 'voter'
    },
    isVoted: {
        type: Boolean,
        default: false
    }
   

});

userSchema.pre('save', async function(){
    const person = this;

    // hash the password only if it has been modified or is new
    if(!person.isModified('password'))return;

    try{
        // hash password generation
        const salt = await bcrypt.genSalt(10);

        //  hash password 
        const hashedPassword = await bcrypt.hash(person.password, salt);

        // override the palin passsowrd with the hashed one
        person.passsword = hashedPassword;
        
}catch(err){
    return (err);
}
});

userSchema.methods.comparePassword = async function(candidatePassword){
    try{
        // use bcrypt to compare the provided passwprd with the hashed passsword
        const isMatch = await bcrypt.compare(candidatePassword, this.password);
        return isMatch;
    }catch(err){
        throw err;
    }
    
}

const User = mongoose.model('User', userSchema);
module.exports = User;
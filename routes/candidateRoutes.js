const express = require('express');
const router = express.Router();
const User = require('../models/user');
const { jwtAuthMiddleware, generateToken } = require('../jwt');
const Candidate = require('../models/candidate');  

const checkAdminRole = async (userId) => {
    try {
        const user = await User.findById(userId);
        return user.role === 'admin';
    } catch (err) {
        return false;
    }
};

// POST route to add a candidate
router.post('/',jwtAuthMiddleware,async (req, res) =>{
    try{
        
       if (!(await checkAdminRole(req.user.id)))
    return res.status(403).json({ message: 'user does not have admin role' });
        
             
        const data = req.body

        //  create a new user document using the mongoose model
        const newCandidate = new Candidate(data);

        // save the new user to the database
        const response = await newCandidate.save();
        console.log('data saved');
        res.status(200).json({response: response});
    }
    catch(err){
        console.log(err);
        res.status(500).json({ error: 'Internal Server Error'});
    }
})






router.put('/:candidateId',jwtAuthMiddleware, async (req,res) =>{
    try{
        if(!checkAdminRole(req.user.id))
            return res.status(403).json({message: 'user does not have admin role'});

        const candidateId = req.params.candidateId;
        const updatedCandidateData = req.body;

        const response = await person.findByIdAndUpdate(candidate, updatedCandidateData, {
            new: true,
            runvadidators: true,

        })

        if(!response){
            return res.status(404).json({error: 'candidate not found'});
        }

        console.log('candidate data updated');
        res.status(200).json(response);
    }catch(err){
        console.log(err);

    }
})


router.delete('/:candidateId',jwtAuthMiddleware, async (req,res) =>{
    try{
        if(!checkAdminRole(req.user.id))
            return res.status(403).json({message: 'user does not have admin role'});

        const candidateId = req.params.candidateId;
      

        const response = await person.findByIdAndDelete(candidateId);
           

        if(!response){
            return res.status(404).json({error: 'candidate not found'});
        }

        console.log('candidate deleted');
        res.status(200).json(response);
    }catch(err){
        console.log(err);

    }
})

// let's start voting
router.post('/vote/:candidateID', jwtAuthMiddleware, async (req, res) => {
    // no admin can vote, and a user can only vote once
    const candidateID = req.params.candidateID;
    const userId = req.user.id;

    try {
        // find the candidate document with the given candidateID
        const candidate = await Candidate.findById(candidateID);
        if (!candidate) {
            return res.status(404).json({ message: 'Candidate not found' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (user.isVoted) {
            return res.status(400).json({ message: 'You have already voted' });
        }
        if (user.role === 'admin') {
            return res.status(403).json({ message: 'Admin is not allowed to vote' });
        }

        // update the candidate document to record the vote
        candidate.votes.push({ user: userId });
        candidate.voteCount++;
        await candidate.save();

        // update the user document
        user.isVoted = true;
        await user.save();

        return res.status(200).json({ message: 'Vote recorded successfully' });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});

// vote count
router.get('/vote/count', async (req, res) => {
    try {
        // find all candidates and sort them by voteCount in descending order
        const candidates = await Candidate.find().sort({ voteCount: -1 });

        // map the candidates to only return their party and vote count
        const voteRecord = candidates.map((data) => {
            return {
                party: data.party,
                count: data.voteCount
            };
        });

        return res.status(200).json(voteRecord);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

module.exports = router;
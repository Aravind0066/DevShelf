const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    projectName:{
        type: String,
        required: true,
        unique: true
    },
    projectDescription:{
        type:String,
        default: null
    },
    githubLink:{
        type: String,
        required: true
    },
    techStack:{
        type: String,
        required: true
    },
    owner:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
});

module.exports = mongoose.model("Project", projectSchema);
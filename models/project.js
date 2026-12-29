const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    projectName:{
        type: String,
        required: true,
        trim: true,
    },
    projectDescription:{
        type:String,
        default: null
    },
    githubLink:{
        type: String,
        required: true,
        validate: {
            validator: (v) => {
                const match = v.match(/^(https:\/\/github\.com\/)([a-zA-Z0-9-]+)(\/)([a-zA-Z0-9-]+)$/);
                return match !== null;
            },
            message: "Please enter a valid GitHub repository URL"
        },
        trim: true,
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

projectSchema.index(
    {owner: 1, projectName: 1},
    {unique: true}
);

module.exports = mongoose.model("Project", projectSchema);
const express = require('express');
const mongoose = require('mongoose');

const app = express();
const path = require('path');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, "public")));


const port = process.env.PORT || 3000;

async function startServer() {
    try{
        await mongoose.connect("mongodb://127.0.0.1:27017/devShelf")
        console.log("Connected to MongoDB");
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    }catch(err){
        console.error("Error connecting to MongoDB:", err);
        process.exit(1);
    };
}
// with this you have to use mongoose.model("User", userSchema).create() to create a new user and it returns a EJS promise so use require("./models/user.js") instead of import("./models/user.js") to use userSchema.create() directly and it returns a promise so use .then() and .catch() to handle the promise.

// mongoose.model() creates and returns a Model.
// require() imports the exported Model from the model file.
// Model.create() creates a document and returns a Promise.
// Handle the result using .then() and .catch().

// const userSchema = import("./models/user.js"); 
const Project = require("./models/project.js");

app.get("/", async (req, res) => {
    // const fileNames = fs.readdirSync(path.join(__dirname, "files"));
    // const files = fileNames.map(fileName => {
    //     const data = fs.readFileSync(path.join(__dirname, "files", fileName), "utf-8");
    //         return {fileName, ...JSON.parse(data)};
    //     })
    const {created, deleted, updated} = req.query;

    try{
        const files = await Project.find().lean();
        console.log("Files found:", files);
        res.render("home", {created, deleted, updated, files});

    }catch(err){
        res.status(500).send("Error loading projects");
        console.error("Error finding files:", err);
    };
});



app.post("/create", async (req, res) => {
    const {projectName, projectDescription, githubLink, techStack} = req.body;  

    // i didnt know that writefile takes a string obj i thought it takes a json obj   NOTE IT.
    // writefile takes a string, so we need to convert our object to a string.
    // const payload = JSON.stringify({
    //     projectName,
    //     projectDescription,
    //     githubLink,
    //     techStack
    // });

    // //i know this collides with the previous i will type the stuff later.. let this be this for now .. i should put it as filename and then i will parse it with duplicates as well later on .. 
    // const next = fs.readdirSync(path.join(__dirname, "files")).length + 1;  

    // fs.writeFile(path.join(__dirname, "files", `file${next}.json`), payload , (err) => {
    //     if (err) {
    //         return res.send("Error creating project");
    //     }
    //     // i want to add an alert here that says project created successfully but i dont know how to do that in ejs so for now i will just redirect to home page
    //     res.redirect("/?created=true");
    // });

    try{
        const user = await Project.create({  
            projectName,
            projectDescription,
            githubLink,
            techStack,
            owner: req.body.ownerId // Assuming you have the owner's ID in the request body
        });

        console.log("User created successfully:", user);
        res.redirect("/?created=true");

    } catch (error) {
        console.error("Error creating project:", error);
        return res.status(500).send("Error creating project");
    }
    
});



app.get("/delete/:projectName", async (req, res) => {
    // fs.unlink(path.join(__dirname, "files", req.params.fileName), (err) => {
    //     if (err) {
    //         return res.send("Error deleting project");
    //     }
    //     res.redirect("/?deleted=true");
    // })
    try{
        const result = await Project.deleteOne({
            projectName: req.params.projectName
        });
        console.log("Project deleted successfully:", result);
        res.redirect("/?deleted=true");
    } catch (error) {
        console.error("Error deleting project:", error);
        return res.status(500).send("Error deleting project");
    }
});

app.get("/update/:projectName", async (req, res) => {
    // const data = fs.readFileSync(path.join(__dirname, "files", req.params.fileName), "utf-8");
    // const file = {fileName: req.params.fileName, ...JSON.parse(data)};
    // res.render("update", {file});

    try{
        const project = await Project.findOne({
            projectName: req.params.projectName
        }).lean();

        if (!project) {
            return res.send("Project not found");
        }
        res.render("update", {file: project});
    }
    catch(err){
        console.error("Error finding project:", err);
        res.status(500).send("Error finding project");
    }
});

app.post("/update", async (req, res) => {
    const {oldprojectName, projectName, projectDescription, githubLink, techStack} = req.body;  
    // const payload = JSON.stringify({
    //     projectName,
    //     projectDescription,
    //     githubLink,
    //     techStack
    // });

    // fs.writeFileSync(path.join(__dirname, "files", fileName), payload);
    // res.redirect("/?updated=true");
    try{
        const result = await Project.findOneAndUpdate({
            projectName: oldprojectName
        }, {
            $set: {
                projectName,
                projectDescription,
                githubLink,
                techStack
            }
        },{
            returnDocument: 'after',
            runValidators: true

        })
        if (!result) {
            return res.status(404).send("Project not found");
        }
        console.log("Project updated successfully:", result);
        res.redirect("/?updated=true");

    } catch(err){
        console.error("Error updating project:", err);
        res.send("Error updating project");
    };
});


startServer();

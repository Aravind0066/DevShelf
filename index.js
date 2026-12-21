const express = require('express');
const fs = require('fs');
const mongoose = require('mongoose');

const app = express();
const path = require('path');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, "public")));

mongoose.connect("mongodb://127.0.0.1:27017/devShelf");



app.get("/", (req, res) => {
    const fileNames = fs.readdirSync(path.join(__dirname, "files"));
    const files = fileNames.map(fileName => {
        const data = fs.readFileSync(path.join(__dirname, "files", fileName), "utf-8");
            return {fileName, ...JSON.parse(data)};
        })
    
    const {created, deleted, updated} = req.query;
    res.render("home", {created, deleted, updated, files});
});

app.post("/create", (req, res) => {
    const {projectName, projectDescription, githubLink, techStack} = req.body;  

    // i didnt know that writefile takes a string obj i thought it takes a json obj   NOTE IT.
    // writefile takes a string, so we need to convert our object to a string.
    const payload = JSON.stringify({
        projectName, // not needed since the title is the fileName but i will keep it for now
        projectDescription,
        githubLink,
        techStack
    });

    //i know this collides with the previous i will type the stuff later.. let this be this for now .. i should put it as filename and then i will parse it with duplicates as well later on .. 
    const next = fs.readdirSync(path.join(__dirname, "files")).length + 1;  

    fs.writeFile(path.join(__dirname, "files", `file${next}.json`), payload , (err) => {
        if (err) {
            return res.send("Error creating project");
        }
        // i want to add an alert here that says project created successfully but i dont know how to do that in ejs so for now i will just redirect to home page
        res.redirect("/?created=true");
    });
})

app.get("/delete/:fileName", (req, res) => {
    fs.unlink(path.join(__dirname, "files", req.params.fileName), (err) => {
        if (err) {
            return res.send("Error deleting project");
        }
        res.redirect("/?deleted=true");
    })
});

app.get("/update/:fileName", (req, res) => {
    const data = fs.readFileSync(path.join(__dirname, "files", req.params.fileName), "utf-8");
    const file = {fileName: req.params.fileName, ...JSON.parse(data)};
    res.render("update", {file});
});

app.post("/update", (req, res) => {
    const {fileName, projectName, projectDescription, githubLink, techStack} = req.body;  
    const payload = JSON.stringify({
        projectName,
        projectDescription,
        githubLink,
        techStack
    });

    fs.writeFileSync(path.join(__dirname, "files", fileName), payload);
    res.redirect("/?updated=true");
});


const port = process.env.port || 3000;

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});


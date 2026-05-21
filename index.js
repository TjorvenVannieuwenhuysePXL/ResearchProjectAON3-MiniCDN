const express = require("express");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");
const { join, extname, parse } = require("node:path");
const { mkdirSync, existsSync } = require("fs");

const app = express();

const PORT = process.env.PORT || 3001;
const url = process.env.URL || "http://localhost:" + PORT;

// ----------------- CONFIG -----------------

const UPLOAD_LOCATIONS = {
    RESUMES: join(__dirname, "/uploads/resumes"),
    AVATARS: join(__dirname, "/uploads/avatars"),
    INTERNSHIPS: join(__dirname, "/uploads/internships"),
};

// Ensure upload directories exist
for (const path of Object.values(UPLOAD_LOCATIONS)) {
    if (!existsSync(path)) mkdirSync(path, { recursive: true });
}

// File validation rules
const fileRules = {
    RESUME: {
        types: [".pdf", ".doc", ".docx"],
        maxSize: 5 * 1024 * 1024, // 5 MB
    },
    AVATAR: {
        types: [".png", ".jpg", ".jpeg"],
        maxSize: 2 * 1024 * 1024, // 2 MB
    },
    INTERNSHIPS: {
        types: [".pdf", ".doc", ".docx"],
        maxSize: 10 * 1024 * 1024, // 10 MB
    }
};

// ----------------- MULTER STORAGE -----------------

const createStorage = (destination) =>
    multer.diskStorage({
        destination: (req, file, cb) => cb(null, destination),
        filename: (req, file, cb) => cb(null, `${uuidv4()}${extname(file.originalname)}`),
    });

const createUploader = (destination, rules) =>
    multer({
        storage: createStorage(destination),
        limits: { fileSize: rules.maxSize },
        fileFilter: (req, file, cb) => {
            if (!rules.types.includes(extname(file.originalname).toLowerCase())) {
                return cb(new Error("Invalid file type"));
            }
            cb(null, true);
        },
    });

const resumeUpload = createUploader(UPLOAD_LOCATIONS.RESUMES, fileRules.RESUME);
const avatarUpload = createUploader(UPLOAD_LOCATIONS.AVATARS, fileRules.AVATAR);
const internshipUpload = createUploader(UPLOAD_LOCATIONS.INTERNSHIPS, fileRules.INTERNSHIPS);

// ----------------- ROUTES -----------------

// Upload resume
app.post("/resumes", resumeUpload.single("resume"), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const id = parse(req.file.filename).name;
    res.json({ id, url: `${url}/resumes/${req.file.filename}` });
});

// Upload avatar
app.post("/avatars", avatarUpload.single("avatar"), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const id = parse(req.file.filename).name;
    res.json({ id, url: `${url}/avatars/${req.file.filename}` });
});

// Upload internship
app.post("/internships", internshipUpload.single("internship"), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const id = parse(req.file.filename).name;
    res.json({ id, url: `${url}/internships/${req.file.filename}` });
});

// Serve uploaded files
app.use("/resumes", express.static(UPLOAD_LOCATIONS.RESUMES));
app.use("/avatars", express.static(UPLOAD_LOCATIONS.AVATARS));
app.use("/internships", express.static(UPLOAD_LOCATIONS.INTERNSHIPS));


// ----------------- ERROR HANDLING -----------------

// Multer-specific errors
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({ error: err.message });
    }
    if (err.message === "Invalid file type") {
        return res.status(400).json({ error: err.message });
    }
    next(err);
});

// General errors
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong" });
});

// ----------------- START SERVER -----------------

app.listen(PORT, () => {
    console.log(`File service running on ${url}`);
});
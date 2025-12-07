const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// --- Configuration ---
let videoDirectories = [];
const configPath = path.join(__dirname, 'config.json');

// Try to load directories from config.json first
if (fs.existsSync(configPath)) {
    try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        if (config.videoDirectories && Array.isArray(config.videoDirectories)) {
            videoDirectories = config.videoDirectories;
            console.log('Loaded video directories from config.json');
        } else {
            console.warn('Warning: config.json is malformed. Falling back to command-line arguments.');
        }
    } catch (error) {
        console.error('Error reading or parsing config.json:', error);
        console.warn('Falling back to command-line arguments.');
    }
}

// If config file is not used or is invalid, use command-line arguments
if (videoDirectories.length === 0) {
    videoDirectories = process.argv.slice(2);
    if (videoDirectories.length > 0) {
        console.log('Using video directories from command-line arguments.');
    }
}

if (videoDirectories.length === 0) {
    console.error('Error: No video directories provided.');
    console.error('Please provide directory paths via a config.json file or as command-line arguments.');
    console.error('Usage (CLI): node server.js <path-to-videos-1> <path-to-videos-2> ...');
    process.exit(1);
}

videoDirectories.forEach(dir => {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
        console.error(`Error: The provided path is not a valid directory: ${dir}`);
        process.exit(1);
    }
});

console.log('Serving videos from the following directories:');
videoDirectories.forEach(dir => console.log(`- ${dir}`));

const supportedExtensions = ['.mp4', '.mkv', '.webm'];

// --- Middleware ---
// Serve the static frontend
app.use(express.static(path.join(__dirname, 'public')));

// --- Helper Functions ---
const findVideoPath = (videoName) => {
    for (const dir of videoDirectories) {
        const potentialPath = path.join(dir, videoName);
        if (fs.existsSync(potentialPath)) {
            return potentialPath;
        }
    }
    return null; // Video not found in any directory
};


// --- API Endpoints ---

// API to get the list of available videos from all directories
app.get('/api/videos', async (req, res) => {
    const promises = videoDirectories.map(dir => {
        return fs.promises.readdir(dir).catch(err => {
            console.error(`Could not list directory ${dir}.`, err);
            return []; // Return empty array on error for this directory
        });
    });

    try {
        const allFilesByDir = await Promise.all(promises);
        const allFiles = allFilesByDir.flat(); // Flatten the array of arrays

        const videoFiles = allFiles.filter(file => {
            return supportedExtensions.includes(path.extname(file).toLowerCase());
        });

        // Use a Set to remove duplicates in case the same video exists in multiple dirs
        const uniqueVideoFiles = [...new Set(videoFiles)];

        res.json(uniqueVideoFiles);
    } catch (err) {
        console.error('An error occurred while reading video files.', err);
        res.status(500).send('Internal Server Error');
    }
});


// API to stream a specific video
app.get('/stream/:videoName', (req, res) => {
    const videoName = req.params.videoName;
    const videoPath = findVideoPath(videoName);

    if (!videoPath) {
        return res.status(404).send('Video not found in any of the specified directories.');
    }

    const stat = fs.statSync(videoPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        
        if(start >= fileSize) {
            res.status(416).send('Requested range not satisfiable\\n' + start + ' >= ' + fileSize);
            return;
        }
        
        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(videoPath, { start, end });
        const head = {
            'Content-Range': `bytes ${start}-${end}/${fileSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': chunksize,
            'Content-Type': 'video/mp4', // Adjust content type if needed for other formats
        };

        res.writeHead(206, head);
        file.pipe(res);
    } else {
        const head = {
            'Content-Length': fileSize,
            'Content-Type': 'video/mp4', // Adjust content type if needed
        };
        res.writeHead(200, head);
        fs.createReadStream(videoPath).pipe(res);
    }
});


// --- Server ---
app.listen(PORT, () => {
    console.log(`Video streaming server is running on http://localhost:${PORT}`);
    console.log('Open a browser and navigate to the URL.');
});

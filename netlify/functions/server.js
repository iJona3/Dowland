const express = require('express');
const serverless = require('serverless-http');
const ytdl = require('@distube/ytdl-core');
const cors = require('cors');

const app = express();
app.use(cors());

// Define routes directly on app for simplicity inside Netlify Functions env
// Sometimes express router + netlify rewrites can be tricky with path prefixes.

app.get('/info', async (req, res) => {
    handleRequest(req, res);
});

// Also support base path if redirected differently
app.get('/.netlify/functions/server/info', async (req, res) => {
    handleRequest(req, res);
});

async function handleRequest(req, res) {
    const videoUrl = req.query.url;

    if (!videoUrl) {
        return res.status(400).json({ error: 'Falta el parámetro url.' });
    }

    try {
        if (!ytdl.validateURL(videoUrl)) {
            return res.status(400).json({ error: 'URL no válida.' });
        }

        const info = await ytdl.getInfo(videoUrl);

        // Formats with BOTH audio and video (best for direct download)
        let formats = ytdl.filterFormats(info.formats, 'videoandaudio');

        // If no combined formats (common in high res), get video only? 
        // Browsers can't play separate streams easily. Stick to combined.
        if (formats.length === 0) {
            // Fallback: any video format
            formats = ytdl.filterFormats(info.formats, 'video');
        }

        const videoOptions = formats.map(f => ({
            url: f.url,
            quality: f.qualityLabel || 'unknown',
            container: f.container,
            hasAudio: f.hasAudio
        }));

        let audioFormats = ytdl.filterFormats(info.formats, 'audioonly');
        const audioOptions = audioFormats.map(f => ({
            url: f.url,
            quality: f.audioBitrate,
            container: f.container
        }));

        res.json({
            title: info.videoDetails.title,
            thumbnail: info.videoDetails.thumbnails.length ? info.videoDetails.thumbnails[0].url : '',
            formats: videoOptions,
            audio: audioOptions
        });

    } catch (error) {
        console.error('SERVER ERROR:', error);
        res.status(500).json({ error: 'Error interno al procesar video. ' + error.message });
    }
}

// Netlify Handler
module.exports.handler = serverless(app);

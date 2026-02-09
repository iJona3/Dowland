/*
 * Logic for Modern MediaDownloader
 * No backend required - uses Public APIs
 */

const form = document.getElementById('downloadForm');
const urlInput = document.getElementById('urlInput');
const submitBtn = document.getElementById('submitBtn');
const btnLoader = document.getElementById('btnLoader');
const btnText = document.querySelector('.btn-text');
const btnIcon = document.querySelector('.btn-icon');
const statusMessage = document.getElementById('statusMessage');
const msgText = document.getElementById('msgText');
const downloadContainer = document.getElementById('downloadContainer');
const finalDownloadBtn = document.getElementById('finalDownloadBtn');

// API Configuration
// We use a list of known public Cobalt instances. The script will try them if one fails.
const API_INSTANCES = [
    'https://api.cobalt.tools/api/json',
    'https://cobalt.steamodded.com/api/json',
    'https://api.wkr.fr/api/json'
];

// Helper to select radio value
function getFormat() {
    return document.querySelector('input[name="format"]:checked').value;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = urlInput.value.trim();
    const format = getFormat(); // 'video' or 'audio'

    if (!url) {
        showStatus('Por favor, ingresa una URL válida.', 'error');
        return;
    }

    // Basic URL validation
    if (!url.match(/^https?:\/\//)) {
        showStatus('La URL debe comenzar con http:// o https://', 'error');
        return;
    }

    resetUI();
    showLoading(true);
    showStatus('Conectando con el servidor de descargas...', 'info');

    try {
        const result = await fetchMedia(url, format);

        if (result && result.status === 'stream' || result.status === 'redirect' || result.status === 'picker') {
            // Success
            handleSuccess(result);
        } else if (result && result.status === 'error') {
            throw new Error(result.text || 'Error desconocido del servidor.');
        } else {
            throw new Error('Respuesta inesperada. Intenta de nuevo.');
        }

    } catch (error) {
        console.error(error);
        showStatus(`Error: ${error.message}`, 'error');
    } finally {
        showLoading(false);
    }
});

async function fetchMedia(url, format) {
    // Try instances sequentially
    for (const apiBase of API_INSTANCES) {
        try {
            console.log(`Trying API: ${apiBase}`);

            // Cobalt API Protocol
            // isAudioOnly: true if audio
            const isAudio = format === 'audio';

            const payload = {
                url: url,
                vQuality: '1080', // Default max
                filenamePattern: 'classic',
                isAudioOnly: isAudio,
                disableMetadata: true // Sometimes helps with CORS/speed
            };

            const response = await fetch(apiBase, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                // If 5xx or 4xx, try next instance
                continue;
            }

            const data = await response.json();
            return data; // Return first successful data

        } catch (e) {
            console.warn(`Instance ${apiBase} failed:`, e);
            // Continue to next instance
        }
    }

    throw new Error('Todos los servidores están ocupados. Intenta más tarde.');
}

function handleSuccess(data) {
    let downloadUrl = data.url;

    // Sometimes 'picker' type returns multiple, but usually for simple video it's 'stream' or 'redirect'
    if (data.picker) {
        // If picker, usually meant for UI, but here we take the first/best item
        downloadUrl = data.picker[0].url;
    }

    if (!downloadUrl) {
        showStatus('No se encontró enlace de descarga.', 'error');
        return;
    }

    // Update UI
    msgText.innerHTML = `¡Listo! Tu archivo está preparado.<br><span style="font-size:0.8em; opacity:0.8">Si la descarga no inicia, desactiva tu bloqueador de popups.</span>`;
    statusMessage.className = 'status-message success';
    statusMessage.classList.remove('hidden');

    finalDownloadBtn.href = downloadUrl;
    downloadContainer.classList.remove('hidden');

    // Auto-trigger? Browser might block it, better to let user click or try simple window.open
    // window.open(downloadUrl, '_blank'); 
}

function showLoading(isLoading) {
    if (isLoading) {
        btnLoader.style.display = 'block';
        btnText.style.display = 'none';
        btnIcon.style.display = 'none';
        submitBtn.disabled = true;
    } else {
        btnLoader.style.display = 'none';
        btnText.style.display = 'block';
        btnIcon.style.display = 'block';
        submitBtn.disabled = false;
    }
}

function resetUI() {
    statusMessage.classList.add('hidden');
    downloadContainer.classList.add('hidden');
    msgText.textContent = '';
}

function showStatus(message, type) {
    msgText.innerHTML = message;
    statusMessage.className = `status-message ${type}`;
    statusMessage.classList.remove('hidden');

    // If error, ensure download button is hidden
    if (type === 'error') {
        downloadContainer.classList.add('hidden');
    }
}

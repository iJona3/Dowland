/*
 * Logic for Netlify Functions (Internal)
 * Make sure to call /api/info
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

    if (!url.match(/^https?:\/\//)) {
        showStatus('La URL debe comenzar con http:// o https://', 'error');
        return;
    }

    resetUI();
    showLoading(true);
    showStatus('Conectando con el sistema interno...', 'info');

    try {
        // Updated API path: /api/info (redirected via netlify.toml)
        let apiUrl = `/api/info?url=${encodeURIComponent(url)}`;

        // If running locally without netlify dev, use full path?
        // But users on static server won't have functions unless on netlify.
        // Assume deployed or netlify dev.

        console.log(`Calling API: ${apiUrl}`);
        const response = await fetch(apiUrl);
        if (!response.ok) {
            let errorMsg = 'Error desconocido';
            try {
                const errorData = await response.json();
                errorMsg = errorData.error || errorMsg;
            } catch (e) {
                // Ignore json parse error
            }
            throw new Error(`Error ${response.status}: ${errorMsg}`);
        }

        const data = await response.json();
        handleSuccess(data, format);

    } catch (error) {
        console.error(error);
        showStatus(`Error: ${error.message}. Intenta recargar la página.`, 'error');
    } finally {
        showLoading(false);
    }
});


function handleSuccess(data, formatRequest) {
    // Check if formats exist
    if ((!data.formats || data.formats.length === 0) && (!data.audio || data.audio.length === 0)) {
        showStatus('No se encontraron formatos disponibles.', 'error');
        return;
    }

    let downloadUrl = '';
    const title = data.title || 'Video';

    if (formatRequest === 'video') {
        // Sort descending by quality (roughly)
        if (data.formats && data.formats.length > 0) {
            data.formats.sort((a, b) => {
                let qa = parseInt(a.quality) || 0;
                let qb = parseInt(b.quality) || 0;
                return qb - qa;
            });
            downloadUrl = data.formats[0].url;
        } else if (data.audio && data.audio.length > 0) {
            // Fallback to audio if video requested but not found? Rare.
            downloadUrl = data.audio[0].url;
        }
    } else {
        // Audio requested
        if (data.audio && data.audio.length > 0) {
            data.audio.sort((a, b) => (b.quality || 0) - (a.quality || 0));
            downloadUrl = data.audio[0].url;
        } else if (data.formats && data.formats.length > 0) {
            // Fallback to video
            downloadUrl = data.formats[0].url;
        }
    }

    if (!downloadUrl) {
        showStatus('No se encontró enlace directo.', 'error');
        return;
    }

    msgText.innerHTML = `<strong>${title}</strong><br>¡Enlace generado exitosamente!`;
    statusMessage.className = 'status-message success';
    statusMessage.classList.remove('hidden');

    finalDownloadBtn.href = downloadUrl;
    finalDownloadBtn.setAttribute('download', `${title}.${formatRequest === 'audio' ? 'mp3' : 'mp4'}`);

    downloadContainer.classList.remove('hidden');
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

    if (type === 'error') {
        downloadContainer.classList.add('hidden');
    }
}

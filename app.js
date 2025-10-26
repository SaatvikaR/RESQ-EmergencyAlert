// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    // DOM elements
    const helpBtn = document.getElementById('helpBtn');
    const status = document.getElementById('status');
    const locText = document.getElementById('loc');
    const phoneInput = document.getElementById('phone');

    // Update status text
    function setStatus(msg) {
        status.textContent = 'Status: ' + msg;
    }

    // Get location (returns Promise)
    function getLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                return reject(new Error('Geolocation not supported by your browser'));
            }
            
            navigator.geolocation.getCurrentPosition(
                pos => {
                    resolve({
                        lat: pos.coords.latitude,
                        lon: pos.coords.longitude
                    });
                },
                err => {
                    let errorMsg = 'Unable to get location';
                    switch(err.code) {
                        case err.PERMISSION_DENIED:
                            errorMsg = 'Location permission denied';
                            break;
                        case err.POSITION_UNAVAILABLE:
                            errorMsg = 'Location unavailable';
                            break;
                        case err.TIMEOUT:
                            errorMsg = 'Location request timed out';
                            break;
                    }
                    reject(new Error(errorMsg));
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                }
            );
        });
    }
// Build Google Maps link
    function mapsLink(lat, lon) {
        return `https://maps.google.com/?q=${lat},${lon}`;
    }

    // Open SMS app
    function openSmsApp(phone, message) {
        const cleanPhone = phone.replace(/[^\d+]/g, '');
        if (!cleanPhone) {
            throw new Error('Please enter a valid phone number');
        }
        
        // For iOS and Android compatibility
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
        const separator = isIOS ? '&' : '?';
        const smsUrl = `sms:${cleanPhone}${separator}body=${encodeURIComponent(message)}`;
        
        window.location.href = smsUrl;
    }

    // Main emergency alert function
    async function triggerAlert() {
        try {
            helpBtn.disabled = true;
            setStatus('Getting your location...');
            locText.textContent = '';
// Get location
            const { lat, lon } = await getLocation();
            
            // Display location
            locText.textContent = `📍 ${lat.toFixed(6)}, ${lon.toFixed(6)}`;
            
            // Prepare message
            const mapUrl = mapsLink(lat, lon);
            const message = `🚨 EMERGENCY! I need help. My location: ${mapUrl}`;
            
            // Get phone number
            const phone = phoneInput.value.trim();
            
            // Open SMS app
            setStatus('Opening SMS app...');
            openSmsApp(phone, message);
            
            setTimeout(() => {
                setStatus('SMS ready - please tap SEND');
            }, 500);
            
        } catch (err) {
            console.error('Error:', err);
            setStatus('Error: ' + err.message);
            alert('⚠ ' + err.message);
        } finally {
            helpBtn.disabled = false;
        }
    }

    // Button click handler
    helpBtn.addEventListener('click', triggerAlert);
    
    // Allow Enter key on phone input
    phoneInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            triggerAlert();
        }
    });

    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/service-worker.js')
            .then(() => console.log('Service Worker registered'))
            .catch(err => console.warn('SW registration failed', err));
    }

    console.log('Emergency Alert App loaded successfully');
});


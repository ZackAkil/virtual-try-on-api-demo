document.addEventListener('DOMContentLoaded', () => {
    const tryOnBtn = document.getElementById('try-on-btn');
    const display = document.getElementById('message-display');
    const productImage = document.querySelector('.product-image');
    
    // Camera elements
    const cameraContainer = document.getElementById('camera-container'); 
    const cameraFeed = document.getElementById('camera-feed');
    const captureBtn = document.getElementById('capture-btn');
    const closeCameraBtn = document.getElementById('close-camera-btn');
    const canvas = document.getElementById('capture-canvas');

    // Virtual Try-On Logic
    let stream = null;

    tryOnBtn.addEventListener('click', async () => {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true });
            cameraFeed.srcObject = stream;
            cameraFeed.play();
            
            // Wait for the video to actually start playing to avoid UI stutter during hardware init
            cameraFeed.onplaying = () => {
                cameraContainer.classList.remove('hidden'); 
                
                // Force layout update (reflow)
                void cameraContainer.offsetWidth; 
                
                cameraContainer.classList.add('expanded');
                tryOnBtn.classList.add('hidden'); 
            };
        } catch (err) {
            console.error("Error accessing camera: ", err);
            alert("Could not access camera. Please allow camera permissions.");
        }
    });

    closeCameraBtn.addEventListener('click', stopCamera);

    function stopCamera() {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        cameraContainer.classList.remove('expanded');
        
        // Wait for transition to finish before hiding
        setTimeout(() => {
            cameraContainer.classList.add('hidden');
        }, 600);
        
        tryOnBtn.classList.remove('hidden'); 
    }

    captureBtn.addEventListener('click', async () => {
        // Capture frame
        canvas.width = cameraFeed.videoWidth;
        canvas.height = cameraFeed.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(cameraFeed, 0, 0, canvas.width, canvas.height);
        
        const personImageBase64 = canvas.toDataURL('image/png');
        stopCamera(); // Stop camera after capture
        
        tryOnBtn.disabled = true; // Disable button while generating
        display.textContent = "Generating try-on...";
        
        // Loading state
        display.textContent = "Generating try-on...";
        display.classList.add('loading');
        
        const container = document.getElementById('product-images');
        
        try {
            // Send to backend - Product image is now handled on the server
            fetch('/try-on', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    person_image: personImageBase64
                })
            })
            .then(res => res.json())
            .then(data => {
                display.classList.remove('loading');

                if (data.generated_image) {
                    display.textContent = "Try-on generated!";
                    
                    // Check for existing result
                    let resultImg = container.querySelector('.generated-result');
                    
                    if (!resultImg) {
                        // Create new if doesn't exist
                        resultImg = document.createElement('img');
                        resultImg.classList.add('product-image', 'generated-result', 'expandable');
                        container.appendChild(resultImg);
                    } else {
                        // If replacing, maybe collapse first? Or just swap src?
                        resultImg.classList.remove('expanded');
                    }
                    
                    // Update source
                    resultImg.src = data.generated_image;
                    resultImg.alt = "Virtual Try-On Result";
                    
                    // Trigger expansion
                    requestAnimationFrame(() => {
                        void resultImg.offsetWidth; // Force reflow
                        resultImg.classList.add('expanded');
                        resultImg.scrollIntoView({ behavior: 'smooth' });
                    });

                    tryOnBtn.disabled = false;
                    
                } else if (data.error) {
                    display.textContent = "Error: " + data.error;
                    tryOnBtn.disabled = false; 
                }
            })
            .catch(err => {
                display.classList.remove('loading');
                console.error("Error generating try-on:", err);
                display.textContent = "Error generating try-on.";
                tryOnBtn.disabled = false; 
            });
            
        } catch (error) {
            display.classList.remove('loading');
            console.error("Error preparing try-on:", error);
            display.textContent = "Error preparing try-on.";
            tryOnBtn.disabled = false;
        }
    });
});

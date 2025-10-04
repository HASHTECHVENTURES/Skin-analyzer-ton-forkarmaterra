class SkinAnalyzer {
    constructor() {
        this.faceMesh = null;
        this.camera = null;
        this.isRunning = false;
        this.capturedImage = null;
        this.analysisResults = null;
        this.processingStartTime = 0;
        
        this.initializeElements();
        this.setupEventListeners();
        this.initializeMediaPipe();
    }

    initializeElements() {
        this.video = document.getElementById('video');
        this.liveCanvas = document.getElementById('liveCanvas');
        this.liveCtx = this.liveCanvas.getContext('2d');
        this.status = document.getElementById('status');
        
        // Control elements
        this.startBtn = document.getElementById('startCamera');
        this.stopBtn = document.getElementById('stopCamera');
        this.captureBtn = document.getElementById('capturePhoto');
        this.clearBtn = document.getElementById('clearResults');
        
        // Result elements
        this.originalImageDiv = document.getElementById('originalImage');
        this.analyzedImageDiv = document.getElementById('analyzedImage');
        this.faceCount = document.getElementById('faceCount');
        this.darkCircleCount = document.getElementById('darkCircleCount');
        this.confidence = document.getElementById('confidence');
        this.processingTime = document.getElementById('processingTime');
        
        // Export elements
        this.exportBtn = document.getElementById('exportResults');
        this.downloadOriginalBtn = document.getElementById('downloadOriginal');
        this.downloadAnalyzedBtn = document.getElementById('downloadAnalyzed');
    }

    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.startCamera());
        this.stopBtn.addEventListener('click', () => this.stopCamera());
        this.captureBtn.addEventListener('click', () => this.captureAndAnalyze());
        this.clearBtn.addEventListener('click', () => this.clearResults());
        this.exportBtn.addEventListener('click', () => this.exportResults());
        this.downloadOriginalBtn.addEventListener('click', () => this.downloadOriginal());
        this.downloadAnalyzedBtn.addEventListener('click', () => this.downloadAnalyzed());
    }

    async initializeMediaPipe() {
        try {
            this.faceMesh = new FaceMesh({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
                }
            });

            this.faceMesh.setOptions({
                maxNumFaces: 1,
                refineLandmarks: true,
                minDetectionConfidence: 0.7,
                minTrackingConfidence: 0.7
            });

            this.faceMesh.onResults((results) => this.onResults(results));
            this.updateStatus('MediaPipe initialized successfully');
        } catch (error) {
            console.error('Error initializing MediaPipe:', error);
            this.updateStatus('Error initializing MediaPipe');
        }
    }

    async startCamera() {
        try {
            this.updateStatus('Starting camera...');
            
            this.camera = new Camera(this.video, {
                onFrame: async () => {
                    if (this.faceMesh && this.isRunning) {
                        // Set canvas size to match video
                        this.liveCanvas.width = this.video.videoWidth;
                        this.liveCanvas.height = this.video.videoHeight;
                        await this.faceMesh.send({ image: this.video });
                    }
                },
                width: 640,
                height: 480
            });

            await this.camera.start();
            this.isRunning = true;
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
            this.captureBtn.disabled = false;
            this.video.style.display = 'block';
            this.updateStatus('Camera started - Position your face for analysis');
        } catch (error) {
            console.error('Error starting camera:', error);
            this.updateStatus('Error starting camera. Please check permissions.');
        }
    }

    stopCamera() {
        if (this.camera) {
            this.camera.stop();
            this.camera = null;
        }
        this.isRunning = false;
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        this.captureBtn.disabled = true;
        this.video.style.display = 'none';
        this.clearLiveCanvas();
        this.updateStatus('Camera stopped');
    }

    onResults(results) {
        // Clear canvas and draw the video frame first
        this.liveCtx.clearRect(0, 0, this.liveCanvas.width, this.liveCanvas.height);
        
        // Draw the video frame as background
        if (this.video.videoWidth > 0 && this.video.videoHeight > 0) {
            this.liveCtx.drawImage(this.video, 0, 0, this.liveCanvas.width, this.liveCanvas.height);
        }
        
        if (results.multiFaceLandmarks) {
            // Store the first face landmarks for later use in analysis
            this.lastFaceLandmarks = results.multiFaceLandmarks[0];
            
            // Hide face guide when face is detected
            const faceGuide = document.querySelector('.face-guide-overlay');
            if (faceGuide) {
                faceGuide.style.display = 'none';
            }
            
            this.faceCount.textContent = results.multiFaceLandmarks.length;
            
            // Draw face mesh overlay
            results.multiFaceLandmarks.forEach((landmarks, index) => {
                this.drawFaceMesh(landmarks, index);
            });
            
            // Update info panel
            const totalLandmarks = results.multiFaceLandmarks.length * 468;
            const avgConfidence = Math.round((results.multiFaceLandmarks.length / 2) * 100);
            this.confidence.textContent = avgConfidence + '%';
            
            // Check face positioning quality
            const faceQuality = this.checkFacePositioning(results.multiFaceLandmarks[0]);
            if (faceQuality.isGood) {
                this.updateStatus('✅ Perfect! Face positioned correctly - Ready to capture');
            } else {
                this.updateStatus(`⚠️ Face detected but ${faceQuality.message} - Adjust position for better results`);
            }
        } else {
            // Show face guide when no face is detected
            const faceGuide = document.querySelector('.face-guide-overlay');
            if (faceGuide) {
                faceGuide.style.display = 'flex';
            }
            
            this.faceCount.textContent = '0';
            this.confidence.textContent = '0%';
            this.updateStatus('👤 Position your face in the green circle');
        }
    }

    checkFacePositioning(landmarks) {
        // Check if landmarks array exists and has enough points
        if (!landmarks || landmarks.length < 468) {
            return { isGood: false, message: "face not fully detected" };
        }
        
        // Get key facial landmarks - MediaPipe face mesh has 468 landmarks
        const leftEye = landmarks[33];    // Left eye corner
        const rightEye = landmarks[362];  // Right eye corner
        const nose = landmarks[1];        // Nose tip
        const leftMouth = landmarks[61];  // Left mouth corner
        const rightMouth = landmarks[291]; // Right mouth corner
        
        // Check if all required landmarks exist
        if (!leftEye || !rightEye || !nose || !leftMouth || !rightMouth) {
            return { isGood: false, message: "face landmarks incomplete" };
        }
        
        // Calculate face dimensions and position
        const faceWidth = Math.abs(rightEye.x - leftEye.x);
        const faceHeight = Math.abs(leftMouth.y - leftEye.y);
        const faceCenterX = (leftEye.x + rightEye.x) / 2;
        const faceCenterY = (leftEye.y + leftMouth.y) / 2;
        
        // Check if face is centered (within 20% of center)
        const isCentered = Math.abs(faceCenterX - 0.5) < 0.2 && Math.abs(faceCenterY - 0.5) < 0.2;
        
        // Check if face is large enough (at least 20% of frame)
        const isLargeEnough = faceWidth > 0.2 && faceHeight > 0.2;
        
        // Check if face is not too close (not more than 60% of frame)
        const isNotTooClose = faceWidth < 0.6 && faceHeight < 0.6;
        
        // Check if face is roughly square (not too stretched)
        const aspectRatio = faceWidth / faceHeight;
        const isGoodAspect = aspectRatio > 0.7 && aspectRatio < 1.4;
        
        if (!isCentered) {
            return { isGood: false, message: "move face to center" };
        } else if (!isLargeEnough) {
            return { isGood: false, message: "move closer to camera" };
        } else if (!isNotTooClose) {
            return { isGood: false, message: "move back from camera" };
        } else if (!isGoodAspect) {
            return { isGood: false, message: "face is tilted - look straight at camera" };
        } else {
            return { isGood: true, message: "perfect positioning" };
        }
    }

    drawDarkCircleOverlay(ctx, x, y, width, height, circle, index) {
        // Create a pulsing colored overlay
        const pulse = Math.sin(Date.now() * 0.005 + index) * 0.3 + 0.7;
        
        // Color based on severity
        let color = '#FF00FF'; // Default magenta
        if (circle.severity === 'mild') color = '#00FF00'; // Green
        else if (circle.severity === 'moderate') color = '#FFA500'; // Orange
        else if (circle.severity === 'severe') color = '#FF0000'; // Red
        
        // Semi-transparent colored overlay
        const rgb = color === '#FF00FF' ? '255, 0, 255' : 
                   color === '#00FF00' ? '0, 255, 0' : 
                   color === '#FFA500' ? '255, 165, 0' : '255, 0, 0';
        ctx.fillStyle = `rgba(${rgb}, ${0.4 * pulse})`;
        ctx.fillRect(x, y, width, height);
        
        // Bright border
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, width, height);
        
        // Label with confidence and severity
        ctx.fillStyle = color;
        ctx.font = 'bold 14px Arial';
        ctx.fillText(`${circle.side.toUpperCase()} ${circle.severity.toUpperCase()}`, x, y - 10);
        
        // Confidence percentage
        ctx.font = '12px Arial';
        ctx.fillText(`${Math.round(circle.confidence * 100)}%`, x, y + height + 15);
    }

    drawFaceMesh(landmarks, faceIndex) {
        // Set drawing styles for face mesh
        this.liveCtx.strokeStyle = '#00FF00'; // Bright green lines
        this.liveCtx.fillStyle = '#FF0000';   // Bright red dots
        this.liveCtx.lineWidth = 2;
        this.liveCtx.globalAlpha = 0.8;

        // Draw face mesh connections
        this.drawFaceMeshConnections(landmarks);

        // Draw individual landmarks
        this.drawIndividualLandmarks(landmarks, 2);
        
        // Reset alpha
        this.liveCtx.globalAlpha = 1.0;
    }

    drawFaceMeshConnections(landmarks) {
        // Key face mesh connections for better visibility
        const connections = [
            // Face outline
            [10, 338], [338, 297], [297, 332], [332, 284], [284, 251], [251, 389], [389, 356], [356, 454], [454, 323], [323, 361], [361, 288], [288, 397], [397, 365], [365, 379], [379, 378], [378, 400], [400, 377], [377, 152], [152, 148], [148, 176], [176, 149], [149, 150], [150, 136], [136, 172], [172, 58], [58, 132], [132, 93], [93, 234], [234, 127], [127, 162], [162, 21], [21, 54], [54, 103], [103, 67], [67, 109], [109, 10],
            
            // Left eyebrow
            [70, 63], [63, 105], [105, 66], [66, 107], [107, 55], [55, 65], [65, 52], [52, 53], [53, 46], [46, 70],
            
            // Right eyebrow  
            [296, 334], [334, 293], [293, 300], [300, 276], [276, 283], [283, 282], [282, 295], [295, 285], [285, 336], [336, 296],
            
            // Left eye
            [33, 7], [7, 163], [163, 144], [144, 145], [145, 153], [153, 154], [154, 155], [155, 133], [133, 173], [173, 157], [157, 158], [158, 159], [159, 160], [160, 161], [161, 246], [246, 33],
            
            // Right eye
            [362, 382], [382, 381], [381, 380], [380, 374], [374, 373], [373, 390], [390, 249], [249, 263], [263, 466], [466, 388], [388, 387], [387, 386], [386, 385], [385, 384], [384, 398], [398, 362],
            
            // Nose
            [1, 2], [2, 5], [5, 4], [4, 6], [6, 19], [19, 20], [20, 94], [94, 125], [125, 141], [141, 235], [235, 236], [236, 3], [3, 51], [51, 48], [48, 115], [115, 131], [131, 134], [134, 102], [102, 49], [49, 1],
            
            // Mouth
            [61, 84], [84, 17], [17, 314], [314, 405], [405, 320], [320, 307], [307, 375], [375, 321], [321, 308], [308, 324], [324, 318], [318, 61]
        ];

        this.liveCtx.beginPath();
        connections.forEach(([start, end]) => {
            if (landmarks[start] && landmarks[end]) {
                const startX = landmarks[start].x * this.liveCanvas.width;
                const startY = landmarks[start].y * this.liveCanvas.height;
                const endX = landmarks[end].x * this.liveCanvas.width;
                const endY = landmarks[end].y * this.liveCanvas.height;
                
                this.liveCtx.moveTo(startX, startY);
                this.liveCtx.lineTo(endX, endY);
            }
        });
        this.liveCtx.stroke();
    }

    drawIndividualLandmarks(landmarks, size) {
        landmarks.forEach(landmark => {
            const x = landmark.x * this.liveCanvas.width;
            const y = landmark.y * this.liveCanvas.height;
            
            this.liveCtx.beginPath();
            this.liveCtx.arc(x, y, size, 0, 2 * Math.PI);
            this.liveCtx.fill();
        });
    }

    async captureAndAnalyze() {
        try {
            this.processingStartTime = Date.now();
            this.updateStatus('Capturing photo with face mesh...');
            
            // Create a temporary canvas to capture the video frame with mesh
            const tempCanvas = document.createElement('canvas');
            const tempCtx = tempCanvas.getContext('2d');
            tempCanvas.width = this.video.videoWidth;
            tempCanvas.height = this.video.videoHeight;
            
            // Draw the video frame
            tempCtx.drawImage(this.video, 0, 0);
            
            // Draw face mesh on the captured image
            if (this.faceMesh) {
                // We need to get the current landmarks and draw them
                // For now, we'll capture the current canvas state
                tempCtx.drawImage(this.liveCanvas, 0, 0);
            }
            
            // Convert to blob
            const blob = await new Promise(resolve => {
                tempCanvas.toBlob(resolve, 'image/jpeg', 0.9);
            });
            
            // Store captured image
            this.capturedImage = blob;
            
            // Display original image
            this.displayOriginalImage(blob);
            
            this.updateStatus('Analyzing with Gemini AI...');
            
            // Send to Gemini for analysis
            await this.analyzeWithGemini(blob);
            
        } catch (error) {
            console.error('Error capturing and analyzing:', error);
            this.updateStatus('Error during capture and analysis');
        }
    }

    displayOriginalImage(blob) {
        const img = new Image();
        img.onload = () => {
            this.originalImageDiv.innerHTML = '';
            this.originalImageDiv.appendChild(img);
        };
        img.src = URL.createObjectURL(blob);
    }

    async analyzeWithGemini(imageBlob) {
        try {
            // Convert blob to base64
            const base64 = await this.blobToBase64(imageBlob);
            
            const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=AIzaSyDtH388t4dWVCP7lKISjJr4ZGRnLGDAfhU', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: "You are a professional dermatologist analyzing a face image for dark circles. Look at the image and identify if there are any dark circles under the eyes. Dark circles appear as darker areas of skin, usually under the eyes. Return ONLY a valid JSON array with no markdown formatting. Each dark circle should be an object with these exact properties: {\"side\": \"left\" or \"right\", \"confidence\": 0.0-1.0, \"severity\": \"mild\", \"moderate\", or \"severe\"}. For example: [{\"side\": \"left\", \"confidence\": 0.8, \"severity\": \"moderate\"}, {\"side\": \"right\", \"confidence\": 0.7, \"severity\": \"mild\"}]. If no dark circles are found, return an empty array []. Do not use markdown code blocks or any other formatting."
                        }, {
                            inline_data: {
                                mime_type: "image/jpeg",
                                data: base64.split(',')[1] // Remove data:image/jpeg;base64, prefix
                            }
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.1,
                        topK: 32,
                        topP: 1,
                        maxOutputTokens: 1024,
                    }
                })
            });

            const result = await response.json();
            console.log('Gemini response:', result);
            
            if (result.candidates && result.candidates[0] && result.candidates[0].content) {
                const analysisText = result.candidates[0].content.parts[0].text;
                this.updateStatus('Processing Gemini analysis results...');
                
                // Parse the JSON response
                try {
                    let jsonText = analysisText;
                    
                    // Remove markdown code blocks if present
                    if (jsonText.includes('```json')) {
                        jsonText = jsonText.replace(/```json\s*/, '').replace(/```\s*$/, '');
                    } else if (jsonText.includes('```')) {
                        jsonText = jsonText.replace(/```\s*/, '').replace(/```\s*$/, '');
                    }
                    
                    // Clean up any extra whitespace
                    jsonText = jsonText.trim();
                    
                    console.log('Cleaned JSON text:', jsonText);
                    
                    const darkCircles = JSON.parse(jsonText);
                    console.log('Parsed dark circles:', darkCircles);
                    this.analysisResults = darkCircles;
                    
                    // Update analysis info
                    this.darkCircleCount.textContent = darkCircles.length;
                    const processingTime = Date.now() - this.processingStartTime;
                    this.processingTime.textContent = processingTime + 'ms';
                    
                    if (darkCircles.length > 0) {
                        this.updateStatus(`Analysis complete! Found ${darkCircles.length} dark circle(s)`);
                        await this.displayAnalyzedImage(darkCircles);
                    } else {
                        this.updateStatus('Analysis complete! No dark circles detected');
                        this.analyzedImageDiv.innerHTML = '<p>No dark circles detected in the analysis</p>';
                    }
                    
                    // Enable export buttons
                    this.exportBtn.disabled = false;
                    this.downloadOriginalBtn.disabled = false;
                    this.downloadAnalyzedBtn.disabled = false;
                    this.clearBtn.disabled = false;
                    
                } catch (parseError) {
                    console.error('Error parsing Gemini response:', parseError);
                    this.updateStatus('Error parsing analysis results');
                }
            } else {
                this.updateStatus('No analysis results received from Gemini');
            }
            
        } catch (error) {
            console.error('Error analyzing with Gemini:', error);
            this.updateStatus('Error analyzing with Gemini API');
        }
    }

    async displayAnalyzedImage(darkCircles) {
        try {
            // Create image from captured blob
            const img = new Image();
            img.onload = () => {
                // Create canvas for analyzed image
                const analyzedCanvas = document.createElement('canvas');
                const analyzedCtx = analyzedCanvas.getContext('2d');
                analyzedCanvas.width = img.width;
                analyzedCanvas.height = img.height;
                
                // Draw the original image
                analyzedCtx.drawImage(img, 0, 0);
                
                // Color each dark circle using MediaPipe landmarks for positioning
                darkCircles.forEach((circle, index) => {
                    // Check if we have valid landmarks
                    if (!this.lastFaceLandmarks || this.lastFaceLandmarks.length < 468) {
                        console.warn('No valid face landmarks available for positioning');
                        return;
                    }
                    
                    // Use MediaPipe face landmarks to position dark circles under the eyes
                    // Landmark 145: left eye bottom, Landmark 374: right eye bottom
                    const leftEyeBottom = this.lastFaceLandmarks[145];
                    const rightEyeBottom = this.lastFaceLandmarks[374];
                    
                    let eyeLandmark;
                    if (circle.side === 'left') {
                        eyeLandmark = leftEyeBottom;
                    } else if (circle.side === 'right') {
                        eyeLandmark = rightEyeBottom;
                    } else {
                        // Fallback to center if side not specified
                        eyeLandmark = leftEyeBottom;
                    }
                    
                    if (eyeLandmark && eyeLandmark.x !== undefined && eyeLandmark.y !== undefined) {
                        // Position dark circle below the eye landmark
                        const centerX = eyeLandmark.x * analyzedCanvas.width;
                        const centerY = eyeLandmark.y * analyzedCanvas.height + 30; // 30 pixels below eye
                        
                        const width = 80; // Fixed width
                        const height = 25; // Fixed height
                        
                        // Position the rectangle so the center point is actually in the center
                        const x = centerX - (width / 2);
                        const y = centerY - (height / 2);
                        
                        console.log(`Dark Circle ${index + 1} (${circle.side}): eye(${eyeLandmark.x}, ${eyeLandmark.y}), position(${x}, ${y}), confidence: ${circle.confidence}`);
                        
                        this.drawDarkCircleOverlay(analyzedCtx, x, y, width, height, circle, index);
                    } else {
                        // Fallback positioning if landmarks are not available
                        console.warn(`Using fallback positioning for ${circle.side} dark circle`);
                        const fallbackX = circle.side === 'left' ? analyzedCanvas.width * 0.25 : analyzedCanvas.width * 0.75;
                        const fallbackY = analyzedCanvas.height * 0.4;
                        const width = 80;
                        const height = 25;
                        const x = fallbackX - (width / 2);
                        const y = fallbackY - (height / 2);
                        
                        this.drawDarkCircleOverlay(analyzedCtx, x, y, width, height, circle, index);
                    }
                });
                
                // Display the analyzed image
                this.analyzedImageDiv.innerHTML = '';
                this.analyzedImageDiv.appendChild(analyzedCanvas);
                
                // Store the analyzed canvas for export
                this.analyzedCanvas = analyzedCanvas;
            };
            
            img.src = URL.createObjectURL(this.capturedImage);
            
        } catch (error) {
            console.error('Error displaying analyzed image:', error);
            this.updateStatus('Error displaying analyzed image');
        }
    }

    clearResults() {
        this.originalImageDiv.innerHTML = '<p>Original captured image will appear here</p>';
        this.analyzedImageDiv.innerHTML = '<p>AI analyzed image with colored dark circles will appear here</p>';
        this.darkCircleCount.textContent = '0';
        this.processingTime.textContent = '0ms';
        this.exportBtn.disabled = true;
        this.downloadOriginalBtn.disabled = true;
        this.downloadAnalyzedBtn.disabled = true;
        this.clearBtn.disabled = true;
        this.capturedImage = null;
        this.analysisResults = null;
        this.updateStatus('Results cleared');
    }

    exportResults() {
        // Create a comprehensive report
        const report = {
            timestamp: new Date().toISOString(),
            facesDetected: parseInt(this.faceCount.textContent),
            darkCirclesFound: parseInt(this.darkCircleCount.textContent),
            analysisConfidence: this.confidence.textContent,
            processingTime: this.processingTime.textContent,
            darkCircles: this.analysisResults || []
        };
        
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `skin-analysis-report-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.updateStatus('Analysis report exported');
    }

    downloadOriginal() {
        if (this.capturedImage) {
            const url = URL.createObjectURL(this.capturedImage);
            const a = document.createElement('a');
            a.href = url;
            a.download = `original-face-mesh-${Date.now()}.jpg`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            this.updateStatus('Original image downloaded');
        }
    }

    downloadAnalyzed() {
        if (this.analyzedCanvas) {
            this.analyzedCanvas.toBlob((blob) => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `analyzed-dark-circles-${Date.now()}.jpg`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                this.updateStatus('Analyzed image downloaded');
            }, 'image/jpeg', 0.9);
        }
    }

    clearLiveCanvas() {
        this.liveCtx.clearRect(0, 0, this.liveCanvas.width, this.liveCanvas.height);
    }

    blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    updateStatus(message) {
        this.status.textContent = message;
        console.log('Status:', message);
    }
}

// Initialize the skin analyzer when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SkinAnalyzer();
});
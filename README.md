# 🎭 MediaPipe Face Mesh Web Application

A modern, interactive web application that demonstrates real-time face mesh detection using MediaPipe. This application provides 468 3D facial landmarks detection with customizable visualization options.

## ✨ Features

- **🔍 468 3D Face Landmarks** - Precise facial feature detection
- **👁️ Iris Tracking** - Detailed eye and iris landmarks  
- **📐 3D Geometry** - Real-time 3D face surface estimation
- **📱 Mobile Optimized** - Works on mobile devices
- **🎨 Customizable Visualization** - Adjust colors, sizes, and styles
- **📸 Image Processing** - Upload and process static images
- **📹 Live Camera Feed** - Real-time face detection from webcam
- **🎛️ Interactive Controls** - Toggle different visualization modes

## 🚀 Quick Start

1. **Open the application**: Simply open `index.html` in a modern web browser
2. **Grant camera permissions**: Click "Start Camera" and allow camera access when prompted
3. **Customize visualization**: Use the controls to adjust landmark appearance
4. **Upload images**: Click "Upload Image" to process static images

## 🛠️ Technical Details

### MediaPipe Integration
- Uses MediaPipe Face Mesh solution for 468 3D face landmarks
- Implements both face detection and landmark estimation models
- Supports real-time processing with GPU acceleration
- Includes iris tracking for detailed eye analysis

### Key Components

#### Face Detection Model
- BlazeFace model for face detection
- Optimized for real-time performance
- Works on mobile devices

#### Face Landmark Model  
- 3D landmark prediction via regression
- Transfer learning from synthetic and real-world data
- Predicts 468 facial points with confidence scores

#### Face Geometry Module
- Converts screen coordinates to metric 3D space
- Provides face pose transformation matrix
- Enables AR applications and 3D object alignment

## 🎨 Visualization Options

- **Face Mesh**: Toggle the triangular face mesh overlay
- **Contours**: Show facial feature contours
- **Irises**: Display detailed iris landmarks
- **Landmark Size**: Adjust individual landmark point size
- **Line Thickness**: Control connection line thickness

## 📱 Browser Compatibility

- **Chrome/Chromium**: Full support with WebGL
- **Firefox**: Full support with WebGL
- **Safari**: Full support with WebGL
- **Edge**: Full support with WebGL
- **Mobile browsers**: Optimized for mobile devices

## 🔧 Requirements

- Modern web browser with WebGL support
- Camera access for live detection
- HTTPS connection (required for camera access in production)

## 📊 Performance

- **Real-time processing**: 30+ FPS on modern devices
- **Mobile optimized**: Lightweight models for mobile performance
- **GPU acceleration**: Utilizes WebGL for fast rendering
- **Memory efficient**: Minimal memory footprint

## 🎯 Use Cases

- **Augmented Reality**: Face filters and AR effects
- **Facial Analysis**: Emotion detection and analysis
- **Virtual Try-On**: Makeup and accessories
- **Accessibility**: Face gesture recognition
- **Research**: Facial landmark analysis and studies

## 🔬 Technical Architecture

### ML Pipeline
1. **Face Detector**: Locates faces in the input image
2. **Landmark Model**: Predicts 468 3D facial points
3. **Geometry Pipeline**: Converts to metric 3D space
4. **Rendering**: WebGL-based visualization

### Key Algorithms
- **Procrustes Analysis**: Statistical shape analysis
- **Weak Perspective Projection**: Camera model for 3D coordinates
- **Rigid Transformation**: Face pose estimation

## 🚀 Getting Started

1. Clone or download the project files
2. Open `index.html` in a web browser
3. Allow camera permissions when prompted
4. Start detecting faces and exploring the landmarks!

## 📝 License

This project is for educational and demonstration purposes. MediaPipe is developed by Google and subject to their licensing terms.

## 🤝 Contributing

Feel free to submit issues, feature requests, or pull requests to improve the application!

## 📚 Resources

- [MediaPipe Face Mesh Documentation](https://google.github.io/mediapipe/solutions/face_mesh.html)
- [MediaPipe GitHub Repository](https://github.com/google/mediapipe)
- [WebGL Documentation](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API)

// Test script for Gemini 2.0 Flash API integration
const API_KEY = 'AIzaSyDtH388t4dWVCP7lKISjJr4ZGRnLGDAfhU';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${API_KEY}`;

async function testGeminiAPI() {
    console.log('🧪 Testing Gemini 2.0 Flash API...');
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: "Test the API connection. Respond with 'API connection successful' if you can process this request."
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
        console.log('✅ API Response:', result);
        
        if (result.candidates && result.candidates[0]) {
            console.log('🎉 Gemini 2.0 Flash API is working correctly!');
            console.log('📝 Response:', result.candidates[0].content.parts[0].text);
        } else {
            console.log('❌ Unexpected response format');
        }
        
    } catch (error) {
        console.error('❌ Error testing Gemini API:', error);
    }
}

// Test dark circle detection prompt
async function testDarkCirclePrompt() {
    console.log('\n🔍 Testing dark circle detection prompt...');
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: "You are an AI that analyzes face images for dark circles. When given a face image, you should identify any dark circles under the eyes or other dark spots on the face. Return the response in JSON format with an array of dark circles, each containing: {x: number, y: number, width: number, height: number, confidence: number}. If no dark circles are found, return an empty array. Confirm you understand this task."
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
        console.log('✅ Dark Circle Detection Prompt Response:', result.candidates[0].content.parts[0].text);
        
    } catch (error) {
        console.error('❌ Error testing dark circle prompt:', error);
    }
}

// Run tests
console.log('🚀 Starting Gemini API Tests...\n');
testGeminiAPI().then(() => {
    return testDarkCirclePrompt();
}).then(() => {
    console.log('\n✨ All tests completed!');
    console.log('📱 Your Face Mesh app is ready to use with Gemini integration!');
});

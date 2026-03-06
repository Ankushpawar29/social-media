import { useState, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';
import './App.css';

// Connect to backend Socket
const socket = io.connect("http://localhost:5000");

function App() {
  // State for Real-time
  const [notification, setNotification] = useState("");
  const [notificationsList, setNotificationsList] = useState([]);

  // State for File Upload
  const [file, setFile] = useState(null);
  const [mediaUrl, setMediaUrl] = useState("");

  useEffect(() => {
    // Listen for incoming notifications from server
    socket.on("receive_notification", (data) => {
      setNotificationsList((list) => [...list, data.message]);
      alert(`New Notification: ${data.message}`);
    });
  }, []);

  // --- Handle Real-time Notification ---
  const sendNotification = () => {
    socket.emit("send_notification", { message: notification });
    setNotificationsList((list) => [...list, `You: ${notification}`]);
    setNotification("");
  };

  // --- Handle Cloudinary Upload ---
  const handleUpload = async () => {
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post("http://localhost:5000/api/upload", formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMediaUrl(res.data.url);
      alert("Upload Successful!");
    } catch (err) {
      console.error(err);
      alert("Upload Failed");
    }
  };

  return (
    <div className="App" style={{ padding: '20px' }}>
      <h1>Internship Project: Social Media Platform</h1>

      {/* SECTION 1: Real-time Socket.io */}
      <div style={{ border: '1px solid #ddd', padding: '20px', marginBottom: '20px' }}>
        <h2>1. Real-Time Notifications (Socket.io)</h2>
        <input 
          type="text" 
          placeholder="Type a notification..." 
          value={notification}
          onChange={(e) => setNotification(e.target.value)}
        />
        <button onClick={sendNotification}>Send Notification</button>
        
        <h3>Recent Activity:</h3>
        <ul>
          {notificationsList.map((note, index) => (
            <li key={index}>{note}</li>
          ))}
        </ul>
      </div>

      {/* SECTION 2: Cloudinary Upload */}
      <div style={{ border: '1px solid #ddd', padding: '20px' }}>
        <h2>2. File Upload (Cloudinary)</h2>
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <button onClick={handleUpload}>Upload to Cloud</button>

        {mediaUrl && (
          <div style={{ marginTop: '20px' }}>
            <p>Uploaded Successfully:</p>
            {mediaUrl.includes('mp4') ? (
              <video src={mediaUrl} controls width="300" />
            ) : (
              <img src={mediaUrl} alt="Uploaded" width="300" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
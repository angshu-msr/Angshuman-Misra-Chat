// Firebase Configuration (Replace this with YOUR OWN data from Firebase Console)
var firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    databaseURL: "YOUR_DATABASE_URL",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

// DOM Elements
const loginSection = document.getElementById('login-section');
const chatSection = document.getElementById('chat-section');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const userNameDisplay = document.getElementById('user-name');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const chatMessages = document.getElementById('chat-messages');

// Google Sign In
loginBtn.onclick = () => {
    const provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider)
        .then((result) => {})
        .catch((error) => {
            console.error("Login Error: ", error.message);
            alert("Login failed! Please try again.");
        });
};

// Logout Function
logoutBtn.onclick = () => {
    auth.signOut();
};

// Check User Auth State
auth.onAuthStateChanged((user) => {
    if (user) {
        loginSection.style.display = 'none';
        chatSection.style.display = 'block';
        userNameDisplay.innerText = user.displayName;
        loadMessages();
    } else {
        loginSection.style.display = 'block';
        chatSection.style.display = 'none';
    }
});

// Send Message to Database
sendBtn.onclick = sendMessage;
messageInput.onkeypress = (e) => {
    if (e.key === 'Enter') sendMessage();
};

function sendMessage() {
    const text = messageInput.value.trim();
    if (text === "") return;

    const user = auth.currentUser;
    if (!user) return;

    database.ref('messages').push({
        name: user.displayName,
        email: user.email,
        message: text,
        timestamp: Date.now()
    });

    messageInput.value = "";
}

// Load Messages in Realtime
function loadMessages() {
    chatMessages.innerHTML = "";
    database.ref('messages').on('child_added', (snapshot) => {
        const data = snapshot.val();
        renderMessage(data);
    });
}

// Render Messages on Screen
function renderMessage(data) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');

    const user = auth.currentUser;
    if (data.email === user.email) {
        messageDiv.classList.add('sent');
    } else {
        messageDiv.classList.add('received');
    }

    messageDiv.innerHTML = `<strong>${data.name}:</strong> ${data.message}`;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
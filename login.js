import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDjHO2NoWaJVna6eHAvao6SHBUisXWrzHs",
  authDomain: "techhub-9eec9.firebaseapp.com",
  projectId: "techhub-9eec9",
  storageBucket: "techhub-9eec9.firebasestorage.app",
  messagingSenderId: "722460099776",
  appId: "1:722460099776:web:6365554088c3220961d925"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Login button
document.getElementById("loginBtn").addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const errorEl = document.getElementById("error");

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log("Logged in:", user.uid);

    // Store UID in localStorage/sessionStorage 
    sessionStorage.setItem("uid", user.uid);

    // Redirect to dashboard
    window.location.href = "admin.html";
  } catch (err) {
    console.error(err);
    errorEl.textContent = "Login failed: " + err.message;
  }
});

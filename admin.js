
import { 
  initializeApp 
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";

import { 
  getAuth, 
  onAuthStateChanged, 
  signOut 
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  updateDoc 
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// Make sure to include this in your admin.html BEFORE this script:
// <script src="https://cdn.jsdelivr.net/npm/emailjs-com@3/dist/email.min.js"></script>
// <script>emailjs.init("YOUR_PUBLIC_KEY");</script>

// --- Firebase Config ---
const firebaseConfig = {
  apiKey: "AIzaSyDjHO2NoWaJVna6eHAvao6SHBUisXWrzHs",
  authDomain: "techhub-9eec9.firebaseapp.com",
  projectId: "techhub-9eec9",
  storageBucket: "techhub-9eec9.firebasestorage.app",
  messagingSenderId: "722460099776",
  appId: "1:722460099776:web:6365554088c3220961d925"
};

// --- Initialize Firebase ---
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const issuesTable = document.getElementById("issuesTable");

// --- Auth state ---
onAuthStateChanged(auth, async (user) => {
  if (user) {
    console.log("Admin logged in:", user.email);
    await loadIssues();
  } else {
    console.warn("No user detected — redirecting to login");
    window.location.href = "login.html";
  }
});

// --- Load Issues ---
async function loadIssues() {
  try {
    console.log("Fetching issues from Firestore...");
    const querySnapshot = await getDocs(collection(db, "issues"));
    issuesTable.innerHTML = "";

    if (querySnapshot.empty) {
      issuesTable.innerHTML = `<tr><td colspan="7">No issues reported yet.</td></tr>`;
      return;
    }

    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const docId = docSnap.id;

      const row = `
        <tr>
          <td data-label="Name">${data.name || "N/A"}</td>
          <td data-label="Email">${data.email || "N/A"}</td>
          <td data-label="Laptop ID">${data.laptopId || "N/A"}</td>
          <td data-label="Issue Type">${data.issueType || "N/A"}</td>
          <td data-label="Description">${data.description || "N/A"}</td>
          <td data-label="Status">
            <select data-id="${docId}" class="statusDropdown" data-email="${data.email}" data-name="${data.name}" 
          data-issue="${data.issueType}">
               <option ${data.status === "Pending" ? "selected" : ""}>Pending</option>
               <option ${data.status === "In Progress" ? "selected" : ""}>In Progress</option>
               <option ${data.status === "Resolved" ? "selected" : ""}>Resolved</option>
            </select>
          </td>
          <td data-label="Timestamp">
            ${data.timestamp?.seconds 
              ? new Date(data.timestamp.seconds * 1000).toLocaleString() 
              : "N/A"}
          </td>
        </tr>
      `;
      issuesTable.innerHTML += row;
    });

    console.log("Issues successfully loaded.");
  } catch (error) {
    console.error("Error loading issues:", error);
    issuesTable.innerHTML = `<tr><td colspan="7">Error loading issues.</td></tr>`;
  }
}

// --- Standalone Update Status function ---
async function updateStatus(docId, newStatus, issueData) {
  try {
    // Update Firestore
    const issueRef = doc(db, "issues", docId);
    await updateDoc(issueRef, { status: newStatus });
    console.log("Status updated in Firestore:", newStatus);

    // Send EmailJS notification
    const result = await emailjs.send(
      "service_40ovsio",  // Your EmailJS service ID
      "template_d3m11cc", // Your EmailJS template ID
      {
        to_email: issueData.email,
        to_name: issueData.name || "User",
        issue_type: issueData.issueType,
        new_status: newStatus
      }
    );

    console.log("EmailJS result:", result);
    alert("Status updated and email sent!");
  } catch (error) {
    console.error("Error updating status or sending email:", error);
    alert("Failed to update status or send email. Check console.");
  }
}

// --- Delegated listener for dynamic dropdowns ---
issuesTable.addEventListener("change", async (e) => {
  if (!e.target.classList.contains("statusDropdown")) return;

  const docId = e.target.getAttribute("data-id");
  const newStatus = e.target.value;
  const issueData = {
    email: e.target.getAttribute("data-email"),
    name: e.target.getAttribute("data-name"),
    issueType: e.target.getAttribute("data-issue")
  };

  await updateStatus(docId, newStatus, issueData);

  // Visual feedback
  e.target.style.backgroundColor = "#d4edda";
  setTimeout(() => (e.target.style.backgroundColor = ""), 800);
});

// --- Logout ---
document.getElementById("logoutBtn")?.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "login.html";
});


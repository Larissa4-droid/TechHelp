import { db } from "./firebase-config.js";
import { collection, addDoc, serverTimestamp } 
  from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";


// Reference to Firestore collection
const issuesRef = collection(db, "issues"); 

// Popup function
function showPopup(message, type = "success") {
  const popup = document.getElementById("popup");
  popup.textContent = message;
  popup.className = "popup"; // reset classes
  if (type === "error") popup.classList.add("error");
  popup.classList.add("show");

  setTimeout(() => {
    popup.classList.remove("show");
  }, 3000);
}

// Handle form submission
document.getElementById("issueForm").addEventListener("submit", async (e) => {
  e.preventDefault(); // stop page reload

  // Get form values
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const laptopId = document.getElementById("laptopId").value;
  const issueType = document.getElementById("issueType").value;
  const description = document.getElementById("description").value;

  try {
    // Add new issue to Firestore
    await addDoc(issuesRef, {
      name,
      email,
      laptopId,
      issueType,
      description,
      status: "open",
      timestamp: serverTimestamp()
    });

    // ✅ Success popup
    showPopup("Issue submitted successfully", "success");
    e.target.reset(); // clear the form
  } catch (err) {
    console.error("Error adding issue:", err);
    // ❌ Error popup
    showPopup("Error submitting issue. Try again.", "error");
  }
});

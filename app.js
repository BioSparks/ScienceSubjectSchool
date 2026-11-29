
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyBPjXsRI9vxfbrd0o_sBvaveiyYgZq11SM",
  authDomain: "biologyschool-863fe.firebaseapp.com",
  projectId: "biologyschool-863fe",
  storageBucket: "biologyschool-863fe.firebasestorage.app",
  messagingSenderId: "885895867035",
  appId: "1:885895867035:web:a61fa68924fca82b5cf43e",
  measurementId: "G-DS96ZB4T9X"
};

const ADMIN_EMAIL = "winbyveera025@gmail.com";
const ADMIN_UID = "Z71gzKMLJnaJno8P4DCmny5k1AJ2";

// CLOUDINARY SETTINGS
const CLOUDINARY_CLOUD_NAME = "uywjstsw";
const CLOUDINARY_UPLOAD_PRESET = "biospark_pdf";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (id) => document.getElementById(id);

let currentUser = null;
let selectedRole = "";
let selectedClass = "";
let selectedMedium = "";
let selectedCategory = "";

const teacherCategories = [
  { id: "questionPapers", label: "📝 Question Papers" },
  { id: "teacherStudy", label: "📚 Study Material" },
  { id: "modules", label: "📖 Modules" }
];

const studentCategories = [
  { id: "notes", label: "📘 Chapter-wise Notes" },
  { id: "diagrams", label: "🧬 Diagrams" },
  { id: "experiments", label: "🔬 Science Experiments / Projects" },
  { id: "quiz", label: "📝 Quiz / Online Test" },
  { id: "qa", label: "📚 Important Questions & Answers" },
  { id: "videos", label: "▶ YouTube Video Links" }
];

const categoryNames = {
  questionPapers: "Question Papers",
  teacherStudy: "Study Material",
  modules: "Modules",
  notes: "Chapter-wise Notes",
  diagrams: "Diagrams",
  experiments: "Science Experiments / Projects",
  quiz: "Quiz / Online Test",
  qa: "Important Questions & Answers",
  videos: "YouTube Video Links"
};

function isAdmin(user) {
  return !!user &&
    user.email === ADMIN_EMAIL &&
    user.uid === ADMIN_UID;
}

function showMessage(element, message, isError = false) {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("error-message", isError);
}

function subjectForClass(classNumber) {
  return Number(classNumber) <= 7 ? "Science" : "Biology";
}

function showOnly(sectionId) {
  [
    "roleView",
    "selectionView",
    "mediumSection",
    "categorySection",
    "materialsView"
  ].forEach(id => $(id)?.classList.add("hidden"));

  $(sectionId)?.classList.remove("hidden");
}

function renderCategories() {
  const categories =
    selectedRole === "teacher"
      ? teacherCategories
      : studentCategories;

  $("categoryHeading").textContent =
    selectedRole === "teacher"
      ? "Choose Teacher Resource"
      : "Select Study Material";

  const grid = $("categoryGrid");
  grid.replaceChildren();

  categories.forEach(item => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.category = item.id;
    button.textContent = item.label;
    grid.appendChild(button);
  });
}

// NAVIGATION
document.addEventListener("click", (event) => {
  const roleButton = event.target.closest("[data-role]");
  const classButton = event.target.closest("[data-class]");
  const mediumButton = event.target.closest("[data-medium]");
  const categoryButton = event.target.closest("[data-category]");

  if (roleButton) {
    selectedRole = roleButton.dataset.role;
    selectedClass = "";
    selectedMedium = "";
    selectedCategory = "";

    $("roleHeading").textContent =
      selectedRole === "teacher"
        ? "Teacher Portal"
        : "Student Portal";

    showOnly("selectionView");

  } else if (classButton) {
    selectedClass = classButton.dataset.class;
    selectedMedium = "";
    selectedCategory = "";

    $("subjectName").textContent =
      subjectForClass(selectedClass);

    showOnly("mediumSection");

  } else if (mediumButton) {
    selectedMedium = mediumButton.dataset.medium;
    renderCategories();
    showOnly("categorySection");

  } else if (categoryButton) {
    selectedCategory = categoryButton.dataset.category;
    loadMaterials();
  }
});

// BACK BUTTONS
$("backToRoles")?.addEventListener("click", () =>
  showOnly("roleView")
);

$("backToClasses")?.addEventListener("click", () =>
  showOnly("selectionView")
);

$("backToMedium")?.addEventListener("click", () =>
  showOnly("mediumSection")
);

$("backToCategories")?.addEventListener("click", () =>
  showOnly("categorySection")
);

// ADMIN LOGIN
$("adminLoginBtn")?.addEventListener("click", () => {
  $("loginModal")?.classList.remove("hidden");
});

$("closeLogin")?.addEventListener("click", () => {
  $("loginModal")?.classList.add("hidden");
});

// UPLOAD TYPE
$("uploadType")?.addEventListener("change", () => {
  const type = $("uploadType").value;
  const isDevice = type === "devicePdf";

  $("deviceFileArea").classList.toggle("hidden", !isDevice);
  $("urlArea").classList.toggle("hidden", isDevice);

  $("uploadFile").required = isDevice;
  $("uploadUrl").required = !isDevice;
});

// LOGIN FORM
$("loginForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = $("adminEmail").value.trim();
  const password = $("adminPassword").value;
  const status = $("loginStatus");

  if (email !== ADMIN_EMAIL) {
    showMessage(status, "This email is not authorized.", true);
    return;
  }

  try {
    showMessage(status, "Signing in...");

    const result = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    if (!isAdmin(result.user)) {
      await signOut(auth);

      showMessage(
        status,
        "This account is not the configured administrator.",
        true
      );

      return;
    }

    $("loginModal").classList.add("hidden");
    $("loginForm").reset();
    showMessage(status, "");

    if (selectedCategory) {
      await loadMaterials();
    }

  } catch (error) {
    console.error("Login error:", error);

    showMessage(
      status,
      "Login failed. Check the email and password.",
      true
    );
  }
});

// ADMIN LOGOUT
$("adminLogoutBtn")?.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout error:", error);
    alert("Unable to log out. Please try again.");
  }
});

// AUTHENTICATION STATUS
onAuthStateChanged(auth, (user) => {
  currentUser = user;

  const admin = isAdmin(user);

  $("adminPanel")?.classList.toggle("hidden", !admin);
  $("adminLoginBtn")?.classList.toggle("hidden", admin);
  $("adminLogoutBtn")?.classList.toggle("hidden", !admin);

  if (selectedCategory) {
    loadMaterials();
  }
});

// CREATE MATERIAL CARD WITH ADMIN DELETE BUTTON
function createMaterialCard(material, materialId) {
  const card = document.createElement("article");
  card.className = "material-card";

  const details = document.createElement("div");
  details.className = "material-details";

  const heading = document.createElement("h3");
  heading.textContent = material.title || "Learning Material";

  const typeText = document.createElement("p");
  typeText.className = "material-type";

  typeText.textContent =
    material.type === "pdf"
      ? "PDF document"
      : material.type === "youtube"
        ? "YouTube video"
        : "Website resource";

  details.append(heading, typeText);

  const actions = document.createElement("div");
  actions.className = "material-actions";

  const link = document.createElement("a");
  link.href = material.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  if (material.type === "pdf") {
    link.textContent = "View PDF";
    link.className = "resource-link";

    const download = document.createElement("a");
    download.href = material.downloadUrl || material.url;
    download.target = "_blank";
    download.rel = "noopener noreferrer";
    download.textContent = "⬇ Download PDF";
    download.className = "download-link";

    actions.append(link, download);

  } else {
    link.textContent =
      material.type === "youtube"
        ? "Watch video"
        : "Open resource";

    link.className = "resource-link";
    actions.append(link);
  }

  // ADMIN-ONLY DELETE BUTTON
  if (isAdmin(currentUser)) {
    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.textContent = "🗑 Delete";
    deleteButton.className = "delete-button";

    deleteButton.addEventListener("click", async () => {
      const confirmDelete = confirm(
        `Are you sure you want to delete "${material.title}"?`
      );

      if (!confirmDelete) return;

      deleteButton.disabled = true;
      deleteButton.textContent = "Deleting...";

      try {
        // Check admin login again before deletion
        if (!isAdmin(auth.currentUser)) {
          throw new Error("Only the administrator can delete materials.");
        }

        await deleteDoc(
          doc(db, "materials", materialId)
        );

        alert("Material deleted successfully!");

        await loadMaterials();

      } catch (error) {
        console.error("Delete error:", error);

        alert(
          error.message ||
          "Unable to delete material. Check Firestore rules."
        );

        deleteButton.disabled = false;
        deleteButton.textContent = "🗑 Delete";
      }
    });

    actions.appendChild(deleteButton);
  }

  card.append(details, actions);

  return card;
}

// LOAD MATERIALS
async function loadMaterials() {
  showOnly("materialsView");

  $("materialsTitle").textContent =
    `Class ${selectedClass} - ${subjectForClass(selectedClass)} - ${selectedMedium} Medium - ${categoryNames[selectedCategory]}`;

  const list = $("materialsList");
  list.innerHTML = "<p>Loading materials...</p>";

  try {
    const snapshot = await getDocs(
      collection(db, "materials")
    );

    const matching = [];

    snapshot.forEach((docSnap) => {
      const material = docSnap.data();

      if (
        String(material.class) === String(selectedClass) &&
        material.medium === selectedMedium &&
        material.category === selectedCategory
      ) {
        matching.push({
          id: docSnap.id,
          data: material
        });
      }
    });

    list.replaceChildren();

    if (matching.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";

      const title = document.createElement("h3");
      title.textContent = "Materials coming soon!";

      const message = document.createElement("p");
      message.textContent =
        "Resources for this section will be added later.";

      empty.append(title, message);
      list.appendChild(empty);

      return;
    }

    matching.sort((a, b) =>
      (a.data.title || "").localeCompare(b.data.title || "")
    );

    matching.forEach(item => {
      list.appendChild(
        createMaterialCard(item.data, item.id)
      );
    });

  } catch (error) {
    console.error("Loading materials failed:", error);

    list.innerHTML =
      '<p class="error-message">Unable to load materials. Check your internet connection and Firestore rules.</p>';
  }
}

// CLOUDINARY PDF UPLOAD
async function uploadPdfToCloudinary(file) {
  if (!file || file.type !== "application/pdf") {
    throw new Error("Please choose a PDF file.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("PDF size must be 10 MB or less.");
  }

  const endpoint =
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/raw/upload`;

  const formData = new FormData();

  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  formData.append("folder", "biospark-materials");

  const response = await fetch(endpoint, {
    method: "POST",
    body: formData
  });

  const result = await response.json();

  if (!response.ok) {
    console.error("Cloudinary upload response:", result);

    throw new Error(
      result.error?.message ||
      "PDF upload failed. Check Cloudinary settings."
    );
  }

  const downloadUrl = result.secure_url.replace(
    "/raw/upload/",
    "/raw/upload/fl_attachment/"
  );

  return {
    url: result.secure_url,
    downloadUrl
  };
}

// UPLOAD MATERIAL FORM
$("uploadForm")?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const status = $("uploadStatus");

  if (!isAdmin(currentUser)) {
    showMessage(
      status,
      "Please sign in with the administrator account first.",
      true
    );

    return;
  }

  const className = $("uploadClass").value;
  const medium = $("uploadMedium").value;
  const category = $("uploadCategory").value;
  const title = $("uploadTitle").value.trim();
  const typeChoice = $("uploadType").value;

  if (!title) {
    showMessage(status, "Please enter a material title.", true);
    return;
  }

  let type = "pdf";
  let url = "";
  let downloadUrl = "";

  try {
    $("uploadSubmit").disabled = true;

    if (typeChoice === "devicePdf") {
      const file = $("uploadFile").files[0];

      if (!file) {
        throw new Error("Please choose a PDF file from your device.");
      }

      showMessage(status, "Uploading PDF file...");

      const uploaded = await uploadPdfToCloudinary(file);

      url = uploaded.url;
      downloadUrl = uploaded.downloadUrl;
      type = "pdf";

    } else {
      const rawUrl = $("uploadUrl").value.trim();

      if (!rawUrl) {
        throw new Error("Please paste a link.");
      }

      let parsed;

      try {
        parsed = new URL(rawUrl);

        if (!["https:", "http:"].includes(parsed.protocol)) {
          throw new Error("Invalid protocol");
        }

      } catch {
        throw new Error(
          "Enter a valid link beginning with https:// or http://."
        );
      }

      url = parsed.href;

      if (typeChoice === "pdfLink") {
        type = "pdf";
        downloadUrl = url;

      } else if (typeChoice === "youtube") {
        type = "youtube";

      } else {
        type = "website";
      }
    }

    showMessage(status, "Saving material details...");

    await addDoc(
      collection(db, "materials"),
      {
        class: className,
        subject: subjectForClass(className),
        medium,
        category,
        title,
        type,
        url,
        downloadUrl: downloadUrl || url,
        uploadedBy: currentUser.email,
        createdAt: serverTimestamp()
      }
    );

    $("uploadForm").reset();

    $("uploadType").dispatchEvent(
      new Event("change")
    );

    showMessage(
      status,
      "Material added successfully! It is now available in the matching teacher/student section."
    );

    if (selectedCategory) {
      await loadMaterials();
    }

  } catch (error) {
    console.error("Saving material failed:", error);

    showMessage(
      status,
      error.message || "Could not save material.",
      true
    );

  } finally {
    $("uploadSubmit").disabled = false;
  }
});

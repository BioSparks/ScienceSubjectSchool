BIOSPARK WEBSITE - TEACHER / STUDENT PORTALS AND PDF UPLOADS

CONTENTS
- index.html
- style.css
- app.js
- firestore.rules
- README.txt

WHAT CHANGED
1. The first screen asks the visitor to choose TEACHER or STUDENT.
2. Both roles can select Classes 6 to 10 and Telugu / English medium.
3. Teacher categories: Question Papers, Study Material, Modules.
4. Student categories: Chapter-wise Notes, Diagrams, Science Experiments / Projects,
   Quiz / Online Test, Important Questions & Answers, YouTube Video Links.
5. Admin can upload PDFs from the computer or add Google Drive / website / YouTube links.
6. PDF resources display View PDF and Download PDF links for visitors.
7. All uploaded resources are public to visitors in the matching class, medium and category.

IMPORTANT ABOUT PDF FILE UPLOADS
Your Firebase project is on the Spark plan. This version does not use Firebase Storage.
Device PDF uploads are sent to Cloudinary using an unsigned upload preset. Firestore stores
the returned file URL and material information. Create a Cloudinary account and configure
an unsigned upload preset before device uploads will work.

CLOUDINARY SETUP (ONE TIME)
1. Create / sign in to a Cloudinary account at https://cloudinary.com/.
2. Open the Cloudinary Console.
3. Find Settings, then Upload.
4. Find Upload presets and create a new upload preset.
5. Set the signing mode to Unsigned.
6. Save the preset. If the preset has allowed formats, include pdf.
7. Copy your Cloudinary cloud name and the exact upload preset name.
8. Open app.js in VS Code.
9. Find these two lines near the top:
   const CLOUDINARY_CLOUD_NAME = "YOUR_CLOUDINARY_CLOUD_NAME";
   const CLOUDINARY_UPLOAD_PRESET = "YOUR_UNSIGNED_UPLOAD_PRESET";
10. Replace the placeholder values with your own cloud name and preset name.
11. Save app.js.

Do NOT put your Cloudinary API secret in app.js. The unsigned preset is intended for
browser uploads. For production, configure upload restrictions / limits in Cloudinary.

ADMIN UPLOAD
1. Sign in using the existing configured administrator account.
2. Select class, medium, category and title.
3. Choose "Upload PDF from this device" and select a PDF, OR choose one of the link options.
4. Click Add Material.
5. Wait for the success message before leaving the page.

FIREBASE
- This website uses Firebase Authentication and Cloud Firestore.
- It does not use Firebase Storage.
- Keep the existing Firebase project and Authentication setup.
- Publish firestore.rules in Firebase Console > Firestore Database > Rules.
- The rules allow public reading and only the configured administrator UID to create,
  update or delete materials.

IMPORTANT ACCESS NOTE
Teacher and Student are portal choices, not separate authenticated accounts. Materials are
publicly readable by both roles as requested. Only the configured administrator account
can add materials through this website.

RUN LOCALLY
1. Open this folder in VS Code.
2. Open index.html.
3. Right-click and choose Open with Live Server.
4. Do not open index.html directly using file:///.

GITHUB PAGES
Upload index.html, app.js and style.css to the same published website folder.
Publish the updated files to your existing GitHub Pages repository.

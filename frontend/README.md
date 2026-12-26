# CourseSpace Frontend

Next.js App Router frontend for the Express/MongoDB CourseSpace backend.

## Requirements

- Node.js 20.9 or newer
- A running MongoDB-backed CourseSpace API
- A Cloudinary account with an **unsigned image upload preset**

## Start locally

1. Open a terminal in the repository and enter the frontend folder:
   npm install
2. Copy .env.example to .env.local.
3. Set NEXT_PUBLIC_API_URL to the backend URL, normally http://localhost:5000/api.
4. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET.
5. Run npm run dev and open http://localhost:3000.

## Cloudinary setup

In the Cloudinary dashboard, create an upload preset and set its signing mode to **Unsigned**. Restrict the preset to image uploads and configure an appropriate upload size/format policy. The frontend accepts JPG, PNG and WEBP images up to 5 MB.

Only the Cloudinary cloud name and unsigned preset name are used by the browser. Never add the Cloudinary API secret to a NEXT_PUBLIC variable or commit it to the repository.

The image is uploaded directly from the browser to Cloudinary. The returned secure URL is sent to the Express API and saved as Course.imageUrl in MongoDB.

## Backend environment

Run the backend from its own folder so dotenv loads backend/.env:

- PORT=5000
- MONGO_URI=your_mongodb_connection_string
- JWT_SECRET=your_long_random_secret
- FRONTEND_URL=http://localhost:3000

Install and run it with the commands below:

cd backend
npm install
npm run dev

In a second terminal:

cd frontend
npm install
npm run dev

## Connected API routes

Authentication:
- POST /api/auth/signup
- POST /api/auth/verify-email
- POST /api/auth/resend-otp
- POST /api/auth/login
- POST /api/auth/logout
- POST /api/auth/forgot-password
- POST /api/auth/reset-password
- PATCH /api/auth/change-password
- GET /api/auth/me

Courses:
- GET /api/courses
- GET /api/courses/name/:courseName
- POST /api/courses
- PUT /api/courses/:id
- DELETE /api/courses/:id

The frontend stores the returned bearer token in localStorage and sends it with protected requests. The current backend protects course mutations by authentication only; it does not yet associate courses with individual creators or expose enrolment/progress records.

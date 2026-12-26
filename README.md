# CourseSpace

CourseSpace is a course catalogue project with an Express/Mongoose API in backend/ and a Next.js App Router frontend in frontend/.

## Run the project

- Configure backend/.env with PORT, MONGO_URI, JWT_SECRET, FRONTEND_URL and the email settings used by the OTP workflow.
- Start the backend from backend/ with npm install and npm run dev.
- Configure frontend/.env.local using frontend/.env.example. Cloudinary browser uploads require a cloud name and an unsigned upload preset.
- Start the frontend from frontend/ with npm install and npm run dev.

See frontend/README.md for the frontend setup, Cloudinary settings and API integration details.

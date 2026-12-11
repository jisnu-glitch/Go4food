# Go4food

Go4food is a premium, full-stack food ordering application built with the MERN stack. It features a minimalist, responsive design with smooth animations and a robust backend for managing food items, orders, and user authentication.

> **Note**: This project is optimized for modern web standards and follows a clean, component-based architecture.

---

## Features

- **Secure Authentication**: User registration and login using JWT and Bcryptjs.
- **Admin Dashboard**: Comprehensive management interface for adding, editing, and deleting food items.
- **Dynamic Cart**: Real-time cart management with integrated price calculations.
- **Order Tracking**: Seamless order placement and status monitoring.
- **Image Management**: Integrated with Cloudinary for efficient food image preservation and delivery.
- **Modern UI/UX**: Built with Tailwind CSS 4.0 and Framer Motion for a fluid, professional experience.
- **Fully Responsive**: Optimized for all screen sizes, from mobile devices to large desktops.
- **Public AI Menu Demo**: Visitors can try the AI menu digitization pipeline without an account.

---

## Demo Mode

The public demo at `/demo` lets visitors upload a menu image (JPG/PNG/WEBP) or PDF and run
the same AI extraction pipeline used by the admin menu import — no login required.

- **Isolated data**: demo sessions are stored in their own `DemoMenuImport` collection and
  never write to `FoodItem` or the admin `MenuImport` collection.
- **Automatic cleanup**: sessions expire via a 24-hour MongoDB TTL index. Visitors can also
  discard a session, which removes the temporary upload.
- **Extraction + AI images**: visitors can extract menu items and generate AI food images for
  them, but generated images are previews only — nothing is imported into the live menu.
- **Abuse protection**: public endpoints are rate limited per IP through
  `DEMO_RATE_LIMIT_MAX` / `DEMO_RATE_LIMIT_WINDOW_MS`, extractions are capped by
  `DEMO_MAX_PAGES` / `DEMO_MAX_ITEMS`, and image generation is capped by `DEMO_MAX_IMAGES`.

> Image generation uses the same Pollinations + Cloudinary pipeline as the admin import, so
> `CLOUDINARY_*` must be configured for it to work. The free Pollinations tier can be slow and
> rate limited.

Public endpoints:

```text
POST   /api/demo/menu-import/upload                              # multipart field: menuFile
POST   /api/demo/menu-import/:id/extract                         # run AI extraction
POST   /api/demo/menu-import/:id/items/:itemIndex/generate-image # generate/regenerate one AI image
DELETE /api/demo/menu-import/:id                                 # discard the demo session + temp file
```

Existing admin routes under `/api/menu-import` still require authentication and are unchanged.

---

## Live Demo

go4food: https://go4food.vercel.app  


---

## Tech Stack

### Frontend
- **Framework**: React 19 (Vite)
- **Styling**: Tailwind CSS 4.0
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **State Management**: React Context API
- **Routing**: React Router 7

### Backend
- **Runtime**: Node.js
- **Framework**: Express 5 (Alpha)
- **Database**: MongoDB (Mongoose)
- **Authentication**: JWT & Bcryptjs
- **File Uploads**: Multer & Cloudinary
- **Deployment Support**: Vercel ready

---

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB account (Atlas)
- Cloudinary account for media storage

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/jisnu-glitch/Go4food.git
   cd Go4food
   ```

2. **Backend Configuration**
   - Navigate to the `backend` directory:
     ```bash
     cd backend
     npm install
     ```
   - Create a `.env` file in the `backend` folder with the following variables:
     ```env
     PORT=5000
     MONGO_URI=your_mongodb_connection_string
     JWT_SECRET=your_jwt_secret
     CLOUDINARY_CLOUD_NAME=your_cloud_name
     CLOUDINARY_API_KEY=your_api_key
     CLOUDINARY_API_SECRET=your_api_secret
     OPENROUTER_API_KEY=your_openrouter_key
     OPENROUTER_VISION_MODEL=openai/gpt-4o-mini

     # Optional: public demo tuning (all have sensible defaults)
     DEMO_RATE_LIMIT_MAX=5
     DEMO_RATE_LIMIT_WINDOW_MS=3600000
     DEMO_IMAGE_RATE_LIMIT_MAX=20
     DEMO_MAX_PAGES=5
     DEMO_MAX_ITEMS=100
     DEMO_MAX_IMAGES=10
     DEMO_PDF_ENGINE=cloudflare-ai
     ```
   - Start the development server:
     ```bash
     npm run dev
     ```

3. **Frontend Configuration**
   - Open a separate terminal and navigate to the `frontend` directory:
     ```bash
     cd frontend
     npm install
     ```
   - Create a `.env` file in the `frontend` folder:
     ```env
     VITE_API_URL=http://localhost:5000/api
     ```
   - Start the Vite development server:
     ```bash
     npm run dev
     ```

---

## Project Structure

```text
Go4food/
├── backend/            # Express server and API logic
│   ├── config/         # Database and middleware configuration
│   ├── controllers/    # Route controllers
│   ├── models/         # Mongoose data models
│   ├── routes/         # Express API routes
│   └── server.js       # Main entry point
├── frontend/           # React frontend application
│   ├── src/
│   │   ├── components/ # Shared UI components
│   │   ├── context/    # Application state management
│   │   ├── pages/      # Top-level views
│   │   └── services/   # Data fetching and API calls
│   └── public/         # Static assets
└── README.md
```

---

## License

Distributed under the ISC License.

---

## Maintainer

**Jishnu**
[GitHub Profile](https://github.com/jisnu-glitch)

---

If you find this project useful, please consider giving it a star on GitHub.
  


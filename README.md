
  
# Go4Food

A full-stack food ordering platform with **AI Smart Menu Import**: upload a photo or PDF of a restaurant menu, review the extracted dishes, and import them into the catalogue.

**Live demo:** https://go4food.vercel.app

## AI Smart Menu Import

Typing a long paper menu into a system is slow and error-prone. This feature automates the first draft and keeps the admin in control of what gets saved.

```mermaid
flowchart LR
    A[Menu photo or PDF] --> B[GPT-4o-mini extraction]
    B --> C[Dish image generation]
    C --> D[Cloudinary]
    D --> E[Admin review]
    E --> F[(MongoDB)]
```

1. **Upload:** The admin uploads a PNG, JPG, WEBP or PDF menu, handled by Multer.
2. **Extraction:** GPT-4o-mini (via OpenRouter) returns structured JSON with name, price, category and description. It writes a short description when one is missing.
3. **Image generation:** A food photography prompt is built for each dish and sent to Pollinations AI.
4. **Storage:** Generated images are hosted on Cloudinary.
5. **Human review:** The admin edits items or regenerates individual images.
6. **Import:** Approved items are saved in a Mongoose transaction, with a choice to skip or overwrite duplicates.

## Engineering Decisions

- **Human in the loop:** AI output can be wrong, so nothing is imported without admin approval.
- **All-or-nothing imports:** A transaction rolls back the whole batch if a write fails.
- **Read-only filesystem:** On Vercel, temporary uploads are written to `/tmp`.
- **Connection reuse:** The MongoDB connection is checked and reused across serverless invocations.

## Other Features

- **Customers:** Sign up and log in, browse dishes by category, manage the cart, place orders and view order history.
- **Admins:** Add, edit and delete food items.
- **Security:** JWT authentication, bcryptjs password hashing and role-based admin routes.
- **Interface:** Responsive design with Tailwind CSS and Framer Motion.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19 (Vite), Tailwind CSS 4, Framer Motion, React Router 7, Context API |
| Backend | Node.js, Express 5, Multer |
| Database | MongoDB Atlas, Mongoose |
| AI | GPT-4o-mini (OpenRouter), Pollinations AI |
| Media and hosting | Cloudinary, Vercel |

## Getting Started

### Prerequisites

- Node.js (a version supported by your Vite release)
- MongoDB Atlas account
- Cloudinary account
- OpenRouter API key

### Installation

```bash
git clone https://github.com/jisnu-glitch/Go4food.git
cd Go4food
```

### Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
OPENROUTER_API_KEY=your_openrouter_key
```

```bash
npm run dev
```

### Frontend

In a new terminal, from the project root:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

## Project Structure

```text
Go4food/
├── backend/
│   ├── config/         # Database and middleware configuration
│   ├── controllers/    # Route controllers
│   ├── models/         # Mongoose models
│   ├── routes/         # API routes
│   └── server.js       # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/ # Shared UI components
│   │   ├── context/    # State management
│   │   ├── pages/      # Views
│   │   └── services/   # API calls
│   └── public/         # Static assets
└── README.md
```

## License

ISC

## Maintainer

[Jishnu](https://github.com/jisnu-glitch)

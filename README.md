# Sweet Shop Management System

A full-stack application for managing a sweet shop inventory with user authentication, product management, and purchase functionality. Built following Test-Driven Development (TDD) principles with a modern tech stack.

## 🎯 Project Overview

This project is a complete Sweet Shop Management System that allows:
- **Users** to browse, search, filter, and purchase sweets
- **Admins** to add, update, delete, and restock sweets
- Secure authentication with JWT tokens
- Real-time inventory management

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: SQLite (better-sqlite3)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Testing**: Jest with Supertest

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **State Management**: React Context API

## 📋 Features

### Authentication
- User registration with email and username
- Secure login with JWT token-based authentication
- Role-based access control (User/Admin)

### Sweet Management
- View all available sweets
- Search sweets by name
- Filter by category and price range
- Purchase sweets (decreases inventory)
- Admin-only features:
  - Add new sweets
  - Update sweet details
  - Delete sweets
  - Restock inventory

### User Experience
- Responsive design for mobile and desktop
- Modern, clean UI with gradient themes
- Real-time inventory updates
- Disabled purchase buttons for out-of-stock items

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional, defaults are provided):
```env
PORT=3000
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d
DB_PATH=./sweet_shop.db
```

4. Run the development server:
```bash
npm run dev
```

The backend API will be available at `http://localhost:3000`

5. Run tests:
```bash
npm test
```

6. Run tests with coverage:
```bash
npm run test:coverage
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional):
```env
VITE_API_URL=http://localhost:3000/api
```

4. Run the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` (or the port shown in terminal)

### Building for Production

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
```

The built files will be in the `dist` directory.

## 📁 Project Structure

```
sweet-shop-management/
├── backend/
│   ├── src/
│   │   ├── __tests__/          # Test files
│   │   ├── controllers/         # Request handlers
│   │   ├── database/            # Database setup
│   │   ├── middleware/          # Auth middleware
│   │   ├── models/              # Data models
│   │   ├── routes/              # API routes
│   │   ├── services/            # Business logic
│   │   └── index.ts             # Entry point
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable components
│   │   ├── context/             # React Context (Auth)
│   │   ├── pages/               # Page components
│   │   ├── services/            # API services
│   │   ├── types/               # TypeScript types
│   │   └── App.tsx              # Main app component
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## 🧪 Testing

The backend follows Test-Driven Development (TDD) principles. Tests are written using Jest and Supertest.

### Running Tests
```bash
cd backend
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

### Test Coverage
The project aims for high test coverage with meaningful test cases covering:
- Authentication (register, login)
- Sweet CRUD operations
- Search and filter functionality
- Purchase and restock operations
- Authorization (admin vs user)

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Sweets (Protected - Requires Authentication)
- `GET /api/sweets` - Get all sweets
- `GET /api/sweets/search` - Search sweets (query params: q, category, minPrice, maxPrice)
- `POST /api/sweets/:id/purchase` - Purchase a sweet

### Admin Only
- `POST /api/sweets` - Create a new sweet
- `PUT /api/sweets/:id` - Update a sweet
- `DELETE /api/sweets/:id` - Delete a sweet
- `POST /api/sweets/:id/restock` - Restock a sweet

## 📸 Screenshots

_Note: Add screenshots of your application here showing:_
- Login/Register pages
- Dashboard with sweets display
- Search and filter functionality
- Admin panel features
- Purchase flow

## 🤖 My AI Usage

### Which AI Tools I Used
I used **Cursor AI** (powered by Claude) as my primary AI coding assistant throughout this project.

### How I Used AI
1. **Project Setup**: I used AI to generate the initial project structure, including TypeScript configurations, package.json files, and directory structures for both backend and frontend.

2. **Backend Development**:
   - Generated database schema and models for users and sweets
   - Created authentication service with JWT token generation
   - Implemented middleware for authentication and authorization
   - Generated API controllers and routes following RESTful principles
   - Created comprehensive test suites for all endpoints

3. **Frontend Development**:
   - Generated React components for authentication (Login, Register)
   - Created the Dashboard component with sweets display, search, and filter functionality
   - Implemented React Context for authentication state management
   - Generated API service layer with Axios for backend communication
   - Created responsive CSS styling with modern design patterns

4. **Code Quality**:
   - Used AI to ensure TypeScript type safety across the application
   - Generated clean, maintainable code following SOLID principles
   - Created comprehensive error handling and validation

5. **Documentation**:
   - Used AI to structure and write this README file
   - Generated clear, descriptive commit messages

### My Reflection on AI Impact

**Positive Impacts:**
- **Speed**: AI significantly accelerated development by generating boilerplate code, allowing me to focus on business logic and architecture decisions.
- **Best Practices**: AI helped ensure I followed modern development patterns, TypeScript best practices, and clean code principles.
- **Learning**: Working with AI suggestions helped me understand new patterns and approaches I might not have considered.
- **Testing**: AI was particularly helpful in generating comprehensive test cases, ensuring good coverage from the start.

**Challenges & Considerations:**
- **Review Required**: I carefully reviewed all AI-generated code to ensure it met project requirements and aligned with my understanding.
- **Customization**: While AI provided excellent starting points, I customized the code to fit the specific needs of the project, especially in the UI/UX design.
- **Understanding**: I made sure to understand every piece of code before integrating it, maintaining full comprehension of the codebase.

**Workflow Integration:**
AI became an integral part of my development workflow, acting as a pair programming partner. It helped me maintain consistency across the codebase and catch potential issues early. The TDD approach was enhanced by AI's ability to quickly generate test cases, allowing me to iterate faster through the red-green-refactor cycle.

**Transparency:**
I've been transparent about AI usage in all commits where it was used, adding AI as a co-author as required by the project guidelines. This project demonstrates how AI can be a powerful tool when used responsibly and transparently.

## 📝 Development Process

This project was developed following:
- **Test-Driven Development (TDD)**: Tests were written before implementation
- **Clean Code Principles**: SOLID principles, meaningful naming, proper documentation
- **Git Best Practices**: Frequent commits with descriptive messages
- **AI-Assisted Development**: Transparent use of AI tools with proper attribution

## 🚧 Future Enhancements

- [ ] Add user profiles and purchase history
- [ ] Implement shopping cart functionality
- [ ] Add image uploads for sweets
- [ ] Implement pagination for large inventories
- [ ] Add email notifications
- [ ] Deploy to cloud platform (Vercel/Netlify for frontend, Heroku/AWS for backend)

## 📄 License

This project is created for educational purposes.

## 👤 Author

Created as part of a TDD Kata project demonstrating full-stack development skills.

---

**Note**: Remember to change the JWT_SECRET in production and use a more robust database (PostgreSQL) for production deployments.

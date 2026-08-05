# Oromia Science and Technology Authority (OSTA) Internship Portal

A comprehensive web application for managing internship applications for the Oromia Science and Technology Authority. This system allows students to apply for internships and administrators to manage applications, universities, and students.

## 🚀 Features

### For Students
- **User Registration & Authentication** - Secure account creation and login
- **Application Submission** - Multi-step application process with document upload
- **Application Tracking** - Real-time status updates and notifications
- **Document Management** - Upload and manage required documents (Student ID, University Letter, CV)
- **Dashboard** - Personal dashboard with application status and downloads
- **Announcements** - Stay updated with important information

### For Administrators
- **Admin Dashboard** - Comprehensive overview with statistics and quick actions
- **Application Management** - Review, approve, reject applications with search and filtering
- **Digital Signatures** - Sign approval letters digitally
- **University Management** - Add, edit, and manage university partnerships
- **Student Management** - View and manage student accounts with export capabilities
- **Announcements** - Create and manage system-wide announcements
- **System Settings** - Control application deadlines and system status
- **Profile Management** - Update admin profile and security settings

### Technical Features
- **Multi-language Support** - English, Amharic, and Afaan Oromo
- **Responsive Design** - Works on desktop, tablet, and mobile devices
- **Dark Mode Support** - Automatic dark/light theme switching
- **Real-time Notifications** - In-app notification system
- **Document Processing** - PDF generation and digital signing
- **Data Export** - CSV export for student and application data
- **Search & Filtering** - Advanced search across all entities

## 🛠️ Technology Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **React Hooks** - Modern React state management

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Token authentication
- **Multer** - File upload handling
- **PDF-lib** - PDF manipulation and generation
- **Canvas** - Digital signature processing

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **MongoDB** (v5 or higher)
- **npm** or **yarn** package manager

## 🔧 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd OST
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in the backend directory:
```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/osto_internships
JWT_SECRET=your-super-secret-jwt-key-here
UPLOAD_DIR=./uploads
NODE_ENV=development
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

Create `.env.local` file in the frontend directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 4. Database Setup
```bash
# Start MongoDB service
# On Windows:
net start MongoDB

# On macOS/Linux:
sudo systemctl start mongod

# Initialize database with sample data (optional)
cd backend
npm run seed
npm run create:admin
```

## 🚀 Running the Application

### Development Mode
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Production Mode
```bash
# Backend
cd backend
npm start

# Frontend
cd frontend
npm run build
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000

## 👥 Default Accounts

After running the seed scripts, you can use these default accounts:

### Admin Account
- **Email**: admin@osto.gov.et
- **Password**: admin123
- **Role**: Administrator

### Student Account
- **Email**: student@university.edu.et
- **Password**: student123
- **Role**: Student

## 📁 Project Structure

```
OST/
├── backend/                 # Backend API server
│   ├── src/
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Custom middleware
│   │   └── index.js        # Server entry point
│   ├── scripts/            # Database scripts
│   ├── uploads/            # File uploads directory
│   └── package.json
├── frontend/               # Next.js frontend
│   ├── app/                # App Router pages
│   │   ├── admin/          # Admin pages
│   │   ├── dashboard/      # Student dashboard
│   │   ├── apply/          # Application form
│   │   └── layout.tsx      # Root layout
│   ├── components/         # Reusable components
│   ├── lib/                # Utility libraries
│   └── package.json
├── scripts/                # Shared scripts
└── README.md
```

## 🔐 Authentication & Authorization

The system uses JWT-based authentication with role-based access control:

- **Students** - Can create and manage their own applications
- **Admins** - Full system access including user and application management
- **OSTO** - Same privileges as admin with additional system controls

## 📄 API Documentation

### Authentication Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `PUT /auth/profile` - Update profile
- `PUT /auth/password` - Change password

### Application Endpoints
- `GET /applications` - Get user applications
- `POST /applications` - Create new application
- `POST /applications/:id/documents` - Upload documents
- `POST /applications/:id/submit` - Submit application
- `GET /applications/:id` - Get application details

### Admin Endpoints
- `GET /admin/stats` - Dashboard statistics
- `GET /universities` - Manage universities
- `GET /students` - Manage students
- `GET /announcements` - Manage announcements

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
PORT=4000                                    # Server port
MONGO_URI=mongodb://localhost:27017/osto     # MongoDB connection
JWT_SECRET=your-secret-key                   # JWT signing key
UPLOAD_DIR=./uploads                         # File upload directory
NODE_ENV=development                         # Environment mode
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:4000    # Backend API URL
```

### System Settings
Administrators can configure:
- Application deadlines
- System status (open/closed for applications)
- Announcement management
- University partnerships

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📊 Database Schema

### Key Collections
- **users** - Student and admin accounts
- **applications** - Internship applications
- **universities** - Partner universities
- **documents** - Uploaded files metadata
- **announcements** - System announcements
- **notifications** - User notifications

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Role-based Access Control** - Different permissions for students and admins
- **File Upload Validation** - Secure file handling with type and size limits
- **Input Sanitization** - Protection against injection attacks
- **CORS Configuration** - Cross-origin request security
- **Password Hashing** - Bcrypt password encryption

## 🌐 Deployment

### Production Deployment
1. Set up MongoDB Atlas or local MongoDB instance
2. Configure environment variables for production
3. Build the frontend: `npm run build`
4. Deploy backend to your preferred hosting service
5. Deploy frontend to Vercel, Netlify, or similar platform

### Docker Deployment (Optional)
```bash
# Build and run with Docker Compose
docker-compose up -d
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a Pull Request

## 📞 Support

For technical support or questions:

- **Email**: oromiasciencetechnology@gmail.com
- **Phone**: +251-91836-5217
- **Address**: Finfinne (Addis Ababa), Nifas Silk-Lafto

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🏢 About OSTO

The Oromia Science & Technology Office (OSTO) is dedicated to advancing science and technology education and research in the Oromia region of Ethiopia. This internship portal facilitates connections between students and technology opportunities.

---

**Last Updated**: December 2025 
**Version**: 1.0.0
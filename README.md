# Kamran's Freelancer Portfolio

A professional 3D portfolio website with backend contact form management.

## Features

- 🎨 **3D Interactive Showcase** - Three.js powered 3D background
- 💼 **Professional Portfolio** - Services, projects, and contact information
- 📧 **Contact Form Backend** - Node.js/Express server to store submissions
- 📊 **Admin Panel** - View and manage contact submissions
- 🎵 **Advanced Features** - Voice commands, themes, particle effects
- 📱 **Responsive Design** - Works on all devices

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

This will install:
- `express` - Web server framework
- `cors` - Cross-Origin Resource Sharing
- `nodemon` - Development tool for auto-restart

### 2. Start the Server

For production:
```bash
npm start
```

For development (auto-restart on file changes):
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 3. Access the Website

- **Main Portfolio**: `http://localhost:3000`
- **Admin Panel**: `http://localhost:3000/admin.html`
- **API Endpoints**: 
  - `POST /api/contact` - Submit contact form
  - `GET /api/contacts` - Get all contacts
  - `GET /api/stats` - Get statistics

## File Structure

```
├── index.html              # Main portfolio website
├── admin.html              # Admin panel for viewing contacts
├── style.css               # Website styling
├── freelancer-script.js    # Frontend JavaScript
├── server.js               # Backend Node.js server
├── package.json            # Dependencies and scripts
├── data/                   # Data storage directory
│   └── contacts.json       # Contact submissions (auto-created)
└── README.md               # This file
```

## Contact Form Data

When someone submits the contact form, the following data is stored:

```json
{
  "id": "unique-timestamp-id",
  "fullName": "Client Name",
  "clientEmail": "client@email.com",
  "projectType": "Web Development",
  "projectDescription": "Project details...",
  "budget": "5000-10000",
  "timeline": "1-2months",
  "submittedAt": "2025-01-XX",
  "status": "new"
}
```

## API Endpoints

### Submit Contact Form
```bash
POST /api/contact
Content-Type: application/json

{
  "fullName": "John Doe",
  "clientEmail": "john@example.com",
  "projectType": "3D Website",
  "projectDescription": "I need a 3D interactive website",
  "budget": "5000-10000",
  "timeline": "2-3months"
}
```

### Get All Contacts (Admin)
```bash
GET /api/contacts
```

### Get Statistics
```bash
GET /api/stats
```

### Update Contact Status
```bash
PUT /api/contacts/:id
Content-Type: application/json

{
  "status": "in-progress"
}
```

## Environment Variables

You can set the following environment variables:

- `PORT` - Server port (default: 3000)

## Deployment

### Local Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Deploy to Cloud
1. Upload all files to your server
2. Run `npm install` on the server
3. Set environment variables if needed
4. Start with `npm start` or use PM2 for process management

## Contact Information

- **Developer**: Kamran Nizamani
- **Email**: kamrannizamani77@gmail.com
- **Phone**: +923158229679
- **Location**: Khairpur Mirs, Pakistan
- **GitHub**: https://github.com/kamran-nizamani

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+), Three.js
- **Backend**: Node.js, Express.js
- **Storage**: JSON file-based storage
- **Styling**: Custom CSS with glassmorphism effects
- **Icons**: Font Awesome 6

## License

MIT License - Feel free to use this code for your own projects!

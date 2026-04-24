
# 💰 PlanPay Backend

> **Smart Expense Splitting for Groups** — A production-ready REST API built with Node.js that makes splitting bills effortless.

[![Node.js](https://img.shields.io/badge/Node.js-v18+-green?style=flat-square)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-v5.2-blue?style=flat-square)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas/Local-brightgreen?style=flat-square)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-ISC-yellow?style=flat-square)](LICENSE)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 **JWT Authentication** | Secure signup, login, and password reset with bcryptjs encryption |
| 🎉 **Event Management** | Create and manage group events, trips, vacations, or parties |
| 💸 **Smart Bill Splitting** | Split expenses equally or with custom amounts per person |
| 💳 **Stripe Integration** | Real payment processing with webhook support |
| 📲 **Smart Notifications** | Get alerted on event invites and payment confirmations |
| 📁 **File Uploads** | Handle user profile pictures and event attachments |
| 📧 **Email Support** | Automated emails via SendGrid & Nodemailer |
| 🔒 **OAuth Support** | Google authentication integration ready |

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| **Runtime** | Node.js |
| **Framework** | Express.js v5.2 |
| **Database** | MongoDB + Mongoose |
| **Authentication** | JWT + bcryptjs + Passport |
| **Payments** | Stripe API |
| **File Handling** | Multer |
| **Email** | Nodemailer + SendGrid |
| **Development** | Nodemon |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18 or higher
- **MongoDB** (Atlas or local instance)
- **Stripe Account** (free tier available)

### Installation

```bash
# Clone the repository
git clone https://github.com/SabihaMishu/PlanPay-Backend-Using-Node.js-with-API.git
cd PlanPay-Backend-Using-Node.js-with-API

# Install dependencies
npm install

# Set up environment variables (see below)
cp .env.example .env

# Start development server
npm run dev
```

### Environment Setup

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://your_localhost/planpay

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_key_here

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USERNAME=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# SendGrid (Alternative)
SENDGRID_API_KEY=SG.your_api_key

# OAuth (Optional)
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

### Stripe Webhook Setup (Development)

```bash
# Install Stripe CLI and run
stripe listen --forward-to localhost:5000/api/payments/webhook

# Copy the webhook secret from CLI output to your .env file
```

### Running the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

---

## 📚 API Documentation

### Authentication Routes
```
POST   /api/auth/register           - Create account
POST   /api/auth/login              - Login to account
POST   /api/auth/forgot-password    - Request password reset
PUT    /api/auth/reset-password/:token - Reset password
```

### User Routes
```
GET    /api/users/profile           - Get user profile
```

### Event Routes
```
POST   /api/events                  - Create new event
GET    /api/events                  - Get all user events
GET    /api/events/:id              - Get event details
PATCH  /api/events/:id/add-participant - Add user to event
```

### Payment Routes
```
POST   /api/payments/create-intent  - Create Stripe Payment Intent
POST   /api/payments/pay            - Process payment
POST   /api/payments/webhook        - Stripe webhook handler
GET    /api/payments/:eventId       - Get event payments
```

### Notification Routes
```
GET    /api/notifications           - Get all notifications
PATCH  /api/notifications/:id/read  - Mark as read
```

---

## 🏗️ Project Architecture

```
PlanPay-Backend/
├── server.js                 # Entry point & DB connection
├── app.js                    # Express app initialization
├── config/                   # Configuration files
├── controllers/              # Business logic handlers
│   ├── authController.js
│   ├── eventController.js
│   ├── paymentController.js
│   └── notificationController.js
├── models/                   # Database schemas
│   ├── User.js
│   ├── Event.js
│   ├── Payment.js
│   └── Notification.js
├── routes/                   # API route definitions
│   ├── authRoutes.js
│   ├── eventRoutes.js
│   ├── paymentRoutes.js
│   └── notificationRoutes.js
├── middleware/               # Custom middlewares
│   ├── authMiddleware.js
│   └── uploadMiddleware.js
├── utils/                    # Helper functions
│   ├── tokenUtils.js
│   ├── emailService.js
│   └── stripeService.js
└── .env                      # Environment variables
```

---

## 💡 Usage Examples

### Register a New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123",
    "name": "John Doe"
  }'
```

### Create an Event
```bash
curl -X POST http://localhost:5000/api/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Weekend Trip",
    "description": "Trip to mountains",
    "totalAmount": 500
  }'
```

### Process Payment
```bash
curl -X POST http://localhost:5000/api/payments/create-intent \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "event_id_here",
    "amount": 150
  }'
```

---

## 🔒 Security Features

✅ **JWT-based Authentication** - Secure token-based session management  
✅ **Password Encryption** - bcryptjs with salt rounds  
✅ **CORS Protection** - Cross-origin request handling  
✅ **Environment Variables** - Sensitive data protection  
✅ **Stripe Webhook Verification** - Signature validation  
✅ **Mongoose Data Validation** - Schema-level validation  

---

## 🧪 Testing

Currently, test suite is not configured. Contributions welcome!

```bash
npm test
```

---

## 📦 Dependencies

- **express** - Web framework
- **mongoose** - MongoDB ODM
- **jsonwebtoken** - JWT authentication
- **bcryptjs** - Password hashing
- **stripe** - Payment processing
- **multer** - File uploads
- **nodemailer** - Email service
- **passport** - OAuth support
- **cors** - Cross-origin handling

---

## 🤝 Contributing

Contributions are welcome! Please feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the **ISC License** - see the LICENSE file for details.

---

## 🙋 Support

For issues, feature requests, or questions, please open an [Issue](https://github.com/SabihaMishu/PlanPay-Backend-Using-Node.js-with-API/issues).

---

## 👨‍💻 Author

**Sabiha Mishu**  
GitHub: [@SabihaMishu](https://github.com/SabihaMishu)

---

<div align="center">

**Made with ❤️ by Sabiha Mishu**

[Give it a ⭐ if you find it useful!](https://github.com/SabihaMishu/PlanPay-Backend-Using-Node.js-with-API)

</div>

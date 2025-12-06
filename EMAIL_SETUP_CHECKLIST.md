# 📧 Email Notifications - Quick Setup Checklist

## ✅ Files Modified/Created

### Backend Files:
- [x] `pom.xml` - Added email dependency
- [x] `application.properties` - Email configuration
- [x] `EmailService.java` - NEW (Email sending logic)
- [x] `Order.java` - Added tracking timestamps
- [x] `OrderController.java` - Email integration

---

## 🚀 Quick Setup (3 Steps)

### **Step 1: Configure Your Email** ⚙️

Edit: `backend/kovai_stories/src/main/resources/application.properties`

Replace these lines:
```properties
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

**Get Gmail App Password:**
1. Google Account → Security → 2-Step Verification (enable it)
2. Security → App passwords → Generate
3. Copy the 16-character password
4. Paste in `application.properties`

---

### **Step 2: Install Dependencies** 📦

```bash
cd d:\Thiranity\Kovai_stories\backend\kovai_stories
mvn clean install
```

---

### **Step 3: Restart Backend** 🔄

Restart your Spring Boot application.

---

## 📨 What You Get

### **Automatic Emails Sent When:**
1. ✅ Customer places order → **Confirmation email**
2. ✅ Admin updates status → **Status update email**
3. ✅ Order cancelled → **Cancellation email**

### **Email Features:**
- Professional HTML design
- Order details & tracking link
- Color-coded status badges
- Mobile-responsive
- Personalized with customer name

---

## 🎯 New API Endpoint (Admin Only)

```http
PUT /api/orders/{orderId}/status
Authorization: Bearer {admin-token}

{
  "status": "SHIPPED"
}
```

**Available Statuses:**
- `PENDING`
- `CONFIRMED`
- `PROCESSING`
- `SHIPPED`
- `OUT_FOR_DELIVERY`
- `DELIVERED`
- `CANCELLED`

---

## 🧪 Quick Test

1. Create a test order from frontend
2. Check email inbox for confirmation
3. Update order status (admin panel)
4. Verify status update email received

---

## 🔧 Troubleshooting

**Email not sending?**
- ✅ Check Gmail app password (not regular password)
- ✅ Enable 2-Step Verification in Google Account
- ✅ Check console for error messages
- ✅ Verify port 587 is not blocked

**Email in spam?**
- Add sender to contacts
- Mark as "Not Spam"

---

## 📊 Order Status Flow

```
NEW ORDER
   ↓
CONFIRMED (email sent)
   ↓
PROCESSING (email sent)
   ↓
SHIPPED (email sent)
   ↓
OUT_FOR_DELIVERY (email sent)
   ↓
DELIVERED (email sent)
```

---

## 🎉 Done!

Your order tracking now includes **professional email notifications**!

Customers will be automatically notified at every step of their order journey.

**See `EMAIL_NOTIFICATIONS_GUIDE.md` for detailed documentation.**

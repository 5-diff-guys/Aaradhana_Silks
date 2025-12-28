# Kovai Stories Admin - Android App

A modern Android application built with Java for managing the Kovai Stories admin panel. This app provides a native Android experience with Material Design 3 components.

## Features

- **Authentication**: Secure login with token-based authentication
- **Dashboard**: View statistics including revenue, products, users, and orders
- **Product Management**: View, add, edit, and delete products with discount management
- **Order Management**: View and update order status and payment status
- **User Management**: View user summaries with order history
- **Modern UI**: Material Design 3 with beautiful cards and animations

## Tech Stack

- **Language**: Java
- **UI Framework**: Android SDK with Material Design 3
- **Networking**: Retrofit 2 with OkHttp
- **Image Loading**: Glide
- **Architecture**: Fragment-based navigation with Navigation Drawer

## Project Structure

```
app/
├── src/main/
│   ├── java/com/kovai/stories/admin/
│   │   ├── api/              # API service and interceptors
│   │   ├── models/           # Data models
│   │   ├── ui/               # Activities and Fragments
│   │   │   ├── auth/         # Login Activity
│   │   │   ├── dashboard/    # Dashboard Fragment
│   │   │   ├── products/     # Product Management
│   │   │   ├── orders/       # Order Management
│   │   │   └── users/        # User Management
│   │   └── utils/            # Utility classes
│   ├── res/                   # Resources (layouts, strings, colors)
│   └── AndroidManifest.xml
```

## Setup Instructions

1. **Open in Android Studio**
   - Open Android Studio
   - Select "Open an Existing Project"
   - Navigate to the `Admin/AndroidApp` folder

2. **Sync Gradle**
   - Android Studio will automatically sync Gradle dependencies
   - Wait for the sync to complete

3. **Configure API Base URL**
   - The API base URL is configured in `ApiClient.java`
   - Default: `https://kovai-stories.onrender.com/`
   - Modify if needed for local development

4. **Build and Run**
   - Connect an Android device or start an emulator
   - Click "Run" or press Shift+F10
   - The app will install and launch

## API Endpoints

The app connects to the following endpoints:

- `POST /api/auth/admin/login` - Admin login
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/products` - Get products (paginated)
- `POST /api/products` - Create product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product
- `GET /api/admin/orders` - Get all orders
- `PUT /api/admin/orders/{id}/status` - Update order status
- `PUT /api/admin/orders/{id}/payment-status` - Update payment status
- `GET /api/admin/user-orders/users-summary` - Get users summary

## Dependencies

- AndroidX libraries
- Material Design Components
- Retrofit 2.9.0
- OkHttp 4.12.0
- Glide 4.16.0

## Requirements

- Android Studio Hedgehog or later
- Minimum SDK: 24 (Android 7.0)
- Target SDK: 34 (Android 14)
- Java 8 or higher

## Features in Detail

### Dashboard
- Displays key metrics in colorful stat cards
- Grid layout with 2 columns
- Real-time data from API

### Product Management
- List view with product images
- Swipe to refresh
- Add/Edit/Delete functionality
- Discount management
- Pagination support

### Order Management
- List of all orders
- Update order status via dropdown
- Update payment status
- Order details display

### User Management
- User summary cards
- Total orders and spending
- Pending orders and payments
- View individual user orders

## Modern Design Features

- Material Design 3 components
- Card-based layouts
- Smooth animations
- Swipe to refresh
- Floating Action Buttons
- Navigation Drawer
- Color-coded status indicators
- Responsive layouts

## Notes

- The app uses SharedPreferences for token storage
- All API calls include authentication headers automatically
- Network errors are handled gracefully with user-friendly messages
- The app follows Material Design guidelines for a modern look

## License

This project is part of the Kovai Stories application suite.


# 💰 Expense Tracker App

A simple and intuitive expense tracking app built with React Native and Expo. Track your daily expenses, organize them by categories, and view your spending patterns.

## ✨ What This App Does

- 📱 **Track Expenses**: Add your daily expenses with amount, category, and notes
- 📊 **Categories**: Organize expenses into custom categories (Food, Transport, Shopping, etc.)
- 📈 **Dashboard**: View your total spending and recent expenses
- 🎨 **Dark/Light Mode**: Switch between themes for comfortable viewing
- 💾 **Local Storage**: Your data stays safe on your device

## 🚀 How to Run This Project

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start the App
```bash
npx expo start
```

### Step 3: Choose How to Run
- **📱 Phone**: Download Expo Go app and scan the QR code
- **🤖 Android**: Press `a` for Android emulator
- **🍎 iOS**: Press `i` for iOS simulator (Mac only)
- **🌐 Web**: Press `w` for web browser

## 📱 App Screens

- **Dashboard**: See your total expenses and recent spending
- **Add Expense**: Add new expenses with category and notes
- **All Expenses**: View and manage all your expenses
- **Categories**: Create and manage expense categories
- **Settings**: Change theme and app preferences

## 🛠️ Development Commands

```bash
npm start          # Start development server
npm run android    # Run on Android
npm run ios        # Run on iOS
npm run web        # Run on web
npm run lint       # Check code quality
```

## 📁 Project Structure

```
app/
├── (tabs)/           # Main screens
│   ├── index.tsx     # Dashboard
│   ├── add.tsx       # Add expense
│   ├── expenses.tsx  # All expenses
│   ├── categories.tsx # Categories
│   └── settings.tsx  # Settings
├── expenses/         # Expense details
└── _layout.tsx      # App layout
```

## 🔧 Files You Need to Know

- `app.json` - App configuration
- `package.json` - Dependencies and scripts
- `app/(tabs)/index.tsx` - Main dashboard screen
- `components/` - Reusable UI components
- `context/` - App state management

## 💡 Tips

- Data is stored locally on your device.
- You can create custom categories for your expenses.
- The app works offline.
- Dark mode is available for comfortable viewing.

---

**Built with React Native + Expo**

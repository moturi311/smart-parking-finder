**COLLABORATOR**
BENSO MAINA
SIMON MWANGI
ANDREW ONYANGO
ROBERT OCHIENG
BRIAN MOTURI

# 🇰🇪 Smart Parking Nairobi

A ultra-premium, AI-powered parking finder application for Nairobi, Kenya with immersive animations, glass morphism design, M-Pesa integration, and real-time analytics.

## Features

### Premium UI/UX
- **Glass Morphism Design** - Modern frosted glass effects throughout
- **Framer Motion Animations** - Smooth, cinematic transitions
- **3D Interactive Elements** - Hover effects and micro-interactions
- **Gradient System** - Beautiful color gradients and themes
- **Haptic Feedback** - Mobile vibration feedback for interactions

### 🇰🇪 Kenya-Specific Features
- **Nairobi Locations** - Westlands, CBD, KICC, Sarit Centre, Village Market
- **M-Pesa Integration** - Pay with M-Pesa, Airtel Money, or cards
- **KSH Currency** - All pricing in Kenyan Shillings (KSH 50-150/hour)
- **Local Amenities** - Security guards, CCTV, car wash services
- **Kenyan License Plates** - KCA/KCB format vehicle registration

### 🗺️ Real Mapbox Integration
- **Interactive Mapbox GL JS** - Real satellite and street view maps
- **Nairobi City Focus** - Centered on Nairobi CBD coordinates
- **Custom Parking Markers** - Real-time availability with KSH pricing
- **3D Map Controls** - Pitch, zoom, and navigation controls
- **Dynamic Style Switching** - Toggle between satellite and street views
- **Smooth Animations** - Fly-to animations when selecting parking spots

### Intelligent Parking System
- **AI Recommendations** - Smart parking suggestions
- **Real-time Availability** - Live parking spot updates
- **Price Predictions** - Dynamic pricing based on demand
- **Multi-step Booking** - Streamlined reservation process

### Admin Dashboard
- **Real-time Analytics** - Live revenue and occupancy data
- **Interactive Charts** - Beautiful data visualizations
- **Predictive Insights** - Occupancy forecasting
- **Export Functionality** - Data export capabilities

### PWA Ready
- **Offline Support** - Works without internet
- **Mobile Optimized** - Perfect mobile experience
- **Push Notifications** - Real-time updates
- **App-like Experience** - Install on home screen

## Tech Stack

- **React 18** with TypeScript
- **Mapbox GL JS** for interactive maps
- **Framer Motion** for animations
- **TailwindCSS** for styling
- **React Router** for navigation
- **Recharts** for data visualization
- **Lucide React** for icons
- **Context API** for state management

## Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Mapbox account (for real map integration)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd premium-parking-finder
```

2. Install dependencies
```bash
npm install
```

3. Set up Mapbox (Required for real map)
   - Create account at [mapbox.com](https://account.mapbox.com/)
   - Get your access token from [access tokens page](https://account.mapbox.com/access-tokens/)
   - Copy `.env.example` to `.env`
   - Add your token: `REACT_APP_MAPBOX_TOKEN=your_token_here`

4. Start the development server
```bash
npm start
```

5. Open [http://localhost:3001](http://localhost:3001) to view it in the browser.

## Available Pages

### Splash Screen (`/`)
- Cinematic loading animation
- Typewriter text effects
- Floating particles background
- Auto-navigation to home

### Home Page (`/home`)
- Search functionality
- Quick action buttons
- Recommended parking spots
- Premium feature banner

### Map View (`/map`)
- Interactive 3D-style map
- Real-time parking markers
- Bottom sheet details
- Filter controls

### Booking Flow (`/booking/:id`)
- Multi-step reservation process
- Time selection with suggestions
- Vehicle selection
- Payment integration
- Booking confirmation

### Admin Dashboard (`/admin`)
- Real-time metrics
- Revenue analytics
- Occupancy charts
- **Parking Location Management** - Add, edit, delete parking locations
- Interactive location cards with quick actions
- Comprehensive location details and features

## Design System

### Color Palette
```css
/* Primary Gradients */
--gradient-primary: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
--gradient-success: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
--gradient-warning: linear-gradient(135deg, #fa709a 0%, #fee140 100%);

/* Glass Morphism */
--glass-bg: rgba(255, 255, 255, 0.25);
--glass-border: rgba(255, 255, 255, 0.18);
```

### Typography
- **Primary Font**: Inter (Google Fonts)
- **Display**: Gradient text effects
- **Body**: Clean, readable typography

## Development Scripts

```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Analyze bundle size
npm run build && npx serve -s build
```

## Key Components

- **SplashScreen** - Animated loading screen
- **PremiumParkingCard** - Interactive parking spot cards
- **NotificationSystem** - Toast notifications
- **LoadingSpinner** - Various loading animations
- **ThemeProvider** - Dark/light theme management

## Mobile Features

- **Responsive Design** - Works on all screen sizes
- **Touch Gestures** - Swipe and tap interactions
- **Haptic Feedback** - Vibration on supported devices
- **PWA Support** - Install as native app

## Performance

- **Code Splitting** - Lazy loading for optimal performance
- **Image Optimization** - Compressed assets
- **Bundle Analysis** - Optimized bundle size
- **Caching Strategy** - Efficient resource caching

## Future Enhancements

- Real Mapbox integration
- Payment gateway integration
- Push notification system
- Machine learning recommendations
- Voice search capabilities
- AR navigation features

## License

This project is licensed under the MIT License.

---

**Built with ❤️ using React, Framer Motion, and TailwindCSS**
# smart-parking-finder

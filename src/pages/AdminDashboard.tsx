import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Car,
  DollarSign,
  Clock,
  MapPin,
  Settings,
  Download,
  RefreshCw,
  BarChart3,
  PieChart,
  Activity,
  Building2
} from 'lucide-react';
import { AreaChart, Area, PieChart as RechartsPieChart, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { analyticsAPI, parkingAPI, socketEvents, initializeSocket } from '../services/api';
import { useParking } from '../contexts/ParkingContext';
import ParkingLocationManager from '../components/ParkingLocationManager';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showLocationManager, setShowLocationManager] = useState(false);

  // Real-time dashboard data
  const [dashboardData, setDashboardData] = useState({
    totalRevenue: 0,
    totalBookings: 0,
    occupancyRate: 0,
    avgDuration: 0,
    revenueChange: 0,
    bookingsChange: 0,
    occupancyChange: 0,
    durationChange: 0,
    revenueData: [],
    locationStats: [],
  });
  const [error, setError] = useState<string | null>(null);

  // Mock chart data
  const revenueData = [
    { time: '00:00', revenue: 2400, bookings: 8 },
    { time: '04:00', revenue: 1600, bookings: 5 },
    { time: '08:00', revenue: 9000, bookings: 28 },
    { time: '12:00', revenue: 13600, bookings: 42 },
    { time: '16:00', revenue: 10400, bookings: 35 },
    { time: '20:00', revenue: 7600, bookings: 24 },
  ];

  const occupancyData = [
    { name: 'Westlands Square', value: 85, color: '#10b981' },
    { name: 'KICC Underground', value: 72, color: '#f59e0b' },
    { name: 'Sarit Centre', value: 95, color: '#ef4444' },
    { name: 'Village Market', value: 68, color: '#3b82f6' },
    { name: 'CBD Plaza', value: 78, color: '#8b5cf6' },
  ];

  const parkingSpotData = [
    { location: 'Westlands Square', total: 150, occupied: 128, revenue: 64800 },
    { location: 'KICC Underground', total: 200, occupied: 144, revenue: 57600 },
    { location: 'Sarit Centre', total: 100, occupied: 95, revenue: 95000 },
    { location: 'Village Market', total: 120, occupied: 82, revenue: 41000 },
    { location: 'CBD Plaza', total: 80, occupied: 62, revenue: 37200 },
  ];

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    setIsRefreshing(true);
    setError(null);
    try {
      const response = await analyticsAPI.getDashboard() as any;
      if (response && response.success) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    // Initialize socket connection
    const socket = initializeSocket();
    
    // Join admin room for real-time updates
    socketEvents.joinAdmin();
    
    // Load initial data
    fetchDashboardData();
    
    // Set up real-time event listeners
    socketEvents.onAnalyticsUpdated((data: any) => {
      console.log('Analytics updated:', data);
      setDashboardData(data);
    });

    socketEvents.onNewBooking((booking: any) => {
      console.log('New booking received:', booking);
      // Update dashboard metrics
      setDashboardData(prev => ({
        ...prev,
        totalBookings: prev.totalBookings + 1,
        totalRevenue: prev.totalRevenue + booking.pricing.totalAmount,
      }));
    });

    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchDashboardData();
    }, 30000);

    return () => {
      clearInterval(interval);
      socketEvents.removeAllListeners();
    };
  }, []);

  const handleRefresh = async () => {
    await fetchDashboardData();
    // Trigger analytics update for all connected clients
    try {
      await analyticsAPI.triggerUpdate();
    } catch (error) {
      console.error('Error triggering analytics update:', error);
    }
  };

  const MetricCard = ({ title, value, change, icon: Icon, color, prefix = '', suffix = '' }: any) => (
    <motion.div
      className="glass-card rounded-2xl p-6"
      whileHover={{ scale: 1.02, y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`glass-card rounded-full p-3 ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className={`flex items-center text-sm ${
          change >= 0 ? 'text-green-400' : 'text-red-400'
        }`}>
          {change >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
          {Math.abs(change)}%
        </div>
      </div>
      <div className="text-2xl font-bold text-white mb-1">
        {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
      </div>
      <div className="text-sm text-gray-400">{title}</div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      {/* Header */}
      <motion.header
        className="flex items-center justify-between mb-6"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="flex items-center space-x-4">
          <motion.button
            className="glass-card p-3 rounded-full"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/home')}
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </motion.button>
          <div>
            <h1 className="text-2xl font-bold gradient-text">Admin Dashboard</h1>
            <p className="text-gray-400 text-sm">Real-time parking analytics</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <motion.button
            className="glass-button px-4 py-2 rounded-xl flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowLocationManager(true)}
          >
            <Building2 className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-white">Manage Locations</span>
          </motion.button>

          <motion.button
            className="glass-button p-3 rounded-full"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleRefresh}
          >
            <RefreshCw className={`w-5 h-5 text-blue-400 ${isRefreshing ? 'animate-spin' : ''}`} />
          </motion.button>
          
          <motion.button
            className="glass-button p-3 rounded-full"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Download className="w-5 h-5 text-green-400" />
          </motion.button>

          <motion.button
            className="glass-button p-3 rounded-full"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Settings className="w-5 h-5 text-gray-400" />
          </motion.button>
        </div>
      </motion.header>

      {/* Time Range Selector */}
      <motion.div
        className="flex space-x-2 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {['1h', '24h', '7d', '30d'].map((range) => (
          <motion.button
            key={range}
            className={`px-4 py-2 rounded-xl text-sm font-medium ${
              selectedTimeRange === range
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                : 'glass-button text-gray-400'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedTimeRange(range)}
          >
            {range}
          </motion.button>
        ))}
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          title="Total Revenue"
          value={dashboardData.totalRevenue}
          change={dashboardData.revenueChange}
          icon={DollarSign}
          color="text-green-400"
          prefix="KSH "
        />
        <MetricCard
          title="Total Bookings"
          value={dashboardData.totalBookings}
          change={dashboardData.bookingsChange}
          icon={Car}
          color="text-blue-400"
        />
        <MetricCard
          title="Occupancy Rate"
          value={dashboardData.occupancyRate}
          change={dashboardData.occupancyChange}
          icon={Activity}
          color="text-purple-400"
          suffix="%"
        />
        <MetricCard
          title="Avg Duration"
          value={dashboardData.avgDuration}
          change={dashboardData.durationChange}
          icon={Clock}
          color="text-yellow-400"
          suffix="h"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Revenue Chart */}
        <motion.div
          className="glass-card rounded-2xl p-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Revenue Trend</h3>
            <BarChart3 className="w-5 h-5 text-green-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboardData.revenueData.length > 0 ? dashboardData.revenueData : revenueData}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="time" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0, 0, 0, 0.8)', 
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '8px'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#10b981" 
                  fillOpacity={1} 
                  fill="url(#revenueGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Occupancy Distribution */}
        <motion.div
          className="glass-card rounded-2xl p-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Occupancy by Location</h3>
            <PieChart className="w-5 h-5 text-blue-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <RechartsPieChart data={occupancyData} cx="50%" cy="50%" outerRadius={80}>
                  {occupancyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </RechartsPieChart>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0, 0, 0, 0.8)', 
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '8px'
                  }}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {occupancyData.map((item) => (
              <div key={item.name} className="flex items-center space-x-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs text-gray-300 truncate">{item.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Parking Locations Table */}
      <motion.div
        className="glass-card rounded-2xl p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Parking Locations</h3>
          <MapPin className="w-5 h-5 text-purple-400" />
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/20">
                <th className="text-left py-3 text-gray-400 font-medium">Location</th>
                <th className="text-left py-3 text-gray-400 font-medium">Occupancy</th>
                <th className="text-left py-3 text-gray-400 font-medium">Revenue</th>
                <th className="text-left py-3 text-gray-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {parkingSpotData.map((spot, index) => (
                <motion.tr
                  key={spot.location}
                  className="border-b border-white/10 hover:bg-white/5"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <td className="py-4">
                    <div className="flex items-center space-x-3">
                      <div className="glass-card rounded-full p-2">
                        <MapPin className="w-4 h-4 text-blue-400" />
                      </div>
                      <span className="text-white font-medium">{spot.location}</span>
                    </div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-gray-700 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-green-500"
                          style={{ width: `${(spot.occupied / spot.total) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-300">
                        {spot.occupied}/{spot.total}
                      </span>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className="text-green-400 font-semibold">
                      KSH {spot.revenue.toLocaleString()}
                    </span>
                  </td>
                  <td className="py-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      (spot.occupied / spot.total) > 0.9
                        ? 'bg-red-500/20 text-red-400'
                        : (spot.occupied / spot.total) > 0.7
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-green-500/20 text-green-400'
                    }`}>
                      {(spot.occupied / spot.total) > 0.9 ? 'Full' : 
                       (spot.occupied / spot.total) > 0.7 ? 'Busy' : 'Available'}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Live Updates Indicator */}
      <motion.div
        className="fixed bottom-4 right-4 glass-card rounded-full px-4 py-2 flex items-center space-x-2"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
      >
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        <span className="text-sm text-gray-300">Live Updates</span>
      </motion.div>

      {/* Parking Location Manager Modal */}
      {showLocationManager && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50">
          <ParkingLocationManager onClose={() => setShowLocationManager(false)} />
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

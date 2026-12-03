// components/NotificationBell.jsx
import React, { useState, useEffect, useRef } from 'react';
import { 
  Bell, 
  CheckCheck, 
  Trash2, 
  Loader2,
  Mail,
  AlertCircle,
  CheckCircle2,
  Info,
  XCircle,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { useNotifications } from '../service/notificationApi.js';

const NotificationBell = () => {
  const { 
    notifications, 
    unreadCount, 
    loading, 
    fetchNotifications, 
    markAsRead, 
    markAllAsRead, 
    deleteNotification 
  } = useNotifications();
  
  const [isOpen, setIsOpen] = useState(false);
  const [showAllNotifications, setShowAllNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setShowAllNotifications(false);
      }
    };
    document.addEventListener('pointerdown', handleClickOutside);
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setShowAllNotifications(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'success':
        return <CheckCircle2 size={16} className="text-emerald-400" />;
      case 'error':
        return <XCircle size={16} className="text-rose-400" />;
      case 'warning':
        return <AlertCircle size={16} className="text-amber-400" />;
      case 'info':
        return <Info size={16} className="text-blue-400" />;
      default:
        return <Mail size={16} className="text-gray-400" />;
    }
  };

  const handleMarkAsRead = async (id) => {
    await markAsRead(id);
    if (showAllNotifications) {
      fetchNotifications(); // Refresh if in full view
    }
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
    if (showAllNotifications) {
      fetchNotifications(); // Refresh if in full view
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      await deleteNotification(id);
    }
  };

  const handleBellClick = () => {
    if (showAllNotifications) {
      setShowAllNotifications(false);
    }
    setIsOpen(!isOpen);
  };

  const handleViewAll = () => {
    setShowAllNotifications(true);
  };

  const handleBack = () => {
    setShowAllNotifications(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={handleBellClick}
        className="relative rounded-lg p-2 text-gray-400 transition-all hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400/50"
        aria-label="Notifications"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls="notifications-popover"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div id="notifications-popover" role="dialog" aria-label="Notifications" className="notification-popover animate-in fade-in slide-in-from-top-2 z-[60] overflow-hidden">
            {/* Header */}
            <div className="notification-popover-head flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                {showAllNotifications ? (
                  <button
                    onClick={handleBack}
                    className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <ArrowLeft size={16} />
                  </button>
                ) : (
                  <Bell size={16} className="text-blue-400" />
                )}
                <h3 className="text-sm font-semibold text-white">
                  {showAllNotifications ? "All Notifications" : "Notifications"}
                </h3>
                {unreadCount > 0 && !showAllNotifications && (
                  <span className="rounded-full bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-medium text-blue-300">
                    {unreadCount} new
                  </span>
                )}
                {showAllNotifications && unreadCount > 0 && (
                  <span className="rounded-full bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-medium text-blue-300">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <CheckCheck size={12} />
                  Mark all read
                </button>
              )}
            </div>

            {/* Notifications List with animated height */}
            <div 
              className={`notification-list transition-all duration-300 ease-in-out overflow-y-auto ${showAllNotifications ? 'is-expanded' : ''}`}
            >
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 size={24} className="animate-spin text-blue-400" />
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                  <Bell size={32} className="text-gray-600 mb-2" />
                  <p className="text-sm text-gray-500">No notifications</p>
                  <p className="text-xs text-gray-600 mt-1">You're all caught up!</p>
                </div>
              ) : (
                <div className="divide-y divide-white/10">
                  {notifications.map((notification, index) => (
                    <div
                      key={notification._id}
                      className={`group relative px-4 py-3 transition-all duration-200 hover:bg-white/5 ${
                        !notification.read ? 'notification-unread' : ''
                      } animate-in slide-in-from-left fade-in`}
                      style={{ 
                        animationDelay: showAllNotifications ? `${index * 50}ms` : '0ms',
                        animationDuration: '300ms'
                      }}
                    >
                      <div className="flex gap-3">
                        {/* Icon */}
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
                          {getNotificationIcon(notification.type)}
                        </div>
                        
                        {/* Content */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className={`text-sm font-medium ${
                              !notification.read ? 'text-white' : 'text-gray-300'
                            }`}>
                              {notification.title}
                            </h4>
                            <button
                              onClick={() => handleDelete(notification._id)}
                              className="notification-action rounded p-0.5 text-gray-500 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-blue-400"
                              aria-label="Delete"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                          <p className="mt-0.5 text-xs text-gray-500 line-clamp-2">
                            {notification.message}
                          </p>
                          <div className="mt-1.5 flex items-center gap-3">
                            <div className="flex items-center gap-1 text-[10px] text-gray-600">
                              <Clock size={10} />
                              {new Date(notification.createdAt).toLocaleString()}
                            </div>
                            {!notification.read && (
                              <button
                                onClick={() => handleMarkAsRead(notification._id)}
                                className="notification-action text-[10px] font-medium text-blue-400 hover:text-blue-300 transition-colors"
                              >
                                Mark as read
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Unread indicator */}
                      {!notification.read && (
                        <div className="absolute left-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-blue-400" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="notification-popover-foot border-t border-white/10 px-4 py-2 text-center transition-all duration-300">
                {!showAllNotifications ? (
                  <button
                    onClick={handleViewAll}
                    className="text-xs text-gray-500 transition-colors hover:text-gray-300"
                  >
                    View all notifications ({notifications.length})
                  </button>
                ) : (
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Total: {notifications.length}</span>
                    <span>Unread: {unreadCount}</span>
                    <button
                      onClick={handleBack}
                      className="notification-action text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Show less
                    </button>
                  </div>
                )}
              </div>
            )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;

import React, { createContext, useContext, useState } from "react";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]); // ✅ store multiple messages

  const incrementNotification = (message) => {
    setNotifications((prev) => [...prev, message]); // add message to list
  };

  const resetNotification = () => {
    setNotifications([]); // clear all
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        notificationCount: notifications.length,
        incrementNotification,
        resetNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => useContext(NotificationContext);

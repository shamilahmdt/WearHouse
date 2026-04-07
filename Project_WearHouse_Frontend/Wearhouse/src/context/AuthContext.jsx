import React, { createContext, useContext, useEffect, useState } from "react";

const SignContext = createContext();

export const AuthContext = ({ children }) => {
  const [isAuthenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const access = localStorage.getItem("access");
    if (access) {
      setAuthenticated(true);
    } else {
      setAuthenticated(false);
    }
  }, []);

  // store both tokens
  const isAuth = (access, refresh) => {
    localStorage.setItem("access", access);
    localStorage.setItem("refresh", refresh);
    setAuthenticated(true);
  };

  // clear tokens (for logout)
  const logout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    setAuthenticated(false);
  };

  return (
    <SignContext.Provider value={{ isAuthenticated, isAuth, logout }}>
      {children}
    </SignContext.Provider>
  );
};

export const useSign = () => useContext(SignContext);

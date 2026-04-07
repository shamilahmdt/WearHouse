import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import "./App.css";
import { AuthContext } from "./context/AuthContext.jsx";
import { NotificationProvider } from "./context/NotificationContext.jsx";

createRoot(document.getElementById("root")).render(
  <AuthContext>
    <NotificationProvider>
      <App /> 
    </NotificationProvider> 
  </AuthContext>
);

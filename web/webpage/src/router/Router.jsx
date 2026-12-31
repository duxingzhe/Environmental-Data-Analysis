import {createBrowserRouter, Navigate,} from "react-router";
import Login from '../views/layout/Login.jsx'
import Error from '../views/error/Error.jsx'
import Index from "../views/layout/Index.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/index" replace />,
  },
  {
    path: "/index",
    element: <Index />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "*",
    element: <Error />,
  },
]);

export default router;
import {createBrowserRouter, Navigate,} from "react-router";
import Login from '../views/layout/Login.jsx'
import Error from '../views/error/Error.jsx'

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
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
import {createBrowserRouter, Navigate,} from "react-router";
import Index from '../views/layout/Index.jsx'
import Error from '../views/error/Error.jsx'
import Generator from '../views/generator/Generator.jsx'

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/Index" replace />,
  },
  {
    path: "/Index",
    element: <Index />,
  },
  {
    path: "/generator",
    element: <Generator />,
  },
  {
    path: "*",
    element: <Error />,
  },
]);

export default router;
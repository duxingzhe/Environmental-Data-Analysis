import { createBrowserRouter, Navigate } from "react-router";
import Index from '../views/layout/Index.jsx'
import Error from '../views/error/Error.jsx'
import Generator from '../views/generator/Generator.jsx'
import Disclaimer from '../views/disclaimer/Disclaimer.jsx'
import { hasAcceptedDisclaimer } from '../utils/disclaimerStore.js'

function RequireDisclaimer({ children }) {
  if (!hasAcceptedDisclaimer()) {
    return <Navigate to="/disclaimer" replace />;
  }
  return children;
}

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
    path: "/disclaimer",
    element: <Disclaimer />,
  },
  {
    path: "/generator",
    element: (
      <RequireDisclaimer>
        <Generator />
      </RequireDisclaimer>
    ),
  },
  {
    path: "*",
    element: <Error />,
  },
]);

export default router;

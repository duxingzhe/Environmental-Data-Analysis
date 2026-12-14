import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import router from './router/Router.jsx'
import { ConfigProvider } from 'antd';
import { RouterProvider } from "react-router/dom";
import envTheme from "./style/Token.jsx";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ConfigProvider theme={envTheme}>
      <RouterProvider router={router} />,
    </ConfigProvider>
  </StrictMode>,
)

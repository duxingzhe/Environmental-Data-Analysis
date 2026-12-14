import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ConfigProvider } from 'antd';

const envTheme = {
  cssVar: true,
  token: {
    colorPrimary: '#0E7C6B',
    borderRadius: 6,
    // 以下为自定义 token，可通过 cssVar 生成的 --ant-color-* 变量在样式中复用。
    // 仅保留基础色，透明/混合色由样式中的 color-mix() 计算得出，避免 token 膨胀。
    colorNavBg: '#1B3A4B',
    colorBrandInk: '#103D61',
    colorEventWarn: '#E8A33D',
    colorEventCritical: '#D9534F',
    colorTableHeaderBg: '#E6EEF0',
  },
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ConfigProvider theme={envTheme}>
      <App />
    </ConfigProvider>
  </StrictMode>,
)

import {ConfigProvider} from "antd";
import {getThemeConfig} from "../style/Token.jsx";
import {useThemeStore} from "../store/themeStore.js";
import {RouterProvider} from "react-router";
import router from '../router/Router.jsx'

export default function App() {
  const isDarkMode = useThemeStore((state) => state.isDarkMode);
  return (
    <ConfigProvider theme={getThemeConfig(isDarkMode)}>
      <RouterProvider router={router} />
    </ConfigProvider>
  );
}
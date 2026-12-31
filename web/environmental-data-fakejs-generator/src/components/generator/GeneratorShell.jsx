import { Button, Switch, Tooltip } from 'antd';
import {
  ArrowLeftOutlined,
  BulbOutlined,
  DatabaseOutlined,
  ExperimentOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { siteConfig } from '../../config/siteConfig.js';
import { useThemeStore } from '../../store/themeStore.js';
import './GeneratorKit.css';

/**
 * 模拟数据生成页统一外壳：页头品牌、随机种子、返回按钮、主题切换、内容区与页脚。
 * 页面内容需包裹在 antd <App> 中，以支持内部控件使用 App.useApp() 的全局提示。
 */
export function GeneratorShell({
  subtitle = '模拟数据生成',
  seed,
  seedTip = '固定随机种子可复现同一批模拟数据',
  backText = '返回首页',
  backTo = '/Index',
  footer,
  children,
}) {
  const navigate = useNavigate();
  const isDarkMode = useThemeStore((state) => state.isDarkMode);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <div className="gen-page">
      <header className="gen-header">
        <div className="gen-header__inner">
          <div className="gen-header__brand">
            <span className="gen-header__mark"><ExperimentOutlined /></span>
            <div>
              <strong>{siteConfig.systemName}</strong>
              {subtitle && <span>{subtitle}</span>}
            </div>
          </div>
          <div className="gen-header__actions">
            {seed !== undefined && seed !== null && (
              <Tooltip title={seedTip}>
                <span className="gen-seed-chip">
                  <DatabaseOutlined />
                  Seed {seed}
                </span>
              </Tooltip>
            )}
            <Button
              ghost
              size="small"
              icon={<ArrowLeftOutlined />}
              className="gen-header__btn"
              onClick={() => navigate(backTo)}
            >
              {backText}
            </Button>
            <Tooltip title={isDarkMode ? '切回浅色' : '切换暗色'}>
              <Switch
                size="small"
                checked={isDarkMode}
                onChange={toggleTheme}
                checkedChildren={<BulbOutlined />}
                unCheckedChildren={<BulbOutlined />}
              />
            </Tooltip>
          </div>
        </div>
      </header>

      <main className="gen-main">{children}</main>

      {footer && <footer className="gen-footer">{footer}</footer>}
    </div>
  );
}

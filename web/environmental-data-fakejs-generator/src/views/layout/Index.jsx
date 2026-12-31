import {
  ArrowRightOutlined,
  DatabaseOutlined,
  EnvironmentOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { Button } from 'antd';
import { useNavigate } from 'react-router';
import AuthLayout from '../../components/AuthLayout.jsx';
import { siteConfig } from '../../config/siteConfig.js';
import './Index.css';

const title = siteConfig.systemName;

const features = [
  { icon: EnvironmentOutlined, text: '环境监测数据统一登记' },
  { icon: DatabaseOutlined, text: '资源台账集中管理' },
  { icon: SafetyCertificateOutlined, text: '数据留存安全可追溯' },
];

export default function Index() {
  const navigate = useNavigate();

  return (
    <AuthLayout
      badge="规范登记 · 智慧监管"
      title={title}
      description="统一登记、汇聚与管理环境监测及资源数据，让每一份数据都成为守护绿水青山的依据。"
      features={features}
      cardClassName="index-card"
    >
      <div className="auth-card__head">
        <h2>欢迎使用</h2>
        <p>进入系统前，请先阅读并同意免责声明与数据风险提示</p>
      </div>

      <Button
        type="primary"
        size="large"
        block
        className="auth-submit index-card__enter"
        onClick={() => navigate('/disclaimer')}
      >
        阅读免责声明并进入
        <ArrowRightOutlined />
      </Button>

      <div className="auth-card__footer">
        <SafetyCertificateOutlined />
        模拟数据仅限测试与演示，严禁导入生产环境
      </div>
    </AuthLayout>
  );
}

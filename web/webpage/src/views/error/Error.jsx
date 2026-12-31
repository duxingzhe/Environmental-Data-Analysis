import {
  CompassOutlined,
  DatabaseOutlined,
  EnvironmentOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { Button } from 'antd';
import { useNavigate } from 'react-router';
import AuthLayout from '../../components/AuthLayout.jsx';
import { siteConfig } from '../../config/siteConfig.js';
import './Error.css';

const title = siteConfig.systemName;

const notes = [
  { icon: EnvironmentOutlined, text: '监测点位未备案' },
  { icon: DatabaseOutlined, text: '台账记录不存在' },
  { icon: SafetyCertificateOutlined, text: '访问路径已留痕' },
];

function ErrorPage() {
  const navigate = useNavigate();

  return (
    <AuthLayout
      badge="监测坐标未收录"
      title={title}
      description="当前访问的登记入口或监测点位未在平台台账中备案，可能已迁移、撤销或路径有误。"
      features={notes}
      cardClassName="error-card"
    >
      <div className="error-card__code">
        <CompassOutlined />
        <span>404</span>
      </div>

      <div className="auth-card__head">
        <h2>未找到登记记录</h2>
        <p>该资源环境数据台账不存在，请返回系统首页重新进入。</p>
      </div>

      <Button
        type="primary"
        size="large"
        block
        className="auth-submit"
        onClick={() => navigate('/')}
      >
        返回系统首页
      </Button>

      <div className="auth-card__footer">
        <SafetyCertificateOutlined />
        如需核实台账信息，请联系数据管理员
      </div>
    </AuthLayout>
  );
}

export default function Error() {
  return <ErrorPage />;
}

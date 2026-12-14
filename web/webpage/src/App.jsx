import { useState } from 'react';
import {
  DatabaseOutlined,
  EnvironmentOutlined,
  GlobalOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  App as AntApp,
  Button,
  Checkbox,
  Form,
  Input,
  Typography,
} from 'antd';
import './App.css';

const features = [
  { icon: EnvironmentOutlined, text: '环境监测数据统一登记' },
  { icon: DatabaseOutlined, text: '资源台账集中管理' },
  { icon: SafetyCertificateOutlined, text: '数据留存安全可追溯' },
];

function LoginPage() {
  const { message } = AntApp.useApp();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      message.info('表单校验通过，认证服务接入后即可登录。');
    }, 600);
  };

  return (
    <div className="login-page">
      <header className="login-header">
        <div className="login-brand">
          <span className="login-brand__mark"><GlobalOutlined /></span>
          <span>环境数据登记系统</span>
        </div>
        <span className="login-header__tag">资源环境数据管理平台</span>
      </header>

      <main className="login-main">
        <section className="login-intro">
          <div className="login-intro__badge">
            <span className="login-intro__dot" />
            规范登记 · 智慧监管
          </div>
          <h1>环境数据登记系统</h1>
          <p className="login-intro__desc">
            统一登记、汇聚与管理环境监测及资源数据，
            让每一份数据都成为守护绿水青山的依据。
          </p>
          <ul className="login-features">
            {features.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span className="login-features__icon"><Icon /></span>
                {text}
              </li>
            ))}
          </ul>
        </section>

        <section className="login-card">
          <div className="login-card__head">
            <h2>账户登录</h2>
            <p>请使用平台分配的账号登录</p>
          </div>

          <Form
            layout="vertical"
            requiredMark={false}
            initialValues={{ remember: true }}
            onFinish={handleSubmit}
          >
            <Form.Item
              label="用户名"
              name="username"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input
                size="large"
                prefix={<UserOutlined />}
                placeholder="请输入用户名"
                autoComplete="username"
              />
            </Form.Item>

            <Form.Item
              label="密码"
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                size="large"
                prefix={<LockOutlined />}
                placeholder="请输入密码"
                autoComplete="current-password"
              />
            </Form.Item>

            <div className="login-card__options">
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>记住我</Checkbox>
              </Form.Item>
              <Typography.Link
                href="#"
                onClick={(event) => event.preventDefault()}
              >
                忘记密码？
              </Typography.Link>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              block
              loading={submitting}
              className="login-submit"
            >
              登录
            </Button>
          </Form>

          <div className="login-card__footer">
            <SafetyCertificateOutlined />
            仅限授权人员访问，登录行为将被记录
          </div>
        </section>
      </main>

      <footer className="login-footer">
        © 2026 环境数据登记系统 · 数据安全管理平台
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AntApp>
      <LoginPage />
    </AntApp>
  );
}

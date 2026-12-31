import { useState } from 'react';
import {
  DatabaseOutlined,
  EnvironmentOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  App as AntApp,
  Button,
  Checkbox,
  Form,
  Typography,
} from 'antd';
import FormField from '../../components/FormField.jsx';
import AuthLayout from '../../components/AuthLayout.jsx';
import { siteConfig } from '../../config/siteConfig.js';
import './Login.css';

const title = siteConfig.systemName;

const features = [
  { icon: EnvironmentOutlined, text: '环境监测数据统一登记' },
  { icon: DatabaseOutlined, text: '资源台账集中管理' },
  { icon: SafetyCertificateOutlined, text: '数据留存安全可追溯' },
];

function LoginCard() {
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
    <>
      <div className="auth-card__head">
        <h2>账户登录</h2>
        <p>请使用平台分配的账号登录</p>
      </div>

      <Form
        layout="vertical"
        requiredMark={false}
        initialValues={{ remember: true }}
        onFinish={handleSubmit}
      >
        <FormField
          label="用户名"
          name="username"
          prefix={<UserOutlined />}
          placeholder="请输入用户名"
          autoComplete="username"
          rules={[{ required: true, message: '请输入用户名' }]}
        />
        <FormField
          label="密码"
          name="password"
          prefix={<LockOutlined />}
          placeholder="请输入密码"
          autoComplete="current-password"
          password
          rules={[{ required: true, message: '请输入密码' }]}
        />

        <div className="auth-card__options">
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
          className="auth-submit"
        >
          登录
        </Button>
      </Form>

      <div className="auth-card__footer">
        <SafetyCertificateOutlined />
        仅限授权人员访问，登录行为将被记录
      </div>
    </>
  );
}

export default function Login() {
  return (
    <AuthLayout
      badge="规范登记 · 智慧监管"
      title={title}
      description="统一登记、汇聚与管理环境监测及资源数据，让每一份数据都成为守护绿水青山的依据。"
      features={features}
    >
      <LoginCard />
    </AuthLayout>
  );
}

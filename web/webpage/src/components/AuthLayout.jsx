import { GlobalOutlined } from '@ant-design/icons';
import { App as AntApp } from 'antd';
import Features from './Features.jsx';
import { siteConfig } from '../config/siteConfig.js';
import './AuthLayout.css';

const currentYear = new Date().getFullYear()

export default function AuthLayout({
  badge,
  title,
  description,
  features = [],
  cardClassName = '',
  children,
}) {
  return (
    <AntApp>
      <div className="auth-page">
        <header className="auth-header">
          <div className="auth-brand">
            <span className="auth-brand__mark"><GlobalOutlined /></span>
            <span>{title}</span>
          </div>
          <span className="auth-header__tag">资源环境数据管理平台</span>
        </header>

        <main className="auth-main">
          <section className="auth-intro">
            <div className="auth-intro__badge">
              <span className="auth-intro__dot" />
              {badge}
            </div>
            <h1>{title}</h1>
            <p className="auth-intro__desc">{description}</p>
            <Features items={features} />
          </section>

          <section className={`auth-card${cardClassName ? ` ${cardClassName}` : ''}`}>
            {children}
          </section>
        </main>

        <footer className="auth-footer">
          © {currentYear} {siteConfig.systemName} · 数据安全管理平台
        </footer>
      </div>
    </AntApp>
  );
}

import { useState } from 'react';
import { App as AntApp, Alert, Button, Checkbox, Switch, Tooltip } from 'antd';
import {
  ArrowRightOutlined,
  BulbOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DesktopOutlined,
  DisconnectOutlined,
  FileProtectOutlined,
  GlobalOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { siteConfig } from '../../config/siteConfig.js';
import { useThemeStore } from '../../store/themeStore.js';
import {
  acceptDisclaimer,
  clearDisclaimer,
  hasAcceptedDisclaimer,
} from '../../utils/disclaimerStore.js';
import './Disclaimer.css';

const RISK_ITEMS = [
  {
    title: '数据均为虚构，不具备真实性',
    desc: '企业名称、排口信息、监测浓度、超标事件等均由 Faker 随机生成，可能与真实主体或真实监测结果相似，纯属巧合，不代表任何实际环境状况。',
  },
  {
    title: '严禁用于正式业务与生产环境',
    desc: '不得将模拟数据用于环境执法、行政处罚、监测报告、统计上报、信息公开等正式场景，严禁导入生产数据库或对外提供决策依据。',
  },
  {
    title: '禁止误导性传播与展示',
    desc: '不得以截图、录屏、导出文件等形式将模拟数据包装为真实监测结果对外传播，或用于可能使他人误认为真实数据的演示材料。',
  },
  {
    title: '使用与传播责任自负',
    desc: '因误用、滥用、篡改或违规传播本工具生成的数据所引发的任何争议、损失或法律责任，均由使用者自行承担。',
  },
];

const HIGHLIGHTS = [
  {
    icon: DisconnectOutlined,
    title: '不联网，无接口请求',
    desc: '生成过程不会向任何服务器发起请求。',
  },
  {
    icon: DesktopOutlined,
    title: '本地运行，浏览器内完成',
    desc: '数据由当前页面的 JavaScript 实时计算生成。',
  },
  {
    icon: LockOutlined,
    title: '不上传，不存云端',
    desc: '输入参数与生成结果只存在于本机内存。',
  },
];

const STEPS = [
  { index: '1', label: '平台首页', active: false },
  { index: '2', label: '同意免责声明', active: true },
  { index: '3', label: '选择生成页面', active: false },
];

const GENERATOR_PAGES = [
  {
    path: '/generator',
    icon: ThunderboltOutlined,
    direction: '方向二',
    title: '连续超标模拟生成',
    desc: '生成监测浓度值，按限值判定超标并合并连续超标事件，输出 MariaDB INSERT 语句。',
    output: 'MariaDB SQL',
  },
];

function DisclaimerContent() {
  const navigate = useNavigate();
  const { message } = AntApp.useApp();
  const isDarkMode = useThemeStore((state) => state.isDarkMode);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const acceptedInitially = hasAcceptedDisclaimer();
  const [agreed, setAgreed] = useState(acceptedInitially);
  const [checked, setChecked] = useState(acceptedInitially);
  const [declined, setDeclined] = useState(false);

  const handleCheckChange = (event) => {
    const nextChecked = event.target.checked;
    setChecked(nextChecked);
    if (nextChecked) {
      setDeclined(false);
    } else if (agreed) {
      // 取消勾选视为撤回同意，立即锁定导航入口
      clearDisclaimer();
      setAgreed(false);
    }
  };

  const handleAgree = () => {
    if (!checked) {
      message.warning('请先勾选同意免责声明后再继续');
      return;
    }
    acceptDisclaimer();
    setAgreed(true);
    setDeclined(false);
    message.success('已同意免责声明，下方模拟数据生成页面入口已解锁');
  };

  const handleDecline = () => {
    clearDisclaimer();
    setAgreed(false);
    setChecked(false);
    setDeclined(true);
    message.warning('未同意免责声明，模拟数据生成页面入口已置灰，无法进入');
  };

  return (
    <div className={`disclaimer-page${isDarkMode ? ' is-dark' : ''}`}>
      <header className="disclaimer-header">
        <div className="disclaimer-header__inner">
          <div className="disclaimer-brand">
            <span className="disclaimer-brand__mark"><GlobalOutlined /></span>
            <div>
              <strong>{siteConfig.systemName}</strong>
              <span>模拟数据生成 · 本地离线运行</span>
            </div>
          </div>
          <div className="disclaimer-header__right">
            <ol className="disclaimer-steps" aria-label="使用步骤导航">
              {STEPS.map((step) => (
                <li key={step.index} className={step.active ? 'is-active' : ''}>
                  <span className="disclaimer-steps__num">{step.index}</span>
                  {step.label}
                </li>
              ))}
            </ol>
            <Tooltip title={isDarkMode ? '切换到明亮模式' : '切换到暗黑模式'}>
              <Switch
                size="small"
                aria-label="切换暗黑和明亮模式"
                checked={isDarkMode}
                onChange={toggleTheme}
                checkedChildren={<BulbOutlined />}
                unCheckedChildren={<BulbOutlined />}
              />
            </Tooltip>
          </div>
        </div>
      </header>

      <main className="disclaimer-main">
        <section className="disclaimer-intro">
          <span className="disclaimer-badge">
            <span className="disclaimer-badge__dot" />
            使用前必读 · 本地离线运行
          </span>
          <h1>
            先了解数据风险，
            <br />
            再选择要使用的模拟数据生成页面
          </h1>
          <p className="disclaimer-lead">
            本平台用于生成环境监测模拟数据，服务于开发、测试、演示与培训。
            工具完全在您的浏览器本地运行，不联网、不上传数据；但模拟数据一旦被误当作真实数据使用，
            可能带来严重风险。请先阅读并同意右侧免责声明，同意后下方的页面入口才会解锁。
          </p>

          <div className="disclaimer-highlights">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div className="disclaimer-highlight" key={item.title}>
                  <span className="disclaimer-highlight__icon"><Icon /></span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="disclaimer-route">
            <span className="disclaimer-route__label">使用流程</span>
            <span>平台首页</span>
            <ArrowRightOutlined />
            <span>阅读并同意免责声明</span>
            <ArrowRightOutlined />
            <span>点击已解锁的生成页面入口</span>
          </div>
        </section>

        <section className="disclaimer-card" aria-label="免责声明与数据风险提示">
          <div className="disclaimer-card__head">
            <span className="disclaimer-card__icon"><SafetyCertificateOutlined /></span>
            <div>
              <h2>数据风险与免责声明</h2>
              <p>请逐条阅读，勾选并点击同意后，页面入口才会解锁</p>
            </div>
          </div>

          <Alert
            className="disclaimer-alert"
            type="warning"
            showIcon
            icon={<WarningOutlined />}
            title="重要提示：本工具生成的均为虚构模拟数据"
            description="模拟数据不具备真实性、准确性与可追溯性，严禁用于任何正式监管、执法、对外报送或生产场景。"
          />

          {agreed && (
            <Alert
              className="disclaimer-alert"
              type="success"
              showIcon
              icon={<CheckCircleOutlined />}
              title="您已同意免责声明"
              description="下方“模拟数据生成页面”入口已解锁，可以点击进入；如撤回同意，入口会立即置灰并不可点击。"
            />
          )}

          {declined && (
            <Alert
              className="disclaimer-alert"
              type="error"
              showIcon
              icon={<CloseCircleOutlined />}
              title="您已选择不同意免责声明"
              description="页面下方的模拟数据生成入口已置灰，无法点击进入。如需使用，请重新勾选同意并点击同意按钮。"
            />
          )}

          <ol className="disclaimer-risks">
            {RISK_ITEMS.map((item, index) => (
              <li className="disclaimer-risk" key={item.title}>
                <span className="disclaimer-risk__num">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.desc}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="disclaimer-local">
            <span className="disclaimer-local__icon"><DesktopOutlined /></span>
            <div>
              <strong>本工具不联网，数据生成在本地完成</strong>
              <p>
                所有模拟数据由当前浏览器内的 JavaScript 实时计算生成，不会向任何服务器发送、存储或上传您的输入参数与生成结果。
                除“已同意免责声明”这一状态保存在本机浏览器外，本工具不保存任何生成数据。
              </p>
            </div>
          </div>

          <Checkbox
            className="disclaimer-check"
            checked={checked}
            onChange={handleCheckChange}
          >
            <span>
              我已阅读、理解并同意上述免责声明与数据风险提示，承诺仅将生成的模拟数据用于
              <strong>开发、测试、演示或培训</strong>，不用于生产环境、执法监管、正式报告或对外传播。
            </span>
          </Checkbox>

          <div className="disclaimer-actions">
            <Button
              type="primary"
              size="large"
              icon={agreed ? <CheckCircleOutlined /> : <ArrowRightOutlined />}
              disabled={!checked}
              className="disclaimer-actions__agree"
              onClick={handleAgree}
            >
              {agreed ? '已同意免责声明' : '同意免责声明并解锁入口'}
            </Button>
            <Button
              size="large"
              icon={<CloseCircleOutlined />}
              className="disclaimer-actions__decline"
              onClick={handleDecline}
            >
              {agreed ? '撤回同意' : '不同意'}
            </Button>
          </div>

          <p className="disclaimer-footnote">
            <FileProtectOutlined />
            未同意免责声明时，下方模拟数据生成页面入口将置灰且不可点击
          </p>
        </section>

        <section className={`disclaimer-nav${agreed ? '' : ' is-locked'}`} aria-label="模拟数据生成页面导航">
          <div className="disclaimer-nav__head">
            <div>
              <h3>模拟数据生成页面</h3>
              <p>同意免责声明后，点击下方入口进入对应的模拟数据生成页面</p>
            </div>
            <span className={`disclaimer-nav__status${agreed ? ' is-unlocked' : ''}`}>
              {agreed ? <CheckCircleOutlined /> : <LockOutlined />}
              {agreed ? '已解锁，可点击进入' : '未同意免责声明，入口已置灰'}
            </span>
          </div>

          <div className="disclaimer-nav__grid">
            {GENERATOR_PAGES.map((page) => {
              const Icon = page.icon;
              return (
                <button
                  key={page.path}
                  type="button"
                  className={`disclaimer-nav-card${agreed ? '' : ' is-disabled'}`}
                  disabled={!agreed}
                  aria-disabled={!agreed}
                  onClick={() => navigate(page.path)}
                >
                  <span className="disclaimer-nav-card__icon"><Icon /></span>
                  <span className="disclaimer-nav-card__body">
                    <span className="disclaimer-nav-card__badges">
                      <span className="disclaimer-nav-card__badge">{page.direction}</span>
                      <span className="disclaimer-nav-card__badge disclaimer-nav-card__badge--output">
                        {page.output}
                      </span>
                    </span>
                    <strong className="disclaimer-nav-card__title">{page.title}</strong>
                    <span className="disclaimer-nav-card__desc">{page.desc}</span>
                    <span className="disclaimer-nav-card__action">
                      {agreed ? (
                        <>
                          进入生成页面
                          <ArrowRightOutlined />
                        </>
                      ) : (
                        <>
                          <LockOutlined />
                          同意免责声明后解锁
                        </>
                      )}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="disclaimer-footer">
        © {new Date().getFullYear()} {siteConfig.systemName} · 本地离线生成，仅用于测试与演示
      </footer>
    </div>
  );
}

export default function Disclaimer() {
  return (
    <AntApp>
      <DisclaimerContent />
    </AntApp>
  );
}

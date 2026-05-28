import { useState } from 'react';
// import { login, loginBySms, sendSmsCode, oauthLogin, register } from '../api/auth';
// import { ApiError } from '../api/client';
import { setTokens, setStoredUser } from '../api/client';
import type { UserInfo, TokenPair } from '../types/auth';

interface Props {
  onLogin: (userInfo: UserInfo, token: TokenPair) => void;
}

export default function LoginPage({ onLogin }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [tab, setTab] = useState<'password' | 'sms'>('password');
  const [employeeId, setEmployeeId] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);
  const [smsSent, setSmsSent] = useState(false);
  const [smsCountdown, setSmsCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const switchMode = (m: 'login' | 'register') => {
    setMode(m);
    setError('');
    setSuccess('');
  };

  const startCountdown = () => {
    setSmsSent(true);
    setSmsCountdown(60);
    const t = setInterval(() => {
      setSmsCountdown(prev => {
        if (prev <= 1) { clearInterval(t); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const sendSms = () => {
    if (!phone || phone.length < 11) { setError('请输入正确的手机号（11位）'); return; }
    setError('');
    setSuccess('');
    // [临时] 断开后端短信接口，直接本地倒计时
    startCountdown();
  };

  const handleLogin = async () => {
    setSuccess('');

    if (!employeeId.trim()) { setError('工号不能为空，请输入您的工号'); return; }
    if (!phone.trim()) { setError('手机号不能为空'); return; }
    if (phone.length < 11) { setError('手机号格式不正确，请输入11位手机号'); return; }

    if (tab === 'password') {
      if (!password.trim()) { setError('请输入密码'); return; }
      if (password.length < 6) { setError('密码至少6位'); return; }
    } else {
      if (!smsCode.trim()) { setError('请输入验证码'); return; }
      if (smsCode.length !== 6) { setError('验证码为6位数字'); return; }
    }

    setLoading(true);
    setError('');

    // [临时] 断开后端登录接口，直接进首页测试功能
    // 正式上线时恢复下方注释的 API 调用
    /*
    try {
      const result = tab === 'password'
        ? await login(employeeId, phone, password)
        : await loginBySms(employeeId, phone, smsCode);
      setTokens(result.token.accessToken, result.token.refreshToken);
      setStoredUser(JSON.stringify(result.userInfo));
      onLogin(result.userInfo, result.token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : '登录失败，请稍后重试');
      setLoading(false);
    }
    */

    // 模拟延迟后直接跳转首页
    setTimeout(() => {
      const mockUser: UserInfo = {
        id: 1,
        employee_id: employeeId || 'EMP001',
        name: name || '测试用户',
        phone: phone || '138****0000',
        avatar: null,
        company: '黄鹂智声',
        role: 'admin',
        status: 1,
        wechat_openid: null,
        dingtalk_openid: null,
        wework_openid: null,
      };
      const mockToken: TokenPair = {
        accessToken: 'MOCK_ACCESS_TOKEN',
        refreshToken: 'MOCK_REFRESH_TOKEN',
        expiresIn: 7200,
      };
      setTokens(mockToken.accessToken, mockToken.refreshToken);
      setStoredUser(JSON.stringify(mockUser));
      onLogin(mockUser, mockToken);
    }, 400);
  };

  const handleRegister = () => {
    if (!employeeId.trim()) { setError('工号不能为空，请输入您的工号'); return; }
    if (!name.trim()) { setError('姓名不能为空'); return; }
    if (!phone.trim()) { setError('手机号不能为空'); return; }
    if (phone.length < 11) { setError('手机号格式不正确，请输入11位手机号'); return; }
    if (!password.trim()) { setError('请输入密码'); return; }
    if (password.length < 6) { setError('密码至少6位，请重新设置'); return; }

    // [临时] 断开后端注册接口，直接切回登录页
    setMode('login');
    setTab('password');
    setSuccess('注册成功！请使用刚登记的工号和密码登录');
  };

  const handleOAuth = (platform: 'wechat' | 'dingtalk' | 'wework') => {
    // [临时] 断开后端 OAuth 接口，直接进首页
    const platformName = platform === 'wechat' ? '微信' : platform === 'dingtalk' ? '钉钉' : '企业微信';
    const mockUser: UserInfo = {
      id: 1,
      employee_id: `OAUTH_${platform.toUpperCase()}`,
      name: `${platformName}用户`,
      phone: '',
      avatar: null,
      company: '黄鹂智声',
      role: 'user',
      status: 1,
      wechat_openid: platform === 'wechat' ? 'mock_openid' : null,
      dingtalk_openid: platform === 'dingtalk' ? 'mock_openid' : null,
      wework_openid: platform === 'wework' ? 'mock_openid' : null,
    };
    const mockToken: TokenPair = {
      accessToken: 'MOCK_ACCESS_TOKEN',
      refreshToken: 'MOCK_REFRESH_TOKEN',
      expiresIn: 7200,
    };
    setTokens(mockToken.accessToken, mockToken.refreshToken);
    setStoredUser(JSON.stringify(mockUser));
    onLogin(mockUser, mockToken);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mb-3 shadow-lg">
            <span className="text-4xl">🐦</span>
          </div>
          <h1 className="text-2xl font-bold text-white">黄鹂智声</h1>
          <p className="text-blue-100 text-sm mt-1">语音台账系统</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-6 shadow-2xl">
          {mode === 'login' ? (
            <>
              {/* Tab */}
              <div className="flex bg-gray-100 rounded-xl p-1 mb-5">
                {(['password', 'sms'] as const).map(t => (
                  <button key={t} onClick={() => { setTab(t); setError(''); setSuccess(''); }}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${tab === t ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>
                    {t === 'password' ? '密码登录' : '验证码登录'}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-3">
                <Input icon={<IdBadgeIcon />} value={employeeId} onChange={setEmployeeId} placeholder="请输入工号" />
                <Input icon={<PhoneIcon />} value={phone} onChange={setPhone} type="tel" placeholder="请输入手机号" />

                {tab === 'password' ? (
                  <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                    <LockIcon />
                    <input value={password} onChange={e => setPassword(e.target.value)}
                      type={showPwd ? 'text' : 'password'} placeholder="请输入密码"
                      className="flex-1 bg-transparent text-sm text-gray-800 outline-none" />
                    <button onClick={() => setShowPwd(v => !v)} className="text-gray-400">
                      {showPwd ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                    <ChatIcon />
                    <input value={smsCode} onChange={e => setSmsCode(e.target.value)}
                      placeholder="请输入验证码" className="flex-1 bg-transparent text-sm text-gray-800 outline-none" />
                    <button onClick={sendSms} disabled={smsCountdown > 0}
                      className={`text-xs font-medium flex-shrink-0 ${smsCountdown > 0 ? 'text-gray-400' : 'text-blue-600'}`}>
                      {smsCountdown > 0 ? `${smsCountdown}s` : smsSent ? '重新发送' : '获取验证码'}
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between px-1">
                  <button onClick={() => setRemember(v => !v)} className="flex items-center gap-2">
                    <Checkbox checked={remember} />
                    <span className="text-xs text-gray-500">记住我</span>
                  </button>
                  <button className="text-xs text-blue-500">忘记密码？</button>
                </div>

                {error && <p className="text-xs text-red-500 text-center">{error}</p>}
                {success && <p className="text-xs text-green-500 text-center bg-green-50 rounded-lg py-2 px-3">{success}</p>}

                <button onClick={handleLogin} disabled={loading}
                  className="w-full py-3.5 bg-blue-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-200 active:scale-95 transition-all disabled:opacity-70 flex items-center justify-center gap-2">
                  {loading ? <Spinner /> : null}
                  {loading ? '登录中...' : '登 录'}
                </button>
              </div>

              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-xs text-gray-400">其他登录方式</span>
                <div className="flex-1 h-px bg-gray-100" />
              </div>

              <div className="flex justify-center gap-6">
                <OAuthButton onClick={() => handleOAuth('wechat')} bg="bg-green-50" border="border-green-100" emoji="💬" label="微信" />
                <OAuthButton onClick={() => handleOAuth('dingtalk')} bg="bg-blue-50" border="border-blue-100" emoji="🔵" label="钉钉" />
                <OAuthButton onClick={() => handleOAuth('wework')} bg="bg-orange-50" border="border-orange-100" emoji="🏢" label="企业微信" />
              </div>

              <p className="text-center text-xs text-gray-400 mt-4">
                还没有账号？<button onClick={() => switchMode('register')} className="text-blue-500 font-medium">立即注册</button>
              </p>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-gray-800 text-center mb-5">注册账号</h2>

              <div className="flex flex-col gap-3">
                <Input icon={<IdBadgeIcon />} value={employeeId} onChange={setEmployeeId} placeholder="请输入工号（登录凭证）" />
                <Input icon={<UserIcon />} value={name} onChange={setName} placeholder="请输入姓名" />
                <Input icon={<PhoneIcon />} value={phone} onChange={setPhone} type="tel" placeholder="请输入手机号" />
                <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                  <LockIcon />
                  <input value={password} onChange={e => setPassword(e.target.value)}
                    type={showPwd ? 'text' : 'password'} placeholder="请设置密码（至少6位）"
                    className="flex-1 bg-transparent text-sm text-gray-800 outline-none" />
                  <button onClick={() => setShowPwd(v => !v)} className="text-gray-400">
                    {showPwd ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                <Input icon={<BuildingIcon />} value={company} onChange={setCompany} placeholder="所属公司（选填）" />

                {error && <p className="text-xs text-red-500 text-center">{error}</p>}

                <button onClick={handleRegister} disabled={loading}
                  className="w-full py-3.5 bg-blue-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-200 active:scale-95 transition-all disabled:opacity-70 flex items-center justify-center gap-2">
                  {loading ? <Spinner /> : null}
                  {loading ? '注册中...' : '注 册'}
                </button>
              </div>

              <p className="text-center text-xs text-gray-400 mt-4">
                已有账号？<button onClick={() => switchMode('login')} className="text-blue-500 font-medium">去登录</button>
              </p>
            </>
          )}
        </div>

        <p className="text-center text-[10px] text-blue-200 mt-6">
          登录即代表同意《用户协议》和《隐私政策》
        </p>
      </div>
    </div>
  );
}

// ============ Icon components ============

function Input({ icon, value, onChange, type, placeholder }: {
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder: string;
}) {
  return (
    <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
      {icon}
      <input value={value} onChange={e => onChange(e.target.value)}
        type={type || 'text'} placeholder={placeholder}
        className="flex-1 bg-transparent text-sm text-gray-800 outline-none" />
    </div>
  );
}

function Checkbox({ checked }: { checked: boolean }) {
  return (
    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${checked ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
      {checked && <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" className="w-3 h-3"><path d="M20 6L9 17l-5-5" /></svg>}
    </div>
  );
}

function OAuthButton({ onClick, bg, border, emoji, label }: {
  onClick: () => void;
  bg: string;
  border: string;
  emoji: string;
  label: string;
}) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1.5 group">
      <div className={`w-11 h-11 rounded-full ${bg} ${border} flex items-center justify-center group-active:scale-95 transition-all`}>
        <span className="text-2xl">{emoji}</span>
      </div>
      <span className="text-[10px] text-gray-400">{label}</span>
    </button>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}

function IdBadgeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
    <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2M12 12v4M10 14h4" />
  </svg>;
}

function PhoneIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z" />
  </svg>;
}

function UserIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>;
}

function BuildingIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
    <rect x="4" y="2" width="16" height="20" rx="2" /><path d="M9 22V12h6v10M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01" />
  </svg>;
}

function LockIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
    <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
  </svg>;
}

function ChatIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
  </svg>;
}

function EyeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
  </svg>;
}

function EyeOffIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" />
  </svg>;
}

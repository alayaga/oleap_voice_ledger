import { useState } from 'react';

interface Props {
  onLogin: (employeeId: string, name: string) => void;
}

export default function LoginPage({ onLogin }: Props) {
  const [tab, setTab] = useState<'password' | 'sms'>('password');
  const [employeeId, setEmployeeId] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);
  const [smsSent, setSmsSent] = useState(false);
  const [smsCountdown, setSmsCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendSms = () => {
    if (!phone || phone.length < 11) { setError('请输入正确的手机号'); return; }
    setSmsSent(true);
    setSmsCountdown(60);
    setError('');
    const t = setInterval(() => {
      setSmsCountdown(prev => {
        if (prev <= 1) { clearInterval(t); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const handleLogin = () => {
    if (!employeeId.trim()) { setError('请输入工号'); return; }
    if (tab === 'password') {
      if (!phone.trim()) { setError('请输入手机号'); return; }
      if (!password.trim()) { setError('请输入密码'); return; }
    } else {
      if (!phone.trim()) { setError('请输入手机号'); return; }
      if (!smsCode.trim()) { setError('请输入验证码'); return; }
    }
    setLoading(true);
    setError('');
    setTimeout(() => {
      setLoading(false);
      onLogin(employeeId, '用户' + employeeId.slice(-3));
    }, 1200);
  };

  const handleWechat = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin('WX001', '微信用户'); }, 1500);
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
          {/* Tab */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-5">
            {(['password', 'sms'] as const).map(t => (
              <button key={t} onClick={() => { setTab(t); setError(''); }}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${tab === t ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}>
                {t === 'password' ? '密码登录' : '验证码登录'}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {/* 工号 */}
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
              <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
                <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2M12 12v4M10 14h4" />
              </svg>
              <input value={employeeId} onChange={e => setEmployeeId(e.target.value)}
                placeholder="请输入工号" className="flex-1 bg-transparent text-sm text-gray-800 outline-none" />
            </div>

            {/* 手机号 */}
            <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
              <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z" />
              </svg>
              <input value={phone} onChange={e => setPhone(e.target.value)} type="tel"
                placeholder="请输入手机号" className="flex-1 bg-transparent text-sm text-gray-800 outline-none" />
            </div>

            {tab === 'password' ? (
              <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
                  <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
                <input value={password} onChange={e => setPassword(e.target.value)}
                  type={showPwd ? 'text' : 'password'} placeholder="请输入密码"
                  className="flex-1 bg-transparent text-sm text-gray-800 outline-none" />
                <button onClick={() => setShowPwd(v => !v)} className="text-gray-400">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                    {showPwd ? <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></> : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>}
                  </svg>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
                <input value={smsCode} onChange={e => setSmsCode(e.target.value)}
                  placeholder="请输入验证码" className="flex-1 bg-transparent text-sm text-gray-800 outline-none" />
                <button onClick={sendSms} disabled={smsCountdown > 0}
                  className={`text-xs font-medium flex-shrink-0 ${smsCountdown > 0 ? 'text-gray-400' : 'text-blue-600'}`}>
                  {smsCountdown > 0 ? `${smsCountdown}s` : smsSent ? '重新发送' : '获取验证码'}
                </button>
              </div>
            )}

            {/* 记住我 */}
            <div className="flex items-center justify-between px-1">
              <button onClick={() => setRemember(v => !v)} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${remember ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
                  {remember && <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" className="w-3 h-3"><path d="M20 6L9 17l-5-5" /></svg>}
                </div>
                <span className="text-xs text-gray-500">记住我</span>
              </button>
              <button className="text-xs text-blue-500">忘记密码？</button>
            </div>

            {error && <p className="text-xs text-red-500 text-center">{error}</p>}

            <button onClick={handleLogin} disabled={loading}
              className="w-full py-3.5 bg-blue-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-200 active:scale-95 transition-all disabled:opacity-70 flex items-center justify-center gap-2">
              {loading ? <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" /></svg> : null}
              {loading ? '登录中...' : '登 录'}
            </button>
          </div>

          {/* 分割线 */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-400">其他登录方式</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* 第三方登录 */}
          <div className="flex justify-center gap-6">
            <button onClick={handleWechat}
              className="flex flex-col items-center gap-1.5 group">
              <div className="w-11 h-11 rounded-full bg-green-50 border border-green-100 flex items-center justify-center group-active:scale-95 transition-all">
                <span className="text-2xl">💬</span>
              </div>
              <span className="text-[10px] text-gray-400">微信</span>
            </button>
            <button className="flex flex-col items-center gap-1.5 group">
              <div className="w-11 h-11 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center group-active:scale-95 transition-all">
                <span className="text-2xl">🔵</span>
              </div>
              <span className="text-[10px] text-gray-400">钉钉</span>
            </button>
            <button className="flex flex-col items-center gap-1.5 group">
              <div className="w-11 h-11 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center group-active:scale-95 transition-all">
                <span className="text-2xl">🏢</span>
              </div>
              <span className="text-[10px] text-gray-400">企业微信</span>
            </button>
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            还没有账号？<button className="text-blue-500 font-medium">立即注册</button>
          </p>
        </div>

        <p className="text-center text-[10px] text-blue-200 mt-6">
          登录即代表同意《用户协议》和《隐私政策》
        </p>
      </div>
    </div>
  );
}

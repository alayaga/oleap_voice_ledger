import { useState, useRef } from 'react';
import { useUser } from '../context/UserContext';

interface Props {
  onClose: () => void;
  inline?: boolean;
}

type Section = 'main' | 'profile' | 'security' | 'notification' | 'display' | 'storage' | 'permissions';

export default function ProfilePage({ onClose, inline }: Props) {
  const { user, setUser, soundEnabled, setSoundEnabled } = useUser();
  const [section, setSection] = useState<Section>('main');
  const [editUser, setEditUser] = useState({ ...user });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setUser(editUser);
    setSaved(true);
    setTimeout(() => { setSaved(false); setSection('main'); }, 900);
  };

  const TITLES: Record<Section, string> = {
    main: '设置', profile: '个人资料', security: '账号安全',
    notification: '通知设置', display: '界面与显示', storage: '存储空间',
    permissions: '个人信息与权限',
  };

  const inner = (
    <div className={`w-full ${inline ? '' : 'max-w-sm'} bg-white ${inline ? '' : 'rounded-t-3xl'} overflow-hidden flex flex-col`} style={inline ? {} : { height: '95vh' }}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white">
        <button onClick={section === 'main' ? onClose : () => setSection('main')}
          className="w-8 h-8 flex items-center justify-center text-gray-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h2 className="text-base font-semibold text-gray-900">{TITLES[section]}</h2>
        <div className="w-8" />
      </div>
      <div className={`${inline ? '' : 'flex-1'} overflow-y-auto bg-gray-50`}>
        {section === 'main' && <MainSettings onNavigate={setSection} soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} user={user} />}
        {section === 'profile' && <ProfileEdit editUser={editUser} setEditUser={setEditUser} onSave={handleSave} saved={saved} setUser={setUser} />}
        {section === 'security' && <SecuritySettings />}
        {section === 'notification' && <NotificationSettings soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} />}
        {section === 'display' && <DisplaySettings />}
        {section === 'storage' && <StorageSettings />}
        {section === 'permissions' && <PermissionsSettings />}
      </div>
    </div>
  );

  if (inline) return <div className="flex-1 flex flex-col overflow-hidden">{inner}</div>;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      {inner}
    </div>
  );
}

function MainSettings({ onNavigate, soundEnabled, setSoundEnabled, user }: {
  onNavigate: (s: Section) => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  user: { name: string; role: string; avatar: string | null };
}) {
  return (
    <div className="px-4 py-4 flex flex-col gap-3">
      <button onClick={() => onNavigate('profile')} className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
          {user.avatar ? (
            <img src={user.avatar} className="w-full h-full object-cover" alt="avatar" />
          ) : (
            <svg viewBox="0 0 24 24" fill="white" className="w-7 h-7">
              <path d="M12 12c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z"/>
            </svg>
          )}
        </div>
        <div className="flex-1 text-left">
          <p className="text-base font-semibold text-gray-900">{user.name}</p>
          <p className="text-xs text-gray-400 mt-0.5">{user.role}</p>
        </div>
        <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      <SettingsGroup label="账号">
        <SettingsRow label="个人资料" svgPath="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" iconBg="bg-purple-100" iconColor="#7c3aed" onTap={() => onNavigate('profile')} />
        <SettingsRow label="账号安全" svgPath="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" iconBg="bg-yellow-100" iconColor="#d97706" onTap={() => onNavigate('security')} />
        <SettingsRow label="个人信息与权限" svgPath="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" iconBg="bg-blue-100" iconColor="#2563eb" onTap={() => onNavigate('permissions')} />
      </SettingsGroup>

      <SettingsGroup label="通用">
        <SettingsRow label="通知" svgPath="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" iconBg="bg-orange-100" iconColor="#ea580c" onTap={() => onNavigate('notification')} />
        <SettingsRow label="界面与显示" svgPath="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" iconBg="bg-pink-100" iconColor="#db2777" onTap={() => onNavigate('display')} />
        <SettingsRow label="存储空间" svgPath="M5 12H3l9-9 9 9h-2M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" iconBg="bg-green-100" iconColor="#16a34a" onTap={() => onNavigate('storage')} />
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" className="w-4 h-4">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
              </svg>
            </div>
            <span className="text-sm text-gray-800">声音通知</span>
          </div>
          <Toggle value={soundEnabled} onChange={setSoundEnabled} />
        </div>
      </SettingsGroup>

      <SettingsGroup label="功能">
        <SettingsRow label="语音识别语言" svgPath="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" iconBg="bg-cyan-100" iconColor="#0891b2" onTap={() => {}} />
        <SettingsRow label="蓝牙设备管理" svgPath="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" iconBg="bg-blue-100" iconColor="#2563eb" onTap={() => {}} />
        <SettingsRow label="数据同步设置" svgPath="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" iconBg="bg-indigo-100" iconColor="#4f46e5" onTap={() => {}} />
        <SettingsRow label="离线缓存管理" svgPath="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" iconBg="bg-teal-100" iconColor="#0d9488" onTap={() => {}} />
      </SettingsGroup>

      <SettingsGroup label="其他">
        <SettingsRow label="帮助与反馈" svgPath="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" iconBg="bg-gray-100" iconColor="#6b7280" onTap={() => {}} />
        <SettingsRow label="关于黄鹂智声" svgPath="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" iconBg="bg-gray-100" iconColor="#6b7280" onTap={() => {}} />
        <button className="w-full px-4 py-3 text-sm text-red-500 text-left font-medium">退出登录</button>
      </SettingsGroup>
    </div>
  );
}

function SettingsGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-gray-400 mb-1.5 px-1">{label}</p>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-50">
        {children}
      </div>
    </div>
  );
}

function SettingsRow({ label, svgPath, iconBg, iconColor, onTap }: {
  label: string; svgPath: string; iconBg: string; iconColor: string; onTap: () => void;
}) {
  return (
    <button onClick={onTap} className="w-full flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center flex-shrink-0`}>
          <svg viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2" className="w-4 h-4">
            <path d={svgPath} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className="text-sm text-gray-800">{label}</span>
      </div>
      <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4 flex-shrink-0">
        <path d="M9 18l6-6-6-6" />
      </svg>
    </button>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!value)}
      className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${value ? 'bg-blue-500' : 'bg-gray-300'}`}>
      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${value ? 'translate-x-6' : 'translate-x-0.5'}`} />
    </button>
  );
}

// ── Avatar picker sheet ──
function AvatarPickerSheet({ onClose, onSelect }: { onClose: () => void; onSelect: (src: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { if (ev.target?.result) onSelect(ev.target.result as string); };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40" onClick={onClose}>
      <div className="w-full max-w-sm bg-white rounded-t-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="px-4 py-3 border-b border-gray-100 text-center">
          <p className="text-sm font-semibold text-gray-800">更换头像</p>
        </div>
        <div className="flex flex-col">
          <button className="px-4 py-4 text-sm text-gray-800 border-b border-gray-50 flex items-center gap-3"
            onClick={() => { fileRef.current?.click(); }}>
            <span className="text-xl">📷</span> 拍摄照片
          </button>
          <button className="px-4 py-4 text-sm text-gray-800 flex items-center gap-3"
            onClick={() => { fileRef.current?.click(); }}>
            <span className="text-xl">🖼️</span> 从相册中选择
          </button>
        </div>
        <button onClick={onClose} className="w-full py-4 text-sm text-gray-400 border-t border-gray-100">取消</button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
    </div>
  );
}

function ProfileEdit({ editUser, setEditUser, onSave, saved, setUser }: {
  editUser: { name: string; company: string; role: string; phone: string; avatar?: string | null };
  setEditUser: (u: any) => void;
  onSave: () => void;
  saved: boolean;
  setUser: (u: any) => void;
}) {
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const handleAvatarSelect = (src: string) => {
    setEditUser({ ...editUser, avatar: src });
    setShowAvatarPicker(false);
  };

  return (
    <div className="px-4 py-6 flex flex-col gap-4">
      {/* Avatar */}
      <div className="flex justify-center mb-2">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center overflow-hidden">
            {editUser.avatar ? (
              <img src={editUser.avatar} className="w-full h-full object-cover" alt="avatar" />
            ) : (
              <svg viewBox="0 0 24 24" fill="white" className="w-10 h-10">
                <path d="M12 12c2.2 0 4-1.8 4-4s-1.8-4-4-4-4 1.8-4 4 1.8 4 4 4zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z"/>
              </svg>
            )}
          </div>
          <button
            onClick={() => setShowAvatarPicker(true)}
            className="absolute bottom-0 right-0 w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center border-2 border-white shadow"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" className="w-3.5 h-3.5">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
        {[
          { label: '姓名', key: 'name', placeholder: '请输入姓名' },
          { label: '公司', key: 'company', placeholder: '请输入公司名称' },
          { label: '职位', key: 'role', placeholder: '请输入职位' },
          { label: '手机号', key: 'phone', placeholder: '请输入手机号' },
        ].map(({ label, key, placeholder }, i, arr) => (
          <div key={key} className={`flex items-center px-4 py-3.5 ${i < arr.length - 1 ? 'border-b border-gray-50' : ''}`}>
            <span className="text-sm text-gray-500 w-16 flex-shrink-0">{label}</span>
            <input
              className="flex-1 text-sm text-gray-800 outline-none text-right bg-transparent"
              value={(editUser as any)[key] ?? ''}
              onChange={e => setEditUser({ ...editUser, [key]: e.target.value })}
              placeholder={placeholder}
            />
          </div>
        ))}
      </div>

      <button
        onClick={onSave}
        className={`w-full py-3.5 rounded-2xl text-sm font-semibold transition-all ${saved ? 'bg-green-500 text-white' : 'bg-blue-600 text-white'}`}
      >
        {saved ? '✓ 已保存' : '保存修改'}
      </button>

      {showAvatarPicker && (
        <AvatarPickerSheet onClose={() => setShowAvatarPicker(false)} onSelect={handleAvatarSelect} />
      )}
    </div>
  );
}

function SecuritySettings() {
  return (
    <div className="px-4 py-4">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-50">
        {['修改密码', '手机号绑定', '邮箱绑定', '登录设备管理', '两步验证'].map(item => (
          <button key={item} className="w-full flex items-center justify-between px-4 py-3.5">
            <span className="text-sm text-gray-800">{item}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

function NotificationSettings({ soundEnabled, setSoundEnabled }: { soundEnabled: boolean; setSoundEnabled: (v: boolean) => void }) {
  const [push, setPush] = useState(true);
  const [taskRemind, setTaskRemind] = useState(true);
  return (
    <div className="px-4 py-4">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-50">
        {[
          { label: '推送通知', value: push, set: setPush },
          { label: '声音', value: soundEnabled, set: setSoundEnabled },
          { label: '任务提醒', value: taskRemind, set: setTaskRemind },
        ].map(({ label, value, set }) => (
          <div key={label} className="flex items-center justify-between px-4 py-3.5">
            <span className="text-sm text-gray-800">{label}</span>
            <Toggle value={value} onChange={set} />
          </div>
        ))}
      </div>
    </div>
  );
}

function DisplaySettings() {
  const [darkMode, setDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState<'小' | '中' | '大'>('中');
  return (
    <div className="px-4 py-4">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-50">
          <span className="text-sm text-gray-800">深色模式</span>
          <Toggle value={darkMode} onChange={setDarkMode} />
        </div>
        <div className="px-4 py-3.5">
          <p className="text-sm text-gray-800 mb-3">字体大小</p>
          <div className="flex gap-2">
            {(['小', '中', '大'] as const).map(s => (
              <button key={s} onClick={() => setFontSize(s)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${fontSize === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StorageSettings() {
  return (
    <div className="px-4 py-4 flex flex-col gap-4">
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <p className="text-sm font-medium text-gray-800 mb-2">已用空间</p>
        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 rounded-full" style={{ width: '34%' }} />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-xs text-gray-400">已用 340MB</span>
          <span className="text-xs text-gray-400">共 1GB</span>
        </div>
      </div>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-50">
        {['清除缓存', '离线数据管理', '导出台账数据'].map(item => (
          <button key={item} className="w-full flex items-center justify-between px-4 py-3.5">
            <span className="text-sm text-gray-800">{item}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
}

function PermissionsSettings() {
  const [perms, setPerms] = useState({
    microphone: true,
    bluetooth: true,
    location: false,
    camera: true,
    storage: true,
    notification: true,
  });

  const PERM_LABELS: Record<keyof typeof perms, { label: string; desc: string; icon: string }> = {
    microphone: { label: '麦克风', desc: '语音录入必须开启', icon: '🎙️' },
    bluetooth: { label: '蓝牙', desc: '连接耳机设备', icon: '🎧' },
    location: { label: '位置信息', desc: '用于外勤场景定位', icon: '📍' },
    camera: { label: '相机', desc: '拍摄头像及现场照片', icon: '📷' },
    storage: { label: '存储空间', desc: '保存离线台账数据', icon: '💾' },
    notification: { label: '通知权限', desc: '任务提醒及消息推送', icon: '🔔' },
  };

  return (
    <div className="px-4 py-4 flex flex-col gap-4">
      <div className="bg-blue-50 rounded-2xl p-3 border border-blue-100">
        <p className="text-xs text-blue-700 leading-relaxed">
          黄鹂智声仅申请完成功能所必需的权限，不会收集与业务无关的个人信息。您可随时在此调整权限设置。
        </p>
      </div>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-50">
        {(Object.keys(perms) as (keyof typeof perms)[]).map(key => {
          const { label, desc, icon } = PERM_LABELS[key];
          return (
            <div key={key} className="flex items-center justify-between px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="text-xl">{icon}</span>
                <div>
                  <p className="text-sm text-gray-800">{label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                </div>
              </div>
              <Toggle value={perms[key]} onChange={v => setPerms(p => ({ ...p, [key]: v }))} />
            </div>
          );
        })}
      </div>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-50">
        <button className="w-full flex items-center justify-between px-4 py-3.5">
          <span className="text-sm text-gray-800">数据使用说明</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
        <button className="w-full flex items-center justify-between px-4 py-3.5">
          <span className="text-sm text-gray-800">隐私政策</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" className="w-4 h-4">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
        <button className="w-full flex items-center justify-between px-4 py-3.5">
          <span className="text-sm text-red-500">申请删除账号数据</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" className="w-4 h-4">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

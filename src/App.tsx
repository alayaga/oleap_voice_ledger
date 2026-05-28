import { useState } from 'react';
import MobileApp from './components/MobileApp';
import LoginPage from './components/LoginPage';
import { UserProvider } from './context/UserContext';
import type { UserInfo, TokenPair } from './types/auth';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginInfo, setLoginInfo] = useState<{ userInfo: UserInfo; token: TokenPair } | null>(null);

  const handleLogin = (userInfo: UserInfo, _token: TokenPair) => {
    setLoginInfo({ userInfo, token: _token });
    setLoggedIn(true);
  };

  if (!loggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <UserProvider initialUser={loginInfo?.userInfo ?? null}>
      <MobileApp />
    </UserProvider>
  );
}

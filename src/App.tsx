import { useState } from 'react';
import MobileApp from './components/MobileApp';
import LoginPage from './components/LoginPage';
import { UserProvider } from './context/UserContext';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginInfo, setLoginInfo] = useState<{ employeeId: string; name: string } | null>(null);

  const handleLogin = (employeeId: string, name: string) => {
    setLoginInfo({ employeeId, name });
    setLoggedIn(true);
  };

  if (!loggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <UserProvider initialName={loginInfo?.name} initialEmployeeId={loginInfo?.employeeId}>
      <MobileApp />
    </UserProvider>
  );
}

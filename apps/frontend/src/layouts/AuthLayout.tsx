import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div>
      <main
        style={{
          paddingTop: '64px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        <Outlet />
      </main>
    </div>
  );
}

import { useAuthContext } from '../context/AuthContext.jsx';

// Thin alias so components can `import { useAuth } from '../hooks/useAuth'`.
export function useAuth() {
  return useAuthContext();
}

export default useAuth;

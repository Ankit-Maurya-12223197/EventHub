import { AuthContext } from "./AuthContext";

export default function AuthProvider({ children }) {
  return (
    <AuthContext.Provider
      value={{
        user: null,
        loading: false,
        isAuthenticated: false,

        login: async () => {
          throw new Error("Not implemented");
        },

        logout: () => {},
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
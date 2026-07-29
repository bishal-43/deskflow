import AppRoutes from "@/routes/AppRoutes";
import { ConfigurationProvider } from "@/context/ConfigurationContext";

function App() {
  return (
    <ConfigurationProvider>
      <AppRoutes />
    </ConfigurationProvider>
  );
}

export default App;
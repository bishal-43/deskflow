import React from "react";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ConfigProvider } from "@/context/ConfigContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";

function AllTheProviders({ children, initialEntries = ["/"] }) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        retry: false, // disable retries in tests to avoid timeout/warnings
      },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <ConfigProvider>
            <MemoryRouter initialEntries={initialEntries}>
              {children}
            </MemoryRouter>
          </ConfigProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

const customRender = (ui, options = {}) => {
  const { initialEntries, ...renderOptions } = options;
  return {
    user: userEvent.setup(),
    ...render(ui, {
      wrapper: (props) => <AllTheProviders {...props} initialEntries={initialEntries} />,
      ...renderOptions,
    }),
  };
};

// re-export everything
export * from "@testing-library/react";

// override render method
export { customRender as render };

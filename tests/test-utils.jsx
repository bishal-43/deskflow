import React from "react";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ConfigProvider } from "@/context/ConfigContext";
import { ThemeProvider } from "@/context/ThemeContext";

function AllTheProviders({ children, initialEntries = ["/"] }) {
  return (
    <ThemeProvider>
      <ConfigProvider>
        <MemoryRouter initialEntries={initialEntries}>
          {children}
        </MemoryRouter>
      </ConfigProvider>
    </ThemeProvider>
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

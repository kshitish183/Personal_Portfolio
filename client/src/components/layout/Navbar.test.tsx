import { act, render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activateLanguage } from "../../i18n";
import { useTranslation } from "react-i18next";
import Navbar from "./Navbar";

const originalFetch = global.fetch;

function LanguageProbe() {
  const { t } = useTranslation();
  return <p data-testid="translated-home">{t("nav.home")}</p>;
}

afterEach(async () => {
  global.fetch = originalFetch;
  window.localStorage.clear();
  await act(async () => {
    await activateLanguage("en");
  });
});

test("restores Japanese once without repeating the language effect", async () => {
  const fetchMock = jest.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
    const request = JSON.parse(String(init?.body)) as { texts: string[] };
    return {
      ok: true,
      status: 200,
      json: async () => ({ translations: request.texts.map((text) => `ja:${text}`) })
    } as Response;
  });
  global.fetch = fetchMock;
  window.localStorage.setItem("portfolio.language", "ja");

  const { getByRole } = render(<Navbar isLightComic={false} onToggleTheme={jest.fn()} />);
  const languageButton = getByRole("button", { name: "Change language" });

  await waitFor(() => expect(languageButton).toHaveTextContent("EN"));
  const requestCount = fetchMock.mock.calls.length;
  await new Promise((resolve) => setTimeout(resolve, 0));

  expect(fetchMock).toHaveBeenCalledTimes(requestCount);
});

test("switches from Japanese back to the original English catalog", async () => {
  const fetchMock = jest.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
    const request = JSON.parse(String(init?.body)) as { texts: string[] };
    return {
      ok: true,
      status: 200,
      json: async () => ({ translations: request.texts.map((text) => `ja:${text}`) })
    } as Response;
  });
  global.fetch = fetchMock;
  await act(async () => {
    await activateLanguage("en");
  });
  window.localStorage.setItem("portfolio.language", "en");

  const user = userEvent.setup();
  const { getByRole, getByTestId } = render(
    <>
      <Navbar isLightComic={false} onToggleTheme={jest.fn()} />
      <LanguageProbe />
    </>
  );

  expect(getByTestId("translated-home")).toHaveTextContent("Home");
  await user.click(getByRole("button", { name: "Change language" }));
  await waitFor(() => expect(getByTestId("translated-home")).toHaveTextContent("ja:Home"));
  await user.click(getByRole("button", { name: "ja:Change language" }));

  await waitFor(() => expect(getByTestId("translated-home")).toHaveTextContent("Home"));
  await waitFor(() => {
    expect(getByRole("button", { name: "Change language" })).toHaveTextContent("JP");
  });
});

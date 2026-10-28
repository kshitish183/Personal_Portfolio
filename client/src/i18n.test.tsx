import { act, render } from "@testing-library/react";
import { useTranslation } from "react-i18next";
import { activateLanguage } from "./i18n";

const originalFetch = global.fetch;

function TranslationProbe() {
  const { t } = useTranslation();

  return (
    <>
      <p data-testid="nav">{t("nav.home")}</p>
      <p data-testid="project">{t("projects.items.mangaPortfolio.title")}</p>
      <p data-testid="skill">{t("skills.groups.frontend.outcome")}</p>
    </>
  );
}

afterEach(async () => {
  global.fetch = originalFetch;
  window.localStorage.clear();
  await activateLanguage("en");
});

test("loads and caches an automatic Japanese translation for the full app catalog", async () => {
  const fetchMock = jest.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
    const request = JSON.parse(String(init?.body)) as { texts: string[]; targetLanguage: string };
    return {
      ok: true,
      status: 200,
      json: async () => ({ translations: request.texts.map((text) => `ja:${text}`) })
    } as Response;
  });
  global.fetch = fetchMock;

  await activateLanguage("ja");

  const { getByTestId } = render(<TranslationProbe />);
  expect(getByTestId("nav")).toHaveTextContent("ja:Home");
  expect(getByTestId("project")).toHaveTextContent("ja:Manga Portfolio");
  expect(getByTestId("skill")).toHaveTextContent("ja:");
  const translationRequestCount = fetchMock.mock.calls.length;
  expect(translationRequestCount).toBeGreaterThan(0);

  await act(async () => {
    await activateLanguage("en");
    await activateLanguage("ja");
  });

  expect(fetchMock).toHaveBeenCalledTimes(translationRequestCount);
});

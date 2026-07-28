import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import type { ReactNode } from "react";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import MarketingHomePage from "@/pages/marketing/MarketingHomePage";
import { ROUTES } from "@/lib/constants";
import chatReducer from "@/store/slices/chatSlice";
import userReducer from "@/store/slices/userSlice";

const navigateMock = vi.fn();

// jsdom 无 IntersectionObserver，ScrollReveal(framer-motion useInView) 需要 stub
class IntersectionObserverMock {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = () => [];
}
vi.stubGlobal("IntersectionObserver", IntersectionObserverMock);

vi.mock("react-router-dom", async () => {
  const actual =
    await vi.importActual<typeof import("react-router-dom")>(
      "react-router-dom",
    );
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

const createStore = (isAuthenticated: boolean) =>
  configureStore({
    reducer: {
      user: userReducer,
      chat: chatReducer,
    },
    preloadedState: {
      user: {
        currentUser: isAuthenticated
          ? {
              id: 1,
              username: "tester",
            }
          : null,
        isAuthenticated,
        loading: false,
        error: null,
        authEpoch: isAuthenticated ? 1 : 0,
      },
      chat: {
        messages: [],
        isStreaming: false,
        error: null,
        currentSessionId: null,
        currentSessionTitle: null,
        pendingOutbound: null,
        activeStreamRequestId: null,
        activeStreamSessionId: null,
        activeStreamMessageId: null,
      },
    },
  });

const renderPage = (isAuthenticated: boolean) => {
  const store = createStore(isAuthenticated);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );

  return render(<MarketingHomePage />, { wrapper });
};

describe("MarketingHomePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // LaunchButton 起飞动画结束后才触发跳转，需推进定时器
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("navigates to interview intro for authenticated users", () => {
    renderPage(true);

    fireEvent.click(screen.getAllByRole("button", { name: "立即体验" })[0]);
    // HeroInterviewDemo 的对话定时器也会被推进，需 act 包裹
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(navigateMock).toHaveBeenCalledWith(ROUTES.interviewIntro);
  });

  it("redirects unauthenticated users to auth with interview intro fallback", () => {
    renderPage(false);

    fireEvent.click(screen.getAllByRole("button", { name: "立即体验" })[0]);
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(navigateMock).toHaveBeenCalledWith(ROUTES.auth, {
      state: {
        from: {
          pathname: ROUTES.interviewIntro,
        },
      },
    });
  });

  it("renders the hero interview demo window", () => {
    renderPage(false);

    expect(
      screen.getByText("Java 高级开发工程师模拟面试室"),
    ).toBeTruthy();
    expect(screen.getByText("面试进行中")).toBeTruthy();
  });
});
